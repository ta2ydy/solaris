import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export const BLOOM_LAYER = 1;

export interface WarriorRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  capePivot: THREE.Group;
  swordPivot: THREE.Group;
  swordGlowMesh: THREE.Mesh;
  swordGlowMat: THREE.MeshStandardMaterial;
  swordAuraMesh: THREE.Mesh;
  swordAuraMat: THREE.MeshBasicMaterial;
}

export interface TorchRig {
  root: THREE.Group;
  flameInner: THREE.Mesh;
  flameOuter: THREE.Mesh;
  light: THREE.PointLight;
  baseIntensity: number;
  phase: number;
}

export interface SpiritStoneRig {
  root: THREE.Group;
  coreGroup: THREE.Group;
  fissureMeshes: THREE.Mesh[];
  orbitShards: THREE.Mesh[];
  skyBeam: THREE.Mesh;
  skyBeamOuter: THREE.Mesh;
  groundRing: THREE.Mesh;
  light: THREE.PointLight;
}

export interface EnemyRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  limbs: THREE.Object3D[];
  weaponPivot?: THREE.Group;
  hitFlashMeshes: THREE.Mesh[];
}

export interface VillageBuildResult {
  group: THREE.Group;
  torches: TorchRig[];
  forgeLight: THREE.PointLight;
  forgeEmbers: THREE.Mesh;
  npcSilhouette: THREE.Group;
  colliders: Array<{ x: number; z: number; r: number }>;
}

function addShadowDisc(parent: THREE.Object3D, radius: number, glowTex: THREE.Texture) {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0x030407,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.025;
  parent.add(disc);
}

/**
 * Armored Eastern Fantasy Warrior with lamellar cuirass, horned kabuto helm,
 * flowing articulated crimson cape, and rune-etched Odachi broadsword.
 */
