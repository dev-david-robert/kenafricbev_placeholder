import * as THREE from 'three';
import { createCondensationTextures } from './textures';
import type { FlavorSlug } from '../core/flavors';

export interface BottleAssembly {
  root: THREE.Group;
  labelMesh: THREE.Mesh;
  labelMaterial: THREE.MeshPhysicalMaterial;
  capMaterial: THREE.MeshPhysicalMaterial;
  liquidMaterial: THREE.MeshPhysicalMaterial;
  petMaterial: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Deforms the bottom region of a bottle LatheGeometry into the signature
 * 5-lobe petaloid molded base seen on the physical STEAM 400 ml PET bottles.
 */
function sculptPetaloidBase(geo: THREE.BufferGeometry, topY: number, bottomY: number, lobeAmp: number, dropAmp: number): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const span = Math.max(0.001, topY - bottomY);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y >= topY) continue;

    const r = Math.hypot(x, z);
    if (r < 0.015) continue;

    // Smoothly ramp deformation up from the label waist down toward the feet
    const t = Math.max(0, Math.min(1, (topY - y) / span));
    const envelope = Math.sin(t * Math.PI * 0.92);
    const theta = Math.atan2(z, x);
    const wave = Math.cos(theta * 5);

    // 5 rounded outward feet lobes with deep creases between them
    const radialScale = 1 + envelope * lobeAmp * (wave > 0 ? wave * 0.85 : wave * 1.15);
    const footDrop = Math.pow(t, 1.35) * dropAmp * Math.max(0, wave);

    pos.setXYZ(i, x * radialScale, y - footDrop, z * radialScale);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Radius interpolation helper for placing 3D condensation droplets snugly onto
 * the outer surface of the slender STEAM 400 ml PET bottle profile.
 */
function sampleBottleRadius(profile: THREE.Vector2[], y: number): number {
  for (let i = 0; i < profile.length - 1; i++) {
    const a = profile[i];
    const b = profile[i + 1];
    if ((y >= a.y && y <= b.y) || (y <= a.y && y >= b.y)) {
      const denom = b.y - a.y;
      if (Math.abs(denom) < 1e-5) return a.x;
      const t = (y - a.y) / denom;
      return a.x + (b.x - a.x) * t;
    }
  }
  return profile[profile.length - 1].x;
}

/**
 * Builds the authentic tall, slender long-neck 400 ml STEAM PET energy drink bottle
 * matching the physical reference bottles:
 * 1. Sculpted 5-lobe petaloid base on both liquid core & clear outer PET shell
 * 2. Translucent energy liquid filling up to mid-shoulder (y = 0.42) with glossy meniscus disc
 * 3. Crystal-clear empty tapered upper neck above the fill line (y = 0.42 -> 1.32)
 * 4. Subtle molded contour grooves along the clear PET shoulder
 * 5. Official wrapped shrink-sleeve label (exact 2048x640 aspect = 3.2:1) occupying ~29% of height
 * 6. Crisp glossy silver/clear shrink-sleeve top & bottom edge glint rings
 * 7. Clear molded neck support collar + tamper-evident band + glossy ribbed HDPE screw cap
 * 8. Dense condensation bump/roughness maps + 210 physical 3D instanced water droplets
 *
 * Total height ~3.26 units (y = -1.64 to +1.62), centered around y = 0.
 */
