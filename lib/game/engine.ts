import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import {
  BLOOM_LAYER,
  createCursedOniRig,
  createEasternTree,
  createLootDropRig,
  createShadowWolfRig,
  createSpiritStoneRig,
  createStonePillar,
  createTorch,
  createVillageSquare,
  createWarlordBossRig,
  createWarriorRig,
  EnemyRig,
  LootDropRig,
  SpiritStoneRig,
  TorchRig,
  WarriorRig,
} from './assets';
import { ProceduralAudioEngine } from './audio';
import {
  COSMETIC_AURA_CATALOG,
  CosmeticAuraId,
  InventoryItem,
  RARITY_CONFIG,
  rollEquipmentDrop,
  rollMetinBoosterDrop,
  UpgradeBoosterId,
} from './gameData';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  BossOverheadHud,
  CombatBonuses,
  EnemyOverheadHud,
  FloatingDamageEvent,
  GameBannerEvent,
  GraphicsQuality,
  NearbyLootInfo,
  PlayerHudSnapshot,
  TargetHudState,
} from './types';

// Reusable scratch math objects to avoid GC pressure inside the render loop
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _dummyColor = new THREE.Color();

const DARK_MATERIAL = new THREE.MeshBasicMaterial({ color: 0x000000 });
const BLOOM_LAYER_MASK = new THREE.Layers();
BLOOM_LAYER_MASK.set(BLOOM_LAYER);

const ARENA_RADIUS = 33.5;
const SAFE_ZONE_RADIUS = 10.2;

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  startScale: number;
}

interface SlashArcVfx {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  spinSpeed: number;
  growRate: number;
}

interface EnemyEntity {
  id: string;
  kind: 'wolf' | 'oni' | 'boss';
  nameKey: 'shadowWolfName' | 'cursedOniName' | 'shadowWarlordName';
  rig: EnemyRig;
  homePos: THREE.Vector3;
  patrolTarget: THREE.Vector3;
  patrolWait: number;
  vel: THREE.Vector3;
  knockbackVel: THREE.Vector3;
  hp: number;
  maxHp: number;
  speed: number;
  aggroRange: number;
  attackRange: number;
  attackDamage: number;
  attackCooldown: number;
  attackTimer: number;
  windupTimer: number;
  isWindingUp: boolean;
  hitFlashTimer: number;
  dead: boolean;
  respawnTimer: number;
  xpReward: number;
  radius: number;
  isWaveSpawn?: boolean;
  aoeCooldown?: number;
  telegraphTimer?: number;
  telegraphPos?: THREE.Vector3;
}

interface MetinStoneEntity {
  id: string;
  pos: THREE.Vector3;
  rig: SpiritStoneRig;
  hp: number;
  maxHp: number;
  dead: boolean;
  respawnTimer: number;
  shakeTimer: number;
  wave70Spawned: boolean;
  wave35Spawned: boolean;
  periodicWaveTimer: number;
}

interface LootDropEntity {
  id: string;
  kind: 'gold' | 'upgrade_stone' | 'equipment' | 'booster';
  rig: LootDropRig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  amount?: number;
  item?: InventoryItem;
  boosterId?: UpgradeBoosterId;
  age: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: PlayerHudSnapshot) => void;
  onDamageNumber: (event: FloatingDamageEvent) => void;
  onBanner: (banner: GameBannerEvent) => void;
  onLootPickup: (loot: {
    kind: 'gold' | 'upgrade_stone' | 'equipment' | 'booster';
    amount?: number;
    item?: InventoryItem;
    boosterId?: UpgradeBoosterId;
  }) => boolean;
  onInteractBlacksmith: () => void;
  onToggleInventoryKey: () => void;
}