export function createWarriorRig(textures: ProceduralTextureSet): WarriorRig {
  const root = new THREE.Group();
  addShadowDisc(root, 0.85, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.92;
  root.add(bodyPivot);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3b4454,
    metalness: 0.85,
    roughness: 0.28,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x1d222b,
    metalness: 0.72,
    roughness: 0.45,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc99c46,
    metalness: 0.9,
    roughness: 0.22,
  });
  const crimsonClothMat = new THREE.MeshStandardMaterial({
    color: 0x7b1d22,
    metalness: 0.05,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });

  // Legs (greaves + boots)
  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.19, 0.88, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.44, 8), darkIronMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.078, 0.42, 8), steelMat);
    greave.position.y = -0.62;
    greave.castShadow = true;
    legPivot.add(greave);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.26), darkIronMat);
    boot.position.set(0, -0.82, 0.04);
    boot.castShadow = true;
    legPivot.add(boot);

    root.add(legPivot);
    return legPivot;
  };

  const leftLegPivot = makeLeg(-1);
  const rightLegPivot = makeLeg(1);

  // Armored tassets (waist skirt plates)
  const waistBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.16, 10), goldTrimMat);
  waistBelt.position.y = 0.02;
  waistBelt.castShadow = true;
  bodyPivot.add(waistBelt);

  for (let i = 0; i < 4; i++) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.06), darkIronMat);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    plate.position.set(Math.sin(angle) * 0.27, -0.18, Math.cos(angle) * 0.27);
    plate.rotation.y = angle;
    plate.rotation.x = 0.16;
    plate.castShadow = true;
    bodyPivot.add(plate);
  }

  // Torso lamellar cuirass
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.62, 10), steelMat);
  chest.position.y = 0.36;
  chest.scale.set(1.12, 1, 0.78);
  chest.castShadow = true;
  bodyPivot.add(chest);

  const breastplateTrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.44), darkIronMat);
  breastplateTrim.position.y = 0.4;
  breastplateTrim.castShadow = true;
  bodyPivot.add(breastplateTrim);

  // Flowing Crimson Cape
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.66, -0.22);
  bodyPivot.add(capePivot);

  const capeShape = new THREE.Shape();
  capeShape.moveTo(-0.26, 0);
  capeShape.lineTo(0.26, 0);
  capeShape.lineTo(0.42, -1.18);
  capeShape.lineTo(0, -1.32);
  capeShape.lineTo(-0.42, -1.18);
  capeShape.closePath();

  const capeGeo = new THREE.ShapeGeometry(capeShape, 6);
  const capeMesh = new THREE.Mesh(capeGeo, crimsonClothMat);
  capeMesh.rotation.x = 0.22;
  capeMesh.castShadow = true;
  capePivot.add(capeMesh);

  const capeClaspL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldTrimMat);
  capeClaspL.position.set(-0.24, 0.02, 0.02);
  capePivot.add(capeClaspL);
  const capeClaspR = capeClaspL.clone();
  capeClaspR.position.x = 0.24;
  capePivot.add(capeClaspR);

  // Helmet (Eastern crested kabuto)
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.84;
  bodyPivot.add(headGroup);

  const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), darkIronMat);
  headCore.castShadow = true;
  headGroup.add(headCore);

  const kabutoDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    steelMat,
  );
  kabutoDome.position.y = 0.03;
  kabutoDome.castShadow = true;
  headGroup.add(kabutoDome);

  const neckGuard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.29, 0.14, 12, 1, true, Math.PI * 0.35, Math.PI * 1.3),
    darkIronMat,
  );
  neckGuard.position.y = -0.05;
  neckGuard.rotation.y = Math.PI;
  headGroup.add(neckGuard);

  // Golden Crescent Crest on Helmet
  const crest = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 16, Math.PI * 1.15), goldTrimMat);
  crest.position.set(0, 0.22, 0.15);
  crest.rotation.z = -Math.PI * 0.08;
  crest.rotation.x = -0.25;
  headGroup.add(crest);

  // Glowing Visor Eyes (selective bloom)
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: 0xff8c1a,
    emissiveIntensity: 2.8,
  });
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.06), visorMat);
  visor.position.set(0, 0.01, 0.175);
  visor.layers.enable(BLOOM_LAYER);
  headGroup.add(visor);

  // Arms & Pauldrons
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.42, 0.62, 0);
    bodyPivot.add(armPivot);

    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6),
      steelMat,
    );
    pauldron.scale.set(1.15, 0.9, 1.05);
    pauldron.rotation.z = -side * 0.35;
    pauldron.castShadow = true;
    armPivot.add(pauldron);

    const pauldronTrim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 12), goldTrimMat);
    pauldronTrim.rotation.x = Math.PI / 2;
    pauldronTrim.rotation.y = side * 0.35;
    pauldronTrim.position.y = -0.02;
    armPivot.add(pauldronTrim);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.34, 8), darkIronMat);
    upperArm.position.y = -0.18;
    upperArm.castShadow = true;
    armPivot.add(upperArm);

    const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.3, 8), steelMat);
    gauntlet.position.y = -0.45;
    gauntlet.castShadow = true;
    armPivot.add(gauntlet);

    return armPivot;
  };

  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Ornate Eastern Broadsword (Odachi) attached to Right Hand
  const swordPivot = new THREE.Group();
  swordPivot.position.set(0, -0.56, 0.08);
  swordPivot.rotation.x = Math.PI / 2 - 0.15;
  rightArmPivot.add(swordPivot);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.32, 8), crimsonClothMat);
  grip.position.y = -0.08;
  swordPivot.add(grip);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), goldTrimMat);
  pommel.position.y = -0.25;
  swordPivot.add(pommel);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.08), goldTrimMat);
  guard.position.y = 0.08;
  swordPivot.add(guard);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8e8,
    metalness: 0.94,
    roughness: 0.16,
  });
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.045, 0);
  bladeShape.lineTo(0.045, 0);
  bladeShape.lineTo(0.036, 1.15);
  bladeShape.lineTo(0, 1.38);
  bladeShape.lineTo(-0.036, 1.15);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  bladeGeo.center();
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.y = 0.78;
  blade.castShadow = true;
  swordPivot.add(blade);

  // Glowing Runic Edge Strip (Selective Bloom)
  const swordGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff6b3d,
    emissive: 0xff451a,
    emissiveIntensity: 2.4,
    roughness: 0.2,
  });
  const swordGlowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.12, 0.036), swordGlowMat);
  swordGlowMesh.position.y = 0.72;
  swordGlowMesh.layers.enable(BLOOM_LAYER);
  swordPivot.add(swordGlowMesh);

  // Translucent Outer Blade Aura for +7 / +8 / +9 Upgrade Tiers (Selective Bloom)
  const swordAuraMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const swordAuraMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 1.32, 8, 1, true), swordAuraMat);
  swordAuraMesh.position.y = 0.76;
  swordAuraMesh.visible = false;
  swordAuraMesh.layers.enable(BLOOM_LAYER);
  swordPivot.add(swordAuraMesh);

  return {
    root,
    bodyPivot,
    rightArmPivot,
    leftArmPivot,
    leftLegPivot,
    rightLegPivot,
    capePivot,
    swordPivot,
    swordGlowMesh,
    swordGlowMat,
    swordAuraMesh,
    swordAuraMat,
  };
}

