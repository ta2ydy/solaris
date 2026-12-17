import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export const BLOOM_LAYER = 1;

export interface WarriorRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  torsoPivot: THREE.Group;
  headPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  capePivot: THREE.Group;
  capeMidPivot: THREE.Group;
  capeTipPivot: THREE.Group;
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
  torsoPivot?: THREE.Group;
  limbs: THREE.Object3D[];
  weaponPivot?: THREE.Group;
  leftArmPivot?: THREE.Group;
  tailPivot?: THREE.Group;
  hitFlashMeshes: THREE.Mesh[];
}

export interface VillageBuildResult {
  group: THREE.Group;
  torches: TorchRig[];
  banners: THREE.Mesh[];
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
 * Armored Eastern Fantasy Bladewarden with heroic V-taper proportions, dark metallic PBR plates,
 * layered lamellar pauldrons, horned kabuto war-mask, 3-segment flowing cape, and curved two-handed Odachi.
 */
export function createWarriorRig(textures: ProceduralTextureSet): WarriorRig {
  const root = new THREE.Group();
  addShadowDisc(root, 0.92, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.0;
  root.add(bodyPivot);

  const torsoPivot = new THREE.Group();
  bodyPivot.add(torsoPivot);

  // Sunlit Polished Steel & Royal Crimson PBR Armor Palette
  const obsidianSteelMat = new THREE.MeshStandardMaterial({
    color: 0x6b7a90,
    metalness: 0.88,
    roughness: 0.22,
  });
  const blackIronMat = new THREE.MeshStandardMaterial({
    color: 0x262f3e,
    metalness: 0.8,
    roughness: 0.42,
  });
  const gunmetalEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x9aa8bd,
    metalness: 0.92,
    roughness: 0.16,
  });
  const antiqueGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd9a845,
    metalness: 0.9,
    roughness: 0.22,
  });
  const crimsonClothMat = new THREE.MeshStandardMaterial({
    color: 0xa11d27,
    metalness: 0.06,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });

  // Articulated Armored Legs (cuisse, winged poleyn knee-guard, tapered greave, sabaton)
  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.205, 0.96, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.095, 0.46, 10),
      blackIronMat,
    );
    thigh.position.y = -0.23;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const thighPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.32, 0.08),
      obsidianSteelMat,
    );
    thighPlate.position.set(side * 0.02, -0.22, 0.075);
    thighPlate.rotation.y = side * 0.18;
    thighPlate.castShadow = true;
    legPivot.add(thighPlate);

    // Sculpted Knee Guard (Poleyn)
    const knee = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.095, 1),
      gunmetalEdgeMat,
    );
    knee.scale.set(1.05, 1.15, 0.9);
    knee.position.set(0, -0.46, 0.065);
    knee.castShadow = true;
    legPivot.add(knee);

    const kneeRivet = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.032, 0),
      antiqueGoldMat,
    );
    kneeRivet.position.set(0, -0.46, 0.145);
    legPivot.add(kneeRivet);

    // Tapered Armored Greave
    const greave = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.072, 0.46, 10),
      obsidianSteelMat,
    );
    greave.position.y = -0.69;
    greave.castShadow = true;
    legPivot.add(greave);

    const shinRidge = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.38, 0.06),
      gunmetalEdgeMat,
    );
    shinRidge.position.set(0, -0.69, 0.075);
    legPivot.add(shinRidge);

    // Armored Sabaton Boot
    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.12, 0.27),
      blackIronMat,
    );
    boot.position.set(0, -0.9, 0.05);
    boot.castShadow = true;
    legPivot.add(boot);

    const toeCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.14, 4),
      gunmetalEdgeMat,
    );
    toeCap.rotation.x = Math.PI / 2;
    toeCap.rotation.y = Math.PI / 4;
    toeCap.position.set(0, -0.91, 0.22);
    legPivot.add(toeCap);

    root.add(legPivot);
    return legPivot;
  };

  const leftLegPivot = makeLeg(-1);
  const rightLegPivot = makeLeg(1);

  // Narrow Armored Waist & War-Belt
  const waistCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.245, 0.225, 0.22, 10),
    blackIronMat,
  );
  waistCore.position.y = 0.06;
  waistCore.scale.set(1.06, 1, 0.78);
  waistCore.castShadow = true;
  torsoPivot.add(waistCore);

  const warBelt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.275, 0.12, 12),
    antiqueGoldMat,
  );
  warBelt.position.y = 0.02;
  warBelt.scale.set(1.08, 1, 0.84);
  warBelt.castShadow = true;
  torsoPivot.add(warBelt);

  const beltBuckle = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.075, 0),
    antiqueGoldMat,
  );
  beltBuckle.position.set(0, 0.02, 0.24);
  beltBuckle.scale.set(1.2, 1.0, 0.55);
  torsoPivot.add(beltBuckle);

  const crimsonSash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.28, 0.07, 10),
    crimsonClothMat,
  );
  crimsonSash.position.y = -0.05;
  crimsonSash.scale.set(1.08, 1, 0.84);
  torsoPivot.add(crimsonSash);

  // Layered Kusazuri Tassets (6 articulated hip armor skirts)
  const tassetAngles = [0.42, -0.42, 1.38, -1.38, 2.45, -2.45];
  tassetAngles.forEach((angle, idx) => {
    const tassetGroup = new THREE.Group();
    tassetGroup.position.set(Math.sin(angle) * 0.25, -0.04, Math.cos(angle) * 0.21);
    tassetGroup.rotation.y = angle;
    tassetGroup.rotation.x = -0.22;

    const upperPlate = new THREE.Mesh(
      new THREE.BoxGeometry(idx < 2 ? 0.2 : 0.23, 0.2, 0.045),
      blackIronMat,
    );
    upperPlate.position.y = -0.1;
    upperPlate.castShadow = true;
    tassetGroup.add(upperPlate);

    const lowerPlate = new THREE.Mesh(
      new THREE.BoxGeometry(idx < 2 ? 0.22 : 0.25, 0.18, 0.04),
      obsidianSteelMat,
    );
    lowerPlate.position.set(0, -0.27, 0.015);
    lowerPlate.rotation.x = -0.08;
    lowerPlate.castShadow = true;
    tassetGroup.add(lowerPlate);

    const goldRim = new THREE.Mesh(
      new THREE.BoxGeometry(idx < 2 ? 0.23 : 0.26, 0.025, 0.05),
      antiqueGoldMat,
    );
    goldRim.position.set(0, -0.36, 0.02);
    tassetGroup.add(goldRim);

    torsoPivot.add(tassetGroup);
  });

  // Heroic V-Taper Sculpted Chest & Lamellar Cuirass
  const torsoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.37, 0.24, 0.58, 12),
    obsidianSteelMat,
  );
  torsoBase.position.y = 0.42;
  torsoBase.scale.set(1.22, 1, 0.8);
  torsoBase.castShadow = true;
  torsoPivot.add(torsoBase);

  // Layered Front Breastplate Lames
  for (let i = 0; i < 3; i++) {
    const lame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34 - i * 0.035, 0.31 - i * 0.035, 0.15, 10, 1, false, -0.95, 1.9),
      i === 0 ? obsidianSteelMat : blackIronMat,
    );
    lame.position.set(0, 0.52 - i * 0.14, 0.045);
    lame.scale.set(1.12, 1, 0.85);
    lame.castShadow = true;
    torsoPivot.add(lame);
  }

  // Central Sternum Ridge & Gold Trim
  const sternumRidge = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.46, 0.09),
    antiqueGoldMat,
  );
  sternumRidge.position.set(0, 0.43, 0.29);
  torsoPivot.add(sternumRidge);

  // High Armored Gorget Collar
  const gorget = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.14, 12),
    blackIronMat,
  );
  gorget.position.y = 0.74;
  gorget.castShadow = true;
  torsoPivot.add(gorget);

  const gorgetTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.225, 0.02, 6, 16),
    antiqueGoldMat,
  );
  gorgetTrim.rotation.x = Math.PI / 2;
  gorgetTrim.position.y = 0.79;
  torsoPivot.add(gorgetTrim);

  // Multi-Segment Flowing Crimson Cape (3 Articulated Cloth Segments)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.73, -0.25);
  torsoPivot.add(capePivot);

  // Shoulder Mantle Fur/Armor Collar
  const mantle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 0.14, 10, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    blackIronMat,
  );
  mantle.position.set(0, -0.02, 0.06);
  capePivot.add(mantle);

  const capeClaspL = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), antiqueGoldMat);
  capeClaspL.position.set(-0.27, 0.01, 0.06);
  capePivot.add(capeClaspL);
  const capeClaspR = capeClaspL.clone();
  capeClaspR.position.x = 0.27;
  capePivot.add(capeClaspR);

  const makeCapePanel = (topW: number, botW: number, len: number, forked: boolean) => {
    const s = new THREE.Shape();
    s.moveTo(-topW / 2, 0);
    s.lineTo(topW / 2, 0);
    s.lineTo(botW / 2, -len);
    if (forked) {
      s.lineTo(botW * 0.24, -len * 0.78);
      s.lineTo(0, -len * 1.12);
      s.lineTo(-botW * 0.24, -len * 0.78);
    }
    s.lineTo(-botW / 2, -len);
    s.closePath();
    return new THREE.ShapeGeometry(s, 4);
  };

  const capeUpperMesh = new THREE.Mesh(makeCapePanel(0.54, 0.72, 0.46, false), crimsonClothMat);
  capeUpperMesh.rotation.x = 0.16;
  capeUpperMesh.castShadow = true;
  capePivot.add(capeUpperMesh);

  const capeMidPivot = new THREE.Group();
  capeMidPivot.position.set(0, -0.44, -0.07);
  capePivot.add(capeMidPivot);

  const capeMidMesh = new THREE.Mesh(makeCapePanel(0.72, 0.88, 0.48, false), crimsonClothMat);
  capeMidMesh.rotation.x = 0.08;
  capeMidMesh.castShadow = true;
  capeMidPivot.add(capeMidMesh);

  const capeTipPivot = new THREE.Group();
  capeTipPivot.position.set(0, -0.46, -0.04);
  capeMidPivot.add(capeTipPivot);

  const capeTipMesh = new THREE.Mesh(makeCapePanel(0.88, 0.98, 0.42, true), crimsonClothMat);
  capeTipMesh.rotation.x = 0.06;
  capeTipMesh.castShadow = true;
  capeTipPivot.add(capeTipMesh);

  // Detailed Helmet (Kabuto Dome, Flared Shikoro, Oni Menpo Mask, Recessed Visor, Horns & Crest)
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.92;
  torsoPivot.add(headPivot);

  const skullCore = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), blackIronMat);
  skullCore.scale.set(0.95, 1.05, 1.02);
  skullCore.castShadow = true;
  headPivot.add(skullCore);

  const kabutoDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    obsidianSteelMat,
  );
  kabutoDome.position.y = 0.03;
  kabutoDome.castShadow = true;
  headPivot.add(kabutoDome);

  // Flared Shikoro Neck Guard (2 tiers)
  const shikoroUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.29, 0.12, 12, 1, true, Math.PI * 0.32, Math.PI * 1.36),
    blackIronMat,
  );
  shikoroUpper.position.set(0, -0.02, -0.02);
  shikoroUpper.rotation.y = Math.PI;
  headPivot.add(shikoroUpper);

  const shikoroLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.33, 0.11, 12, 1, true, Math.PI * 0.36, Math.PI * 1.28),
    obsidianSteelMat,
  );
  shikoroLower.position.set(0, -0.1, -0.03);
  shikoroLower.rotation.y = Math.PI;
  headPivot.add(shikoroLower);

  // Armored Oni Menpo Face Mask
  const menpo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.12, 0.16, 8, 1, false, -0.95, 1.9),
    blackIronMat,
  );
  menpo.position.set(0, -0.08, 0.04);
  headPivot.add(menpo);

  // Helm Brow Plate + Golden Crescent + Swept Horns
  const browPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.06, 0.08),
    gunmetalEdgeMat,
  );
  browPlate.position.set(0, 0.07, 0.19);
  browPlate.rotation.x = 0.18;
  headPivot.add(browPlate);

  const crest = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.022, 6, 16, Math.PI * 1.15),
    antiqueGoldMat,
  );
  crest.position.set(0, 0.23, 0.18);
  crest.rotation.z = -Math.PI * 0.08;
  crest.rotation.x = -0.25;
  headPivot.add(crest);

  const hornL = new THREE.Mesh(
    new THREE.ConeGeometry(0.038, 0.28, 6),
    antiqueGoldMat,
  );
  hornL.position.set(-0.16, 0.24, 0.12);
  hornL.rotation.z = 0.58;
  hornL.rotation.x = 0.25;
  headPivot.add(hornL);
  const hornR = hornL.clone();
  hornR.position.x = 0.16;
  hornR.rotation.z = -0.58;
  headPivot.add(hornR);

  // Recessed Dark Visor Slit + Ember Eyes (subtle selective bloom)
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: 0xff6a1a,
    emissiveIntensity: 1.95,
  });
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.04), visorMat);
  visor.position.set(0, 0.015, 0.185);
  visor.layers.enable(BLOOM_LAYER);
  headPivot.add(visor);

  // Broad Shoulders, 3-Tiered Layered Pauldrons & Vambraces
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.49, 0.67, 0);
    torsoPivot.add(armPivot);

    // Tier 1: Domed Main Pauldron
    const pauldronMain = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      obsidianSteelMat,
    );
    pauldronMain.scale.set(1.25, 0.85, 1.12);
    pauldronMain.rotation.z = -side * 0.42;
    pauldronMain.castShadow = true;
    armPivot.add(pauldronMain);

    // Tier 2 & 3: Cascading Lamellar Shoulder Lames
    const lameMid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.1, 10, 1, false, -0.9, 1.8),
      blackIronMat,
    );
    lameMid.position.set(side * 0.06, -0.1, 0);
    lameMid.rotation.y = (side * Math.PI) / 2;
    lameMid.rotation.z = -side * 0.28;
    lameMid.castShadow = true;
    armPivot.add(lameMid);

    const lameLow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.19, 0.09, 10, 1, false, -0.9, 1.8),
      gunmetalEdgeMat,
    );
    lameLow.position.set(side * 0.08, -0.18, 0);
    lameLow.rotation.y = (side * Math.PI) / 2;
    lameLow.rotation.z = -side * 0.22;
    armPivot.add(lameLow);

    // Shoulder Ridge Fin + Gold Trim
    const shoulderFin = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.22, 5),
      gunmetalEdgeMat,
    );
    shoulderFin.position.set(side * 0.14, 0.15, 0);
    shoulderFin.rotation.z = -side * 0.65;
    armPivot.add(shoulderFin);

    const pauldronTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.018, 6, 14),
      antiqueGoldMat,
    );
    pauldronTrim.rotation.x = Math.PI / 2;
    pauldronTrim.rotation.y = side * 0.42;
    pauldronTrim.position.y = -0.02;
    armPivot.add(pauldronTrim);

    // Upper Arm, Elbow Cop & Bladed Forearm Vambrace
    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.078, 0.34, 8),
      blackIronMat,
    );
    upperArm.position.y = -0.21;
    upperArm.castShadow = true;
    armPivot.add(upperArm);

    const elbowCop = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.082, 0),
      gunmetalEdgeMat,
    );
    elbowCop.position.set(side * 0.02, -0.37, -0.03);
    armPivot.add(elbowCop);

    const gauntlet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.068, 0.32, 8),
      obsidianSteelMat,
    );
    gauntlet.position.y = -0.5;
    gauntlet.castShadow = true;
    armPivot.add(gauntlet);

    const vambraceFin = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.24, 0.06),
      antiqueGoldMat,
    );
    vambraceFin.position.set(side * 0.075, -0.5, 0);
    armPivot.add(vambraceFin);

    return armPivot;
  };

  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Larger Curved Two-Handed Eastern Odachi Blade attached to Right Gauntlet
  const swordPivot = new THREE.Group();
  swordPivot.position.set(0, -0.62, 0.09);
  swordPivot.rotation.x = Math.PI / 2 - 0.16;
  rightArmPivot.add(swordPivot);

  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.029, 0.42, 8),
    crimsonClothMat,
  );
  grip.position.y = -0.13;
  swordPivot.add(grip);

  const pommel = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.052, 0),
    antiqueGoldMat,
  );
  pommel.position.y = -0.36;
  swordPivot.add(pommel);

  // Ornate Winged Tsuba Crossguard
  const guardCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.05, 0.09),
    antiqueGoldMat,
  );
  guardCore.position.y = 0.09;
  swordPivot.add(guardCore);

  const guardWingL = new THREE.Mesh(
    new THREE.ConeGeometry(0.036, 0.12, 4),
    antiqueGoldMat,
  );
  guardWingL.position.set(-0.15, 0.12, 0);
  guardWingL.rotation.z = 0.65;
  swordPivot.add(guardWingL);
  const guardWingR = guardWingL.clone();
  guardWingR.position.x = 0.15;
  guardWingR.rotation.z = -0.65;
  swordPivot.add(guardWingR);

  // Curved Two-Handed Odachi Blade (Extruded Swept Profile in YZ plane -> X is thickness)
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xedf3fc,
    metalness: 0.94,
    roughness: 0.14,
  });
  const odachiShape = new THREE.Shape();
  odachiShape.moveTo(0, -0.045);
  odachiShape.quadraticCurveTo(0.85, -0.02, 1.48, 0.08);
  odachiShape.lineTo(1.72, 0.155); // Swept Kissaki Tip
  odachiShape.quadraticCurveTo(1.42, 0.145, 0.85, 0.06);
  odachiShape.quadraticCurveTo(0.4, 0.03, 0, 0.042);
  odachiShape.closePath();

  const odachiGeo = new THREE.ExtrudeGeometry(odachiShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  // Rotate so blade extends along +Y and curves gracefully along -Z (edge forward along +Z)
  odachiGeo.rotateZ(Math.PI / 2);
  odachiGeo.rotateY(Math.PI / 2);
  odachiGeo.translate(-0.009, 0.11, 0);

  const blade = new THREE.Mesh(odachiGeo, bladeMat);
  blade.castShadow = true;
  swordPivot.add(blade);

  // Curved Glowing Runic Fuller Strip (Selective Bloom)
  const glowShape = new THREE.Shape();
  glowShape.moveTo(0.05, -0.012);
  glowShape.quadraticCurveTo(0.82, 0.015, 1.44, 0.105);
  glowShape.lineTo(1.5, 0.12);
  glowShape.quadraticCurveTo(0.82, 0.032, 0.05, 0.012);
  glowShape.closePath();

  const glowGeo = new THREE.ExtrudeGeometry(glowShape, {
    depth: 0.026,
    bevelEnabled: false,
  });
  glowGeo.rotateZ(Math.PI / 2);
  glowGeo.rotateY(Math.PI / 2);
  glowGeo.translate(-0.013, 0.11, 0);

  const swordGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff6b3d,
    emissive: 0xff451a,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const swordGlowMesh = new THREE.Mesh(glowGeo, swordGlowMat);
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
  const swordAuraMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.12, 1.68, 8, 1, true),
    swordAuraMat,
  );
  swordAuraMesh.position.set(0, 0.96, -0.05);
  swordAuraMesh.rotation.x = -0.07;
  swordAuraMesh.visible = false;
  swordAuraMesh.layers.enable(BLOOM_LAYER);
  swordPivot.add(swordAuraMesh);

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    rightArmPivot,
    leftArmPivot,
    leftLegPivot,
    rightLegPivot,
    capePivot,
    capeMidPivot,
    capeTipPivot,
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
    emissiveIntensity: 1.55,
    transparent: true,
    opacity: 0.88,
  });
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.46, 7), flameOuterMat);
  flameOuter.position.y = height + 0.32;
  flameOuter.layers.enable(BLOOM_LAYER);
  root.add(flameOuter);

  const flameInnerMat = new THREE.MeshStandardMaterial({
    color: 0xffe082,
    emissive: 0xff9f1a,
    emissiveIntensity: 2.1,
  });
  const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), flameInnerMat);
  flameInner.position.y = height + 0.24;
  flameInner.layers.enable(BLOOM_LAYER);
  root.add(flameInner);

  const light = new THREE.PointLight(0xff7d2c, 4.8, 16, 1.75);
  light.position.set(0, height + 0.45, 0);
  light.castShadow = withShadow;
  root.add(light);

  return {
    root,
    flameInner,
    flameOuter,
    light,
    baseIntensity: 4.8,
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
    color: 0x7c2522,
    roughness: 0.65,
    metalness: 0.08,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.86,
    metalness: 0.06,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xc99c46,
    metalness: 0.84,
    roughness: 0.28,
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
 * Wooden Eastern Gate for West & East village exits.
 */
export function createWoodenVillageGate(
  x: number,
  z: number,
  rotY: number,
  textures: ProceduralTextureSet,
): THREE.Group {
  const gate = new THREE.Group();
  gate.position.set(x, 0, z);
  gate.rotation.y = rotY;

  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.82,
    metalness: 0.05,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofTileAlbedo,
    roughness: 0.72,
    metalness: 0.1,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.86,
  });

  [-2.0, 2.0].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), stoneMat);
    plinth.position.set(px, 0.225, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    gate.add(plinth);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 8), timberMat);
    post.position.set(px, 2.0, 0);
    post.castShadow = true;
    gate.add(post);
  });

  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.24, 0.28), timberMat);
  crossBeam.position.y = 3.35;
  crossBeam.castShadow = true;
  gate.add(crossBeam);

  const roofSlopeA = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 1.15), roofMat);
  roofSlopeA.position.set(0, 3.92, 0.44);
  roofSlopeA.rotation.x = 0.34;
  roofSlopeA.castShadow = true;
  gate.add(roofSlopeA);

  const roofSlopeB = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 1.15), roofMat);
  roofSlopeB.position.set(0, 3.92, -0.44);
  roofSlopeB.rotation.x = -0.34;
  roofSlopeB.castShadow = true;
  gate.add(roofSlopeB);

  return gate;
}

