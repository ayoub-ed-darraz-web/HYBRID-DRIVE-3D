import * as THREE from 'three';

export interface AutoLabMaterialLibrary {
  carBodyPaint: THREE.MeshPhysicalMaterial;
  carBodyTrim: THREE.MeshStandardMaterial;
  automotiveGlass: THREE.MeshPhysicalMaterial;
  headlightLens: THREE.MeshStandardMaterial;
  taillightLens: THREE.MeshStandardMaterial;
  chassisSteel: THREE.MeshStandardMaterial;
  castAluminum: THREE.MeshStandardMaterial;
  machinedSteel: THREE.MeshPhysicalMaterial;
  polishedChrome: THREE.MeshPhysicalMaterial;
  forgedSteelDark: THREE.MeshStandardMaterial;
  copperBrass: THREE.MeshStandardMaterial;
  clutchFriction: THREE.MeshStandardMaterial;
  caliperRed: THREE.MeshPhysicalMaterial;
  brakeDiscIron: THREE.MeshStandardMaterial;
  hydraulicLine: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  springBlue: THREE.MeshPhysicalMaterial;
  exhaustInox: THREE.MeshStandardMaterial;
  radiatorCore: THREE.MeshStandardMaterial;
  batteryCase: THREE.MeshStandardMaterial;
  fuelTankPolymer: THREE.MeshStandardMaterial;
  powerFlowPulse: THREE.MeshBasicMaterial;
  dispose: () => void;
}

/**
 * Generates a procedural brushed metal / micro-grain bump & roughness CanvasTexture.
 */
function createProceduralMetalGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 110 + Math.floor(Math.sin(y * 0.4) * 18 + (y % 7) * 3);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a procedural slotted & cross-drilled brake rotor bump texture.
 */
function createBrakeRotorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#404040';
    ctx.lineWidth = 3;
    const cx = 128;
    const cy = 128;
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 52, cy + Math.sin(angle) * 52);
      ctx.lineTo(cx + Math.cos(angle + 0.18) * 116, cy + Math.sin(angle + 0.18) * 116);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a procedural tire tread bump texture.
 */
function createTireTreadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#505050';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#959595';
    for (let y = 0; y < 256; y += 16) {
      ctx.fillRect(16, y, 90, 10);
      ctx.fillRect(150, (y + 8) % 256, 90, 10);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createAutoLabMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): AutoLabMaterialLibrary {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const metalGrain = createProceduralMetalGrainTexture(maxAniso);
  const rotorBump = createBrakeRotorTexture(maxAniso);
  const tireTread = createTireTreadTexture(maxAniso);

  const carBodyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b, // Deep metallic graphite-blue titanium
    metalness: 0.82,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
  });

  const carBodyTrim = new THREE.MeshStandardMaterial({
    color: 0x0f1319,
    metalness: 0.35,
    roughness: 0.72,
  });

  const automotiveGlass = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    metalness: 0.05,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.28 : 1.0,
    ior: 1.52,
    thickness: 0.4,
    depthWrite: false,
  });

  const headlightLens = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    roughness: 0.15,
    metalness: 0.2,
  });

  const taillightLens = new THREE.MeshStandardMaterial({
    color: 0xfecaca,
    emissive: 0xef4444,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.2,
  });

  const chassisSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.78,
    roughness: 0.45,
    bumpMap: metalGrain,
    bumpScale: 0.004,
  });

  const castAluminum = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.34,
    bumpMap: metalGrain,
    bumpScale: 0.006,
  });

  const machinedSteel = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.94,
    roughness: 0.18,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    bumpMap: metalGrain,
    bumpScale: 0.003,
  });

  const polishedChrome = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.98,
    roughness: 0.08,
    clearcoat: 0.5,
  });

  const forgedSteelDark = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.88,
    roughness: 0.32,
  });

  const copperBrass = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.88,
    roughness: 0.25,
  });

  const clutchFriction = new THREE.MeshStandardMaterial({
    color: 0x3f3f46,
    metalness: 0.25,
    roughness: 0.82,
    bumpMap: metalGrain,
    bumpScale: 0.012,
  });

  const caliperRed = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    metalness: 0.65,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const brakeDiscIron = new THREE.MeshStandardMaterial({
    color: 0xa1a1aa,
    metalness: 0.9,
    roughness: 0.28,
    bumpMap: rotorBump,
    bumpScale: 0.015,
  });

  const hydraulicLine = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    metalness: 0.6,
    roughness: 0.3,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.08,
    roughness: 0.85,
    bumpMap: tireTread,
    bumpScale: 0.02,
  });

  const springBlue = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    metalness: 0.55,
    roughness: 0.25,
    clearcoat: 0.7,
  });

  const exhaustInox = new THREE.MeshStandardMaterial({
    color: 0xa8a29e,
    metalness: 0.86,
    roughness: 0.3,
  });

  const radiatorCore = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.85,
    roughness: 0.52,
    bumpMap: metalGrain,
    bumpScale: 0.02,
  });

  const batteryCase = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.2,
    roughness: 0.65,
  });

  const fuelTankPolymer = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.25,
    roughness: 0.6,
  });

  const powerFlowPulse = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });

  const allMaterials = [
    carBodyPaint,
    carBodyTrim,
    automotiveGlass,
    headlightLens,
    taillightLens,
    chassisSteel,
    castAluminum,
    machinedSteel,
    polishedChrome,
    forgedSteelDark,
    copperBrass,
    clutchFriction,
    caliperRed,
    brakeDiscIron,
    hydraulicLine,
    tireRubber,
    springBlue,
    exhaustInox,
    radiatorCore,
    batteryCase,
    fuelTankPolymer,
    powerFlowPulse,
  ];

  return {
    carBodyPaint,
    carBodyTrim,
    automotiveGlass,
    headlightLens,
    taillightLens,
    chassisSteel,
    castAluminum,
    machinedSteel,
    polishedChrome,
    forgedSteelDark,
    copperBrass,
    clutchFriction,
    caliperRed,
    brakeDiscIron,
    hydraulicLine,
    tireRubber,
    springBlue,
    exhaustInox,
    radiatorCore,
    batteryCase,
    fuelTankPolymer,
    powerFlowPulse,
    dispose: () => {
      metalGrain.dispose();
      rotorBump.dispose();
      tireTread.dispose();
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