/**
 * Procedural Torch Brazier with iron stand, glowing ember bowl, dual flame cones, and PointLight.
 */
export function createTorch(x: number, z: number, height = 2.6, withShadow = false): TorchRig {
  const root = new THREE.Group();
  root.position.set(x, 0, z);

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x20242b,
    metalness: 0.75,
    roughness: 0.45,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.22, 8), ironMat);
  base.position.y = 0.11;
  base.castShadow = true;
  root.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, height, 8), ironMat);
  post.position.y = height / 2;
  post.castShadow = true;
  root.add(post);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.11, 0.22, 8), ironMat);
  bowl.position.y = height + 0.05;
  bowl.castShadow = true;
  root.add(bowl);

  const flameOuterMat = new THREE.MeshStandardMaterial({
    color: 0xff6a1a,
    emissive: 0xff4800,
    emissiveIntensity: 3.4,
    transparent: true,
    opacity: 0.9,
  });
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.46, 7), flameOuterMat);
  flameOuter.position.y = height + 0.32;
  flameOuter.layers.enable(BLOOM_LAYER);
  root.add(flameOuter);

  const flameInnerMat = new THREE.MeshStandardMaterial({
    color: 0xffe082,
    emissive: 0xffb300,
    emissiveIntensity: 4.5,
  });
  const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), flameInnerMat);
  flameInner.position.y = height + 0.24;
  flameInner.layers.enable(BLOOM_LAYER);
  root.add(flameInner);

  const light = new THREE.PointLight(0xff7d2c, 6.5, 16, 1.7);
  light.position.set(0, height + 0.45, 0);
  light.castShadow = withShadow;
  root.add(light);

  return {
    root,
    flameInner,
    flameOuter,
    light,
    baseIntensity: 6.5,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Carved Eastern Stone Pillar with stepped plinth, rune band, and tiered pagoda cap.
 */
export function createStonePillar(
  x: number,
  z: number,
  textures: ProceduralTextureSet,
  scale = 1,
  runeColor = 0x38bdf8,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.85,
    metalness: 0.08,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), stoneMat);
  plinth.position.y = 0.225;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 3.2, 6), stoneMat);
  shaft.position.y = 2.05;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  const runeBandMat = new THREE.MeshStandardMaterial({
    color: runeColor,
    emissive: runeColor,
    emissiveIntensity: 2.2,
    roughness: 0.3,
  });
  const runeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.22, 6), runeBandMat);
  runeRing.position.y = 2.65;
  runeRing.layers.enable(BLOOM_LAYER);
  group.add(runeRing);

  const capLower = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 1.4), stoneMat);
  capLower.position.y = 3.78;
  capLower.castShadow = true;
  group.add(capLower);

  const capRoof = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.65, 4), stoneMat);
  capRoof.position.y = 4.22;
  capRoof.rotation.y = Math.PI / 4;
  capRoof.castShadow = true;
  group.add(capRoof);

  return group;
}

/**
 * Eastern Torii-inspired Gate marking the northern exit of Lantern Square.
 */