/**
 * Multi-tier Sunlit Eastern Pine / Cedar Tree.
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
    roughness: 0.9,
    metalness: 0.02,
  });

  const foliageLowMat = new THREE.MeshStandardMaterial({
    color: 0x265830,
    roughness: 0.84,
    metalness: 0.03,
  });
  const foliageHighMat = new THREE.MeshStandardMaterial({
    color: 0x35703c,
    roughness: 0.82,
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

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + 0.4;
    const root = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.8), barkMat);
    root.position.set(Math.sin(angle) * 0.36, 0.14, Math.cos(angle) * 0.36);
    root.rotation.y = angle;
    root.rotation.x = 0.35;
    tree.add(root);
  }

  const canopyTiers = [
    { x: -0.35, y: 2.75, z: 0.2, r: 1.55, h: 1.15, top: false },
    { x: 0.42, y: 3.45, z: -0.22, r: 1.35, h: 1.05, top: false },
    { x: -0.1, y: 4.15, z: 0.05, r: 1.15, h: 1.05, top: true },
    { x: 0.12, y: 4.85, z: 0.04, r: 0.78, h: 0.9, top: true },
  ];
  canopyTiers.forEach((tier) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r, tier.h, 7),
      tier.top ? foliageHighMat : foliageLowMat,
    );
    cone.position.set(tier.x, tier.y, tier.z);
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);
  });

  return tree;
}

/**
 * Eastern Timber-and-Tiled-Roof Village Pavilion / House.
 */
