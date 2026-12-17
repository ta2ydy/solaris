import * as THREE from 'three';

export interface ProceduralTextureSet {
  groundAlbedo: THREE.CanvasTexture;
  dirtPathAlbedo: THREE.CanvasTexture;
  cobbleAlbedo: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  barkAlbedo: THREE.CanvasTexture;
  roofTileAlbedo: THREE.CanvasTexture;
  skyGradient: THREE.CanvasTexture;
  softGlow: THREE.CanvasTexture;
  dispose: () => void;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Lush Sunlit Eastern Meadow Grassland Texture
  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 512;
  groundCanvas.height = 512;
  const gCtx = groundCanvas.getContext('2d')!;
  gCtx.fillStyle = '#4c7834';
  gCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3400; i++) {
    const x = seededNoise(i, 1.3) * 512;
    const y = seededNoise(i, 7.9) * 512;
    const r = 4 + seededNoise(i, 3.1) * 18;
    const kind = seededNoise(i, 9.7);
    if (kind < 0.36) {
      gCtx.fillStyle = 'rgba(92, 140, 58, 0.28)'; // sunlit meadow green
    } else if (kind < 0.68) {
      gCtx.fillStyle = 'rgba(60, 99, 41, 0.26)'; // deeper clover shade
    } else if (kind < 0.9) {
      gCtx.fillStyle = 'rgba(118, 154, 68, 0.2)'; // warm golden grass highlight
    } else {
      gCtx.fillStyle = 'rgba(115, 96, 62, 0.18)'; // warm earth patch
    }
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }

  // Subtle grass blades & tiny meadow pebbles
  for (let i = 0; i < 1100; i++) {
    const x = seededNoise(i, 11.1) * 512;
    const y = seededNoise(i, 19.4) * 512;
    const n = seededNoise(i, 2.8);
    if (n > 0.96) {
      gCtx.fillStyle = 'rgba(246, 224, 130, 0.45)'; // tiny wildflower fleck
      gCtx.fillRect(x, y, 2, 2);
    } else {
      gCtx.fillStyle = n > 0.45 ? 'rgba(130, 172, 74, 0.32)' : 'rgba(46, 76, 32, 0.32)';
      gCtx.fillRect(x, y, 1.5, 3.5);
    }
  }

  const groundAlbedo = new THREE.CanvasTexture(groundCanvas);
  groundAlbedo.colorSpace = THREE.SRGBColorSpace;
  groundAlbedo.wrapS = THREE.RepeatWrapping;
  groundAlbedo.wrapT = THREE.RepeatWrapping;
  groundAlbedo.repeat.set(22, 22);
  groundAlbedo.anisotropy = anisotropy;

  // 2. Sun-Baked Village Dirt Path Texture
  const dirtCanvas = document.createElement('canvas');
  dirtCanvas.width = 256;
  dirtCanvas.height = 256;
  const dCtx = dirtCanvas.getContext('2d')!;
  dCtx.fillStyle = '#9e7e56';
  dCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1400; i++) {
    const x = seededNoise(i, 4.1) * 256;
    const y = seededNoise(i, 8.3) * 256;
    const r = 2 + seededNoise(i, 2.7) * 9;
    const k = seededNoise(i, 5.9);
    dCtx.fillStyle =
      k < 0.4
        ? 'rgba(134, 104, 68, 0.28)'
        : k < 0.78
          ? 'rgba(182, 150, 106, 0.25)'
          : 'rgba(104, 124, 68, 0.14)';
    dCtx.beginPath();
    dCtx.arc(x, y, r, 0, Math.PI * 2);
    dCtx.fill();
  }
  for (let i = 0; i < 380; i++) {
    const x = seededNoise(i, 12.6) * 256;
    const y = seededNoise(i, 14.9) * 256;
    dCtx.fillStyle = seededNoise(i, 6.2) > 0.5 ? 'rgba(205, 185, 152, 0.45)' : 'rgba(95, 72, 46, 0.4)';
    dCtx.fillRect(x, y, 2, 2);
  }

  const dirtPathAlbedo = new THREE.CanvasTexture(dirtCanvas);
  dirtPathAlbedo.colorSpace = THREE.SRGBColorSpace;
  dirtPathAlbedo.wrapS = THREE.RepeatWrapping;
  dirtPathAlbedo.wrapT = THREE.RepeatWrapping;
  dirtPathAlbedo.repeat.set(2, 6);
  dirtPathAlbedo.anisotropy = anisotropy;

  // 3. Sunlit Cobblestone Village Plaza Albedo + Bump Map
  const cobbleCanvas = document.createElement('canvas');
  cobbleCanvas.width = 512;
  cobbleCanvas.height = 512;
  const cCtx = cobbleCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Warm sandy mortar background
  cCtx.fillStyle = '#73685a';
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#242424';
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

      const shade = 132 + Math.floor(seededNoise(idx, 8.1) * 34);
      const warmShift = seededNoise(idx, 12.2) > 0.5 ? 10 : 4;
      cCtx.fillStyle = `rgb(${shade + warmShift}, ${shade + 4}, ${shade - 6})`;
      cCtx.beginPath();
      cCtx.roundRect(x, y, w, h, 7);
      cCtx.fill();

      cCtx.strokeStyle = 'rgba(235, 224, 205, 0.25)';
      cCtx.lineWidth = 1.5;
      cCtx.stroke();

      const bVal = 180 + Math.floor(seededNoise(idx, 6.4) * 60);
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

  // 4. Warm Carved Limestone / Granite Texture
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 256;
  stoneCanvas.height = 256;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#8d9299';
  sCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1100; i++) {
    const x = seededNoise(i, 2.1) * 256;
    const y = seededNoise(i, 6.7) * 256;
    const size = 2 + seededNoise(i, 9.3) * 8;
    const v = 115 + Math.floor(seededNoise(i, 4.9) * 48);
    sCtx.fillStyle = `rgba(${v + 4}, ${v + 2}, ${v - 2}, 0.36)`;
    sCtx.fillRect(x, y, size, size * 0.6);
  }
  sCtx.strokeStyle = 'rgba(65, 68, 74, 0.45)';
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

  // 5. Warm Cedar / Pine Timber & Bark Texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const kCtx = barkCanvas.getContext('2d')!;
  kCtx.fillStyle = '#5c3e29';
  kCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 180; i++) {
    const x = seededNoise(i, 3.3) * 256;
    const w = 2 + seededNoise(i, 5.5) * 5;
    kCtx.fillStyle =
      seededNoise(i, 8.8) > 0.45 ? 'rgba(54, 34, 21, 0.55)' : 'rgba(122, 86, 56, 0.38)';
    kCtx.fillRect(x, 0, w, 256);
  }

  const barkAlbedo = new THREE.CanvasTexture(barkCanvas);
  barkAlbedo.colorSpace = THREE.SRGBColorSpace;
  barkAlbedo.wrapS = THREE.RepeatWrapping;
  barkAlbedo.wrapT = THREE.RepeatWrapping;
  barkAlbedo.anisotropy = anisotropy;

  // 6. Classic Eastern Slate-Blue Curved Roof Tile Texture
  const roofCanvas = document.createElement('canvas');
  roofCanvas.width = 256;
  roofCanvas.height = 256;
  const rCtx = roofCanvas.getContext('2d')!;
  rCtx.fillStyle = '#2d4358';
  rCtx.fillRect(0, 0, 256, 256);

  const tileCols = 8;
  const tileRows = 8;
  const tw = 256 / tileCols;
  const th = 256 / tileRows;
  for (let tr = 0; tr < tileRows; tr++) {
    for (let tc = 0; tc < tileCols; tc++) {
      const tx = tc * tw;
      const ty = tr * th;
      const shade = 40 + Math.floor(seededNoise(tr * 13 + tc, 3.7) * 18);
      rCtx.fillStyle = `rgb(${shade}, ${shade + 22}, ${shade + 42})`;
      rCtx.fillRect(tx + 1, ty + 1, tw - 2, th - 3);
      rCtx.fillStyle = 'rgba(148, 184, 214, 0.22)';
      rCtx.fillRect(tx + 2, ty + 1, tw - 4, 4);
      rCtx.fillStyle = 'rgba(12, 18, 28, 0.38)';
      rCtx.fillRect(tx, ty + th - 3, tw, 3);
    }
  }

  const roofTileAlbedo = new THREE.CanvasTexture(roofCanvas);
  roofTileAlbedo.colorSpace = THREE.SRGBColorSpace;
  roofTileAlbedo.wrapS = THREE.RepeatWrapping;
  roofTileAlbedo.wrapT = THREE.RepeatWrapping;
  roofTileAlbedo.repeat.set(3, 2);
  roofTileAlbedo.anisotropy = anisotropy;

  // 7. Daytime / Golden-Hour Sky Gradient Texture
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext('2d')!;
  const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 256);
  skyGrad.addColorStop(0.0, '#4a8fd9'); // crisp cerulean zenith
  skyGrad.addColorStop(0.45, '#89c2f2'); // pleasant afternoon sky blue
  skyGrad.addColorStop(0.76, '#cbe3f2'); // soft horizon blue-mist
  skyGrad.addColorStop(0.92, '#f2dec0'); // subtle golden-hour horizon warmth
  skyGrad.addColorStop(1.0, '#d7e3dc'); // ground haze blend
  skyCtx.fillStyle = skyGrad;
  skyCtx.fillRect(0, 0, 16, 256);

  const skyGradient = new THREE.CanvasTexture(skyCanvas);
  skyGradient.colorSpace = THREE.SRGBColorSpace;

  // 8. Soft Radial Glow / Contact Shadow Texture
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
    dirtPathAlbedo,
    cobbleAlbedo,
    cobbleBump,
    stoneAlbedo,
    barkAlbedo,
    roofTileAlbedo,
    skyGradient,
    softGlow,
    dispose: () => {
      groundAlbedo.dispose();
      dirtPathAlbedo.dispose();
      cobbleAlbedo.dispose();
      cobbleBump.dispose();
      stoneAlbedo.dispose();
      barkAlbedo.dispose();
      roofTileAlbedo.dispose();
      skyGradient.dispose();
      softGlow.dispose();
    },
  };
}