export function createShrineGate(x: number, z: number, textures: ProceduralTextureSet): THREE.Group {
  const gate = new THREE.Group();
  gate.position.set(x, 0, z);

  const lacquerWoodMat = new THREE.MeshStandardMaterial({
    color: 0x4d181a,
    roughness: 0.68,
    metalness: 0.1,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.88,
    metalness: 0.06,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xa68342,
    metalness: 0.82,
    roughness: 0.3,
  });

  [-2.4, 2.4].forEach((px) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.6, 8), stoneMat);
    base.position.set(px, 0.3, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    gate.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.4, 10), lacquerWoodMat);
    col.position.set(px, 2.5, 0);
    col.castShadow = true;
    gate.add(col);
  });

  const lowerBeam = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 0.34), lacquerWoodMat);
  lowerBeam.position.y = 3.7;
  lowerBeam.castShadow = true;
  gate.add(lowerBeam);

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 0.56), lacquerWoodMat);
  topBeam.position.y = 4.65;
  topBeam.castShadow = true;
  gate.add(topBeam);

  const crestCap = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.18, 0.64), bronzeMat);
  crestCap.position.y = 4.92;
  crestCap.castShadow = true;
  gate.add(crestCap);

  return gate;
}

/**
 * Multi-tier gnarled Dark Eastern Pine Tree.
 */
export function createEasternTree(
  x: number,
  z: number,
  textures: ProceduralTextureSet,
  scale = 1,
): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  const barkMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.92,
    metalness: 0.02,
  });

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x162b22,
    roughness: 0.86,
    metalness: 0.03,
  });

  const lowerTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 2.1, 7), barkMat);
  lowerTrunk.position.y = 1.05;
  lowerTrunk.rotation.z = 0.06;
  lowerTrunk.castShadow = true;
  lowerTrunk.receiveShadow = true;
  tree.add(lowerTrunk);

  const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 2.2, 7), barkMat);
  upperTrunk.position.set(0.12, 2.9, 0.05);
  upperTrunk.rotation.z = -0.09;
  upperTrunk.castShadow = true;
  tree.add(upperTrunk);

  // Exposed root flares
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + 0.4;
    const root = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.8), barkMat);
    root.position.set(Math.sin(angle) * 0.36, 0.14, Math.cos(angle) * 0.36);
    root.rotation.y = angle;
    root.rotation.x = 0.35;
    tree.add(root);
  }

  // Tiered asymmetrical pine boughs
  const canopyTiers = [
    { x: -0.35, y: 2.75, z: 0.2, r: 1.55, h: 1.15 },
    { x: 0.42, y: 3.45, z: -0.22, r: 1.35, h: 1.05 },
    { x: -0.1, y: 4.15, z: 0.05, r: 1.15, h: 1.05 },
    { x: 0.12, y: 4.85, z: 0.04, r: 0.78, h: 0.9 },
  ];
  canopyTiers.forEach((tier) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 7), foliageMat);
    cone.position.set(tier.x, tier.y, tier.z);
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);
  });

  return tree;
}

/**
 * Centerpiece Safe Village Square: octagonal cobblestone plaza, 4 torches,
 * Blacksmith Forge with glowing hearth + anvil + weapon rack, and NPC silhouette.
 */