export function createEasternHouse(
  x: number,
  z: number,
  rotY: number,
  textures: ProceduralTextureSet,
  trimColor = 0x8f2822,
): THREE.Group {
  const house = new THREE.Group();
  house.position.set(x, 0, z);
  house.rotation.y = rotY;

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.85,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0xe3d8c3,
    roughness: 0.88,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.82,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofTileAlbedo,
    roughness: 0.7,
    metalness: 0.12,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimColor,
    roughness: 0.65,
  });

  // Raised stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 4.2), stoneMat);
  plinth.position.y = 0.225;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  house.add(plinth);

  // Main plaster wall body
  const walls = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 3.4), plasterMat);
  walls.position.y = 1.7;
  walls.castShadow = true;
  walls.receiveShadow = true;
  house.add(walls);

  // Corner timber beams
  [
    [-2.2, -1.7],
    [2.2, -1.7],
    [-2.2, 1.7],
    [2.2, 1.7],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), timberMat);
    col.position.set(cx, 1.75, cz);
    col.castShadow = true;
    house.add(col);
  });

  // Wooden door & warm window shutters
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.8, 0.12), timberMat);
  door.position.set(0, 1.35, 1.72);
  house.add(door);

  [-1.25, 1.25].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 0.1), trimMat);
    frame.position.set(wx, 1.85, 1.72);
    house.add(frame);
  });

  // Tiered pitched Eastern roof
  const eave = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 4.5), timberMat);
  eave.position.y = 3.0;
  eave.castShadow = true;
  house.add(eave);

  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.85, 1.55, 4), roofMat);
  lowerRoof.position.y = 3.82;
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.scale.set(1.12, 1, 0.88);
  lowerRoof.castShadow = true;
  lowerRoof.receiveShadow = true;
  house.add(lowerRoof);

  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.15, 4), roofMat);
  upperRoof.position.y = 4.65;
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.scale.set(1.15, 1, 0.86);
  upperRoof.castShadow = true;
  house.add(upperRoof);

  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), trimMat);
  finial.position.y = 5.32;
  house.add(finial);

  return house;
}

