import * as THREE from 'three';

export interface AutoLabMaterialLibrary {
  carBodyPaint: THREE.MeshPhysicalMaterial;
  carBodyAccent: THREE.MeshPhysicalMaterial;
  carBodyTrim: THREE.MeshStandardMaterial;
  interiorCockpit: THREE.MeshStandardMaterial;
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
  // Hybrid-specific PBR & Energy-Flow materials
  hybridCyanAnodized: THREE.MeshPhysicalMaterial;
  hvCableOrange: THREE.MeshStandardMaterial;
  hybridBatteryCell: THREE.MeshPhysicalMaterial;
  thermalFlowPulse: THREE.MeshBasicMaterial;
  electricFlowPulse: THREE.MeshBasicMaterial;
  regenFlowPulse: THREE.MeshBasicMaterial;
  thermalLineMat: THREE.MeshBasicMaterial;
  electricLineMat: THREE.MeshBasicMaterial;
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

  // Luxury Liquid Titanium-Silver / Deep Slate Automotive Metallic Clearcoat Paint
  const carBodyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.86,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
    side: THREE.DoubleSide,
  });

  // Roof & Aero Pillars Satin Gunmetal Accent
  const carBodyAccent = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.78,
    roughness: 0.26,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide,
  });

  const carBodyTrim = new THREE.MeshStandardMaterial({
    color: 0x0f141c,
    metalness: 0.4,
    roughness: 0.65,
  });

  const interiorCockpit = new THREE.MeshStandardMaterial({
    color: 0x18202c,
    metalness: 0.22,
    roughness: 0.72,
  });

  const automotiveGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.08,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.3 : 1.0,
    ior: 1.52,
    thickness: 0.35,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const headlightLens = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.85,
    roughness: 0.12,
    metalness: 0.2,
  });

  const taillightLens = new THREE.MeshStandardMaterial({
    color: 0xfecaca,
    emissive: 0xef4444,
    emissiveIntensity: 1.55,
    roughness: 0.18,
    metalness: 0.2,
  });

  const chassisSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.78,
    roughness: 0.44,
    bumpMap: metalGrain,
    bumpScale: 0.004,
  });

  const castAluminum = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.32,
    bumpMap: metalGrain,
    bumpScale: 0.006,
  });

  const machinedSteel = new THREE.MeshPhysicalMaterial({
    color: 0xd1d5db,
    metalness: 0.94,
    roughness: 0.16,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    bumpMap: metalGrain,
    bumpScale: 0.003,
  });

  const polishedChrome = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.98,
    roughness: 0.07,
    clearcoat: 0.6,
  });

  const forgedSteelDark = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.88,
    roughness: 0.3,
  });

  const copperBrass = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.9,
    roughness: 0.22,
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
    metalness: 0.68,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });

  const brakeDiscIron = new THREE.MeshStandardMaterial({
    color: 0xa1a1aa,
    metalness: 0.92,
    roughness: 0.26,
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
    color: 0x141619,
    metalness: 0.08,
    roughness: 0.82,
    bumpMap: tireTread,
    bumpScale: 0.022,
  });

  const springBlue = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    metalness: 0.58,
    roughness: 0.24,
    clearcoat: 0.7,
  });

  const exhaustInox = new THREE.MeshStandardMaterial({
    color: 0xa8a29e,
    metalness: 0.86,
    roughness: 0.28,
  });

  const radiatorCore = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.85,
    roughness: 0.5,
    bumpMap: metalGrain,
    bumpScale: 0.02,
  });

  const batteryCase = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.25,
    roughness: 0.6,
  });

  const fuelTankPolymer = new THREE.MeshStandardMaterial({
    color: 0xb45309, // Amber-bronze metallic finish to distinguish Gasoline Fuel storage
    metalness: 0.45,
    roughness: 0.48,
  });

  // Hybrid Electric Motor & Battery Anodized Cyan + High-Voltage Orange Cables
  const hybridCyanAnodized = new THREE.MeshPhysicalMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.35,
    metalness: 0.82,
    roughness: 0.2,
    clearcoat: 0.85,
  });

  const hvCableOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.3,
    metalness: 0.3,
    roughness: 0.4,
  });

  const hybridBatteryCell = new THREE.MeshPhysicalMaterial({
    color: 0x0e7490,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.25,
    metalness: 0.75,
    roughness: 0.25,
    clearcoat: 0.6,
  });

  // Distinct Energy-Flow Visualization Materials:
  // 1. Warm Amber-Gold = Fuel / Gasoline Combustion Energy
  const thermalFlowPulse = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.95,
  });

  // 2. Electric Cyan = Electric Battery / Traction Motor Energy
  const electricFlowPulse = new THREE.MeshBasicMaterial({
    color: 0x06b6d4,
    transparent: true,
    opacity: 0.95,
  });

  // 3. Emerald Green = Regenerative Braking Energy Recovery
  const regenFlowPulse = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.95,
  });

  const thermalLineMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.28,
  });

  const electricLineMat = new THREE.MeshBasicMaterial({
    color: 0x06b6d4,
    transparent: true,
    opacity: 0.32,
  });

  const allMaterials = [
    carBodyPaint,
    carBodyAccent,
    carBodyTrim,
    interiorCockpit,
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
    hybridCyanAnodized,
    hvCableOrange,
    hybridBatteryCell,
    thermalFlowPulse,
    electricFlowPulse,
    regenFlowPulse,
    thermalLineMat,
    electricLineMat,
  ];

  return {
    carBodyPaint,
    carBodyAccent,
    carBodyTrim,
    interiorCockpit,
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
    hybridCyanAnodized,
    hvCableOrange,
    hybridBatteryCell,
    thermalFlowPulse,
    electricFlowPulse,
    regenFlowPulse,
    thermalLineMat,
    electricLineMat,
    dispose: () => {
      metalGrain.dispose();
      rotorBump.dispose();
      tireTread.dispose();
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