export function createVillageSquare(textures: ProceduralTextureSet): VillageBuildResult {
  const group = new THREE.Group();
  const torches: TorchRig[] = [];
  const colliders: Array<{ x: number; z: number; r: number }> = [];

  const cobbleMat = new THREE.MeshStandardMaterial({
    map: textures.cobbleAlbedo,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.04,
    roughness: 0.78,
    metalness: 0.08,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.85,
    metalness: 0.08,
  });

  // Raised octagonal cobblestone plaza (Y=0.03 to avoid Z-fighting)
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.1, 0.08, 8), cobbleMat);
  plaza.position.y = 0.02;
  plaza.receiveShadow = true;
  group.add(plaza);

  // Decorative inner stone ring
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.85, 8), stoneMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.07;
  innerRing.receiveShadow = true;
  group.add(innerRing);

  // 4 Perimeter Torches around Lantern Square
  const torchCoords = [
    [-6.6, -6.6],
    [6.6, -6.6],
    [-6.6, 6.6],
    [6.6, 6.6],
  ];
  torchCoords.forEach(([tx, tz]) => {
    const torch = createTorch(tx, tz, 2.5, false);
    torches.push(torch);
    group.add(torch.root);
    colliders.push({ x: tx, z: tz, r: 0.45 });
  });

  // Northern Shrine Gate marking the exit to the Spirit Stone
  const northGate = createShrineGate(0, -10.2, textures);
  group.add(northGate);
  colliders.push({ x: -2.4, z: -10.2, r: 0.55 });
  colliders.push({ x: 2.4, z: -10.2, r: 0.55 });

  // Blacksmith Forge Structure on the Western Side of the Plaza
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-5.8, 0.05, 0.4);
  forgeGroup.rotation.y = Math.PI / 2.4;
  group.add(forgeGroup);

  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.85,
    metalness: 0.04,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x252a33,
    metalness: 0.85,
    roughness: 0.35,
  });

  // Forge Hearth & Chimney
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 1.7), stoneMat);
  hearthBase.position.set(0, 0.65, -0.6);
  hearthBase.castShadow = true;
  hearthBase.receiveShadow = true;
  forgeGroup.add(hearthBase);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 2.9, 6), stoneMat);
  chimney.position.set(0, 2.45, -0.8);
  chimney.castShadow = true;
  forgeGroup.add(chimney);

  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xff3b00,
    emissiveIntensity: 3.6,
    roughness: 0.4,
  });
  const forgeEmbers = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 0.65), emberMat);
  forgeEmbers.position.set(0, 1.18, 0.02);
  forgeEmbers.layers.enable(BLOOM_LAYER);
  forgeGroup.add(forgeEmbers);

  const forgeLight = new THREE.PointLight(0xff6b24, 9.0, 14, 1.6);
  forgeLight.position.set(0, 1.65, 0.4);
  forgeGroup.add(forgeLight);

  // Timber Canopy & Eastern Roof over Forge
  [
    [-1.7, -1.2],
    [1.7, -1.2],
    [-1.7, 1.4],
    [1.7, 1.4],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.1, 7), timberMat);
    post.position.set(px, 1.55, pz);
    post.castShadow = true;
    forgeGroup.add(post);
  });

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 3.4), timberMat);
  roofLeft.position.set(-1.05, 3.35, 0.1);
  roofLeft.rotation.z = 0.32;
  roofLeft.castShadow = true;
  forgeGroup.add(roofLeft);

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 3.4), timberMat);
  roofRight.position.set(1.05, 3.35, 0.1);
  roofRight.rotation.z = -0.32;
  roofRight.castShadow = true;
  forgeGroup.add(roofRight);

  // Anvil on Stump
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.56, 8), timberMat);
  stump.position.set(1.05, 0.28, 0.85);
  stump.castShadow = true;
  forgeGroup.add(stump);

  const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.32), ironMat);
  anvilBase.position.set(1.05, 0.68, 0.85);
  anvilBase.castShadow = true;
  forgeGroup.add(anvilBase);

  const anvilHorn = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 6), ironMat);
  anvilHorn.position.set(1.38, 0.72, 0.85);
  anvilHorn.rotation.z = -Math.PI / 2;
  forgeGroup.add(anvilHorn);

  // Weapon Rack
  const rackPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 6), timberMat);
  rackPostL.position.set(-1.25, 0.67, 1.0);
  forgeGroup.add(rackPostL);
  const rackPostR = rackPostL.clone();
  rackPostR.position.x = -0.35;
  forgeGroup.add(rackPostR);
  const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.08), timberMat);
  rackBar.position.set(-0.8, 1.15, 1.0);
  forgeGroup.add(rackBar);

  [-1.05, -0.8, -0.55].forEach((bx) => {
    const rackBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.025), ironMat);
    rackBlade.position.set(bx, 0.68, 1.02);
    rackBlade.rotation.x = -0.15;
    forgeGroup.add(rackBlade);
  });

  colliders.push({ x: -5.8, z: 0.4, r: 2.35 });

  // NPC Blacksmith Silhouette standing beside the Anvil
  const npcSilhouette = new THREE.Group();
  npcSilhouette.position.set(-4.1, 0.05, 1.65);
  npcSilhouette.rotation.y = Math.PI * 0.42;

  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0x151821,
    roughness: 0.92,
    metalness: 0.05,
  });
  const npcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 1.45, 9), cloakMat);
  npcBody.position.y = 0.725;
  npcBody.castShadow = true;
  npcSilhouette.add(npcBody);

  const npcShoulders = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), cloakMat);
  npcShoulders.position.y = 1.38;
  npcShoulders.scale.set(1.2, 0.65, 0.9);
  npcSilhouette.add(npcShoulders);

  const npcHat = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.28, 10), cloakMat);
  npcHat.position.y = 1.72;
  npcHat.castShadow = true;
  npcSilhouette.add(npcHat);

  // NPC Warm Lantern
  const npcLantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffcc66,
      emissive: 0xff9922,
      emissiveIntensity: 3.0,
    }),
  );
  npcLantern.position.set(0.38, 1.05, 0.28);
  npcLantern.layers.enable(BLOOM_LAYER);
  npcSilhouette.add(npcLantern);

  // Overhead Glowing Forge Marker so player recognizes interactable Blacksmith
  const forgeBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 3.2,
    }),
  );
  forgeBeacon.position.set(0, 2.45, 0);
  forgeBeacon.layers.enable(BLOOM_LAYER);
  npcSilhouette.add(forgeBeacon);

  group.add(npcSilhouette);
  colliders.push({ x: -4.1, z: 1.65, r: 0.65 });

  return {
    group,
    torches,
    forgeLight,
    forgeEmbers,
    npcSilhouette,
    colliders,
  };
}