/**
 * Village Market Stall with wooden frame, cloth awning, and merchant goods.
 */
export function createMarketStall(
  x: number,
  z: number,
  rotY: number,
  textures: ProceduralTextureSet,
  awningColor = 0xb8382c,
): THREE.Group {
  const stall = new THREE.Group();
  stall.position.set(x, 0, z);
  stall.rotation.y = rotY;

  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.84,
  });
  const awningMat = new THREE.MeshStandardMaterial({
    color: awningColor,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf2e3c6,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  // Counter table
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 1.15), timberMat);
  counter.position.set(0, 0.425, 0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  stall.add(counter);

  // Corner posts
  [
    [-1.12, -0.52],
    [1.12, -0.52],
    [-1.12, 0.52],
    [1.12, 0.52],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.25, 6), timberMat);
    post.position.set(px, 1.125, pz);
    post.castShadow = true;
    stall.add(post);
  });

  // Sloped cloth awning + accent band
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 1.65), awningMat);
  awning.position.set(0, 2.28, 0.05);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  stall.add(awning);

  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.1, 0.28), stripeMat);
  trimBand.position.set(0, 2.15, 0.72);
  trimBand.rotation.x = 0.22;
  stall.add(trimBand);

  // Merchant crates & ceramic jars on counter
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.45), timberMat);
  crate.position.set(-0.62, 1.06, 0);
  crate.castShadow = true;
  stall.add(crate);

  const jarMat = new THREE.MeshStandardMaterial({ color: 0x3b6c8c, roughness: 0.45 });
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.42, 8), jarMat);
  jar.position.set(0.55, 1.06, 0.1);
  jar.castShadow = true;
  stall.add(jar);

  return stall;
}

/**
 * Fluttering Eastern Village Banner on cedar pole.
 */
export function createVillageBanner(
  x: number,
  z: number,
  rotY: number,
  colorHex: number,
  textures: ProceduralTextureSet,
): { group: THREE.Group; cloth: THREE.Mesh } {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.85,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.84,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.36, 8), stoneMat);
  base.position.y = 0.18;
  base.castShadow = true;
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 4.1, 7), timberMat);
  pole.position.y = 2.05;
  pole.castShadow = true;
  group.add(pole);

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 6), timberMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0.45, 3.85, 0);
  group.add(crossbar);

  const clothGeo = new THREE.PlaneGeometry(0.86, 2.05, 2, 4);
  clothGeo.translate(0.45, -1.02, 0);
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0, 3.84, 0.03);
  cloth.castShadow = true;
  group.add(cloth);

  return { group, cloth };
}

/**
 * Low Carved Stone Perimeter Wall Segment with Timber Cap.
 */
function createVillageWallSegment(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  textures: ProceduralTextureSet,
): THREE.Group {
  const seg = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.86,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.barkAlbedo,
    roughness: 0.84,
  });

  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, len), stoneMat);
  wall.position.set((x1 + x2) / 2, 0.525, (z1 + z2) / 2);
  wall.rotation.y = angle;
  wall.castShadow = true;
  wall.receiveShadow = true;
  seg.add(wall);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, len + 0.1), timberMat);
  cap.position.set((x1 + x2) / 2, 1.1, (z1 + z2) / 2);
  cap.rotation.y = angle;
  cap.castShadow = true;
  seg.add(cap);

  return seg;
}

/**
 * Centerpiece Safe First Village Square: sunlit octagonal cobblestone plaza,
 * perimeter stone walls & Eastern gates, houses, stalls, banners, Blacksmith Forge & NPC.
 */