export function buildPetBottle(
  initialLabel: THREE.Texture,
  initialCapHex: number,
  initialLiquidHex: number
): BottleAssembly {
  const root = new THREE.Group();
  root.name = 'SteamPetBottle400ml';

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const { bumpMap: dropBump, roughnessMap: dropRough } = createCondensationTextures();
  track(dropBump);
  track(dropRough);

  const liquidTopY = 0.42;

  // 1. Tall slender inner liquid volume seated virtually flush inside the paper-thin PET wall
  // (tiny ~0.0025 inset prevents z-fighting while eliminating any visible air-gap halo)
  const liquidProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.455),
    new THREE.Vector2(0.14, -1.495),
    new THREE.Vector2(0.288, -1.575),
    new THREE.Vector2(0.412, -1.535),
    new THREE.Vector2(0.475, -1.348),
    new THREE.Vector2(0.483, -1.2),
    new THREE.Vector2(0.469, -1.14),
    new THREE.Vector2(0.471, -0.18),
    new THREE.Vector2(0.482, -0.11),
    new THREE.Vector2(0.479, 0.02),
    new THREE.Vector2(0.445, 0.22),
    new THREE.Vector2(0.385, liquidTopY),
    new THREE.Vector2(0.0, liquidTopY),
  ];

  const liquidGeo = track(new THREE.LatheGeometry(liquidProfile, 72));
  sculptPetaloidBase(liquidGeo, -1.14, -1.6, 0.095, 0.072);

  const liquidMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: initialLiquidHex,
      emissive: initialLiquidHex,
      emissiveIntensity: 0.06,
      roughness: 0.08,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      bumpMap: dropBump,
      bumpScale: 0.022,
      roughnessMap: dropRough,
      envMapIntensity: 1.35,
    })
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMaterial);
  liquidMesh.castShadow = true;
  liquidMesh.name = 'LiquidCore';
  root.add(liquidMesh);

  // Glossy liquid fill-line meniscus rim catching bright studio reflection
  const meniscusGeo = track(new THREE.TorusGeometry(0.382, 0.009, 10, 56));
  const meniscusMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );
  const meniscusRing = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusRing.rotation.x = Math.PI / 2;
  meniscusRing.position.y = liquidTopY;
  meniscusRing.renderOrder = 3;
  meniscusRing.name = 'LiquidMeniscus';
  root.add(meniscusRing);

  // 2. Outer tall, slender long-neck clear PET bottle shell (hugging liquid flush at ~0.3mm scale)
  const petProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.46), // recessed punt center
    new THREE.Vector2(0.14, -1.50),
    new THREE.Vector2(0.29, -1.58), // foot lobe bottom
    new THREE.Vector2(0.415, -1.54),
    new THREE.Vector2(0.478, -1.35), // lower petaloid swell
    new THREE.Vector2(0.486, -1.20),
    new THREE.Vector2(0.472, -1.14), // bottom label recess lip
    new THREE.Vector2(0.474, -0.18), // label recess top
    new THREE.Vector2(0.485, -0.11), // gentle shoulder flare
    new THREE.Vector2(0.482, 0.02),
    new THREE.Vector2(0.448, 0.22), // molded curve into long neck
    new THREE.Vector2(0.388, 0.42), // liquid fill line height
    new THREE.Vector2(0.332, 0.62), // smooth long tapered neck
    new THREE.Vector2(0.278, 0.85),
    new THREE.Vector2(0.232, 1.08),
    new THREE.Vector2(0.204, 1.24), // neck throat under collar
    new THREE.Vector2(0.202, 1.38),
  ];

  // Empty upper clear neck geometry (so clear-glass Fresnel rim ONLY renders above the fill line!)
  const neckProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.388, 0.42),
    new THREE.Vector2(0.332, 0.62),
    new THREE.Vector2(0.278, 0.85),
    new THREE.Vector2(0.232, 1.08),
    new THREE.Vector2(0.204, 1.24),
    new THREE.Vector2(0.202, 1.38),
  ];
  const neckGeo = track(new THREE.LatheGeometry(neckProfile, 72));

  // Clear condensation-bumped PET neck shell (visible only above fill line where bottle is empty)
  const petMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      roughnessMap: dropRough,
      metalness: 0.05,
      transparent: true,
      opacity: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      bumpMap: dropBump,
      bumpScale: 0.032,
      depthWrite: false,
      envMapIntensity: 1.75,
    })
  );
  const petMesh = new THREE.Mesh(neckGeo, petMaterial);
  petMesh.renderOrder = 4;
  petMesh.name = 'ClearPetNeck';
  root.add(petMesh);

  // Subtle Fresnel edge & vertical softbox highlight restricted strictly to the EMPTY clear neck
  // (No thick transparent outer outline halo around the liquid body or petaloid feet!)
  const rimShaderMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uColorBright: { value: new THREE.Color(0xffffff) },
        uColorEdge: { value: new THREE.Color(0x0b0e14) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying float vLocalY;
        void main() {
          vLocalY = position.y;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorBright;
        uniform vec3 uColorEdge;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying float vLocalY;
        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float ndv = abs(dot(N, V));
          float fresnel = pow(1.0 - ndv, 2.5);
          float edgeDark = smoothstep(0.62, 0.94, 1.0 - ndv);
          float softLeft = exp(-pow((N.x + 0.6) * 5.4, 2.0)) * smoothstep(0.15, 0.95, ndv + 0.25);
          float softRight = exp(-pow((N.x - 0.56) * 6.5, 2.0)) * smoothstep(0.15, 0.95, ndv + 0.25) * 0.6;
          // Fade seamlessly down into the liquid meniscus at y = 0.42
          float bottomFade = smoothstep(0.41, 0.47, vLocalY);

          float alpha = (fresnel * 0.48 + (softLeft + softRight) * 0.34) * bottomFade;
          vec3 col = mix(uColorBright, uColorEdge, edgeDark * 0.38 * (1.0 - softLeft * 0.65));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
        }
      `,
      transparent: true,
      depthWrite: false,
    })
  );
  const rimMesh = new THREE.Mesh(neckGeo, rimShaderMat);
  rimMesh.renderOrder = 5;
  rimMesh.name = 'PetNeckFresnel';
  root.add(rimMesh);

  // Subtle molded horizontal contour lines snug against the PET shoulder
  const shoulderRingMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );
  for (const [ry, rr] of [
    [-0.08, 0.482],
    [0.14, 0.456],
  ]) {
    const rGeo = track(new THREE.TorusGeometry(rr, 0.005, 8, 56));
    const rMesh = new THREE.Mesh(rGeo, shoulderRingMat);
    rMesh.rotation.x = Math.PI / 2;
    rMesh.position.y = ry;
    rMesh.renderOrder = 5;
    root.add(rMesh);
  }

  // 3. Molded clear PET neck support flange ring (just under the tamper band)
  const collarGeo = track(new THREE.CylinderGeometry(0.258, 0.264, 0.032, 40));
  const collarMesh = new THREE.Mesh(collarGeo, shoulderRingMat);
  collarMesh.position.y = 1.325;
  collarMesh.renderOrder = 5;
  collarMesh.name = 'NeckSupportFlange';
  root.add(collarMesh);

  // 4. Official Steam wrapped shrink-sleeve label (2048x640 aspect = 3.2 : 1)
  // Circumference = 2 * PI * 0.478 = 3.003 -> Height = 3.003 / 3.2 = 0.938 (~29% of bottle height!)
  const labelRadius = 0.478;
  const labelHeight = 0.938;
  const labelCenterY = -0.648;
  const thetaStart = -0.215 * Math.PI * 2;
  const labelGeo = track(
    new THREE.CylinderGeometry(
      labelRadius,
      labelRadius,
      labelHeight,
      72,
      1,
      true,
      thetaStart,
      Math.PI * 2
    )
  );
  const labelMaterial = track(
    new THREE.MeshPhysicalMaterial({
      name: 'M_Label',
      color: 0xffffff,
      map: initialLabel,
      metalness: 0.04,
      roughness: 0.42,
      roughnessMap: dropRough,
      bumpMap: dropBump,
      bumpScale: 0.018,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.52,
    })
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMaterial);
  labelMesh.position.y = labelCenterY;
  labelMesh.castShadow = true;
  labelMesh.receiveShadow = true;
  labelMesh.renderOrder = 2;
  labelMesh.name = 'BottleLabelSleeve';
  root.add(labelMesh);

  // Flush metallic/clear shrink-wrap seam edges top & bottom (visible on the real bottles!)
  const seamMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6eaf2,
      roughness: 0.16,
      metalness: 0.65,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  for (const sy of [labelCenterY + labelHeight / 2 - 0.006, labelCenterY - labelHeight / 2 + 0.006]) {
    const seamGeo = track(new THREE.TorusGeometry(labelRadius, 0.005, 8, 64));
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.rotation.x = Math.PI / 2;
    seam.position.y = sy;
    seam.renderOrder = 3;
    root.add(seam);
  }

  // 5. Fine glistening 3D water beads hugging the clear PET neck, shoulder, and petaloid rim
  const dropCount = 320;
  const dropGeo = track(new THREE.SphereGeometry(0.0075, 7, 7));
  const dropMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f8ff,
      roughness: 0.03,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      transparent: true,
      opacity: 0.38,
      envMapIntensity: 2.0,
      depthWrite: false,
    })
  );
  const dropMesh = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  dropMesh.renderOrder = 6;
  dropMesh.name = 'CondensationDroplets3D';
  const _dObj = new THREE.Object3D();
  let seed = 9187;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < dropCount; i++) {
    const zone = rand();
    let dy = 0;
    if (zone < 0.44) {
      dy = 0.42 + rand() * 0.85; // clear tapered neck
    } else if (zone < 0.82) {
      dy = -0.17 + rand() * 0.58; // liquid shoulder
    } else {
      dy = -1.42 + rand() * 0.28; // petaloid base
    }
    const baseR = sampleBottleRadius(petProfile, dy);
    const angle = rand() * Math.PI * 2;
    const scaleR = 0.5 + rand() * 1.1;
    _dObj.position.set(
      Math.cos(angle) * (baseR + 0.003),
      dy,
      Math.sin(angle) * (baseR + 0.003)
    );
    _dObj.rotation.set(0, -angle, 0);
    _dObj.scale.set(0.45 * scaleR, 1.3 * scaleR, 0.85 * scaleR);
    _dObj.updateMatrix();
    dropMesh.setMatrixAt(i, _dObj.matrix);
  }
  dropMesh.instanceMatrix.needsUpdate = true;
  dropMesh.computeBoundingSphere();
  root.add(dropMesh);

  // 6. Glossy Ribbed HDPE Screw Cap + Tamper-Evident Ring
  const capMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: initialCapHex,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.25,
    })
  );

  // Tamper-evident breakaway ring
  const tamperGeo = track(new THREE.CylinderGeometry(0.222, 0.228, 0.048, 40));
  const tamperRing = new THREE.Mesh(tamperGeo, capMaterial);
  tamperRing.position.y = 1.375;
  tamperRing.castShadow = true;
  tamperRing.name = 'TamperEvidentBand';
  root.add(tamperRing);

  // Main tall screw cap body
  const capGeo = track(new THREE.CylinderGeometry(0.214, 0.22, 0.215, 44));
  const capMesh = new THREE.Mesh(capGeo, capMaterial);
  capMesh.position.y = 1.515;
  capMesh.castShadow = true;
  capMesh.name = 'ScrewCap';
  root.add(capMesh);

  // Beveled top crown rim
  const crownGeo = track(new THREE.TorusGeometry(0.192, 0.024, 12, 40));
  const crownMesh = new THREE.Mesh(crownGeo, capMaterial);
  crownMesh.rotation.x = Math.PI / 2;
  crownMesh.position.y = 1.615;
  root.add(crownMesh);

  // 7. Instanced 36 vertical molded grip ribs on the screw cap
  const ribCount = 36;
  const ribGeo = track(new THREE.BoxGeometry(0.013, 0.185, 0.014));
  const ribMesh = new THREE.InstancedMesh(ribGeo, capMaterial, ribCount);
  for (let i = 0; i < ribCount; i++) {
    const a = (i / ribCount) * Math.PI * 2;
    _dObj.position.set(Math.cos(a) * 0.218, 1.515, Math.sin(a) * 0.218);
    _dObj.rotation.set(0, -a, 0);
    _dObj.scale.set(1, 1, 1);
    _dObj.updateMatrix();
    ribMesh.setMatrixAt(i, _dObj.matrix);
  }
  ribMesh.instanceMatrix.needsUpdate = true;
  ribMesh.computeBoundingSphere();
  ribMesh.name = 'CapGripRibs';
  root.add(ribMesh);

  const dispose = () => {
    for (const item of disposables) {
      item.dispose();
    }
  };

  return { root, labelMesh, labelMaterial, capMaterial, liquidMaterial, petMaterial, dispose };
}

export interface FlowRibbonPalette {
  ridge: number;
  mid: number;
  accent: number;
  opacity: number;
  archPow: number;
  ridgeLeft: number;
  ridgeRight: number;
  spreadLeft: number;
  waveAmp: number;
  waveFreq: number;
  flowSpeed: number;
}

const FLOW_RIBBON_PALETTES: Record<FlavorSlug, FlowRibbonPalette> = {
  burst: {
    ridge: 0xf4ebff,
    mid: 0xd99eff,
    accent: 0xfef458,
    opacity: 0.9,
    archPow: 2.35,
    ridgeLeft: -0.08,
    ridgeRight: 2.1,
    spreadLeft: 4.95,
    waveAmp: 0.14,
    waveFreq: 4.2,
    flowSpeed: 1.05,
  },
  'cola-boost': {
    ridge: 0xfff0f0,
    mid: 0xffbe6b,
    accent: 0xfef458,
    opacity: 0.88,
    archPow: 1.6,
    ridgeLeft: -0.58,
    ridgeRight: 2.28,
    spreadLeft: 4.25,
    waveAmp: 0.25,
    waveFreq: 6.0,
    flowSpeed: 0.95,
  },
  refresh: {
    ridge: 0x1b1815,
    mid: 0x704904,
    accent: 0x9e3808,
    opacity: 0.78,
    archPow: 3.15,
    ridgeLeft: 0.34,
    ridgeRight: 1.6,
    spreadLeft: 3.7,
    waveAmp: 0.19,
    waveFreq: 3.2,
    flowSpeed: 0.74,
  },
  power: {
    ridge: 0xe8ebe3,
    mid: 0xfef458,
    accent: 0xff8f26,
    opacity: 0.9,
    archPow: 1.32,
    ridgeLeft: -0.84,
    ridgeRight: 2.42,
    spreadLeft: 5.25,
    waveAmp: 0.08,
    waveFreq: 6.8,
    flowSpeed: 1.32,
  },
  recharge: {
    ridge: 0xfff3e0,
    mid: 0xfef458,
    accent: 0x1f2b75,
    opacity: 0.9,
    archPow: 1.98,
    ridgeLeft: -0.26,
    ridgeRight: 1.92,
    spreadLeft: 4.6,
    waveAmp: 0.24,
    waveFreq: 7.4,
    flowSpeed: 1.15,
  },
  original: {
    ridge: 0xe8f9ff,
    mid: 0x9beeff,
    accent: 0xfef458,
    opacity: 0.88,
    archPow: 2.35,
    ridgeLeft: -0.08,
    ridgeRight: 2.1,
    spreadLeft: 4.95,
    waveAmp: 0.11,
    waveFreq: 4.2,
    flowSpeed: 1.0,
  },
};

export interface GarnishSystem {
  group: THREE.Group;
  setActiveFlavor: (slug: FlavorSlug, immediate?: boolean) => void;
  update: (
    time: number,
    dt: number,
    pointerX: number,
    pointerY: number,
    burstFactor: number,
    holdCharge?: number
  ) => void;
  dispose: () => void;
}

const FLOW_RIBBON_VERT = /* glsl */ `
  attribute vec2 aUv;
  attribute float aStrand;
  attribute float aSeed;

  uniform float uTime;
  uniform float uFlow;
  uniform float uBurst;
  uniform float uHold;
  uniform float uPixelRatio;
  uniform float uAspectScale;
  uniform float uArchPow;
  uniform float uRidgeLeft;
  uniform float uRidgeRight;
  uniform float uSpreadLeft;
  uniform float uWaveAmp;
  uniform float uWaveFreq;

  varying float vU;
  varying float vStaticU;
  varying float vV;
  varying float vStrand;
  varying float vSeed;
  varying float vDensity;
  varying float vPulse;

  void main() {
    float v = aUv.y;

    // Continuous forward stream along every strand with subtle laminar speed variance
    float strandSpeed = 0.088 + 0.036 * (0.5 + 0.5 * sin(aStrand * 0.92 + 0.4));
    float u = fract(aUv.x + uFlow * strandSpeed);

    // Gentle living breathing motion across the manifold
    float flowShift = sin(uTime * 0.45 + v * 2.8) * 0.05;

    // Span wide off the left edge while converging cleanly into a razor horizon
    // right near the upper-right edge of the desktop viewport.
    float x = mix(-6.4, 5.55, u);

    // Variant-specific upper spine ridge curve
    float arch = 1.0 - pow(1.0 - u, max(0.6, uArchPow));
    float ridgeY = mix(uRidgeLeft, uRidgeRight, arch);

    // Asymmetric moiré fan: wide sweeping diagonal spread downward on the left,
    // pinching razor-tight into almost a single line near the upper-right edge.
    float fanEnvelope = pow(1.0 - u, 1.82);
    float strandCurve = pow(v, 1.0 + (1.0 - u) * 0.22);
    float spread = mix(0.05, uSpreadLeft, fanEnvelope) * (1.0 + uBurst * 0.14 - uHold * 0.08);

    // Variant-tuned rolling architectural wave motion
    float wavePhase = u * uWaveFreq - uFlow * 1.15 + v * 1.65;
    float waveY =
      sin(wavePhase) * (uWaveAmp + uWaveAmp * 0.85 * fanEnvelope) +
      sin(u * (uWaveFreq * 1.62) + v * 3.0 - uFlow * 0.85) * (uWaveAmp * 0.24) * (0.3 + fanEnvelope);

    // Elastic ripple traveling across the flow-field when user taps / releases bottle
    float ripple =
      sin(u * 15.0 - uTime * 7.2 + v * 2.6) * uBurst * (0.08 + 0.18 * fanEnvelope);

    // Fan opens gracefully downward from the upper spine ridge
    float y = ridgeY - strandCurve * spread + waveY + ripple + flowShift * (0.35 + v);

    // Gently elevate the upper sweep on narrow portrait viewports so it stays heroic
    y += (1.0 - uAspectScale) * 0.24;

    // Subtle 3D manifold depth strictly behind the bottle's rear shell (-0.48)
    float zCurve = -1.95 - v * 1.18 - u * 0.42;
    float zWave = sin(u * 3.4 + v * 2.4 - uFlow * 0.68) * 0.32 - uBurst * 0.22;
    float z = min(-1.62, zCurve + zWave);

    vec4 mvPosition = modelViewMatrix * vec4(x, y, z, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Upper-right ridge stays tightly compressed & luminous; fanned lower lines breathe airily
    float density = clamp(1.0 - fanEnvelope * v * 0.88, 0.14, 1.0);

    // Crisp traveling light pulse sweeping continuously from left to right
    float pulse = 0.5 + 0.5 * sin(u * 9.5 - uFlow * 2.25 + aStrand * 0.42);

    // Whisper-fine micro-dots scaled by pixel ratio (editorial SpaceX SI precision)
    float baseSize = mix(2.75, 2.05, v) * (0.9 + 0.2 * aSeed);
    float burstBoost = 1.0 + uBurst * 0.26 + pulse * 0.14;
    float depthScale = clamp(10.6 / max(2.0, -mvPosition.z), 0.72, 1.22);
    gl_PointSize = baseSize * burstBoost * depthScale * uPixelRatio;

    vU = u;
    vStaticU = aUv.x;
    vV = v;
    vStrand = aStrand;
    vSeed = aSeed;
    vDensity = density;
    vPulse = pulse;
  }
`;

const FLOW_RIBBON_FRAG = /* glsl */ `
  uniform vec3 uColorRidge;
  uniform vec3 uColorMid;
  uniform vec3 uColorAccent;
  uniform float uOpacity;
  uniform float uBurst;

  varying float vU;
  varying float vStaticU;
  varying float vV;
  varying float vStrand;
  varying float vSeed;
  varying float vDensity;
  varying float vPulse;

  void main() {
    // Crisp anti-aliased circular micro-dot
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    float circle = 1.0 - smoothstep(0.22, 0.5, dist);
    if (circle <= 0.01) discard;

    // Persistent per-dot stipple cadence anchored to vStaticU so flowing dots
    // glide smoothly along the curve without flickering on/off.
    float dashWave = sin(vStaticU * 155.0 + vStrand * 1.45);
    float dashThreshold = mix(-0.98, 0.04, pow(vV, 1.12) * (1.0 - vU * 0.68));
    float stippleMask = smoothstep(dashThreshold - 0.16, dashThreshold + 0.16, dashWave);

    // Subtle delicate breathing on outer fanned strands
    float strandParity = mod(vStrand, 3.0);
    float outerAiriness = mix(1.0, 0.82 + 0.18 * sin(vStaticU * 38.0 + vStrand * 2.4), vV);

    // Dual/tri-tone chromatic weave inspired by SpaceX SI's cool-ridge-to-warm-fan shift
    vec3 ridgeMix = mix(uColorRidge, uColorMid, smoothstep(0.06, 0.7, vV));
    float accentBand =
      smoothstep(0.16, 0.84, vV) *
      (strandParity > 1.5 ? 0.86 : (strandParity > 0.5 ? 0.36 : 0.08));
    float accentScatter = step(0.55, fract(sin((vStaticU * 179.0 + vStrand * 31.7) * 12.9898) * 43758.5453));
    float accentWeight = clamp(accentBand * (0.6 + 0.4 * accentScatter), 0.0, 0.92);
    vec3 dotColor = mix(ridgeMix, uColorAccent, accentWeight);

    // Softly brighten on traveling pulse wave and tap-to-fizz ripple surge
    dotColor *= 0.9 + vPulse * 0.2 + uBurst * 0.18;

    // Smooth feathering on continuous wrap boundaries (zero pop when wrapping right -> left)
    float edgeU = smoothstep(0.0, 0.055, vU) * (1.0 - smoothstep(0.945, 1.0, vU));
    float edgeV = 1.0 - smoothstep(0.86, 1.0, vV);

    // Soften slightly across the far-left text zone so eyebrow & display headline pop cleanly
    float leftReadability = mix(0.46, 1.0, smoothstep(0.1, 0.44, vU));

    float alpha =
      circle *
      stippleMask *
      outerAiriness *
      edgeU *
      edgeV *
      leftReadability *
      mix(0.48, 0.98, vDensity) *
      uOpacity;

    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(dotColor, alpha);
  }
`;

/**
 * Builds a SpaceX SI-inspired architectural dotted moiré flow-field ribbon using a
 * single-draw-call THREE.Points mesh and custom ShaderMaterial positioned strictly
 * behind the 400 ml PET bottle (never wrapping around or crossing in front of it).
 */
export function buildGarnishSystem(isSoftwareGl: boolean): GarnishSystem {
  const group = new THREE.Group();
  group.name = 'BackgroundFlowRibbon';

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Same dot count on hardware and software WebGL so visual fidelity matches identically
  const COLS = 220;
  const ROWS = 40;
  const count = COLS * ROWS;

  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const strands = new Float32Array(count);
  const seeds = new Float32Array(count);

  const hash = (n: number): number => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  let idx = 0;
  for (let r = 0; r < ROWS; r++) {
    const v = r / (ROWS - 1);
    for (let c = 0; c < COLS; c++) {
      // Tiny deterministic stagger per strand creates smooth moiré flow rather than rigid vertical bars
      const strandJitter = (r % 2) * (0.38 / COLS);
      const u = Math.min(1, c / (COLS - 1) + strandJitter);

      const i3 = idx * 3;
      // Approximate resting bounds stored in position for clean geometry inspection;
      // vertex shader computes exact curved manifold positions every frame.
      positions[i3] = -7.0 + u * 14.0;
      positions[i3 + 1] = -3.0 + v * 5.0;
      positions[i3 + 2] = -2.4;

      const i2 = idx * 2;
      uvs[i2] = u;
      uvs[i2 + 1] = v;

      strands[idx] = r;
      seeds[idx] = hash(r * 251 + c * 17 + 3);
      idx++;
    }
  }

  const geometry = track(new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aUv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('aStrand', new THREE.BufferAttribute(strands, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const getPixelRatio = () => {
    if (isSoftwareGl || typeof window === 'undefined') return 1;
    const narrow = window.innerWidth < 820;
    return Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2);
  };
  const getAspectScale = () => {
    if (typeof window === 'undefined') return 1;
    return Math.min(1, Math.max(0.42, window.innerWidth / Math.max(1, window.innerHeight * 1.25)));
  };

  const initPal = FLOW_RIBBON_PALETTES.burst;
  const currentRidge = new THREE.Color(initPal.ridge);
  const targetRidge = new THREE.Color(initPal.ridge);
  const currentMid = new THREE.Color(initPal.mid);
  const targetMid = new THREE.Color(initPal.mid);
  const currentAccent = new THREE.Color(initPal.accent);
  const targetAccent = new THREE.Color(initPal.accent);
  let targetOpacity = initPal.opacity;
  let targetArchPow = initPal.archPow;
  let targetRidgeLeft = initPal.ridgeLeft;
  let targetRidgeRight = initPal.ridgeRight;
  let targetSpreadLeft = initPal.spreadLeft;
  let targetWaveAmp = initPal.waveAmp;
  let targetWaveFreq = initPal.waveFreq;
  let targetFlowSpeed = initPal.flowSpeed;
  let currentFlowSpeed = initPal.flowSpeed;

  const material = track(
    new THREE.ShaderMaterial({
      vertexShader: FLOW_RIBBON_VERT,
      fragmentShader: FLOW_RIBBON_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uFlow: { value: 0 },
        uBurst: { value: 0 },
        uHold: { value: 0 },
        uPixelRatio: { value: getPixelRatio() },
        uAspectScale: { value: getAspectScale() },
        uArchPow: { value: initPal.archPow },
        uRidgeLeft: { value: initPal.ridgeLeft },
        uRidgeRight: { value: initPal.ridgeRight },
        uSpreadLeft: { value: initPal.spreadLeft },
        uWaveAmp: { value: initPal.waveAmp },
        uWaveFreq: { value: initPal.waveFreq },
        uColorRidge: { value: currentRidge.clone() },
        uColorMid: { value: currentMid.clone() },
        uColorAccent: { value: currentAccent.clone() },
        uOpacity: { value: initPal.opacity },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
    })
  );

  const points = new THREE.Points(geometry, material);
  points.name = 'FlowFieldDotRibbon';
  points.frustumCulled = false;
  points.renderOrder = -2;
  group.add(points);

  let activeFlavor: FlavorSlug = 'burst';
  let flowTime = 0;

  const setActiveFlavor = (slug: FlavorSlug, immediate = false) => {
    activeFlavor = slug;
    const pal = FLOW_RIBBON_PALETTES[slug] ?? FLOW_RIBBON_PALETTES.burst;
    targetRidge.setHex(pal.ridge);
    targetMid.setHex(pal.mid);
    targetAccent.setHex(pal.accent);
    targetOpacity = pal.opacity;
    targetArchPow = pal.archPow;
    targetRidgeLeft = pal.ridgeLeft;
    targetRidgeRight = pal.ridgeRight;
    targetSpreadLeft = pal.spreadLeft;
    targetWaveAmp = pal.waveAmp;
    targetWaveFreq = pal.waveFreq;
    targetFlowSpeed = pal.flowSpeed;
    if (immediate) {
      currentRidge.copy(targetRidge);
      currentMid.copy(targetMid);
      currentAccent.copy(targetAccent);
      currentFlowSpeed = targetFlowSpeed;
      material.uniforms.uColorRidge.value.copy(currentRidge);
      material.uniforms.uColorMid.value.copy(currentMid);
      material.uniforms.uColorAccent.value.copy(currentAccent);
      material.uniforms.uOpacity.value = targetOpacity;
      material.uniforms.uArchPow.value = targetArchPow;
      material.uniforms.uRidgeLeft.value = targetRidgeLeft;
      material.uniforms.uRidgeRight.value = targetRidgeRight;
      material.uniforms.uSpreadLeft.value = targetSpreadLeft;
      material.uniforms.uWaveAmp.value = targetWaveAmp;
      material.uniforms.uWaveFreq.value = targetWaveFreq;
    }
  };

  const update = (
    time: number,
    dt: number,
    pointerX: number,
    pointerY: number,
    burstFactor: number,
    holdCharge = 0
  ) => {
    const colorLerp = Math.min(1, dt * 6.5);
    const shapeLerp = Math.min(1, dt * 4.5);
    currentRidge.lerp(targetRidge, colorLerp);
    currentMid.lerp(targetMid, colorLerp);
    currentAccent.lerp(targetAccent, colorLerp);
    currentFlowSpeed += (targetFlowSpeed - currentFlowSpeed) * shapeLerp;

    // Monotonic accumulated flow keeps dots streaming forward seamlessly even during hold/fizz speedups
    flowTime += dt * currentFlowSpeed * (1 + burstFactor * 2.1 + holdCharge * 0.85);

    material.uniforms.uTime.value = time;
    material.uniforms.uFlow.value = flowTime;
    material.uniforms.uBurst.value = burstFactor;
    material.uniforms.uHold.value = holdCharge;
    material.uniforms.uPixelRatio.value = getPixelRatio();
    material.uniforms.uAspectScale.value = getAspectScale();
    material.uniforms.uArchPow.value += (targetArchPow - material.uniforms.uArchPow.value) * shapeLerp;
    material.uniforms.uRidgeLeft.value += (targetRidgeLeft - material.uniforms.uRidgeLeft.value) * shapeLerp;
    material.uniforms.uRidgeRight.value += (targetRidgeRight - material.uniforms.uRidgeRight.value) * shapeLerp;
    material.uniforms.uSpreadLeft.value += (targetSpreadLeft - material.uniforms.uSpreadLeft.value) * shapeLerp;
    material.uniforms.uWaveAmp.value += (targetWaveAmp - material.uniforms.uWaveAmp.value) * shapeLerp;
    material.uniforms.uWaveFreq.value += (targetWaveFreq - material.uniforms.uWaveFreq.value) * shapeLerp;
    material.uniforms.uColorRidge.value.copy(currentRidge);
    material.uniforms.uColorMid.value.copy(currentMid);
    material.uniforms.uColorAccent.value.copy(currentAccent);
    material.uniforms.uOpacity.value +=
      (targetOpacity - material.uniforms.uOpacity.value) * colorLerp;

    // Gentle counter-parallax so the dotted flow-field rests unmistakably behind the bottle
    const targetPosX = -pointerX * 0.34;
    const targetPosY = pointerY * 0.2;
    const targetRotZ = -pointerX * 0.02 + (activeFlavor === 'refresh' ? 0.022 : 0);
    group.position.x += (targetPosX - group.position.x) * Math.min(1, dt * 3.8);
    group.position.y += (targetPosY - group.position.y) * Math.min(1, dt * 3.8);
    group.rotation.z += (targetRotZ - group.rotation.z) * Math.min(1, dt * 3.8);
  };

  const dispose = () => {
    for (const d of disposables) d.dispose();
  };

  return { group, setActiveFlavor, update, dispose };
}