/**
 * Corrupted Destructible Spirit / Metin Stone shooting a towering light beam into the sky.
 */
export function createSpiritStoneRig(x: number, z: number, textures: ProceduralTextureSet): SpiritStoneRig {
  const root = new THREE.Group();
  root.position.set(x, 0, z);

  const obsidianMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    color: 0x1a1c28,
    roughness: 0.72,
    metalness: 0.25,
  });

  const fissureMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 3.4,
    roughness: 0.2,
  });

  // Scorched crater base ring
  const craterRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.26, 6, 14), obsidianMat);
  craterRing.rotation.x = Math.PI / 2;
  craterRing.position.y = 0.08;
  craterRing.receiveShadow = true;
  root.add(craterRing);

  const groundRingMat = new THREE.MeshBasicMaterial({
    map: textures.softGlow,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const groundRing = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), groundRingMat);
  groundRing.rotation.x = -Math.PI / 2;
  groundRing.position.y = 0.05;
  groundRing.layers.enable(BLOOM_LAYER);
  root.add(groundRing);

  const coreGroup = new THREE.Group();
  root.add(coreGroup);

  // Main jagged monolith crystal
  const mainCrystal = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.1, 6), obsidianMat);
  mainCrystal.position.y = 2.05;
  mainCrystal.castShadow = true;
  coreGroup.add(mainCrystal);

  // Secondary tilted crystal spikes
  const spikeOffsets = [
    { x: -0.75, z: 0.45, rz: 0.28, rx: 0.15, h: 2.6, r: 0.52 },
    { x: 0.82, z: 0.35, rz: -0.25, rx: 0.18, h: 2.8, r: 0.56 },
    { x: 0.1, z: -0.82, rz: 0.08, rx: -0.26, h: 2.4, r: 0.5 },
  ];
  spikeOffsets.forEach((s) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(s.r, s.h, 5), obsidianMat);
    spike.position.set(s.x, s.h * 0.45, s.z);
    spike.rotation.set(s.rx, 0, s.rz);
    spike.castShadow = true;
    coreGroup.add(spike);
  });

  // Glowing arcane fissures (Selective Bloom)
  const fissureMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + 0.35;
    const fissure = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 0.24), fissureMat);
    fissure.position.set(Math.sin(angle) * 0.72, 1.55, Math.cos(angle) * 0.72);
    fissure.rotation.y = angle;
    fissure.rotation.x = -0.22;
    fissure.layers.enable(BLOOM_LAYER);
    coreGroup.add(fissure);
    fissureMeshes.push(fissure);
  }

  // Orbiting floating rune shards
  const orbitShards: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), i % 2 === 0 ? fissureMat : obsidianMat);
    const a = (i * Math.PI * 2) / 5;
    shard.position.set(Math.cos(a) * 1.9, 1.8 + (i % 3) * 0.45, Math.sin(a) * 1.9);
    if (i % 2 === 0) shard.layers.enable(BLOOM_LAYER);
    shard.castShadow = true;
    root.add(shard);
    orbitShards.push(shard);
  }

  // Towering Spirit Light Beam shooting into the sky
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.72, 34, 12, 1, true), beamMat);
  skyBeam.position.y = 17.5;
  skyBeam.layers.enable(BLOOM_LAYER);
  root.add(skyBeam);

  const outerBeamMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skyBeamOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 34, 12, 1, true), outerBeamMat);
  skyBeamOuter.position.y = 17.5;
  skyBeamOuter.layers.enable(BLOOM_LAYER);
  root.add(skyBeamOuter);

  const light = new THREE.PointLight(0x38bdf8, 12, 24, 1.6);
  light.position.set(0, 2.8, 0);
  root.add(light);

  return {
    root,
    coreGroup,
    fissureMeshes,
    orbitShards,
    skyBeam,
    skyBeamOuter,
    groundRing,
    light,
  };
}