export function createVillageSquare(textures: ProceduralTextureSet): VillageBuildResult {
  const group = new THREE.Group();
  const torches: TorchRig[] = [];
  const banners: THREE.Mesh[] = [];
  const colliders: Array<{ x: number; z: number; r: number }> = [];

  const cobbleMat = new THREE.MeshStandardMaterial({
    map: textures.cobbleAlbedo,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.04,
    roughness: 0.78,
    metalness: 0.06,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.85,
    metalness: 0.06,
  });

  // Raised octagonal sunlit cobblestone plaza (Y=0.02 to avoid Z-fighting)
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

  // Clean Safe Zone boundary aura ring & subtle boundary markers
  const safeAuraMat = new THREE.MeshBasicMaterial({
    color: 0xd97706,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const safeBoundaryRing = new THREE.Mesh(new THREE.RingGeometry(9.92, 10.22, 48), safeAuraMat);
  safeBoundaryRing.rotation.x = -Math.PI / 2;
  safeBoundaryRing.position.y = 0.065;
  group.add(safeBoundaryRing);

  const outerRimGlow = new THREE.Mesh(
    new THREE.RingGeometry(9.6, 9.9, 48),
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  outerRimGlow.rotation.x = -Math.PI / 2;
  outerRimGlow.position.y = 0.062;
  group.add(outerRimGlow);

  // 4 Perimeter Torches/Lantern Posts around Village Square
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

  // Northern Shrine Gate & West/East Wooden Gates leading out to Hunting Grounds
  const northGate = createShrineGate(0, -10.2, textures);
  group.add(northGate);
  colliders.push({ x: -2.4, z: -10.2, r: 0.55 });
  colliders.push({ x: 2.4, z: -10.2, r: 0.55 });

  const westGate = createWoodenVillageGate(-10.6, 0, Math.PI / 2, textures);
  group.add(westGate);
  colliders.push({ x: -10.6, z: -2.0, r: 0.48 });
  colliders.push({ x: -10.6, z: 2.0, r: 0.48 });

  const eastGate = createWoodenVillageGate(10.6, 0, -Math.PI / 2, textures);
  group.add(eastGate);
  colliders.push({ x: 10.6, z: -2.0, r: 0.48 });
  colliders.push({ x: 10.6, z: 2.0, r: 0.48 });

  // Low Carved Stone Perimeter Walls framing corners of the Village Square
  const wallPairs: Array<[number, number, number, number]> = [
    [-10.4, -2.5, -9.8, -9.6],
    [-9.8, -9.6, -2.9, -10.2],
    [2.9, -10.2, 9.8, -9.6],
    [9.8, -9.6, 10.4, -2.5],
    [-10.4, 2.5, -9.8, 9.6],
    [-9.8, 9.6, -3.5, 10.4],
    [3.5, 10.4, 9.8, 9.6],
    [9.8, 9.6, 10.4, 2.5],
  ];
  wallPairs.forEach(([x1, z1, x2, z2]) => {
    group.add(createVillageWallSegment(x1, z1, x2, z2, textures));
    // Add mid-segment collider so players walk cleanly through the gates
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    colliders.push({ x: mx, z: mz, r: 1.65 });
  });

  // Eastern Village Houses / Pavilions surrounding the Square
  const houseSpecs = [
    { x: -13.8, z: 8.6, ry: Math.PI * 0.25, trim: 0x992b24 },
    { x: 13.8, z: 8.6, ry: -Math.PI * 0.25, trim: 0x265c78 },
    { x: 13.9, z: -7.0, ry: -Math.PI * 0.65, trim: 0x992b24 },
  ];
  houseSpecs.forEach((h) => {
    group.add(createEasternHouse(h.x, h.z, h.ry, textures, h.trim));
    colliders.push({ x: h.x, z: h.z, r: 2.85 });
  });

  // Market Stalls inside/beside the Village Plaza
  const stall1 = createMarketStall(6.8, 2.6, -Math.PI * 0.42, textures, 0xb8382c);
  group.add(stall1);
  colliders.push({ x: 6.8, z: 2.6, r: 1.35 });

  const stall2 = createMarketStall(-2.2, 7.6, Math.PI * 0.95, textures, 0x2b5e8a);
  group.add(stall2);
  colliders.push({ x: -2.2, z: 7.6, r: 1.35 });

  // Fluttering Village Banners flanking the North & East/West Gates
  const bannerSpecs = [
    { x: -3.5, z: -10.5, ry: 0.2, color: 0xb52424 },
    { x: 3.5, z: -10.5, ry: Math.PI - 0.2, color: 0xb52424 },
    { x: -11.0, z: -3.1, ry: 0.6, color: 0xc28a26 },
    { x: 11.0, z: -3.1, ry: -0.6, color: 0xc28a26 },
  ];
  bannerSpecs.forEach((b) => {
    const built = createVillageBanner(b.x, b.z, b.ry, b.color, textures);
    group.add(built.group);
    banners.push(built.cloth);
    colliders.push({ x: b.x, z: b.z, r: 0.35 });
  });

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
  const roofTileMat = new THREE.MeshStandardMaterial({
    map: textures.roofTileAlbedo,
    roughness: 0.72,
    metalness: 0.1,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x3b4454,
    metalness: 0.85,
    roughness: 0.3,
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
    emissiveIntensity: 3.2,
    roughness: 0.4,
  });
  const forgeEmbers = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 0.65), emberMat);
  forgeEmbers.position.set(0, 1.18, 0.02);
  forgeEmbers.layers.enable(BLOOM_LAYER);
  forgeGroup.add(forgeEmbers);

  const forgeLight = new THREE.PointLight(0xff6b24, 5.5, 13, 1.6);
  forgeLight.position.set(0, 1.65, 0.4);
  forgeGroup.add(forgeLight);

  // Timber Canopy & Eastern Tiled Roof over Forge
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

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 3.5), roofTileMat);
  roofLeft.position.set(-1.05, 3.35, 0.1);
  roofLeft.rotation.z = 0.32;
  roofLeft.castShadow = true;
  forgeGroup.add(roofLeft);

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 3.5), roofTileMat);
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

  // NPC Blacksmith Master standing beside the Anvil
  const npcSilhouette = new THREE.Group();
  npcSilhouette.position.set(-4.1, 0.05, 1.65);
  npcSilhouette.rotation.y = Math.PI * 0.42;

  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0x2b3e58,
    roughness: 0.86,
    metalness: 0.06,
  });
  const leatherApronMat = new THREE.MeshStandardMaterial({
    color: 0x5c3622,
    roughness: 0.88,
    metalness: 0.05,
  });
  const strawHatMat = new THREE.MeshStandardMaterial({
    color: 0x9c7b46,
    roughness: 0.9,
  });
  const npcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.4, 1.42, 9), tunicMat);
  npcBody.position.y = 0.71;
  npcBody.castShadow = true;
  npcSilhouette.add(npcBody);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.14), leatherApronMat);
  apron.position.set(0, 0.68, 0.24);
  npcSilhouette.add(apron);

  const npcShoulders = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), tunicMat);
  npcShoulders.position.y = 1.38;
  npcShoulders.scale.set(1.2, 0.65, 0.9);
  npcSilhouette.add(npcShoulders);

  const npcHat = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.28, 10), strawHatMat);
  npcHat.position.y = 1.72;
  npcHat.castShadow = true;
  npcSilhouette.add(npcHat);

  // NPC Warm Lantern
  const npcLantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffcc66,
      emissive: 0xff9922,
      emissiveIntensity: 2.6,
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
      emissiveIntensity: 2.9,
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
    banners,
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
    emissiveIntensity: 2.1,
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
    opacity: 0.34,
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
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.62, 34, 12, 1, true), beamMat);
  skyBeam.position.y = 17.5;
  skyBeam.layers.enable(BLOOM_LAYER);
  root.add(skyBeam);

  const outerBeamMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skyBeamOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.3, 34, 12, 1, true), outerBeamMat);
  skyBeamOuter.position.y = 17.5;
  skyBeamOuter.layers.enable(BLOOM_LAYER);
  root.add(skyBeamOuter);

  const light = new THREE.PointLight(0x38bdf8, 6.5, 22, 1.7);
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
 * Enemy 1: Armored Dire Ash-Wolf with sculpted ribcage, spiked iron collar/shoulders,
 * fanged skull snout, dorsal spines, clawed legs, and articulated barbed tail.
 */