export class ArpgEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private audio: ProceduralAudioEngine;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private bloomComposer: EffectComposer | null = null;
  private finalComposer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private mixPass: ShaderPass | null = null;

  private isSoftwareGl = false;
  private isMobileDevice = false;
  private quality: GraphicsQuality = 'high';

  private textures!: ProceduralTextureSet;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private moonLight!: THREE.DirectionalLight;

  private playerRig!: WarriorRig;
  private gltfHeroMixer: THREE.AnimationMixer | null = null;
  private gltfHeroRoot: THREE.Group | null = null;
  private torches: TorchRig[] = [];
  private banners: THREE.Mesh[] = [];
  private forgeLight!: THREE.PointLight;
  private forgeEmbers!: THREE.Mesh;
  private npcSilhouette!: THREE.Group;
  private metinStones: MetinStoneEntity[] = [];
  private bossTelegraphGroup!: THREE.Group;
  private bossTelegraphFill!: THREE.Mesh;
  private colliders: Array<{ x: number; z: number; r: number }> = [];
  private enemies: EnemyEntity[] = [];

  private particles: Particle[] = [];
  private slashVfxs: SlashArcVfx[] = [];
  private lootDrops: LootDropEntity[] = [];
  private lootIdSeq = 1;
  private sparkGeo = new THREE.OctahedronGeometry(0.085, 0);
  private ringGeo = new THREE.RingGeometry(0.55, 1.0, 28);

  // World/Modal Pause & NPC proximity
  private worldEntered = false;
  private modalOpen = false;
  private blacksmithPos = new THREE.Vector3(-4.1, 0, 1.65);
  private waveSpawnSeq = 1;

  // Player state
  private playerPos = new THREE.Vector3(0, 0, 3.2);
  private playerYaw = Math.PI; // Facing north toward shrine gate & Spirit Stone
  private baseMaxHp = 240;
  private hp = 240;
  private maxHp = 240;
  private mp = 120;
  private maxMp = 120;
  private xp = 0;
  private maxXp = 150;
  private level = 1;
  private stonesDestroyed = 0;
  private enemiesDefeated = 0;
  private deadRespawnTimer = 0;
  private combatBonuses: CombatBonuses = {
    attack: 8,
    defense: 0,
    maxHp: 0,
    critChance: 2,
    weaponPlusLevel: 0,
  };
  private nearbyLoot: NearbyLootInfo | null = null;
  private nearBlacksmith = false;

  // Combat & Action state
  private comboStep = 0; // 0 idle, 1..3 active swing
  private comboResetTimer = 0;
  private attackAnimTimer = 0;
  private attackAnimDuration = 0.28;
  private attackHitDone = false;

  private whirlwindTimer = 0;
  private whirlwindTicks = 0;
  private spiritBurstAnimTimer = 0;

  private dashTimer = 0;
  private dashDir = new THREE.Vector3();

  private dashCd = 0;
  private readonly dashCdMax = 1.4;
  private whirlwindCd = 0;
  private readonly whirlwindCdMax = 3.6;
  private spiritBurstCd = 0;
  private readonly spiritBurstCdMax = 5.5;

  private activeTarget: TargetHudState | null = null;
  private targetDecayTimer = 0;

  // Camera state (ARPG sweet-spot between isometric & over-the-shoulder)
  private cameraZoom = 1.0; // 0.65 (closer OTS) .. 1.55 (wider tactical)
  private targetCameraZoom = 1.0;
  private cameraPos = new THREE.Vector3(0, 11.5, 13.5);
  private cameraLookAt = new THREE.Vector3(0, 1.1, 2.5);
  private cameraShake = 0;

  // Input state
  private keys = new Set<string>();
  private joyVec = { x: 0, y: 0 };
  private pointerNdc = new THREE.Vector2(0, 0);
  private hasPointerAim = false;
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // Loop & lifecycle
  private clock = new THREE.Clock();
  private frameId = 0;
  private resizeObserver: ResizeObserver | null = null;
  private orientationTimeoutId = 0;
  private disposed = false;
  private hudSyncAccum = 0;
  private dmgIdCounter = 1;
  private bannerIdCounter = 1;
  private materialCache = new Map<string, THREE.Material | THREE.Material[]>();
  private savedBg: THREE.Color | THREE.Texture | null = null;
  private savedFog: THREE.Fog | THREE.FogExp2 | null = null;

  constructor(
    container: HTMLElement,
    callbacks: EngineCallbacks,
    initialQuality: GraphicsQuality = 'high',
    initialProgress?: {
      level: number;
      xp: number;
      maxXp: number;
      stonesDestroyed: number;
      enemiesDefeated: number;
    },
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.quality = initialQuality;
    if (initialProgress) {
      this.level = Math.max(1, initialProgress.level);
      this.xp = Math.max(0, initialProgress.xp);
      this.maxXp = Math.max(50, initialProgress.maxXp);
      this.stonesDestroyed = Math.max(0, initialProgress.stonesDestroyed);
      this.enemiesDefeated = Math.max(0, initialProgress.enemiesDefeated);
      this.baseMaxHp = 240 + (this.level - 1) * 35;
      this.maxHp = this.baseMaxHp;
      this.hp = this.maxHp;
      this.maxMp = 120 + (this.level - 1) * 15;
      this.mp = this.maxMp;
    }
    this.audio = new ProceduralAudioEngine();
    this.isMobileDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 900);

    this.initRendererAndScene();
    this.buildWorld();
    this.setupLightingAndPostProcessing();
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.syncHudImmediate();
    this.startLoop();
  }

  private detectSoftwareWebGL(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initRendererAndScene() {
    this.isSoftwareGl = this.detectSoftwareWebGL();
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);
    this.applyQualityPixelRatio();

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());

    this.scene = new THREE.Scene();
    this.scene.background = this.textures.skyGradient;
    this.scene.fog = new THREE.FogExp2(0xcde2ed, 0.0115);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 190);
    this.applyCameraProjection(width, height);
    this.camera.position.copy(this.cameraPos);
    this.camera.lookAt(this.cameraLookAt);

    // Bright sky-balanced environment reflections for steel armor & Odachi blade
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.48;
    pmrem.dispose();
  }

  private applyQualityPixelRatio() {
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      return;
    }
    const maxDpr = this.quality === 'high' ? 2 : this.isMobileDevice ? 1.25 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  }

  private buildWorld() {
    // 1. Extended Sunlit Grassland Terrain
    const groundGeo = new THREE.CircleGeometry(95, 56);
    const groundMat = new THREE.MeshStandardMaterial({
      map: this.textures.groundAlbedo,
      roughness: 0.94,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Winding sun-baked dirt roads leading from the village gates to Metin Stones & North Boss
    const dirtPathMat = new THREE.MeshStandardMaterial({
      map: this.textures.dirtPathAlbedo,
      roughness: 0.94,
      metalness: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const addDirtSegment = (x: number, z: number, width: number, length: number, rotY = 0) => {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(width, length), dirtPathMat);
      road.rotation.order = 'YXZ';
      road.rotation.x = -Math.PI / 2;
      road.rotation.z = rotY;
      road.position.set(x, 0.018, z);
      road.receiveShadow = true;
      this.scene.add(road);
    };
    // North road toward Shadow Warlord plateau
    addDirtSegment(0, -18.8, 3.8, 17.5, 0);
    // North-West & North-East trails toward the two Metin Stones
    addDirtSegment(-7.4, -15.4, 2.9, 14.8, 1.15);
    addDirtSegment(7.4, -15.4, 2.9, 14.8, -1.15);
    // West & East village gate trails into the hunting fields
    addDirtSegment(-14.8, -0.8, 2.8, 9.5, Math.PI / 2 - 0.24);
    addDirtSegment(14.8, 0.8, 2.8, 9.5, Math.PI / 2 + 0.24);

    // 2. Center Safe Village Square & Blacksmith Forge
    const village = createVillageSquare(this.textures);
    this.scene.add(village.group);
    this.torches.push(...village.torches);
    this.banners.push(...village.banners);
    this.forgeLight = village.forgeLight;
    this.forgeEmbers = village.forgeEmbers;
    this.npcSilhouette = village.npcSilhouette;
    this.colliders.push(...village.colliders);

    // 3. Carved Stone Pillars flanking the path & outskirts
    const pillarCoords = [
      { x: -3.4, z: -14.2, s: 0.95, c: 0x38bdf8 },
      { x: 3.4, z: -14.2, s: 0.95, c: 0x38bdf8 },
      { x: -3.8, z: -20.0, s: 1.05, c: 0x38bdf8 },
      { x: 3.8, z: -20.0, s: 1.05, c: 0x38bdf8 },
      { x: -16.0, z: -4.0, s: 1.0, c: 0xf59e0b },
      { x: 16.5, z: 3.5, s: 1.0, c: 0xf59e0b },
    ];
    pillarCoords.forEach((p) => {
      const pillar = createStonePillar(p.x, p.z, this.textures, p.s, p.c);
      this.scene.add(pillar);
      this.colliders.push({ x: p.x, z: p.z, r: 0.95 * p.s });
    });

    // Outskirts trail torches
    const trailTorches = [
      [-3.1, -16.8],
      [3.1, -16.8],
    ];
    trailTorches.forEach(([tx, tz]) => {
      const t = createTorch(tx, tz, 2.3, false);
      this.torches.push(t);
      this.scene.add(t.root);
      this.colliders.push({ x: tx, z: tz, r: 0.45 });
    });

    // 4. Detailed Mid-Ring Trees
    const treePositions = [
      [-14.5, -12.0, 1.15],
      [14.0, -13.5, 1.05],
      [-19.5, 5.5, 1.2],
      [19.0, -2.5, 1.1],
      [-13.5, 15.5, 1.0],
      [14.5, 14.5, 1.25],
      [-23.0, -18.0, 1.3],
      [22.5, -19.5, 1.18],
      [-11.0, -27.5, 1.15],
      [12.0, -28.0, 1.22],
      [0.0, 18.5, 1.05],
      [-25.5, 16.0, 1.2],
    ];
    treePositions.forEach(([tx, tz, sc]) => {
      const tree = createEasternTree(tx, tz, this.textures, sc);
      this.scene.add(tree);
      this.colliders.push({ x: tx, z: tz, r: 0.65 * sc });
    });

    // 5. InstancedMesh Outer Forest & Perimeter Boulders (Natural Horizon Boundary)
    this.buildOuterForestAndRocks();

    // 6. Dual Destructible Metin Stones in North-West & North-East Clearings
    const stoneLocations = [
      { id: 'metin_west', x: -14.8, z: -18.2 },
      { id: 'metin_east', x: 14.8, z: -18.2 },
    ];
    stoneLocations.forEach((loc) => {
      const rig = createSpiritStoneRig(loc.x, loc.z, this.textures);
      this.scene.add(rig.root);
      this.colliders.push({ x: loc.x, z: loc.z, r: 1.75 });
      this.metinStones.push({
        id: loc.id,
        pos: new THREE.Vector3(loc.x, 0, loc.z),
        rig,
        hp: 650,
        maxHp: 650,
        dead: false,
        respawnTimer: 0,
        shakeTimer: 0,
        wave70Spawned: false,
        wave35Spawned: false,
        periodicWaveTimer: 8.5,
      });
    });

    // Boss Telegraphed Ground AoE Warning Ring
    this.bossTelegraphGroup = new THREE.Group();
    this.bossTelegraphGroup.visible = false;
    const outerWarn = new THREE.Mesh(
      new THREE.RingGeometry(4.32, 4.65, 40),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    outerWarn.rotation.x = -Math.PI / 2;
    this.bossTelegraphGroup.add(outerWarn);

    this.bossTelegraphFill = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 40),
      new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.bossTelegraphFill.rotation.x = -Math.PI / 2;
    this.bossTelegraphFill.scale.setScalar(0.1);
    this.bossTelegraphGroup.add(this.bossTelegraphFill);
    this.scene.add(this.bossTelegraphGroup);

    // 7. Armored Hero Warrior
    this.playerRig = createWarriorRig(this.textures);
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.scene.add(this.playerRig.root);

    // 8. Spawn Mob Packs & Far-North Shadow Warlord Mini-Boss
    this.spawnEnemies();
  }

  private buildOuterForestAndRocks() {
    // 56 instanced outer trees forming a lush sunlit pine forest ring
    const treeCount = 56;
    const trunkGeo = new THREE.CylinderGeometry(0.28, 0.45, 3.6, 6);
    trunkGeo.translate(0, 1.8, 0);
    const trunkMat = new THREE.MeshStandardMaterial({
      map: this.textures.barkAlbedo,
      roughness: 0.92,
    });
    const canopyGeo = new THREE.ConeGeometry(2.1, 4.4, 7);
    canopyGeo.translate(0, 4.4, 0);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
    });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
    trunks.castShadow = false;
    canopies.castShadow = false;

    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.04;
      const dist = 36 + (i % 5) * 3.4;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const s = 0.88 + (i % 4) * 0.14;

      _dummyPos.set(x, 0, z);
      _dummyQuat.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, angle * 1.7);
      _dummyScale.set(s, s, s);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      trunks.setMatrixAt(i, _dummyMatrix);
      canopies.setMatrixAt(i, _dummyMatrix);

      _dummyColor.setHSL(0.35, 0.38, 0.24 + (i % 4) * 0.04);
      canopies.setColorAt(i, _dummyColor);
    }
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    this.scene.add(trunks, canopies);

    // 44 instanced sunlit limestone perimeter boulders
    const rockCount = 44;
    const rockGeo = new THREE.DodecahedronGeometry(1.35, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      map: this.textures.stoneAlbedo,
      roughness: 0.88,
      metalness: 0.04,
    });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    rocks.receiveShadow = true;

    for (let i = 0; i < rockCount; i++) {
      const angle = (i / rockCount) * Math.PI * 2 + 0.12;
      const dist = 34.5 + (i % 3) * 2.2;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const sx = 0.9 + (i % 4) * 0.3;
      const sy = 0.7 + (i % 3) * 0.35;
      _dummyPos.set(x, sy * 0.5, z);
      _dummyQuat.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i * 1.1);
      _dummyScale.set(sx, sy, sx * 0.9);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      rocks.setMatrixAt(i, _dummyMatrix);
      _dummyColor.setScalar(0.85 + (i % 3) * 0.09);
      rocks.setColorAt(i, _dummyColor);
    }
    rocks.instanceMatrix.needsUpdate = true;
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
    rocks.computeBoundingSphere();
    this.scene.add(rocks);
  }

  private createEnemyEntity(
    id: string,
    kind: 'wolf' | 'oni' | 'boss',
    x: number,
    z: number,
    isWaveSpawn = false,
  ): EnemyEntity {
    const rig =
      kind === 'wolf'
        ? createShadowWolfRig(this.textures)
        : kind === 'boss'
          ? createWarlordBossRig(this.textures)
          : createCursedOniRig(this.textures);
    rig.root.position.set(x, 0, z);
    this.scene.add(rig.root);

    const isBoss = kind === 'boss';
    const isOni = kind === 'oni';
    return {
      id,
      kind,
      nameKey: isBoss ? 'shadowWarlordName' : isOni ? 'cursedOniName' : 'shadowWolfName',
      rig,
      homePos: new THREE.Vector3(x, 0, z),
      patrolTarget: new THREE.Vector3(x, 0, z),
      patrolWait: isWaveSpawn ? 0.1 : Math.random() * 2,
      vel: new THREE.Vector3(),
      knockbackVel: new THREE.Vector3(),
      hp: isBoss ? 1150 : isOni ? 190 : 115,
      maxHp: isBoss ? 1150 : isOni ? 190 : 115,
      speed: isBoss ? 3.7 : isOni ? 3.55 : 4.65,
      aggroRange: isBoss ? 12.5 : isWaveSpawn ? 18.0 : 10.5,
      attackRange: isBoss ? 2.85 : isOni ? 2.25 : 1.85,
      attackDamage: isBoss ? 30 : isOni ? 22 : 13,
      attackCooldown: isBoss ? 1.65 : isOni ? 1.55 : 1.2,
      attackTimer: 0,
      windupTimer: 0,
      isWindingUp: false,
      hitFlashTimer: 0,
      dead: false,
      respawnTimer: 0,
      xpReward: isBoss ? 340 : isOni ? 70 : 42,
      radius: isBoss ? 1.15 : isOni ? 0.8 : 0.65,
      isWaveSpawn,
      aoeCooldown: isBoss ? 4.2 : undefined,
      telegraphTimer: 0,
      telegraphPos: isBoss ? new THREE.Vector3(x, 0, z) : undefined,
    };
  }

  private spawnEnemies() {
    // Metin2-style cohesive mob packs patrolling hunting grounds + Far-North Shadow Warlord Boss
    const defs: Array<{ id: string; kind: 'wolf' | 'oni' | 'boss'; x: number; z: number }> = [
      // West Wolf Pack
      { id: 'wolf_1', kind: 'wolf', x: -13.5, z: -14.2 },
      { id: 'wolf_2', kind: 'wolf', x: -16.8, z: -15.4 },
      { id: 'wolf_3', kind: 'wolf', x: -12.4, z: -21.2 },
      // East Wolf Pack
      { id: 'wolf_4', kind: 'wolf', x: 13.5, z: -14.2 },
      { id: 'wolf_5', kind: 'wolf', x: 16.8, z: -15.4 },
      // South-West Patrol
      { id: 'wolf_6', kind: 'wolf', x: -17.5, z: -1.5 },
      // Sentinels & East Patrol (Black Orc Sentinels)
      { id: 'oni_1', kind: 'oni', x: -6.8, z: -18.5 },
      { id: 'oni_2', kind: 'oni', x: 6.8, z: -18.5 },
      { id: 'oni_3', kind: 'oni', x: 15.0, z: 10.5 },
      // Far-North Mini-Boss (Shadow Warlord)
      { id: 'boss_warlord', kind: 'boss', x: 0, z: -27.5 },
    ];

    defs.forEach((d) => {
      this.enemies.push(this.createEnemyEntity(d.id, d.kind, d.x, d.z, false));
    });
  }

  private spawnMetinDefenderWave(stone: MetinStoneEntity, count: number) {
    const liveCount = this.enemies.filter((e) => !e.dead).length;
    const budget = Math.max(0, Math.min(count, 14 - liveCount));
    if (budget <= 0) return;

    for (let i = 0; i < budget; i++) {
      const angle = (i / budget) * Math.PI * 2 + Math.random() * 0.6;
      const dist = 3.1 + Math.random() * 1.4;
      const sx = stone.pos.x + Math.cos(angle) * dist;
      const sz = stone.pos.z + Math.sin(angle) * dist;
      const kind: 'wolf' | 'oni' = i === 0 && budget >= 3 ? 'oni' : 'wolf';
      const entity = this.createEnemyEntity(
        `metin_wave_${this.waveSpawnSeq++}`,
        kind,
        sx,
        sz,
        true,
      );
      this.resolveWorldCollisions(entity.rig.root.position, entity.radius);
      this.enemies.push(entity);
      this.spawnBurstParticles(
        _vec3A.copy(entity.rig.root.position).setY(0.9),
        0x38bdf8,
        10,
        4.8,
        0.4,
      );
    }

    this.spawnGroundRing(stone.pos, 0x38bdf8, 5.8, 0.58);
    this.emitBanner('metinWaveBanner', 'cyan');
  }

  private setupLightingAndPostProcessing() {
    // Bright crisp daylight sky + warm grass/earth ground bounce
    const hemi = new THREE.HemisphereLight(0x8ec5fc, 0x5c7342, 0.95);
    this.scene.add(hemi);

    // Warm golden-hour directional sunlight casting soft real-time shadows
    this.moonLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.moonLight.position.set(22, 30, 18);
    this.moonLight.castShadow = !this.isSoftwareGl;
    const shadowSize = this.getShadowMapSize();
    this.moonLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.moonLight.shadow.camera.near = 2;
    this.moonLight.shadow.camera.far = 80;
    const d = 24;
    this.moonLight.shadow.camera.left = -d;
    this.moonLight.shadow.camera.right = d;
    this.moonLight.shadow.camera.top = d;
    this.moonLight.shadow.camera.bottom = -d;
    this.moonLight.shadow.radius = 3;
    this.moonLight.shadow.bias = -0.0005;
    this.moonLight.shadow.normalBias = 0.02;
    this.scene.add(this.moonLight);
    this.scene.add(this.moonLight.target);

    // Cool sky fill / rim light for strong armor & enemy silhouette separation
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.38);
    rimLight.position.set(-18, 14, -16);
    this.scene.add(rimLight);

    if (this.isSoftwareGl) {
      return; // Skip multi-pass EffectComposer on software WebGL for smooth responsiveness
    }

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // 1. Gentle Selective Bloom Composer (strict high threshold so ONLY +7/+8/+9 auras, Metin cores, and VFX bloom)
    this.bloomComposer = new EffectComposer(this.renderer);
    this.bloomComposer.renderToScreen = false;
    this.bloomComposer.addPass(new RenderPass(this.scene, this.camera));

    const bloomRes =
      this.quality === 'high'
        ? new THREE.Vector2(width, height)
        : new THREE.Vector2(Math.floor(width / 2), Math.floor(height / 2));
    this.bloomPass = new UnrealBloomPass(bloomRes, 0.22, 0.35, 0.9);
    this.bloomComposer.addPass(this.bloomPass);

    // 2. Final Composite Composer
    this.finalComposer = new EffectComposer(this.renderer);
    this.finalComposer.addPass(new RenderPass(this.scene, this.camera));

    this.mixPass = new ShaderPass(
      new THREE.ShaderMaterial({
        uniforms: {
          baseTexture: { value: null },
          bloomTexture: { value: this.bloomComposer.renderTarget2.texture },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D baseTexture;
          uniform sampler2D bloomTexture;
          varying vec2 vUv;
          void main() {
            gl_FragColor = texture2D(baseTexture, vUv) + vec4(1.0) * texture2D(bloomTexture, vUv);
          }
        `,
        defines: {},
      }),
      'baseTexture',
    );
    this.mixPass.needsSwap = true;
    this.finalComposer.addPass(this.mixPass);
    this.finalComposer.addPass(new OutputPass());
  }

  private getShadowMapSize(): number {
    if (this.quality === 'high') {
      return this.isMobileDevice ? 1024 : 2048;
    }
    return this.isMobileDevice ? 512 : 1024;
  }

  public setGraphicsQuality(quality: GraphicsQuality) {
    this.quality = quality;
    this.applyQualityPixelRatio();

    if (!this.isSoftwareGl && this.moonLight) {
      const size = this.getShadowMapSize();
      if (this.moonLight.shadow.mapSize.width !== size) {
        this.moonLight.shadow.mapSize.set(size, size);
        this.moonLight.shadow.map?.dispose();
        this.moonLight.shadow.map = null;
      }
      if (this.bloomPass) {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        this.bloomPass.resolution.set(
          quality === 'high' ? w : Math.floor(w / 2),
          quality === 'high' ? h : Math.floor(h / 2),
        );
      }
    }
  }

  public setMuted(muted: boolean) {
    this.audio.setMuted(muted);
  }

  public setWorldEntered(entered: boolean) {
    this.worldEntered = entered;
    if (entered) {
      this.audio.unlock();
    }
  }

  public setModalOpen(open: boolean) {
    this.modalOpen = open;
    if (open) {
      this.keys.clear();
      this.joyVec.x = 0;
      this.joyVec.y = 0;
    }
  }

  public setCombatBonuses(bonuses: CombatBonuses) {
    const prevMaxHp = this.maxHp;
    this.combatBonuses = bonuses;
    this.maxHp = this.baseMaxHp + bonuses.maxHp;
    if (this.maxHp > prevMaxHp) {
      this.hp = Math.min(this.maxHp, this.hp + (this.maxHp - prevMaxHp));
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
    }
    this.applyWeaponUpgradeAura(bonuses.weaponPlusLevel, bonuses.auraStyle);
  }

  private applyWeaponUpgradeAura(plusLevel: number, auraStyle?: CosmeticAuraId) {
    const { swordGlowMat, swordAuraMesh, swordAuraMat } = this.playerRig;
    const customAura = auraStyle && auraStyle !== 'tier_auto' ? COSMETIC_AURA_CATALOG[auraStyle] : null;

    if (plusLevel >= 9) {
      swordGlowMat.color.setHex(customAura ? customAura.colorHex : 0xfef08a);
      swordGlowMat.emissive.setHex(customAura ? customAura.emissiveHex : 0xfbbf24);
      swordGlowMat.emissiveIntensity = 3.0;
      swordAuraMesh.visible = true;
      swordAuraMat.color.setHex(customAura ? customAura.emissiveHex : 0xfbbf24);
      swordAuraMat.opacity = 0.38;
      swordAuraMesh.scale.set(1.24, 1.05, 1.24);
    } else if (plusLevel === 8) {
      swordGlowMat.color.setHex(customAura ? customAura.colorHex : 0xe9d5ff);
      swordGlowMat.emissive.setHex(customAura ? customAura.emissiveHex : 0xa855f7);
      swordGlowMat.emissiveIntensity = 2.3;
      swordAuraMesh.visible = true;
      swordAuraMat.color.setHex(customAura ? customAura.emissiveHex : 0xc084fc);
      swordAuraMat.opacity = 0.28;
      swordAuraMesh.scale.set(1.1, 1.02, 1.1);
    } else if (plusLevel === 7) {
      swordGlowMat.color.setHex(customAura ? customAura.colorHex : 0xbae6fd);
      swordGlowMat.emissive.setHex(customAura ? customAura.emissiveHex : 0x38bdf8);
      swordGlowMat.emissiveIntensity = 1.85;
      swordAuraMesh.visible = true;
      swordAuraMat.color.setHex(customAura ? customAura.emissiveHex : 0x38bdf8);
      swordAuraMat.opacity = 0.2;
      swordAuraMesh.scale.set(0.96, 1.0, 0.96);
    } else if (plusLevel >= 4) {
      swordGlowMat.color.setHex(customAura ? customAura.colorHex : 0xfdba74);
      swordGlowMat.emissive.setHex(customAura ? customAura.emissiveHex : 0xf97316);
      swordGlowMat.emissiveIntensity = 1.48 + (plusLevel - 4) * 0.1;
      swordAuraMesh.visible = Boolean(customAura);
      swordAuraMat.color.setHex(customAura ? customAura.emissiveHex : 0xf97316);
      swordAuraMat.opacity = customAura ? 0.12 : 0;
      swordAuraMesh.scale.set(0.86, 0.98, 0.86);
    } else {
      swordGlowMat.color.setHex(0xff6b3d);
      swordGlowMat.emissive.setHex(0xff451a);
      swordGlowMat.emissiveIntensity = 1.25 + plusLevel * 0.08;
      swordAuraMesh.visible = false;
      swordAuraMat.opacity = 0;
    }
  }

  /**
   * Optional GLTF/GLB hero replacement hook: loads an external character model,
   * normalizes height & grounding via Box3, wires AnimationMixer, and falls back
   * cleanly to the procedural Bladewarden WarriorRig if unavailable.
   */
  public async loadHeroGltfModel(url = '/models/bladewarden.glb'): Promise<boolean> {
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(url);
      if (this.disposed || !gltf?.scene) return false;

      if (this.gltfHeroRoot) {
        this.playerRig.root.remove(this.gltfHeroRoot);
      }
      this.gltfHeroMixer?.stopAllAction();
      this.gltfHeroMixer = null;

      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const targetHeight = 2.15;
      const scale = size.y > 0.01 ? targetHeight / size.y : 1;
      model.scale.setScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      model.position.set(-center.x, -scaledBox.min.y, -center.z);

      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });

      this.playerRig.bodyPivot.visible = false;
      this.playerRig.leftLegPivot.visible = false;
      this.playerRig.rightLegPivot.visible = false;
      this.playerRig.root.add(model);
      this.gltfHeroRoot = model;

      if (gltf.animations && gltf.animations.length > 0) {
        this.gltfHeroMixer = new THREE.AnimationMixer(model);
        this.gltfHeroMixer.clipAction(gltf.animations[0]).play();
      }
      return true;
    } catch {
      // Seamless fallback: keep the procedural Bladewarden rig active
      this.playerRig.bodyPivot.visible = true;
      this.playerRig.leftLegPivot.visible = true;
      this.playerRig.rightLegPivot.visible = true;
      return false;
    }
  }

  public resetProgress() {
    this.level = 1;
    this.xp = 0;
    this.maxXp = 150;
    this.stonesDestroyed = 0;
    this.enemiesDefeated = 0;
    this.baseMaxHp = 240;
    this.maxHp = 240 + this.combatBonuses.maxHp;
    this.hp = this.maxHp;
    this.maxMp = 120;
    this.mp = this.maxMp;
    this.deadRespawnTimer = 0;
    this.playerPos.set(0, 0, 3.2);
    this.playerYaw = Math.PI;
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.activeTarget = null;
    this.bossTelegraphGroup.visible = false;

    // Reset Metin stones & Boss/Enemies
    for (const stone of this.metinStones) {
      stone.dead = false;
      stone.hp = stone.maxHp;
      stone.wave70Spawned = false;
      stone.wave35Spawned = false;
      stone.periodicWaveTimer = 8.5;
      stone.rig.coreGroup.visible = true;
      stone.rig.skyBeam.visible = true;
      stone.rig.skyBeamOuter.visible = true;
      stone.rig.orbitShards.forEach((s) => (s.visible = true));
    }

    for (let idx = this.enemies.length - 1; idx >= 0; idx--) {
      const e = this.enemies[idx];
      if (e.isWaveSpawn) {
        this.scene.remove(e.rig.root);
        this.enemies.splice(idx, 1);
      } else {
        e.dead = false;
        e.hp = e.maxHp;
        e.isWindingUp = false;
        e.telegraphTimer = 0;
        e.aoeCooldown = e.kind === 'boss' ? 4.2 : undefined;
        e.rig.root.position.copy(e.homePos);
        e.rig.root.visible = true;
      }
    }
    this.syncHudImmediate();
  }

  public playForgeEffect(success: boolean) {
    this.audio.unlock();
    if (success) {
      this.audio.playUpgradeSuccess();
      this.spawnBurstParticles(
        _vec3A.set(-5.0, 1.2, 0.85),
        0xfbbf24,
        26,
        7.5,
        0.65,
      );
      this.spawnGroundRing(_vec3A.set(-4.8, 0, 0.9), 0xfbbf24, 3.6, 0.55);
    } else {
      this.audio.playUpgradeFail();
      this.spawnBurstParticles(
        _vec3A.set(-5.0, 1.1, 0.85),
        0x94a3b8,
        16,
        4.2,
        0.55,
      );
    }
  }

  private getLootPriorityScore(drop: LootDropEntity, distSq: number): number {
    let base = 10;
    if (drop.kind === 'equipment' && drop.item) {
      switch (drop.item.rarity) {
        case 'legendary':
          base = 60;
          break;
        case 'epic':
          base = 48;
          break;
        case 'rare':
          base = 36;
          break;
        case 'uncommon':
          base = 22;
          break;
        default:
          base = 12;
          break;
      }
      if (drop.item.slot === 'weapon') base += 8;
      if (drop.item.plusLevel > 0) base += 4;
    } else if (drop.kind === 'booster') {
      base = 32;
    } else if (drop.kind === 'upgrade_stone') {
      base = 20;
    }
    return base - Math.sqrt(distSq) * 3.0;
  }

  private findBestNearbyLootIndex(): number {
    let bestIdx = -1;
    let bestScore = -Infinity;
    const maxDistSq = 3.8 * 3.8;

    for (let i = 0; i < this.lootDrops.length; i++) {
      const drop = this.lootDrops[i];
      if (drop.kind === 'gold') continue;
      const dx = drop.pos.x - this.playerPos.x;
      const dz = drop.pos.z - this.playerPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < maxDistSq) {
        const score = this.getLootPriorityScore(drop, dSq);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
    }
    return bestIdx;
  }

  public collectNearestLoot(): boolean {
    if (!this.worldEntered) return false;
    const bestIdx = this.findBestNearbyLootIndex();
    if (bestIdx === -1) return false;
    return this.tryCollectLootAtIndex(bestIdx);
  }

  public openBlacksmithIfNear() {
    if (this.nearBlacksmith) {
      this.callbacks.onInteractBlacksmith();
    }
  }

  public setJoystickInput(x: number, y: number) {
    if (!this.worldEntered || this.modalOpen) {
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      return;
    }
    this.joyVec.x = x;
    this.joyVec.y = y;
  }

  public triggerAttack() {
    this.audio.unlock();
    if (!this.worldEntered || this.modalOpen || this.deadRespawnTimer > 0 || this.whirlwindTimer > 0) return;

    // Allow queueing or starting next combo hit slightly before current finishes
    if (this.attackAnimTimer > 0.11) return;

    if (this.hasPointerAim) {
      this.aimPlayerAtPointer();
    } else {
      this.autoFaceNearestTarget(6.5);
    }

    this.comboStep = this.comboResetTimer > 0 ? (this.comboStep % 3) + 1 : 1;
    this.attackAnimDuration = this.comboStep === 3 ? 0.36 : 0.25;
    this.attackAnimTimer = this.attackAnimDuration;
    this.comboResetTimer = 0.85;
    this.attackHitDone = false;

    this.audio.playSwing(this.comboStep);
    this.spawnSlashArc(this.comboStep);
  }

  public triggerDash() {
    this.audio.unlock();
    if (!this.worldEntered || this.modalOpen || this.deadRespawnTimer > 0 || this.dashCd > 0 || this.dashTimer > 0) return;

    this.dashCd = this.dashCdMax;
    this.dashTimer = 0.18;

    const move = this.computeMoveVector();
    if (move.lengthSq() > 0.01) {
      this.dashDir.copy(move).normalize();
      this.playerYaw = Math.atan2(this.dashDir.x, this.dashDir.z);
    } else {
      this.dashDir.set(Math.sin(this.playerYaw), 0, Math.cos(this.playerYaw));
    }

    this.audio.playDash();
    this.spawnBurstParticles(
      _vec3A.copy(this.playerPos).setY(0.45),
      0xf59e0b,
      10,
      3.8,
      0.35,
    );
  }

  public triggerWhirlwind() {
    this.audio.unlock();
    if (!this.worldEntered || this.modalOpen || this.deadRespawnTimer > 0 || this.whirlwindCd > 0) return;
    const mpCost = 18;
    if (this.mp < mpCost) {
      this.emitBanner('notEnoughMp', 'cyan');
      return;
    }

    this.mp -= mpCost;
    this.whirlwindCd = this.whirlwindCdMax;
    this.whirlwindTimer = 0.48;
    this.whirlwindTicks = 0;

    this.audio.playWhirlwind();
    this.spawnGroundRing(this.playerPos, 0xf97316, 4.8, 0.48);
    this.cameraShake = Math.max(this.cameraShake, 0.2);
  }

  public triggerSpiritBurst() {
    this.audio.unlock();
    if (!this.worldEntered || this.modalOpen || this.deadRespawnTimer > 0 || this.spiritBurstCd > 0) return;
    const mpCost = 26;
    if (this.mp < mpCost) {
      this.emitBanner('notEnoughMp', 'cyan');
      return;
    }

    this.mp -= mpCost;
    this.spiritBurstCd = this.spiritBurstCdMax;
    this.spiritBurstAnimTimer = 0.35;

    this.audio.playSpiritBurst();
    this.spawnGroundRing(this.playerPos, 0x38bdf8, 6.0, 0.58);
    this.spawnGroundRing(this.playerPos, 0xfbbf24, 4.2, 0.42);
    this.spawnBurstParticles(
      _vec3A.copy(this.playerPos).setY(1.0),
      0x38bdf8,
      28,
      9.2,
      0.58,
    );
    this.cameraShake = Math.max(this.cameraShake, 0.34);

    // Wide AoE Spirit Damage around player
    this.applyAoEDamage(this.playerPos, 5.8, 62 + this.level * 10, 10.0, 'spirit');
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('orientationchange', this.onOrientationChange);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: true });
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.onResize();
      });
      this.resizeObserver.observe(this.container);
    }
  }

  private unbindEvents() {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onOrientationChange);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.removeEventListener('wheel', this.onWheel);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    clearTimeout(this.orientationTimeoutId);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  private applyCameraProjection(width: number, height: number) {
    const aspect = Math.max(0.3, width / Math.max(1, height));
    this.camera.aspect = aspect;
    // Widen vertical FOV gently on tall portrait viewports so side threats remain visible
    this.camera.fov =
      aspect < 1 ? THREE.MathUtils.clamp(46 / Math.pow(aspect, 0.36), 46, 66) : 46;
    this.camera.updateProjectionMatrix();
  }

  private onOrientationChange = () => {
    this.onResize();
    clearTimeout(this.orientationTimeoutId);
    this.orientationTimeoutId = window.setTimeout(() => {
      this.onResize();
    }, 90);
  };

  private onResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) return;

    this.applyCameraProjection(width, height);

    this.renderer.setSize(width, height);
    this.applyQualityPixelRatio();

    if (this.bloomComposer && this.finalComposer && this.bloomPass) {
      this.bloomComposer.setSize(width, height);
      this.finalComposer.setSize(width, height);
      this.bloomPass.resolution.set(
        this.quality === 'high' ? width : Math.floor(width / 2),
        this.quality === 'high' ? height : Math.floor(height / 2),
      );
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.worldEntered) return;
    const code = e.code;

    if (code === 'KeyI') {
      this.callbacks.onToggleInventoryKey();
      return;
    }
    if (code === 'KeyE') {
      if (this.modalOpen) return;
      const picked = this.collectNearestLoot();
      if (!picked && this.nearBlacksmith) {
        this.callbacks.onInteractBlacksmith();
      }
      return;
    }

    if (this.modalOpen) return;
    this.keys.add(code);
    if (code === 'Space') {
      e.preventDefault();
      this.triggerDash();
    } else if (code === 'Digit1' || code === 'Numpad1') {
      this.triggerWhirlwind();
    } else if (code === 'Digit2' || code === 'Numpad2') {
      this.triggerSpiritBurst();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.hasPointerAim = true;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (!this.worldEntered || this.modalOpen) return;
    if (e.button !== 0 && e.pointerType !== 'touch') return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    if (e.pointerType !== 'touch') {
      this.hasPointerAim = true;
    }

    // Raycast click against ground-level Loot Drops & Blacksmith NPC
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    if (this.raycaster.ray.intersectPlane(this.groundPlane, _vec3A)) {
      // 1. Check clicked loot drop within player pickup radius (5.0)
      for (let i = 0; i < this.lootDrops.length; i++) {
        const drop = this.lootDrops[i];
        const clickDist = Math.hypot(_vec3A.x - drop.pos.x, _vec3A.z - drop.pos.z);
        const playerDist = Math.hypot(this.playerPos.x - drop.pos.x, this.playerPos.z - drop.pos.z);
        if (clickDist < 1.35 && playerDist < 5.0) {
          this.tryCollectLootAtIndex(i);
          return;
        }
      }

      // 2. Check clicked Blacksmith NPC within interaction range (6.5)
      const clickNpcDist = Math.hypot(
        _vec3A.x - this.blacksmithPos.x,
        _vec3A.z - this.blacksmithPos.z,
      );
      const playerNpcDist = Math.hypot(
        this.playerPos.x - this.blacksmithPos.x,
        this.playerPos.z - this.blacksmithPos.z,
      );
      if (clickNpcDist < 1.5 && playerNpcDist < 6.5) {
        this.callbacks.onInteractBlacksmith();
        return;
      }
    }

    if (e.pointerType !== 'touch') {
      this.triggerAttack();
    }
  };

  private onWheel = (e: WheelEvent) => {
    this.targetCameraZoom = THREE.MathUtils.clamp(
      this.targetCameraZoom + e.deltaY * 0.0008,
      0.62,
      1.55,
    );
  };

  private aimPlayerAtPointer() {
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    if (this.raycaster.ray.intersectPlane(this.groundPlane, _vec3A)) {
      const dx = _vec3A.x - this.playerPos.x;
      const dz = _vec3A.z - this.playerPos.z;
      if (dx * dx + dz * dz > 0.04) {
        this.playerYaw = Math.atan2(dx, dz);
      }
    }
  }

  private autoFaceNearestTarget(maxRange: number) {
    let bestDistSq = maxRange * maxRange;
    let targetX = 0;
    let targetZ = 0;
    let found = false;

    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dx = enemy.rig.root.position.x - this.playerPos.x;
      const dz = enemy.rig.root.position.z - this.playerPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        targetX = dx;
        targetZ = dz;
        found = true;
      }
    }

    for (const stone of this.metinStones) {
      if (stone.dead) continue;
      const dx = stone.pos.x - this.playerPos.x;
      const dz = stone.pos.z - this.playerPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        targetX = dx;
        targetZ = dz;
        found = true;
      }
    }

    if (found) {
      this.playerYaw = Math.atan2(targetX, targetZ);
    }
  }

  private computeMoveVector(): THREE.Vector3 {
    let ix = this.joyVec.x;
    let iz = this.joyVec.y;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;

    _moveDir.set(ix, 0, iz);
    if (_moveDir.lengthSq() > 1) _moveDir.normalize();
    return _moveDir;
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      this.updateGame(dt, elapsed);
      this.renderFrame();

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private darkenNonBloomed = (obj: THREE.Object3D) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && !BLOOM_LAYER_MASK.test(mesh.layers)) {
      this.materialCache.set(mesh.uuid, mesh.material);
      mesh.material = DARK_MATERIAL;
    }
  };

  private restoreMaterial = (obj: THREE.Object3D) => {
    const mesh = obj as THREE.Mesh;
    const cached = this.materialCache.get(mesh.uuid);
    if (cached) {
      mesh.material = cached;
      this.materialCache.delete(mesh.uuid);
    }
  };

  private renderFrame() {
    if (this.isSoftwareGl || !this.bloomComposer || !this.finalComposer) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // Selective bloom pass: darken non-glowing geometry & hide background/fog
    this.savedBg = this.scene.background;
    this.savedFog = this.scene.fog;
    this.scene.background = _dummyColor.setHex(0x000000);
    this.scene.fog = null;

    this.scene.traverse(this.darkenNonBloomed);
    this.bloomComposer.render();
    this.scene.traverse(this.restoreMaterial);

    this.scene.background = this.savedBg;
    this.scene.fog = this.savedFog;

    this.finalComposer.render();
  }

  private updateGame(dt: number, elapsed: number) {
    if (!this.worldEntered) {
      // Animate live sunlit Eastern village behind the Character Select overlay
      this.updateSpiritStone(dt, elapsed);
      this.updateEnvironmentLights(elapsed);
      this.updateCamera(dt);
      return;
    }

    // Cooldowns & timers
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.whirlwindCd = Math.max(0, this.whirlwindCd - dt);
    this.spiritBurstCd = Math.max(0, this.spiritBurstCd - dt);
    this.comboResetTimer = Math.max(0, this.comboResetTimer - dt);
    this.targetDecayTimer = Math.max(0, this.targetDecayTimer - dt);
    if (this.targetDecayTimer <= 0) {
      this.activeTarget = null;
    }

    // Respawn handling if player fell
    if (this.deadRespawnTimer > 0) {
      this.deadRespawnTimer -= dt;
      if (this.deadRespawnTimer <= 0) {
        this.hp = this.maxHp;
        this.mp = this.maxMp;
        this.playerPos.set(0, 0, 3.2);
        this.playerRig.root.position.copy(this.playerPos);
      }
    }

    const inSafeZone = this.playerPos.length() < SAFE_ZONE_RADIUS;
    this.nearBlacksmith =
      Math.hypot(
        this.playerPos.x - this.blacksmithPos.x,
        this.playerPos.z - this.blacksmithPos.z,
      ) < 4.2;

    // Passive HP & MP regeneration (boosted inside Lantern Square)
    if (this.deadRespawnTimer <= 0) {
      const hpRegen = inSafeZone ? 14 : 2.2;
      const mpRegen = inSafeZone ? 16 : 4.5;
      this.hp = Math.min(this.maxHp, this.hp + hpRegen * dt);
      this.mp = Math.min(this.maxMp, this.mp + mpRegen * dt);
    }

    if (!this.modalOpen) {
      this.updatePlayerMovementAndCombat(dt, elapsed);
      this.updateEnemies(dt, elapsed);
    }
    this.updateSpiritStone(dt, elapsed);
    this.updateEnvironmentLights(elapsed);
    this.updateLootDrops(dt, elapsed);
    this.updateParticlesAndVfxs(dt);
    this.updateCamera(dt);

    // Sync HUD at ~15Hz for crisp React UI without excess re-renders
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.065) {
      this.hudSyncAccum = 0;
      this.syncHudImmediate();
    }
  }

  private updatePlayerMovementAndCombat(dt: number, elapsed: number) {
    if (this.gltfHeroMixer) {
      this.gltfHeroMixer.update(dt);
    }
    if (this.deadRespawnTimer > 0) return;

    const move = this.computeMoveVector();
    const isMoving = move.lengthSq() > 0.01;

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      const dashSpeed = 24;
      this.playerPos.x += this.dashDir.x * dashSpeed * dt;
      this.playerPos.z += this.dashDir.z * dashSpeed * dt;
    } else if (isMoving) {
      const moveSpeed = this.attackAnimTimer > 0 ? 3.8 : 7.2;
      this.playerPos.x += move.x * moveSpeed * dt;
      this.playerPos.z += move.z * moveSpeed * dt;

      if (this.attackAnimTimer <= 0) {
        const desiredYaw = Math.atan2(move.x, move.z);
        this.playerYaw = this.lerpAngle(this.playerYaw, desiredYaw, Math.min(1, dt * 14));
      }
    }

    this.resolveWorldCollisions(this.playerPos, 0.55);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;

    // 3-Hit Combo Sword Attack Hit-Window (Anticipation -> Explosive Swing -> Follow-Through)
    if (this.attackAnimTimer > 0) {
      this.attackAnimTimer -= dt;
      const progress = 1 - Math.max(0, this.attackAnimTimer) / this.attackAnimDuration;

      if (!this.attackHitDone && progress >= 0.36) {
        this.attackHitDone = true;
        this.executeSwordComboHit(this.comboStep);
      }

      if (this.comboStep === 1) {
        // Horizontal Forehand Cleave with torso coil anticipation
        const coil =
          progress < 0.22
            ? THREE.MathUtils.lerp(0, -0.68, progress / 0.22)
            : THREE.MathUtils.lerp(-0.68, 0.85, Math.min(1, (progress - 0.22) / 0.52));
        const swingPower = Math.sin(Math.min(1, Math.max(0, (progress - 0.12) / 0.72)) * Math.PI);
        this.playerRig.bodyPivot.rotation.y = coil;
        this.playerRig.bodyPivot.rotation.x = 0.16 * swingPower;
        this.playerRig.torsoPivot.rotation.y = coil * 0.28;
        this.playerRig.headPivot.rotation.y = -coil * 0.55;
        this.playerRig.rightArmPivot.rotation.set(
          -1.22 * swingPower - 0.2,
          -0.65 + progress * 1.85,
          -0.82,
        );
        this.playerRig.leftArmPivot.rotation.set(0.35 * swingPower, -0.3, 0.32);
        this.playerRig.swordPivot.rotation.set(Math.PI / 2 - 0.1, 0, -0.25 * swingPower);
      } else if (this.comboStep === 2) {
        // Backhand Diagonal Rip
        const coil =
          progress < 0.2
            ? THREE.MathUtils.lerp(0.25, 0.78, progress / 0.2)
            : THREE.MathUtils.lerp(0.78, -0.82, Math.min(1, (progress - 0.2) / 0.55));
        const swingPower = Math.sin(Math.min(1, Math.max(0, (progress - 0.1) / 0.75)) * Math.PI);
        this.playerRig.bodyPivot.rotation.y = coil;
        this.playerRig.bodyPivot.rotation.x = 0.14 * swingPower;
        this.playerRig.torsoPivot.rotation.y = coil * 0.25;
        this.playerRig.headPivot.rotation.y = -coil * 0.55;
        this.playerRig.rightArmPivot.rotation.set(
          -1.15 * swingPower - 0.15,
          1.25 - progress * 2.05,
          0.65,
        );
        this.playerRig.leftArmPivot.rotation.set(-0.25 * swingPower, 0.35, 0.28);
        this.playerRig.swordPivot.rotation.set(Math.PI / 2 - 0.05, 0, 0.32 * swingPower);
      } else {
        // Combo 3: Heavy Two-Handed Overhead Windup -> Crashing Slam -> Follow-Through
        if (progress < 0.28) {
          const w = progress / 0.28;
          this.playerRig.bodyPivot.rotation.x = THREE.MathUtils.lerp(0.05, -0.24, w);
          this.playerRig.bodyPivot.rotation.y = THREE.MathUtils.lerp(0, -0.25, w);
          this.playerRig.torsoPivot.rotation.y = 0;
          this.playerRig.headPivot.rotation.y = 0.15 * w;
          this.playerRig.rightArmPivot.rotation.set(THREE.MathUtils.lerp(-0.4, -2.55, w), 0.15, 0.12);
          this.playerRig.leftArmPivot.rotation.set(THREE.MathUtils.lerp(0.1, -2.1, w), -0.35, -0.22);
          this.playerRig.bodyPivot.position.y = 1.0 + 0.14 * w;
        } else {
          const s = Math.min(1, (progress - 0.28) / 0.44);
          const settle = Math.max(0, (progress - 0.72) / 0.28);
          this.playerRig.bodyPivot.rotation.x = THREE.MathUtils.lerp(-0.24, 0.36, s) - settle * 0.12;
          this.playerRig.bodyPivot.rotation.y = THREE.MathUtils.lerp(-0.25, 0.28, s);
          this.playerRig.torsoPivot.rotation.y = 0.15 * s;
          this.playerRig.headPivot.rotation.y = -0.2 * s;
          this.playerRig.rightArmPivot.rotation.set(THREE.MathUtils.lerp(-2.55, 0.72, s), 0, -0.08);
          this.playerRig.leftArmPivot.rotation.set(THREE.MathUtils.lerp(-2.1, 0.35, s), -0.2, 0.18);
          this.playerRig.bodyPivot.position.y = 1.0 + (1 - s) * 0.12;
        }
        this.playerRig.swordPivot.rotation.set(Math.PI / 2 - 0.16, 0, 0);
      }
    } else if (this.whirlwindTimer > 0) {
      this.whirlwindTimer -= dt;
      this.playerRig.bodyPivot.rotation.y += dt * 23;
      this.playerRig.bodyPivot.rotation.x = 0.14;
      this.playerRig.torsoPivot.rotation.y = 0;
      this.playerRig.headPivot.rotation.y = 0;
      this.playerRig.rightArmPivot.rotation.set(-0.32, 0, -1.35);
      this.playerRig.leftArmPivot.rotation.set(-0.32, 0, 1.35);
      this.playerRig.swordPivot.rotation.set(Math.PI / 2 - 0.08, 0, 0);

      const expectedTicks = this.whirlwindTimer < 0.24 ? 2 : 1;
      if (this.whirlwindTicks < expectedTicks) {
        this.whirlwindTicks = expectedTicks;
        this.applyAoEDamage(
          this.playerPos,
          4.65,
          34 + this.level * 6 + Math.round(this.combatBonuses.attack * 0.9),
          6.0,
          'physical',
        );
      }
    } else {
      // Smoothly return torso/arms to heroic battle-ready idle or athletic run posture
      const stride = isMoving ? Math.sin(elapsed * 13) : 0;
      const idleBreath = Math.sin(elapsed * 2.4);

      this.playerRig.bodyPivot.rotation.y = THREE.MathUtils.damp(
        this.playerRig.bodyPivot.rotation.y,
        isMoving ? -stride * 0.16 : -0.18, // Slight heroic 3/4 guard stance when idle
        12,
        dt,
      );
      this.playerRig.bodyPivot.rotation.x = THREE.MathUtils.damp(
        this.playerRig.bodyPivot.rotation.x,
        isMoving ? 0.18 : 0.04,
        12,
        dt,
      );
      this.playerRig.torsoPivot.rotation.y = THREE.MathUtils.damp(
        this.playerRig.torsoPivot.rotation.y,
        isMoving ? -stride * 0.1 : 0,
        12,
        dt,
      );
      this.playerRig.headPivot.rotation.y = THREE.MathUtils.damp(
        this.playerRig.headPivot.rotation.y,
        isMoving ? stride * 0.14 : 0.14,
        10,
        dt,
      );

      this.playerRig.leftLegPivot.rotation.x = stride * 0.72;
      this.playerRig.rightLegPivot.rotation.x = -stride * 0.72;
      this.playerRig.rightArmPivot.rotation.set(
        isMoving ? 0.28 - stride * 0.42 : -0.25 + idleBreath * 0.03,
        isMoving ? -0.15 : -0.12,
        isMoving ? -0.26 : -0.22,
      );
      this.playerRig.leftArmPivot.rotation.set(
        isMoving ? stride * 0.48 : -0.14 - idleBreath * 0.02,
        0,
        0.24,
      );
      this.playerRig.swordPivot.rotation.set(
        isMoving ? Math.PI / 2 - 0.55 : Math.PI / 2 - 0.22,
        0,
        0,
      );
      this.playerRig.bodyPivot.position.y =
        1.0 + (isMoving ? Math.abs(stride) * 0.06 : idleBreath * 0.025);
    }

    // Multi-Segment Flowing Cape Wave Propagation
    const movingOrDashing = isMoving || this.dashTimer > 0;
    const waveSpeed = movingOrDashing ? 13 : 3.8;
    const capeBase = this.dashTimer > 0 ? 0.92 : isMoving ? 0.58 : 0.14;
    const waveA = Math.sin(elapsed * waveSpeed) * (movingOrDashing ? 0.18 : 0.045);
    const waveB = Math.sin(elapsed * waveSpeed - 0.85) * (movingOrDashing ? 0.24 : 0.06);
    const waveC = Math.sin(elapsed * waveSpeed - 1.7) * (movingOrDashing ? 0.3 : 0.08);

    this.playerRig.capePivot.rotation.x = THREE.MathUtils.damp(
      this.playerRig.capePivot.rotation.x,
      capeBase + waveA,
      10,
      dt,
    );
    this.playerRig.capeMidPivot.rotation.x = THREE.MathUtils.damp(
      this.playerRig.capeMidPivot.rotation.x,
      (movingOrDashing ? 0.16 : 0.05) + waveB,
      10,
      dt,
    );
    this.playerRig.capeTipPivot.rotation.x = THREE.MathUtils.damp(
      this.playerRig.capeTipPivot.rotation.x,
      (movingOrDashing ? 0.14 : 0.04) + waveC,
      10,
      dt,
    );

    if (this.spiritBurstAnimTimer > 0) {
      this.spiritBurstAnimTimer -= dt;
      this.playerRig.leftArmPivot.rotation.set(-1.6, 0, 0.4);
      this.playerRig.rightArmPivot.rotation.set(-1.6, 0, -0.4);
    }
  }

  private executeSwordComboHit(step: number) {
    const reach = step === 3 ? 3.45 : 2.95;
    const minCos = step === 3 ? 0.05 : -0.1; // wide frontal arc
    const baseDmg = step === 3 ? 40 : step === 2 ? 25 : 20;
    const scaledBase = baseDmg + (this.level - 1) * 5 + this.combatBonuses.attack;
    const critChance = Math.min(
      0.85,
      (step === 3 ? 0.36 : 0.15) + this.combatBonuses.critChance / 100,
    );
    const knockbackForce = step === 3 ? 10.5 : 5.2;

    const fwdX = Math.sin(this.playerYaw);
    const fwdZ = Math.cos(this.playerYaw);
    let landedAny = false;

    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dx = enemy.rig.root.position.x - this.playerPos.x;
      const dz = enemy.rig.root.position.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= reach + enemy.radius) {
        const invDist = dist > 0.001 ? 1 / dist : 1;
        const dot = dx * invDist * fwdX + dz * invDist * fwdZ;
        if (dot >= minCos || dist < 1.35) {
          const isCrit = Math.random() < critChance;
          const dmg = Math.round(scaledBase * (0.9 + Math.random() * 0.22) * (isCrit ? 1.75 : 1));
          this.damageEnemy(enemy, dmg, isCrit, dx * invDist, dz * invDist, knockbackForce, 'physical');
          landedAny = true;
        }
      }
    }

    // Check Metin Stones hit
    for (const stone of this.metinStones) {
      if (stone.dead) continue;
      const dx = stone.pos.x - this.playerPos.x;
      const dz = stone.pos.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= reach + 1.85) {
        const invDist = dist > 0.001 ? 1 / dist : 1;
        const dot = dx * invDist * fwdX + dz * invDist * fwdZ;
        if (dot >= minCos || dist < 2.3) {
          const isCrit = Math.random() < critChance;
          const dmg = Math.round(scaledBase * (0.92 + Math.random() * 0.2) * (isCrit ? 1.75 : 1));
          this.damageSpiritStone(stone, dmg, isCrit, 'physical');
          landedAny = true;
        }
      }
    }

    if (landedAny && step === 3) {
      this.cameraShake = Math.max(this.cameraShake, 0.22);
    }
  }

  private applyAoEDamage(
    center: THREE.Vector3,
    radius: number,
    baseDmg: number,
    knockback: number,
    kind: 'physical' | 'spirit',
  ) {
    const effectiveBase = baseDmg + Math.round(this.combatBonuses.attack * 0.9);
    const critChance = Math.min(0.85, 0.22 + this.combatBonuses.critChance / 100);

    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dx = enemy.rig.root.position.x - center.x;
      const dz = enemy.rig.root.position.z - center.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= radius + enemy.radius) {
        const invDist = dist > 0.001 ? 1 / dist : 1;
        const isCrit = Math.random() < critChance;
        const dmg = Math.round(effectiveBase * (0.9 + Math.random() * 0.22) * (isCrit ? 1.65 : 1));
        this.damageEnemy(enemy, dmg, isCrit, dx * invDist, dz * invDist, knockback, kind);
      }
    }

    for (const stone of this.metinStones) {
      if (stone.dead) continue;
      const dist = Math.hypot(stone.pos.x - center.x, stone.pos.z - center.z);
      if (dist <= radius + 1.85) {
        const isCrit = Math.random() < critChance;
        const dmg = Math.round(effectiveBase * (0.9 + Math.random() * 0.22) * (isCrit ? 1.65 : 1));
        this.damageSpiritStone(stone, dmg, isCrit, kind);
      }
    }
  }

  private damageEnemy(
    enemy: EnemyEntity,
    amount: number,
    isCrit: boolean,
    dirX: number,
    dirZ: number,
    knockback: number,
    kind: 'physical' | 'spirit',
  ) {
    enemy.hp = Math.max(0, enemy.hp - amount);
    enemy.hitFlashTimer = 0.14;
    const kbScale = enemy.kind === 'boss' ? 0.25 : 1;
    enemy.knockbackVel.set(dirX * knockback * kbScale, 0, dirZ * knockback * kbScale);

    this.activeTarget = {
      id: enemy.id,
      nameKey: enemy.nameKey,
      hp: enemy.hp,
      maxHp: enemy.maxHp,
      isBoss: enemy.kind === 'boss',
    };
    this.targetDecayTimer = 5.0;

    this.audio.playHit(isCrit, false);
    this.emitDamageNumber(
      _vec3A.copy(enemy.rig.root.position).setY(enemy.kind === 'boss' ? 2.4 : 1.65),
      amount,
      isCrit,
      kind,
    );

    this.spawnBurstParticles(
      _vec3A.copy(enemy.rig.root.position).setY(enemy.kind === 'boss' ? 1.5 : 1.0),
      kind === 'spirit' ? 0x38bdf8 : isCrit ? 0xfbbf24 : 0xff6b3d,
      isCrit ? 14 : 9,
      6.5,
      0.38,
    );

    if (enemy.hp <= 0) {
      enemy.dead = true;
      enemy.respawnTimer = enemy.kind === 'boss' ? 22.0 : 9.5;
      enemy.telegraphTimer = 0;
      if (enemy.kind === 'boss') {
        this.bossTelegraphGroup.visible = false;
        this.emitBanner('bossDefeatedBanner', 'gold');
        this.audio.playChime(true);
        this.cameraShake = 0.45;
      }
      enemy.rig.root.visible = false;
      this.enemiesDefeated += 1;
      this.grantXp(enemy.xpReward);
      this.spawnMonsterLoot(enemy.kind, enemy.rig.root.position);
      this.spawnBurstParticles(
        _vec3A.copy(enemy.rig.root.position).setY(1.1),
        enemy.kind === 'boss' ? 0xfbbf24 : 0xbe123c,
        enemy.kind === 'boss' ? 28 : 16,
        enemy.kind === 'boss' ? 8.5 : 5.5,
        0.6,
      );
    }
  }

  private damageSpiritStone(
    stone: MetinStoneEntity,
    amount: number,
    isCrit: boolean,
    kind: 'physical' | 'spirit',
  ) {
    stone.hp = Math.max(0, stone.hp - amount);
    stone.shakeTimer = 0.18;

    this.activeTarget = {
      id: stone.id,
      nameKey: 'spiritStoneName',
      hp: stone.hp,
      maxHp: stone.maxHp,
      isBoss: true,
    };
    this.targetDecayTimer = 6.0;

    this.audio.playHit(isCrit, true);
    this.emitDamageNumber(
      _vec3A.copy(stone.pos).setY(3.1),
      amount,
      isCrit,
      kind,
    );

    this.spawnBurstParticles(
      _vec3A.copy(stone.pos).setY(1.6),
      isCrit ? 0xfbbf24 : 0x38bdf8,
      isCrit ? 15 : 10,
      7.2,
      0.42,
    );

    const hpRatio = stone.hp / stone.maxHp;
    if (stone.hp > 0 && !stone.wave70Spawned && hpRatio <= 0.72) {
      stone.wave70Spawned = true;
      this.spawnMetinDefenderWave(stone, 2);
    }
    if (stone.hp > 0 && !stone.wave35Spawned && hpRatio <= 0.36) {
      stone.wave35Spawned = true;
      this.spawnMetinDefenderWave(stone, 3);
    }

    if (stone.hp <= 0) {
      stone.dead = true;
      stone.respawnTimer = 14.0;
      stone.rig.coreGroup.visible = false;
      stone.rig.skyBeam.visible = false;
      stone.rig.skyBeamOuter.visible = false;
      stone.rig.orbitShards.forEach((s) => (s.visible = false));
      stone.rig.light.intensity = 1.5;

      this.stonesDestroyed += 1;
      this.cameraShake = 0.45;
      this.audio.playMetinShatter();
      this.emitBanner('stoneShatteredBanner', 'cyan');
      this.spawnGroundRing(stone.pos, 0x38bdf8, 6.8, 0.7);
      this.spawnBurstParticles(
        _vec3A.copy(stone.pos).setY(1.8),
        0x38bdf8,
        36,
        11.0,
        0.85,
      );
      this.spawnMonsterLoot('stone', stone.pos);
      this.grantXp(185);
    }
  }

  private grantXp(amount: number) {
    this.xp += amount;
    while (this.xp >= this.maxXp) {
      this.xp -= this.maxXp;
      this.level += 1;
      this.maxXp = Math.round(this.maxXp * 1.45);
      this.baseMaxHp += 35;
      this.maxHp = this.baseMaxHp + this.combatBonuses.maxHp;
      this.maxMp += 15;
      this.hp = this.maxHp;
      this.mp = this.maxMp;
      this.audio.playChime(true);
      this.emitBanner('levelUpBanner', 'gold');
      this.spawnGroundRing(this.playerPos, 0xfbbf24, 4.4, 0.65);
      this.spawnBurstParticles(
        _vec3A.copy(this.playerPos).setY(1.2),
        0xfbbf24,
        24,
        7.5,
        0.65,
      );
    }
  }

  private updateEnemies(dt: number, elapsed: number) {
    for (let idx = this.enemies.length - 1; idx >= 0; idx--) {
      const enemy = this.enemies[idx];
      if (enemy.dead) {
        if (enemy.isWaveSpawn) {
          this.scene.remove(enemy.rig.root);
          enemy.rig.root.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.geometry?.dispose();
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach((m) => m.dispose());
              } else {
                mesh.material?.dispose();
              }
            }
          });
          this.enemies.splice(idx, 1);
          continue;
        }
        enemy.respawnTimer -= dt;
        if (enemy.respawnTimer <= 0) {
          enemy.dead = false;
          enemy.hp = enemy.maxHp;
          enemy.rig.root.position.copy(enemy.homePos);
          enemy.rig.root.visible = true;
          enemy.knockbackVel.set(0, 0, 0);
          enemy.telegraphTimer = 0;
          if (enemy.kind === 'boss') {
            enemy.aoeCooldown = 4.2;
          }
        }
        continue;
      }

      // Hit flash decay
      if (enemy.hitFlashTimer > 0) {
        enemy.hitFlashTimer -= dt;
        const flashIntensity = enemy.hitFlashTimer > 0 ? 0.85 : 0;
        enemy.rig.hitFlashMeshes.forEach((m) => {
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.emissive.setHex(flashIntensity > 0 ? 0xff453a : 0x000000);
          mat.emissiveIntensity = flashIntensity;
        });
      }

      // Knockback physics
      if (enemy.knockbackVel.lengthSq() > 0.04) {
        enemy.rig.root.position.x += enemy.knockbackVel.x * dt;
        enemy.rig.root.position.z += enemy.knockbackVel.z * dt;
        enemy.knockbackVel.multiplyScalar(Math.exp(-10 * dt));
      }

      enemy.attackTimer = Math.max(0, enemy.attackTimer - dt);
      if (enemy.aoeCooldown !== undefined && enemy.aoeCooldown > 0) {
        enemy.aoeCooldown = Math.max(0, enemy.aoeCooldown - dt);
      }

      const pos = enemy.rig.root.position;
      const distToPlayer = Math.hypot(
        this.playerPos.x - pos.x,
        this.playerPos.z - pos.z,
      );
      const playerInSafeZone = this.playerPos.length() < SAFE_ZONE_RADIUS;

      let moving = false;

      if (enemy.kind === 'boss' && enemy.telegraphTimer && enemy.telegraphTimer > 0) {
        enemy.telegraphTimer -= dt;
        const progress = THREE.MathUtils.clamp(1 - enemy.telegraphTimer / 1.25, 0.08, 1);
        this.bossTelegraphFill.scale.setScalar(progress);

        if (enemy.telegraphPos) {
          const angleToSlam = Math.atan2(
            enemy.telegraphPos.x - pos.x,
            enemy.telegraphPos.z - pos.z,
          );
          enemy.rig.root.rotation.y = this.lerpAngle(enemy.rig.root.rotation.y, angleToSlam, dt * 12);
        }

        if (enemy.rig.weaponPivot) {
          enemy.rig.weaponPivot.rotation.x = -2.2;
        }
        if (enemy.rig.leftArmPivot) {
          enemy.rig.leftArmPivot.rotation.x = -1.6;
        }
        if (enemy.rig.torsoPivot) {
          enemy.rig.torsoPivot.rotation.x = -0.18;
        }

        if (enemy.telegraphTimer <= 0) {
          enemy.telegraphTimer = 0;
          this.bossTelegraphGroup.visible = false;
          this.audio.playBossSlam();
          this.cameraShake = Math.max(this.cameraShake, 0.42);

          const slamPos = enemy.telegraphPos ?? pos;
          this.spawnGroundRing(slamPos, 0xf43f5e, 4.7, 0.55);
          this.spawnBurstParticles(
            _vec3A.copy(slamPos).setY(0.8),
            0xf43f5e,
            26,
            9.5,
            0.6,
          );

          if (enemy.rig.weaponPivot) {
            enemy.rig.weaponPivot.rotation.x = 0.72;
          }
          if (enemy.rig.torsoPivot) {
            enemy.rig.torsoPivot.rotation.x = 0.42;
          }

          if (!playerInSafeZone && this.deadRespawnTimer <= 0) {
            const distToSlam = Math.hypot(
              this.playerPos.x - slamPos.x,
              this.playerPos.z - slamPos.z,
            );
            if (distToSlam <= 4.65) {
              this.applyDamageToPlayer(44);
            }
          }
        }
      } else if (enemy.isWindingUp) {
        enemy.windupTimer -= dt;
        const angleToPlayer = Math.atan2(
          this.playerPos.x - pos.x,
          this.playerPos.z - pos.z,
        );
        enemy.rig.root.rotation.y = this.lerpAngle(enemy.rig.root.rotation.y, angleToPlayer, dt * 12);

        if (enemy.rig.weaponPivot) {
          enemy.rig.weaponPivot.rotation.x = -1.35;
          if (enemy.rig.torsoPivot) {
            enemy.rig.torsoPivot.rotation.y = -0.42;
            enemy.rig.torsoPivot.rotation.x = 0.08;
          }
          if (enemy.rig.leftArmPivot) {
            enemy.rig.leftArmPivot.rotation.x = 0.4;
          }
        } else {
          enemy.rig.bodyPivot.position.y = 0.84;
          enemy.rig.bodyPivot.rotation.x = -0.22; // Wolf crouches back before pounce
        }

        if (enemy.windupTimer <= 0) {
          enemy.isWindingUp = false;
          enemy.attackTimer = enemy.attackCooldown;
          if (enemy.rig.weaponPivot) {
            enemy.rig.weaponPivot.rotation.x = 0.55;
            if (enemy.rig.torsoPivot) {
              enemy.rig.torsoPivot.rotation.y = 0.48;
              enemy.rig.torsoPivot.rotation.x = 0.36;
            }
          } else {
            enemy.rig.bodyPivot.rotation.x = 0.25;
          }
          if (!playerInSafeZone && this.deadRespawnTimer <= 0 && distToPlayer <= enemy.attackRange + 0.75) {
            this.applyDamageToPlayer(enemy.attackDamage);
          }
        }
      } else if (!playerInSafeZone && this.deadRespawnTimer <= 0 && distToPlayer <= enemy.aggroRange) {
        // Chase or Attack player
        const dx = this.playerPos.x - pos.x;
        const dz = this.playerPos.z - pos.z;
        const targetYaw = Math.atan2(dx, dz);
        enemy.rig.root.rotation.y = this.lerpAngle(enemy.rig.root.rotation.y, targetYaw, dt * 10);

        if (
          enemy.kind === 'boss' &&
          distToPlayer <= 6.2 &&
          (enemy.aoeCooldown ?? 0) <= 0
        ) {
          enemy.telegraphTimer = 1.25;
          enemy.aoeCooldown = 6.5;
          if (!enemy.telegraphPos) {
            enemy.telegraphPos = new THREE.Vector3();
          }
          enemy.telegraphPos.set(
            THREE.MathUtils.lerp(pos.x, this.playerPos.x, 0.75),
            0,
            THREE.MathUtils.lerp(pos.z, this.playerPos.z, 0.75),
          );
          const distSafe = Math.hypot(enemy.telegraphPos.x, enemy.telegraphPos.z);
          if (distSafe < SAFE_ZONE_RADIUS + 2.2 && distSafe > 0.01) {
            const push = (SAFE_ZONE_RADIUS + 2.2) / distSafe;
            enemy.telegraphPos.x *= push;
            enemy.telegraphPos.z *= push;
          }
          this.bossTelegraphGroup.position.set(enemy.telegraphPos.x, 0.09, enemy.telegraphPos.z);
          this.bossTelegraphFill.scale.setScalar(0.08);
          this.bossTelegraphGroup.visible = true;
          this.audio.playBossTelegraph();
        } else if (distToPlayer <= enemy.attackRange) {
          if (enemy.attackTimer <= 0) {
            enemy.isWindingUp = true;
            enemy.windupTimer = 0.34;
          }
        } else {
          const inv = 1 / distToPlayer;
          pos.x += dx * inv * enemy.speed * dt;
          pos.z += dz * inv * enemy.speed * dt;
          moving = true;
        }
      } else {
        // Patrol near homePos (and stay outside safe village perimeter)
        const distToTarget = Math.hypot(
          enemy.patrolTarget.x - pos.x,
          enemy.patrolTarget.z - pos.z,
        );
        if (distToTarget < 0.6) {
          enemy.patrolWait -= dt;
          if (enemy.patrolWait <= 0) {
            const angle = Math.random() * Math.PI * 2;
            const r = 2.0 + Math.random() * 4.5;
            enemy.patrolTarget.set(
              enemy.homePos.x + Math.cos(angle) * r,
              0,
              enemy.homePos.z + Math.sin(angle) * r,
            );
            enemy.patrolWait = 1.4 + Math.random() * 2.2;
          }
        } else {
          const dx = enemy.patrolTarget.x - pos.x;
          const dz = enemy.patrolTarget.z - pos.z;
          const inv = 1 / distToTarget;
          pos.x += dx * inv * (enemy.speed * 0.45) * dt;
          pos.z += dz * inv * (enemy.speed * 0.45) * dt;
          enemy.rig.root.rotation.y = this.lerpAngle(
            enemy.rig.root.rotation.y,
            Math.atan2(dx, dz),
            dt * 6,
          );
          moving = true;
        }
      }

      // Prevent monsters from entering safe Lantern Square
      const distFromCenter = Math.hypot(pos.x, pos.z);
      if (distFromCenter < SAFE_ZONE_RADIUS + 0.6 && distFromCenter > 0.01) {
        const scale = (SAFE_ZONE_RADIUS + 0.6) / distFromCenter;
        pos.x *= scale;
        pos.z *= scale;
      }

      this.resolveWorldCollisions(pos, enemy.radius);

      // Procedural Limb / Torso / Tail Animation
      if (!enemy.isWindingUp && !(enemy.telegraphTimer && enemy.telegraphTimer > 0)) {
        const phase = elapsed * (moving ? 11 : 2.5) + enemy.homePos.x;
        if (enemy.rig.weaponPivot) {
          enemy.rig.weaponPivot.rotation.x = THREE.MathUtils.damp(
            enemy.rig.weaponPivot.rotation.x,
            moving ? -0.25 + Math.sin(phase) * 0.25 : -0.15,
            10,
            dt,
          );
        }
        if (enemy.rig.leftArmPivot) {
          enemy.rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
            enemy.rig.leftArmPivot.rotation.x,
            moving ? -Math.sin(phase) * 0.35 : 0.12,
            10,
            dt,
          );
        }
        if (enemy.rig.torsoPivot) {
          enemy.rig.torsoPivot.rotation.y = THREE.MathUtils.damp(
            enemy.rig.torsoPivot.rotation.y,
            moving ? Math.sin(phase) * 0.12 : 0,
            8,
            dt,
          );
          enemy.rig.torsoPivot.rotation.x = THREE.MathUtils.damp(
            enemy.rig.torsoPivot.rotation.x,
            moving ? 0.28 : 0.22,
            8,
            dt,
          );
        }
        if (enemy.rig.tailPivot) {
          enemy.rig.tailPivot.rotation.y = Math.sin(elapsed * (moving ? 10 : 3.2) + enemy.homePos.z) * 0.35;
        }
        if (enemy.kind === 'wolf') {
          enemy.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(
            enemy.rig.bodyPivot.rotation.x,
            moving ? Math.sin(phase) * 0.08 : 0,
            10,
            dt,
          );
        }
        enemy.rig.limbs.forEach((limb, idx) => {
          const sign = idx % 2 === 0 ? 1 : -1;
          limb.rotation.x = moving ? Math.sin(phase) * 0.58 * sign : 0;
        });
        const baseY = enemy.kind === 'wolf' ? 0.68 : 1.0;
        enemy.rig.bodyPivot.position.y =
          baseY + (moving ? Math.abs(Math.sin(phase)) * 0.08 : Math.sin(phase) * 0.03);
      }
    }
  }

  private applyDamageToPlayer(rawDamage: number) {
    if (this.dashTimer > 0 || this.deadRespawnTimer > 0) return; // i-frames during dash

    const mitigation = this.combatBonuses.defense * 0.45;
    const finalDamage = Math.max(2, Math.round(rawDamage - mitigation));

    this.hp = Math.max(0, this.hp - finalDamage);
    this.cameraShake = Math.max(this.cameraShake, 0.25);
    this.audio.playHit(false, false);

    this.emitDamageNumber(
      _vec3A.copy(this.playerPos).setY(2.1),
      finalDamage,
      false,
      'incoming',
    );

    if (this.hp <= 0) {
      this.deadRespawnTimer = 2.4;
      this.emitBanner('respawningBanner', 'crimson');
      this.spawnBurstParticles(
        _vec3A.copy(this.playerPos).setY(1.0),
        0xef4444,
        18,
        6.0,
        0.6,
      );
    }
  }

  private spawnMonsterLoot(
    source: 'wolf' | 'oni' | 'stone' | 'boss',
    origin: THREE.Vector3,
  ) {
    // 1. Yang coin drop(s)
    const coinBundles = source === 'boss' ? 4 : source === 'stone' ? 3 : 1;
    for (let i = 0; i < coinBundles; i++) {
      const goldAmount =
        source === 'boss'
          ? 65 + Math.floor(Math.random() * 31)
          : source === 'stone'
            ? 38 + Math.floor(Math.random() * 28)
            : source === 'oni'
              ? 30 + Math.floor(Math.random() * 28)
              : 14 + Math.floor(Math.random() * 18);
      this.spawnSingleLootDrop('gold', origin, { amount: goldAmount });
    }

    // 2. Upgrade Stone drops
    const stoneChance =
      source === 'boss' || source === 'stone' ? 1.0 : source === 'oni' ? 0.65 : 0.45;
    if (Math.random() <= stoneChance) {
      const count = source === 'boss' ? 3 : source === 'stone' ? 2 : 1;
      this.spawnSingleLootDrop('upgrade_stone', origin, { amount: count });
    }

    // 3. Upgrade Helper / Booster Scroll drops (Boss, Metin Stones & rare Sentinel drops)
    const boosterChance =
      source === 'boss' ? 1.0 : source === 'stone' ? 0.6 : source === 'oni' ? 0.14 : 0;
    if (boosterChance > 0 && Math.random() <= boosterChance) {
      this.spawnSingleLootDrop('booster', origin, { boosterId: rollMetinBoosterDrop() });
    }

    // 4. Equipment drop(s)
    if (source === 'boss' || source === 'stone') {
      const itemCount = 2;
      for (let i = 0; i < itemCount; i++) {
        this.spawnSingleLootDrop('equipment', origin, { item: rollEquipmentDrop(source) });
      }
    } else {
      const eqChance = source === 'oni' ? 0.78 : 0.58;
      if (Math.random() <= eqChance) {
        this.spawnSingleLootDrop('equipment', origin, { item: rollEquipmentDrop(source) });
      }
    }
  }

  private spawnSingleLootDrop(
    kind: 'gold' | 'upgrade_stone' | 'equipment' | 'booster',
    origin: THREE.Vector3,
    data: { amount?: number; item?: InventoryItem; boosterId?: UpgradeBoosterId },
  ) {
    // Cap total ground drops to keep scene clean
    if (this.lootDrops.length >= 28) {
      const oldest = this.lootDrops.shift();
      if (oldest) this.removeLootDropMesh(oldest);
    }

    const colorHex =
      kind === 'gold'
        ? 0xfbbf24
        : kind === 'upgrade_stone'
          ? 0x22d3ee
          : kind === 'booster'
            ? data.boosterId === 'blacksmith_manual'
              ? 0xc084fc
              : 0x10b981
            : RARITY_CONFIG[data.item!.rarity].colorHex;

    const rig = createLootDropRig(kind, colorHex);
    const angle = Math.random() * Math.PI * 2;
    const radialSpeed = 2.4 + Math.random() * 2.6;
    const pos = new THREE.Vector3(origin.x, 0.25, origin.z);
    const vel = new THREE.Vector3(
      Math.cos(angle) * radialSpeed,
      5.5 + Math.random() * 2.2,
      Math.sin(angle) * radialSpeed,
    );

    rig.root.position.copy(pos);
    this.scene.add(rig.root);

    this.lootDrops.push({
      id: `loot_${this.lootIdSeq++}`,
      kind,
      rig,
      pos,
      vel,
      amount: data.amount,
      item: data.item,
      boosterId: data.boosterId,
      age: 0,
    });
  }

  private tryCollectLootAtIndex(idx: number): boolean {
    const drop = this.lootDrops[idx];
    if (!drop) return false;

    const accepted = this.callbacks.onLootPickup({
      kind: drop.kind,
      amount: drop.amount,
      item: drop.item,
      boosterId: drop.boosterId,
    });

    if (!accepted) {
      return false;
    }

    if (drop.kind === 'gold') {
      this.audio.playCoinPickup();
    } else {
      this.audio.playItemPickup();
      const burstHex =
        drop.kind === 'upgrade_stone'
          ? 0x22d3ee
          : drop.kind === 'booster'
            ? drop.boosterId === 'blacksmith_manual'
              ? 0xc084fc
              : 0x10b981
            : RARITY_CONFIG[drop.item!.rarity].colorHex;
      this.spawnBurstParticles(
        _vec3A.copy(drop.pos).setY(0.6),
        burstHex,
        10,
        4.0,
        0.35,
      );
    }

    this.removeLootDropMesh(drop);
    this.lootDrops.splice(idx, 1);
    return true;
  }

  private removeLootDropMesh(drop: LootDropEntity) {
    this.scene.remove(drop.rig.root);
    drop.rig.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
  }

  private updateLootDrops(dt: number, elapsed: number) {
    let bestNonGold: LootDropEntity | null = null;
    let bestScore = -Infinity;
    const maxDistSq = 3.8 * 3.8;

    for (let i = this.lootDrops.length - 1; i >= 0; i--) {
      const drop = this.lootDrops[i];
      drop.age += dt;

      // Bounce arc physics onto terrain
      if (drop.pos.y > 0.02 || drop.vel.y > 0) {
        drop.vel.y -= 18 * dt;
        drop.pos.x += drop.vel.x * dt;
        drop.pos.y += drop.vel.y * dt;
        drop.pos.z += drop.vel.z * dt;
        if (drop.pos.y <= 0.02) {
          drop.pos.y = 0.02;
          if (Math.abs(drop.vel.y) > 1.8) {
            drop.vel.y *= -0.35;
            drop.vel.x *= 0.45;
            drop.vel.z *= 0.45;
          } else {
            drop.vel.set(0, 0, 0);
          }
        }
      }

      drop.rig.root.position.copy(drop.pos);
      const bob = Math.sin(elapsed * 3.6 + i) * 0.1;
      drop.rig.orbMesh.position.y = (drop.kind === 'gold' ? 0.32 : 0.5) + bob;
      drop.rig.orbMesh.rotation.y = elapsed * (drop.kind === 'gold' ? 3.8 : 2.1);

      const dx = drop.pos.x - this.playerPos.x;
      const dz = drop.pos.z - this.playerPos.z;
      const dSq = dx * dx + dz * dz;

      // Auto-pickup Gold when walking close
      if (drop.kind === 'gold' && drop.age > 0.25 && dSq < 2.8 * 2.8) {
        this.tryCollectLootAtIndex(i);
        continue;
      }

      if (drop.kind !== 'gold' && dSq < maxDistSq) {
        const score = this.getLootPriorityScore(drop, dSq);
        if (score > bestScore) {
          bestScore = score;
          bestNonGold = drop;
        }
      }
    }

    if (bestNonGold) {
      const showWorldLabel =
        bestNonGold.kind === 'booster' ||
        (bestNonGold.kind === 'equipment' &&
          bestNonGold.item !== undefined &&
          (bestNonGold.item.slot === 'weapon' ||
            bestNonGold.item.rarity === 'rare' ||
            bestNonGold.item.rarity === 'epic' ||
            bestNonGold.item.rarity === 'legendary'));

      _projVec.set(bestNonGold.pos.x, 0.25, bestNonGold.pos.z).project(this.camera);
      const rawX = THREE.MathUtils.clamp((_projVec.x * 0.5 + 0.5) * 100, 14, 86);
      let rawY = THREE.MathUtils.clamp((-_projVec.y * 0.5 + 0.5) * 100, 20, 74);

      // Keep floating ground labels out of the immediate center hero/swing zone
      if (rawX > 36 && rawX < 64 && rawY > 34 && rawY < 62) {
        rawY = 64;
      }

      this.nearbyLoot = {
        id: bestNonGold.id,
        kind: bestNonGold.kind as 'equipment' | 'upgrade_stone' | 'booster',
        item: bestNonGold.item,
        boosterId: bestNonGold.boosterId,
        amount: bestNonGold.amount,
        screenX: rawX,
        screenY: rawY,
        showWorldLabel,
      };
    } else {
      this.nearbyLoot = null;
    }
  }

  private updateSpiritStone(dt: number, elapsed: number) {
    for (let sIdx = 0; sIdx < this.metinStones.length; sIdx++) {
      const stone = this.metinStones[sIdx];
      if (stone.dead) {
        stone.respawnTimer -= dt;
        if (stone.respawnTimer <= 0) {
          stone.dead = false;
          stone.hp = stone.maxHp;
          stone.wave70Spawned = false;
          stone.wave35Spawned = false;
          stone.periodicWaveTimer = 8.5;
          stone.rig.coreGroup.visible = true;
          stone.rig.skyBeam.visible = true;
          stone.rig.skyBeamOuter.visible = true;
          stone.rig.orbitShards.forEach((s) => (s.visible = true));
          this.emitBanner('stoneRespawnInfo', 'cyan');
        }
        continue;
      }

      // Periodic defender wave while a Metin Stone is under attack
      if (stone.hp < stone.maxHp) {
        stone.periodicWaveTimer -= dt;
        if (stone.periodicWaveTimer <= 0) {
          stone.periodicWaveTimer = 9.0;
          this.spawnMetinDefenderWave(stone, 2);
        }
      }

      const pulse = 0.85 + Math.sin(elapsed * 3.2 + sIdx * 1.4) * 0.25;
      stone.rig.light.intensity = 6.5 * pulse;
      stone.rig.skyBeam.rotation.y = elapsed * 0.8;
      stone.rig.skyBeamOuter.rotation.y = -elapsed * 0.45;

      const beamScale = 0.75 + 0.25 * (stone.hp / stone.maxHp);
      stone.rig.skyBeam.scale.set(beamScale * pulse, 1, beamScale * pulse);

      stone.rig.orbitShards.forEach((shard, idx) => {
        const a = elapsed * 0.9 + (idx * Math.PI * 2) / 5 + sIdx * 0.8;
        shard.position.set(
          Math.cos(a) * 1.95,
          1.75 + Math.sin(elapsed * 2.4 + idx) * 0.35,
          Math.sin(a) * 1.95,
        );
        shard.rotation.y = a * 2;
        shard.rotation.x = elapsed + idx;
      });

      if (stone.shakeTimer > 0) {
        stone.shakeTimer -= dt;
        stone.rig.coreGroup.position.set(
          (Math.random() - 0.5) * 0.14,
          0,
          (Math.random() - 0.5) * 0.14,
        );
      } else {
        stone.rig.coreGroup.position.set(0, 0, 0);
      }
    }
  }

  private updateEnvironmentLights(elapsed: number) {
    for (const t of this.torches) {
      const flicker =
        Math.sin(elapsed * 11 + t.phase) * 0.35 +
        Math.sin(elapsed * 23 + t.phase * 1.7) * 0.2;
      t.light.intensity = t.baseIntensity * 0.65 + flicker;
      t.flameOuter.scale.set(1 + flicker * 0.08, 1 + flicker * 0.14, 1 + flicker * 0.08);
      t.flameInner.scale.y = 1 + flicker * 0.18;
    }

    const forgeFlicker = Math.sin(elapsed * 8.5) * 0.45 + Math.sin(elapsed * 17.3) * 0.25;
    this.forgeLight.intensity = 4.2 + forgeFlicker * 0.6;

    // Gentle breeze flutter on village banners
    for (let i = 0; i < this.banners.length; i++) {
      const cloth = this.banners[i];
      cloth.rotation.x = 0.08 + Math.sin(elapsed * 2.6 + i * 1.3) * 0.09;
      cloth.rotation.z = Math.cos(elapsed * 2.1 + i) * 0.04;
    }

    // Subtle idle breathing on the Blacksmith NPC silhouette
    this.npcSilhouette.position.y = 0.05 + Math.sin(elapsed * 2.1) * 0.025;
    this.npcSilhouette.rotation.y = Math.PI * 0.42 + Math.sin(elapsed * 0.8) * 0.06;
  }

  private spawnSlashArc(comboStep: number) {
    const color = comboStep === 3 ? 0xfbbf24 : 0xff5a2c;
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerR = comboStep === 3 ? 1.3 : 1.1;
    const outerR = comboStep === 3 ? 3.2 : 2.65;
    const arcGeo = new THREE.RingGeometry(innerR, outerR, 18, 1, -Math.PI * 0.42, Math.PI * 0.84);
    const mesh = new THREE.Mesh(arcGeo, mat);
    mesh.layers.enable(BLOOM_LAYER);

    mesh.position.set(this.playerPos.x, 1.15, this.playerPos.z);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = this.playerYaw - Math.PI / 2;
    mesh.rotation.x = -Math.PI / 2;
    if (comboStep === 1) mesh.rotation.z = 0.25;
    if (comboStep === 2) mesh.rotation.z = -0.25;
    if (comboStep === 3) {
      mesh.rotation.x = -Math.PI / 2 + 0.45;
    }

    this.scene.add(mesh);
    this.slashVfxs.push({
      mesh,
      life: 0.22,
      maxLife: 0.22,
      spinSpeed: comboStep === 2 ? -6.5 : 6.5,
      growRate: 1.6,
    });
  }

  private spawnGroundRing(pos: THREE.Vector3, colorHex: number, targetScale: number, duration: number) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, 0.14, pos.z);
    mesh.scale.setScalar(0.35);
    mesh.layers.enable(BLOOM_LAYER);
    this.scene.add(mesh);

    this.slashVfxs.push({
      mesh,
      life: duration,
      maxLife: duration,
      spinSpeed: 3.5,
      growRate: targetScale / duration,
    });
  }

  private spawnBurstParticles(
    origin: THREE.Vector3,
    colorHex: number,
    count: number,
    speed: number,
    life: number,
  ) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.copy(origin);
      mesh.layers.enable(BLOOM_LAYER);

      const theta = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.7);
      const vel = new THREE.Vector3(
        Math.cos(theta) * spd,
        2.2 + Math.random() * 4.5,
        Math.sin(theta) * spd,
      );
      const startScale = 0.7 + Math.random() * 0.9;
      mesh.scale.setScalar(startScale);
      this.scene.add(mesh);

      this.particles.push({
        mesh,
        vel,
        life: life * (0.7 + Math.random() * 0.45),
        maxLife: life,
        gravity: 14,
        startScale,
      });
    }
  }

  private updateParticlesAndVfxs(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.mesh.position.y < 0.08) {
        p.mesh.position.y = 0.08;
        p.vel.y *= -0.35;
      }
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(p.startScale * ratio);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = ratio;
    }

    for (let i = this.slashVfxs.length - 1; i >= 0; i--) {
      const vfx = this.slashVfxs[i];
      vfx.life -= dt;
      if (vfx.life <= 0) {
        this.scene.remove(vfx.mesh);
        if (vfx.mesh.geometry !== this.ringGeo) {
          vfx.mesh.geometry.dispose();
        }
        (vfx.mesh.material as THREE.Material).dispose();
        this.slashVfxs.splice(i, 1);
        continue;
      }
      const ratio = vfx.life / vfx.maxLife;
      vfx.mesh.scale.addScalar(vfx.growRate * dt);
      vfx.mesh.rotation.z += vfx.spinSpeed * dt;
      (vfx.mesh.material as THREE.MeshBasicMaterial).opacity = ratio * 0.9;
    }
  }

  private updateCamera(dt: number) {
    this.cameraZoom = THREE.MathUtils.damp(this.cameraZoom, this.targetCameraZoom, 8, dt);

    // Pull camera slightly further back on tall portrait screens for clear battlefield awareness
    const portraitDistScale =
      this.camera.aspect < 1
        ? THREE.MathUtils.clamp(1 + (1 - this.camera.aspect) * 0.28, 1.0, 1.18)
        : 1.0;

    // Sweet-spot ARPG angled view between isometric and over-the-shoulder
    const offsetY = 10.6 * this.cameraZoom * portraitDistScale;
    const offsetZ = 10.4 * this.cameraZoom * portraitDistScale;

    _vec3A.set(this.playerPos.x, this.playerPos.y + offsetY, this.playerPos.z + offsetZ);
    this.cameraPos.x = THREE.MathUtils.damp(this.cameraPos.x, _vec3A.x, 7.5, dt);
    this.cameraPos.y = THREE.MathUtils.damp(this.cameraPos.y, _vec3A.y, 7.5, dt);
    this.cameraPos.z = THREE.MathUtils.damp(this.cameraPos.z, _vec3A.z, 7.5, dt);

    _vec3B.set(this.playerPos.x, 1.15, this.playerPos.z - 0.6);
    this.cameraLookAt.lerp(_vec3B, 1 - Math.exp(-10 * dt));

    this.camera.position.copy(this.cameraPos);
    if (this.cameraShake > 0.002) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake * 0.9;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.6;
      this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 14, dt);
    }

    this.camera.lookAt(this.cameraLookAt);

    // Keep directional sun shadow frustum centered around player for crisp shadows everywhere
    this.moonLight.position.set(this.playerPos.x + 22, 30, this.playerPos.z + 18);
    this.moonLight.target.position.copy(this.playerPos);
  }

  private resolveWorldCollisions(pos: THREE.Vector3, radius: number) {
    // Keep inside outer forest perimeter
    const maxR = ARENA_RADIUS - radius;
    const distSq = pos.x * pos.x + pos.z * pos.z;
    if (distSq > maxR * maxR) {
      const dist = Math.sqrt(distSq);
      pos.x = (pos.x / dist) * maxR;
      pos.z = (pos.z / dist) * maxR;
    }

    // Resolve static prop collisions
    for (const c of this.colliders) {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const minD = radius + c.r;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = minD - d;
        pos.x += (dx / d) * push;
        pos.z += (dz / d) * push;
      }
    }
  }

  private lerpAngle(a: number, b: number, t: number): number {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  private emitDamageNumber(
    worldPos: THREE.Vector3,
    amount: number,
    isCrit: boolean,
    kind: FloatingDamageEvent['kind'],
  ) {
    _projVec.copy(worldPos).project(this.camera);
    if (_projVec.z > 1) return;
    const xPct = (_projVec.x * 0.5 + 0.5) * 100;
    const yPct = (-_projVec.y * 0.5 + 0.5) * 100;

    this.callbacks.onDamageNumber({
      id: this.dmgIdCounter++,
      x: THREE.MathUtils.clamp(xPct, 6, 94),
      y: THREE.MathUtils.clamp(yPct, 8, 86),
      amount,
      isCrit,
      kind,
    });
  }

  private emitBanner(
    key: GameBannerEvent['key'],
    tone: GameBannerEvent['tone'],
  ) {
    this.callbacks.onBanner({
      id: this.bannerIdCounter++,
      key,
      tone,
    });
  }

  private syncHudImmediate() {
    let bossOverhead: BossOverheadHud | null = null;
    const boss = this.enemies.find((e) => e.kind === 'boss' && !e.dead);
    if (boss) {
      const dist = Math.hypot(
        boss.rig.root.position.x - this.playerPos.x,
        boss.rig.root.position.z - this.playerPos.z,
      );
      const engaged =
        boss.hp < boss.maxHp ||
        this.activeTarget?.id === boss.id ||
        (boss.telegraphTimer ?? 0) > 0 ||
        dist <= 11.5;
      if (engaged || dist <= 17.5) {
        _projVec
          .set(boss.rig.root.position.x, 3.45, boss.rig.root.position.z)
          .project(this.camera);
        if (_projVec.z <= 1) {
          bossOverhead = {
            nameKey: 'shadowWarlordName',
            hp: boss.hp,
            maxHp: boss.maxHp,
            screenX: THREE.MathUtils.clamp((_projVec.x * 0.5 + 0.5) * 100, 14, 86),
            screenY: THREE.MathUtils.clamp((-_projVec.y * 0.5 + 0.5) * 100, 12, 70),
            telegraphing: (boss.telegraphTimer ?? 0) > 0,
            engaged,
          };
        }
      }
    }

    // Collect up to 3 active combat / targeted monster micro-bars (skip distant/idle mobs)
    const inSafeZone = this.playerPos.length() < SAFE_ZONE_RADIUS;
    const overheadCandidates: Array<EnemyOverheadHud & { priority: number }> = [];
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.kind === 'boss') continue;
      const dist = Math.hypot(
        enemy.rig.root.position.x - this.playerPos.x,
        enemy.rig.root.position.z - this.playerPos.z,
      );
      const isTarget = this.activeTarget?.id === enemy.id;
      const engaged =
        enemy.hp < enemy.maxHp ||
        enemy.isWindingUp ||
        (!inSafeZone && dist <= enemy.aggroRange && dist <= 9.2);

      if (!isTarget && (!engaged || dist > 11.5)) continue;

      _projVec
        .set(
          enemy.rig.root.position.x,
          enemy.kind === 'oni' ? 2.42 : 1.52,
          enemy.rig.root.position.z,
        )
        .project(this.camera);
      if (_projVec.z > 1) continue;

      const screenX = (_projVec.x * 0.5 + 0.5) * 100;
      const screenY = (-_projVec.y * 0.5 + 0.5) * 100;
      if (screenX < 6 || screenX > 94 || screenY < 10 || screenY > 82) continue;

      overheadCandidates.push({
        id: enemy.id,
        nameKey: enemy.nameKey as 'shadowWolfName' | 'cursedOniName',
        hp: enemy.hp,
        maxHp: enemy.maxHp,
        screenX,
        screenY,
        isTarget,
        engaged,
        priority: (isTarget ? 100 : 0) + (enemy.hp < enemy.maxHp ? 30 : 0) - dist,
      });
    }
    overheadCandidates.sort((a, b) => b.priority - a.priority);
    const enemyOverheads: EnemyOverheadHud[] = overheadCandidates.slice(0, 3).map(
      ({ priority: _ignored, ...rest }) => rest,
    );

    this.callbacks.onHudUpdate({
      hp: Math.ceil(this.hp),
      maxHp: this.maxHp,
      mp: Math.ceil(this.mp),
      maxMp: this.maxMp,
      xp: Math.floor(this.xp),
      maxXp: this.maxXp,
      level: this.level,
      comboStep: this.comboResetTimer > 0 ? this.comboStep : 0,
      inSafeZone,
      nearBlacksmith: this.nearBlacksmith,
      nearbyLoot: this.nearbyLoot,
      stonesDestroyed: this.stonesDestroyed,
      enemiesDefeated: this.enemiesDefeated,
      cooldowns: {
        dash: this.dashCd,
        dashMax: this.dashCdMax,
        whirlwind: this.whirlwindCd,
        whirlwindMax: this.whirlwindCdMax,
        spiritBurst: this.spiritBurstCd,
        spiritBurstMax: this.spiritBurstCdMax,
      },
      target: this.activeTarget,
      bossOverhead,
      enemyOverheads,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.unbindEvents();

    this.gltfHeroMixer?.stopAllAction();
    this.audio.dispose();
    this.textures.dispose();
    this.envRenderTarget?.dispose();
    this.sparkGeo.dispose();
    this.ringGeo.dispose();
    DARK_MATERIAL.dispose();

    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.bloomComposer?.dispose();
    this.finalComposer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