/**
 * Enemy 1: Shadow Hound / Wolf with articulated legs, spine spikes, and crimson glowing eyes.
 */
export function createShadowWolfRig(textures: ProceduralTextureSet): EnemyRig {
  const root = new THREE.Group();
  addShadowDisc(root, 0.75, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.65;
  root.add(bodyPivot);

  const furMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e26,
    roughness: 0.88,
    metalness: 0.08,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x323544,
    roughness: 0.45,
    metalness: 0.65,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff2a3a,
    emissive: 0xff1e2d,
    emissiveIntensity: 3.5,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.15), furMat);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.5, 0.52), furMat);
  chest.position.set(0, 0.04, 0.34);
  chest.castShadow = true;
  bodyPivot.add(chest);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 6), furMat);
  head.rotation.x = Math.PI / 2;
  head.position.set(0, 0.16, 0.76);
  head.castShadow = true;
  bodyPivot.add(head);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 4), furMat);
  earL.position.set(-0.14, 0.34, 0.62);
  bodyPivot.add(earL);
  const earR = earL.clone();
  earR.position.x = 0.14;
  bodyPivot.add(earR);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), eyeMat);
  eyeL.position.set(-0.1, 0.2, 0.82);
  eyeL.layers.enable(BLOOM_LAYER);
  bodyPivot.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.1;
  eyeR.layers.enable(BLOOM_LAYER);
  bodyPivot.add(eyeR);

  // Dorsal bone spines
  for (let i = 0; i < 3; i++) {
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 4), plateMat);
    spine.position.set(0, 0.32, 0.25 - i * 0.32);
    spine.rotation.x = -0.35;
    bodyPivot.add(spine);
  }

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 5), furMat);
  tail.position.set(0, 0.12, -0.76);
  tail.rotation.x = -Math.PI / 3;
  bodyPivot.add(tail);

  const limbs: THREE.Object3D[] = [];
  const legCoords = [
    [-0.2, 0.38],
    [0.2, 0.38],
    [-0.2, -0.42],
    [0.2, -0.42],
  ];
  legCoords.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.62, 6), furMat);
    leg.position.set(lx, -0.31, lz);
    leg.castShadow = true;
    bodyPivot.add(leg);
    limbs.push(leg);
  });

  return {
    root,
    bodyPivot,
    limbs,
    hitFlashMeshes: [torso, chest, head],
  };
}

/**
 * Enemy 2: Cursed Sentinel (Oni) with horned mask, armored pauldrons, corrupted core, and jagged glaive.
 */