export function createShadowWolfRig(textures: ProceduralTextureSet): EnemyRig {
  const root = new THREE.Group();
  addShadowDisc(root, 0.82, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.68;
  root.add(bodyPivot);

  const furMat = new THREE.MeshStandardMaterial({
    color: 0x2c3240,
    roughness: 0.82,
    metalness: 0.14,
  });
  const ironArmorMat = new THREE.MeshStandardMaterial({
    color: 0x5c677d,
    roughness: 0.34,
    metalness: 0.82,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xc2b7a3,
    roughness: 0.62,
    metalness: 0.1,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff2a3a,
    emissive: 0xff1e2d,
    emissiveIntensity: 2.0,
  });

  // Tapered Muscular Ribcage & Loin (no boxes)
  const ribcage = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), furMat);
  ribcage.scale.set(0.76, 0.72, 1.15);
  ribcage.position.set(0, 0.06, 0.28);
  ribcage.castShadow = true;
  bodyPivot.add(ribcage);

  const loin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.62, 8), furMat);
  loin.rotation.x = Math.PI / 2;
  loin.position.set(0, 0.02, -0.25);
  loin.castShadow = true;
  bodyPivot.add(loin);

  const hindquarters = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), furMat);
  hindquarters.scale.set(0.85, 0.88, 1.05);
  hindquarters.position.set(0, 0.01, -0.45);
  hindquarters.castShadow = true;
  bodyPivot.add(hindquarters);

  // Iron Shoulder Plates + Spiked Collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 6, 10), ironArmorMat);
  collar.position.set(0, 0.12, 0.56);
  collar.rotation.x = -0.35;
  bodyPivot.add(collar);

  [-1, 1].forEach((side) => {
    const shPlate = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      ironArmorMat,
    );
    shPlate.position.set(side * 0.22, 0.14, 0.34);
    shPlate.rotation.z = -side * 0.65;
    shPlate.castShadow = true;
    bodyPivot.add(shPlate);

    const shSpike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 4), boneMat);
    shSpike.position.set(side * 0.32, 0.26, 0.34);
    shSpike.rotation.z = -side * 0.8;
    bodyPivot.add(shSpike);
  });

  // Fierce Elongated Skull & Snout with Fangs
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), ironArmorMat);
  cranium.scale.set(0.9, 0.82, 1.15);
  cranium.position.set(0, 0.2, 0.72);
  cranium.castShadow = true;
  bodyPivot.add(cranium);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), furMat);
  snout.rotation.x = Math.PI / 2 + 0.12;
  snout.position.set(0, 0.16, 0.98);
  snout.castShadow = true;
  bodyPivot.add(snout);

  const lowerJaw = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 5), furMat);
  lowerJaw.rotation.x = Math.PI / 2 + 0.3;
  lowerJaw.position.set(0, 0.08, 0.94);
  bodyPivot.add(lowerJaw);

  [-0.06, 0.06].forEach((fx) => {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 4), boneMat);
    fang.position.set(fx, 0.11, 1.04);
    fang.rotation.x = Math.PI;
    bodyPivot.add(fang);
  });

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 4), furMat);
  earL.position.set(-0.13, 0.36, 0.62);
  earL.rotation.z = 0.28;
  earL.rotation.x = -0.35;
  bodyPivot.add(earL);
  const earR = earL.clone();
  earR.position.x = 0.13;
  earR.rotation.z = -0.28;
  bodyPivot.add(earR);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
  eyeL.position.set(-0.09, 0.22, 0.86);
  eyeL.layers.enable(BLOOM_LAYER);
  bodyPivot.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  eyeR.layers.enable(BLOOM_LAYER);
  bodyPivot.add(eyeR);

  // Jagged Dorsal Bone Spines
  for (let i = 0; i < 4; i++) {
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.26 - i * 0.02, 4), boneMat);
    spine.position.set(0, 0.32 - i * 0.02, 0.38 - i * 0.26);
    spine.rotation.x = -0.45;
    bodyPivot.add(spine);
  }

  // Articulated Barbed Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.1, -0.64);
  bodyPivot.add(tailPivot);

  const tailSeg = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.62, 5), furMat);
  tailSeg.position.set(0, 0.12, -0.26);
  tailSeg.rotation.x = -Math.PI / 2.6;
  tailPivot.add(tailSeg);

  const tailBarb = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 4), ironArmorMat);
  tailBarb.position.set(0, 0.25, -0.52);
  tailBarb.rotation.x = -Math.PI / 2.6;
  tailPivot.add(tailBarb);

  // Articulated Clawed Legs
  const limbs: THREE.Object3D[] = [];
  const legCoords = [
    [-0.22, 0.38],
    [0.22, 0.38],
    [-0.2, -0.44],
    [0.2, -0.44],
  ];
  legCoords.forEach(([lx, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, -0.05, lz);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.055, 0.34, 6), furMat);
    upper.position.y = -0.17;
    upper.rotation.x = 0.2;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.32, 6), ironArmorMat);
    lower.position.set(0, -0.44, -0.03);
    lower.rotation.x = -0.18;
    lower.castShadow = true;
    legPivot.add(lower);

    const paw = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), boneMat);
    paw.rotation.x = Math.PI / 2;
    paw.position.set(0, -0.6, 0.05);
    legPivot.add(paw);

    bodyPivot.add(legPivot);
    limbs.push(legPivot);
  });

  return {
    root,
    bodyPivot,
    limbs,
    tailPivot,
    hitFlashMeshes: [ribcage, loin, cranium, snout],
  };
}

/**
 * Enemy 2: Hunched Armored Revenant / Cursed Oni Sentinel with exposed metallic ribcage,
 * glowing soul core, horned fanged skull mask, spiked pauldrons, and jagged curved cleaver-glaive.
 */
