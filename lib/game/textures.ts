import * as THREE from 'three';

export interface ProceduralTextureSet {
  groundAlbedo: THREE.CanvasTexture;
  cobbleAlbedo: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  barkAlbedo: THREE.CanvasTexture;
  softGlow: THREE.CanvasTexture;
  dispose: () => void;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Dark Eastern Earth & Moss Ground Texture
  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 512;
  groundCanvas.height = 512;
  const gCtx = groundCanvas.getContext('2d')!;
  gCtx.fillStyle = '#181c20';
  gCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = seededNoise(i, 1.3) * 512;
    const y = seededNoise(i, 7.9) * 512;
    const r = 4 + seededNoise(i, 3.1) * 18;
    const kind = seededNoise(i, 9.7);
    if (kind < 0.35) {
      gCtx.fillStyle = 'rgba(26, 34, 29, 0.28)'; // dark moss
    } else if (kind < 0.7) {
      gCtx.fillStyle = 'rgba(34, 29, 25, 0.25)'; // damp soil
    } else {
      gCtx.fillStyle = 'rgba(14, 17, 22, 0.3)'; // shadow grit
    }
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }

  // Fine pebbles
  for (let i = 0; i < 900; i++) {
    const x = seededNoise(i, 11.1) * 512;
    const y = seededNoise(i, 19.4) * 512;
    const s = 1 + seededNoise(i, 5.2) * 2.5;
    gCtx.fillStyle = seededNoise(i, 2.8) > 0.5 ? 'rgba(65, 72, 78, 0.35)' : 'rgba(12, 14, 18, 0.5)';
    gCtx.fillRect(x, y, s, s);
  }

  const groundAlbedo = new THREE.CanvasTexture(groundCanvas);
  groundAlbedo.colorSpace = THREE.SRGBColorSpace;
  groundAlbedo.wrapS = THREE.RepeatWrapping;
  groundAlbedo.wrapT = THREE.RepeatWrapping;
  groundAlbedo.repeat.set(16, 16);
  groundAlbedo.anisotropy = anisotropy;

  // 2. Cobblestone Village Plaza Albedo + Bump Map
  const cobbleCanvas = document.createElement('canvas');
  cobbleCanvas.width = 512;
  cobbleCanvas.height = 512;
  const cCtx = cobbleCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Mortar background
  cCtx.fillStyle = '#121519';
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#1a1a1a';
  bCtx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const cols = 10;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const idx = r * 31 + c;
      const jitterX = (seededNoise(idx, 1.7) - 0.5) * 6;
      const jitterY = (seededNoise(idx, 4.3) - 0.5) * 5;
      const x = c * cellW + offset + 3 + jitterX;
      const y = r * cellH + 3 + jitterY;
      const w = cellW - 7;
      const h = cellH - 7;

      const shade = 44 + Math.floor(seededNoise(idx, 8.1) * 26);
      const warmTint = seededNoise(idx, 12.2) > 0.65 ? 5 : 0;
      cCtx.fillStyle = `rgb(${shade + warmTint}, ${shade + 2}, ${shade + 6})`;
      cCtx.beginPath();
      cCtx.roundRect(x, y, w, h, 7);
      cCtx.fill();

      // Subtle bevel highlight
      cCtx.strokeStyle = 'rgba(130, 140, 155, 0.16)';
      cCtx.lineWidth = 1.5;
      cCtx.stroke();

      // Bump height
      const bVal = 175 + Math.floor(seededNoise(idx, 6.4) * 60);
      bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bCtx.beginPath();
      bCtx.roundRect(x, y, w, h, 7);
      bCtx.fill();
    }
  }

  const cobbleAlbedo = new THREE.CanvasTexture(cobbleCanvas);
  cobbleAlbedo.colorSpace = THREE.SRGBColorSpace;
  cobbleAlbedo.wrapS = THREE.RepeatWrapping;
  cobbleAlbedo.wrapT = THREE.RepeatWrapping;
  cobbleAlbedo.repeat.set(4, 4);
  cobbleAlbedo.anisotropy = anisotropy;

  const cobbleBump = new THREE.CanvasTexture(bumpCanvas);
  cobbleBump.colorSpace = THREE.NoColorSpace;
  cobbleBump.wrapS = THREE.RepeatWrapping;
  cobbleBump.wrapT = THREE.RepeatWrapping;
  cobbleBump.repeat.set(4, 4);
  cobbleBump.anisotropy = anisotropy;

  // 3. Carved Granite / Obsidian Stone Texture
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 256;
  stoneCanvas.height = 256;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#2a2f38';
  sCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1200; i++) {
    const x = seededNoise(i, 2.1) * 256;
    const y = seededNoise(i, 6.7) * 256;
    const size = 2 + seededNoise(i, 9.3) * 8;
    const v = 30 + Math.floor(seededNoise(i, 4.9) * 32);
    sCtx.fillStyle = `rgba(${v}, ${v + 3}, ${v + 8}, 0.4)`;
    sCtx.fillRect(x, y, size, size * 0.6);
  }
  // Carved horizontal grooves
  sCtx.strokeStyle = 'rgba(10, 12, 16, 0.55)';
  sCtx.lineWidth = 2;
  for (let y = 32; y < 256; y += 64) {
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.lineTo(256, y);
    sCtx.stroke();
  }

  const stoneAlbedo = new THREE.CanvasTexture(stoneCanvas);
  stoneAlbedo.colorSpace = THREE.SRGBColorSpace;
  stoneAlbedo.wrapS = THREE.RepeatWrapping;
  stoneAlbedo.wrapT = THREE.RepeatWrapping;
  stoneAlbedo.anisotropy = anisotropy;

  // 4. Gnarled Dark Bark Texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const kCtx = barkCanvas.getContext('2d')!;
  kCtx.fillStyle = '#251c17';
  kCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 160; i++) {
    const x = seededNoise(i, 3.3) * 256;
    const w = 2 + seededNoise(i, 5.5) * 5;
    kCtx.fillStyle = seededNoise(i, 8.8) > 0.45 ? 'rgba(16, 11, 8, 0.65)' : 'rgba(56, 44, 34, 0.35)';
    kCtx.fillRect(x, 0, w, 256);
  }

  const barkAlbedo = new THREE.CanvasTexture(barkCanvas);
  barkAlbedo.colorSpace = THREE.SRGBColorSpace;
  barkAlbedo.wrapS = THREE.RepeatWrapping;
  barkAlbedo.wrapT = THREE.RepeatWrapping;
  barkAlbedo.anisotropy = anisotropy;

  // 5. Soft Radial Glow / Contact Shadow Texture
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const glCtx = glowCanvas.getContext('2d')!;
  const grad = glCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.45)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  glCtx.fillStyle = grad;
  glCtx.fillRect(0, 0, 128, 128);

  const softGlow = new THREE.CanvasTexture(glowCanvas);
  softGlow.colorSpace = THREE.SRGBColorSpace;

  return {
    groundAlbedo,
    cobbleAlbedo,
    cobbleBump,
    stoneAlbedo,
    barkAlbedo,
    softGlow,
    dispose: () => {
      groundAlbedo.dispose();
      cobbleAlbedo.dispose();
      cobbleBump.dispose();
      stoneAlbedo.dispose();
      barkAlbedo.dispose();
      softGlow.dispose();
    },
  };
}