export function createCursedOniRig(textures: ProceduralTextureSet): EnemyRig {
  const root = new THREE.Group();
  addShadowDisc(root, 0.95, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.0;
  root.add(bodyPivot);

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x262129,
    metalness: 0.68,
    roughness: 0.42,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a34,
    roughness: 0.8,
    metalness: 0.1,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 3.0,
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.82, 8), armorMat);
  torso.position.y = 0.42;
  torso.scale.set(1.18, 1, 0.85);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const corruptedCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), coreMat);
  corruptedCore.position.set(0, 0.48, 0.32);
  corruptedCore.layers.enable(BLOOM_LAYER);
  bodyPivot.add(corruptedCore);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.34), skinMat);
  head.position.y = 1.02;
  head.castShadow = true;
  bodyPivot.add(head);

  // Oni horns
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 5), armorMat);
  hornL.position.set(-0.16, 1.28, 0.08);
  hornL.rotation.z = 0.38;
  hornL.rotation.x = 0.2;
  bodyPivot.add(hornL);
  const hornR = hornL.clone();
  hornR.position.x = 0.16;
  hornR.rotation.z = -0.38;
  bodyPivot.add(hornR);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), coreMat);
  eyeL.position.set(-0.09, 1.04, 0.18);
  eyeL.layers.enable(BLOOM_LAYER);
  bodyPivot.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  eyeR.layers.enable(BLOOM_LAYER);
  bodyPivot.add(eyeR);

  // Legs
  const limbs: THREE.Object3D[] = [];
  [-0.22, 0.22].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.92, 7), armorMat);
    leg.position.set(lx, 0.48, 0);
    leg.castShadow = true;
    root.add(leg);
    limbs.push(leg);
  });

  // Weapon Arm + Jagged Halberd
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.52, 0.72, 0);
  bodyPivot.add(weaponPivot);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.56, 7), skinMat);
  arm.position.y = -0.25;
  arm.castShadow = true;
  weaponPivot.add(arm);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.85, 6), armorMat);
  shaft.position.set(0, -0.45, 0.36);
  shaft.rotation.x = Math.PI / 2 - 0.25;
  weaponPivot.add(shaft);

  const halberdBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.22), coreMat);
  halberdBlade.position.set(0, -0.18, 1.15);
  halberdBlade.rotation.x = 0.4;
  halberdBlade.layers.enable(BLOOM_LAYER);
  weaponPivot.add(halberdBlade);

  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.56, 7), skinMat);
  leftArm.position.set(-0.52, 0.48, 0);
  leftArm.castShadow = true;
  bodyPivot.add(leftArm);

  return {
    root,
    bodyPivot,
    limbs,
    weaponPivot,
    hitFlashMeshes: [torso, head],
  };
}

export interface LootDropRig {
  root: THREE.Group;
  orbMesh: THREE.Mesh;
  beamMesh: THREE.Mesh | null;
}

/**
 * 3D Loot Drop: Spinning Gold Coin, Upgrade Stone Crystal, or Glowing Rarity Orb with vertical beam.
 */
export function createLootDropRig(
  kind: 'gold' | 'upgrade_stone' | 'equipment',
  colorHex: number,
): LootDropRig {
  const root = new THREE.Group();

  if (kind === 'gold') {
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 1.9,
      metalness: 0.85,
      roughness: 0.2,
    });
    const orbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 12), coinMat);
    orbMesh.rotation.x = Math.PI / 2;
    orbMesh.position.y = 0.35;
    orbMesh.layers.enable(BLOOM_LAYER);
    root.add(orbMesh);
    return { root, orbMesh, beamMesh: null };
  }

  const orbMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: kind === 'upgrade_stone' ? 3.2 : 2.8,
    metalness: 0.4,
    roughness: 0.2,
  });

  const geo =
    kind === 'upgrade_stone'
      ? new THREE.OctahedronGeometry(0.26, 0)
      : new THREE.IcosahedronGeometry(0.28, 0);

  const orbMesh = new THREE.Mesh(geo, orbMat);
  orbMesh.position.y = 0.48;
  orbMesh.layers.enable(BLOOM_LAYER);
  root.add(orbMesh);

  // Subtle vertical rarity light beam
  const beamMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: kind === 'upgrade_stone' ? 0.32 : 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.26, kind === 'upgrade_stone' ? 3.2 : 4.8, 10, 1, true),
    beamMat,
  );
  beamMesh.position.y = kind === 'upgrade_stone' ? 1.6 : 2.4;
  beamMesh.layers.enable(BLOOM_LAYER);
  root.add(beamMesh);

  return { root, orbMesh, beamMesh };
}