export function createCursedOniRig(textures: ProceduralTextureSet): EnemyRig {
  const root = new THREE.Group();
  addShadowDisc(root, 0.98, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.0;
  root.add(bodyPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.rotation.x = 0.22; // Menacing hunched predatory posture
  bodyPivot.add(torsoPivot);

  const smokedIronMat = new THREE.MeshStandardMaterial({
    color: 0x2b3242,
    metalness: 0.84,
    roughness: 0.34,
  });
  const rustedBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x8c6838,
    metalness: 0.78,
    roughness: 0.38,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0x6f7c5c,
    roughness: 0.72,
    metalness: 0.1,
  });
  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x2c1b29,
    roughness: 0.88,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 1.95,
  });

  // Armored Pelvis & Tattered Skirt Shroud
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.2, 8),
    smokedIronMat,
  );
  pelvis.position.y = 0.04;
  pelvis.castShadow = true;
  torsoPivot.add(pelvis);

  const shroud = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.44, 0.56, 8, 1, true),
    shroudMat,
  );
  shroud.position.y = -0.22;
  torsoPivot.add(shroud);

  // Hunched Armored Spine & Exposed Metallic Ribcage
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.22, 0.76, 8),
    smokedIronMat,
  );
  torso.position.y = 0.46;
  torso.scale.set(1.24, 1, 0.82);
  torso.castShadow = true;
  torsoPivot.add(torso);

  // Exposed Bone/Iron Rib Arcs surrounding the Corrupted Core
  for (let i = 0; i < 3; i++) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.26 - i * 0.025, 0.032, 5, 10, Math.PI * 1.25),
      boneMat,
    );
    rib.position.set(0, 0.58 - i * 0.13, 0.08);
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = -Math.PI * 0.125;
    torsoPivot.add(rib);
  }

  // Dorsal Vertebrae Spikes along Hunched Back
  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.24, 4),
      rustedBronzeMat,
    );
    spike.position.set(0, 0.32 + i * 0.17, -0.28);
    spike.rotation.x = -1.15;
    torsoPivot.add(spike);
  }

  // Smoldering Corrupted Heart Core inside Ribcage
  const corruptedCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), coreMat);
  corruptedCore.position.set(0, 0.48, 0.24);
  corruptedCore.layers.enable(BLOOM_LAYER);
  torsoPivot.add(corruptedCore);

  // Menacing Skull / Oni War-Mask Head (No Box)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.0, 0.12);
  headGroup.rotation.x = -0.15; // Keeps gaze forward despite hunched spine
  torsoPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), boneMat);
  cranium.scale.set(0.92, 1.06, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const warHelm = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
    smokedIronMat,
  );
  warHelm.position.y = 0.03;
  warHelm.castShadow = true;
  headGroup.add(warHelm);

  const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 6), smokedIronMat);
  jaw.rotation.x = Math.PI;
  jaw.position.set(0, -0.14, 0.06);
  headGroup.add(jaw);

  [-0.055, 0, 0.055].forEach((tx) => {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.075, 4), boneMat);
    tooth.position.set(tx, -0.08, 0.17);
    headGroup.add(tooth);
  });

  // Asymmetrical Jagged Horns
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 5), rustedBronzeMat);
  hornL.position.set(-0.17, 0.28, 0.04);
  hornL.rotation.z = 0.46;
  hornL.rotation.x = 0.24;
  headGroup.add(hornL);
  const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 5), rustedBronzeMat);
  hornR.position.set(0.17, 0.24, 0.04);
  hornR.rotation.z = -0.52;
  hornR.rotation.x = 0.2;
  headGroup.add(hornR);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), coreMat);
  eyeL.position.set(-0.08, 0.02, 0.18);
  eyeL.layers.enable(BLOOM_LAYER);
  headGroup.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  eyeR.layers.enable(BLOOM_LAYER);
  headGroup.add(eyeR);

  // Armored Skeletal/Revenant Legs with Knee Spikes
  const limbs: THREE.Object3D[] = [];
  [-0.22, 0.22].forEach((lx) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.94, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.44, 7), smokedIronMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const kneeSpike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 4), rustedBronzeMat);
    kneeSpike.rotation.x = Math.PI / 2.5;
    kneeSpike.position.set(0, -0.44, 0.11);
    legPivot.add(kneeSpike);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.072, 0.46, 7), smokedIronMat);
    shin.position.y = -0.68;
    shin.castShadow = true;
    legPivot.add(shin);

    const foot = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), smokedIronMat);
    foot.rotation.x = Math.PI / 2;
    foot.rotation.y = Math.PI / 4;
    foot.position.set(0, -0.9, 0.08);
    legPivot.add(foot);

    root.add(legPivot);
    limbs.push(legPivot);
  });

  // Helper to build Spiked Oni Pauldron
  const addSpikedPauldron = (pivot: THREE.Group, side: -1 | 1) => {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.58),
      smokedIronMat,
    );
    dome.scale.set(1.2, 0.85, 1.1);
    dome.rotation.z = -side * 0.45;
    dome.castShadow = true;
    pivot.add(dome);

    const spikeA = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.28, 4), rustedBronzeMat);
    spikeA.position.set(side * 0.14, 0.18, 0);
    spikeA.rotation.z = -side * 0.6;
    pivot.add(spikeA);

    const spikeB = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 4), boneMat);
    spikeB.position.set(side * 0.22, 0.06, 0.06);
    spikeB.rotation.z = -side * 0.95;
    pivot.add(spikeB);
  };

  // Weapon Arm + Jagged Curved Cleaver-Glaive
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.54, 0.74, 0);
  torsoPivot.add(weaponPivot);
  addSpikedPauldron(weaponPivot, 1);

  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.36, 7), boneMat);
  rUpper.position.y = -0.22;
  rUpper.castShadow = true;
  weaponPivot.add(rUpper);

  const rForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.34, 7), smokedIronMat);
  rForearm.position.set(0, -0.5, 0.08);
  rForearm.rotation.x = -0.35;
  rForearm.castShadow = true;
  weaponPivot.add(rForearm);

  // Heavy Jagged Cleaver-Glaive
  const glaiveGroup = new THREE.Group();
  glaiveGroup.position.set(0, -0.62, 0.22);
  glaiveGroup.rotation.x = Math.PI / 2 - 0.32;
  weaponPivot.add(glaiveGroup);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 2.05, 7), smokedIronMat);
  shaft.position.y = 0.25;
  glaiveGroup.add(shaft);

  // Extruded Jagged Crescent Cleaver Head
  const cleaverShape = new THREE.Shape();
  cleaverShape.moveTo(0, 0.02);
  cleaverShape.lineTo(0.45, 0.04);
  cleaverShape.lineTo(0.54, 0.16);
  cleaverShape.lineTo(0.42, 0.24);
  cleaverShape.lineTo(0.28, 0.18);
  cleaverShape.lineTo(0.22, 0.32); // Jagged notch
  cleaverShape.lineTo(0.02, 0.26);
  cleaverShape.quadraticCurveTo(-0.08, 0.14, 0, 0.02);
  cleaverShape.closePath();

  const cleaverGeo = new THREE.ExtrudeGeometry(cleaverShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  cleaverGeo.rotateZ(Math.PI / 2);
  cleaverGeo.rotateY(Math.PI / 2);
  cleaverGeo.translate(-0.013, 0.95, 0);

  const cleaverBlade = new THREE.Mesh(cleaverGeo, rustedBronzeMat);
  cleaverBlade.castShadow = true;
  glaiveGroup.add(cleaverBlade);

  const cleaverEdge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.045), coreMat);
  cleaverEdge.position.set(0, 1.24, 0.22);
  cleaverEdge.rotation.x = 0.25;
  cleaverEdge.layers.enable(BLOOM_LAYER);
  glaiveGroup.add(cleaverEdge);

  // Left Armored Arm with Clawed Gauntlet
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.54, 0.74, 0);
  torsoPivot.add(leftArmPivot);
  addSpikedPauldron(leftArmPivot, -1);

  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.36, 7), boneMat);
  lUpper.position.y = -0.22;
  lUpper.castShadow = true;
  leftArmPivot.add(lUpper);

  const lForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.34, 7), smokedIronMat);
  lForearm.position.set(0, -0.5, 0.08);
  lForearm.rotation.x = -0.35;
  lForearm.castShadow = true;
  leftArmPivot.add(lForearm);

  return {
    root,
    bodyPivot,
    torsoPivot,
    limbs,
    weaponPivot,
    leftArmPivot,
    hitFlashMeshes: [torso, cranium, warHelm],
  };
}

/**
 * Far-North Mini-Boss: Shadow Warlord (Obsidian & Crimson Oni Chieftain) with
 * horned crown helm, dual spiked skull pauldrons, smoldering chest core, tattered cape,
 * and massive notched Obsidian War Halberd.
 */
export function createWarlordBossRig(textures: ProceduralTextureSet): EnemyRig {
  const root = new THREE.Group();
  addShadowDisc(root, 1.55, textures.softGlow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.32;
  root.add(bodyPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.rotation.x = 0.12;
  bodyPivot.add(torsoPivot);

  const obsidianSteelMat = new THREE.MeshStandardMaterial({
    color: 0x222738,
    metalness: 0.88,
    roughness: 0.28,
  });
  const crimsonTrimMat = new THREE.MeshStandardMaterial({
    color: 0x9c1b30,
    metalness: 0.45,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd9a53b,
    metalness: 0.88,
    roughness: 0.24,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xc2b7a3,
    roughness: 0.62,
    metalness: 0.12,
  });
  const crimsonCoreMat = new THREE.MeshStandardMaterial({
    color: 0xff2e55,
    emissive: 0xe11d48,
    emissiveIntensity: 2.35,
  });

  // Armored Greaves & Tassets
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.42, 0.32, 8),
    obsidianSteelMat,
  );
  pelvis.position.y = 0.06;
  pelvis.castShadow = true;
  torsoPivot.add(pelvis);

  const warSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.64, 0.78, 8, 1, true),
    crimsonTrimMat,
  );
  warSkirt.position.y = -0.32;
  torsoPivot.add(warSkirt);

  // Broad Warlord Chestplate
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.34, 1.08, 8),
    obsidianSteelMat,
  );
  torso.position.y = 0.64;
  torso.scale.set(1.28, 1, 0.84);
  torso.castShadow = true;
  torsoPivot.add(torso);

  // Glowing Crimson War Core
  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), crimsonCoreMat);
  chestCore.position.set(0, 0.7, 0.38);
  chestCore.layers.enable(BLOOM_LAYER);
  torsoPivot.add(chestCore);

  // Heavy Cape
  const cape = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.65, 2, 3),
    crimsonTrimMat,
  );
  cape.position.set(0, 0.32, -0.44);
  cape.rotation.x = 0.16;
  torsoPivot.add(cape);

  // Crowned Horned Warhelm
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.38, 0.08);
  torsoPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), obsidianSteelMat);
  cranium.scale.set(0.95, 1.08, 1.0);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.18, 8), goldTrimMat);
  crown.position.y = 0.14;
  headGroup.add(crown);

  // Twin sweeping boss horns
  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.56, 6), boneMat);
    horn.position.set(side * 0.28, 0.34, -0.02);
    horn.rotation.z = -side * 0.62;
    horn.rotation.x = 0.18;
    headGroup.add(horn);

    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.036, 0.04), crimsonCoreMat);
    eye.position.set(side * 0.1, 0.02, 0.26);
    eye.rotation.z = side * 0.22;
    eye.layers.enable(BLOOM_LAYER);
    headGroup.add(eye);
  });

  // Heavy Armored Legs
  const limbs: THREE.Group[] = [];
  [-0.25, 0.25].forEach((lx) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, -0.05, 0);
    bodyPivot.add(legPivot);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.62, 7), obsidianSteelMat);
    thigh.position.y = -0.32;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.62, 7), crimsonTrimMat);
    greave.position.y = -0.88;
    greave.castShadow = true;
    legPivot.add(greave);

    limbs.push(legPivot);
  });

  const addBossPauldron = (parent: THREE.Group, side: number) => {
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.56),
      obsidianSteelMat,
    );
    pauldron.rotation.z = -side * 0.45;
    pauldron.castShadow = true;
    parent.add(pauldron);

    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.42, 5), goldTrimMat);
    spike.position.set(side * 0.18, 0.24, 0);
    spike.rotation.z = -side * 0.58;
    parent.add(spike);
  };

  // Right Weapon Arm + Massive Obsidian War Halberd
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.72, 1.02, 0);
  torsoPivot.add(weaponPivot);
  addBossPauldron(weaponPivot, 1);

  const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.85, 7), obsidianSteelMat);
  rArm.position.y = -0.44;
  rArm.castShadow = true;
  weaponPivot.add(rArm);

  const halberdGroup = new THREE.Group();
  halberdGroup.position.set(0, -0.82, 0.22);
  halberdGroup.rotation.x = Math.PI / 2 - 0.25;
  weaponPivot.add(halberdGroup);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 2.9, 8), obsidianSteelMat);
  shaft.position.y = 0.45;
  halberdGroup.add(shaft);

  const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.56), obsidianSteelMat);
  axeHead.position.set(0, 1.62, 0.24);
  axeHead.castShadow = true;
  halberdGroup.add(axeHead);

  const axeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.96, 0.1), crimsonCoreMat);
  axeEdge.position.set(0, 1.62, 0.5);
  axeEdge.layers.enable(BLOOM_LAYER);
  halberdGroup.add(axeEdge);

  // Left Armored Arm
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.72, 1.02, 0);
  torsoPivot.add(leftArmPivot);
  addBossPauldron(leftArmPivot, -1);

  const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.85, 7), obsidianSteelMat);
  lArm.position.y = -0.44;
  lArm.castShadow = true;
  leftArmPivot.add(lArm);

  return {
    root,
    bodyPivot,
    torsoPivot,
    limbs,
    weaponPivot,
    leftArmPivot,
    hitFlashMeshes: [torso, cranium, axeHead],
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
  kind: 'gold' | 'upgrade_stone' | 'equipment' | 'booster',
  colorHex: number,
): LootDropRig {
  const root = new THREE.Group();

  if (kind === 'gold') {
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.25,
    });
    const orbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), coinMat);
    orbMesh.rotation.x = Math.PI / 2;
    orbMesh.position.y = 0.32;
    root.add(orbMesh);
    return { root, orbMesh, beamMesh: null };
  }

  const orbMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: kind === 'upgrade_stone' ? 0.92 : kind === 'booster' ? 0.88 : 0.82,
    metalness: 0.35,
    roughness: 0.28,
  });

  const geo =
    kind === 'upgrade_stone'
      ? new THREE.OctahedronGeometry(0.24, 0)
      : kind === 'booster'
        ? new THREE.OctahedronGeometry(0.25, 0)
        : new THREE.IcosahedronGeometry(0.25, 0);

  const orbMesh = new THREE.Mesh(geo, orbMat);
  orbMesh.position.y = 0.44;
  if (kind === 'booster') {
    const sealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.025, 6, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.55,
        metalness: 0.82,
        roughness: 0.25,
      }),
    );
    sealRing.rotation.x = Math.PI / 2.6;
    orbMesh.add(sealRing);
  }
  root.add(orbMesh);

  // Soft rarity light beam (no bloom blowout)
  const beamMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: kind === 'upgrade_stone' ? 0.13 : kind === 'booster' ? 0.15 : 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.2, kind === 'upgrade_stone' ? 2.1 : 2.8, 10, 1, true),
    beamMat,
  );
  beamMesh.position.y = kind === 'upgrade_stone' ? 1.05 : 1.4;
  root.add(beamMesh);

  return { root, orbMesh, beamMesh };
}

