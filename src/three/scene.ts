import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  FLAVORS,
  computePressureScale,
  computeScrollPose,
  stepSpring,
  type FlavorSlug,
  type SpringState,
} from '../core/flavors';
import {
  createContactShadowTexture,
  createExistingSteamLabelTexture,
  createFlavorLabelTexture,
} from './textures';
import {
  buildGarnishSystem,
  buildPetBottle,
  type BottleAssembly,
  type GarnishSystem,
} from './container';
import { fizzAudio } from '../core/audio';

gsap.registerPlugin(ScrollTrigger);

export interface StageCallbacks {
  onFizzBurst?: (count: number) => void;
  onScrollProgress?: (progress: number) => void;
  onWebGLFallback?: () => void;
}

export interface StageController {
  setFlavor: (slug: FlavorSlug, animate?: boolean) => void;
  triggerFizzBurst: (originX?: number, originY?: number, intensity?: number) => void;
  scrollToSection: (selector: string) => void;
  isFallback: () => boolean;
  isSoftwareRenderer: () => boolean;
  dispose: () => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createBeverageStage(
  canvas: HTMLCanvasElement,
  initialFlavor: FlavorSlug,
  callbacks: StageCallbacks = {}
): StageController {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let webglAvailable = true;
  try {
    const testGl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!testGl) webglAvailable = false;
  } catch {
    webglAvailable = false;
  }

  if (!webglAvailable) {
    callbacks.onWebGLFallback?.();
    return {
      setFlavor: () => undefined,
      triggerFizzBurst: () => undefined,
      scrollToSection: (sel) => {
        document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });
      },
      isFallback: () => true,
      isSoftwareRenderer: () => true,
      dispose: () => undefined,
    };
  }

  const isSoftwareGl = detectSoftwareWebGL();
  let width = window.innerWidth;
  let height = window.innerHeight;
  let isNarrow = width < 820;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  // Studio environment reflections (PMREM RoomEnvironment) on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  // Camera framed gracefully around the tall slender long-neck 400 ml STEAM PET bottle
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
  camera.position.set(0, 0.08, isNarrow ? 12.1 : 8.2);

  // Studio 3-point lighting rig with warm/cool contrast
  const initialCfg = FLAVORS[initialFlavor];
  const hemiLight = new THREE.HemisphereLight(
    initialCfg.hemiSkyHex,
    initialCfg.hemiGroundHex,
    1.18
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(initialCfg.keyLightHex, 2.25);
  keyLight.position.set(3.4, 4.8, 4.8);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    const d = 3.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(initialCfg.rimLightHex, 14, 18, 1.6);
  rimLight.position.set(-2.8, 1.8, -2.0);
  scene.add(rimLight);

  const secondaryRim = new THREE.PointLight(initialCfg.secondaryRimHex, 9, 16, 1.6);
  secondaryRim.position.set(2.5, -1.2, -1.8);
  scene.add(secondaryRim);

  // Crisp studio softboxes along the glossy PET bottle curve (hardware GPUs only)
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const softLeft = new THREE.RectAreaLight(0xffffff, 4.8, 0.85, 5.2);
    softLeft.position.set(-3.3, 0.4, 2.8);
    softLeft.lookAt(0, 0, 0);
    scene.add(softLeft);

    const softRight = new THREE.RectAreaLight(0xfff6ea, 3.4, 0.65, 4.8);
    softRight.position.set(3.6, 0.7, 2.2);
    softRight.lookAt(0, 0, 0);
    scene.add(softRight);
  }

  // Crisp solid-brand-color placeholders while the real 2048x640 WebP labels load
  // (avoids ever flashing outdated artwork colors!)
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const makeSolidLabelTex = (hex: string): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const cx = c.getContext('2d')!;
    cx.fillStyle = hex;
    cx.fillRect(0, 0, 4, 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const fallbackTextures: Record<FlavorSlug, THREE.Texture> = {
    burst: makeSolidLabelTex(FLAVORS.burst.labelPrimaryHex),
    'cola-boost': makeSolidLabelTex(FLAVORS['cola-boost'].labelPrimaryHex),
    refresh: makeSolidLabelTex(FLAVORS.refresh.labelPrimaryHex),
    power: makeSolidLabelTex(FLAVORS.power.labelPrimaryHex),
    recharge: makeSolidLabelTex(FLAVORS.recharge.labelPrimaryHex),
    original: makeSolidLabelTex(FLAVORS.original.labelPrimaryHex),
  };

  // Load real official 2048x640 Steam label artwork from /public/textures/
  // and generate crisp 2048x640 Steam-layout labels for the existing bottles (Power, Recharge, Original).
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const labelTextures: Record<FlavorSlug, THREE.Texture> = { ...fallbackTextures };
  const loadedLabels = new Set<FlavorSlug>();

  let currentFlavor: FlavorSlug = initialFlavor;
  let bottle: BottleAssembly | null = null;

  const syncLabelReadyFlag = () => {
    document.body.dataset.labelReady = loadedLabels.has(currentFlavor) ? 'true' : 'false';
  };
  syncLabelReadyFlag();

  const loadFlavorLabel = (slug: FlavorSlug, onDone?: () => void) => {
    if (FLAVORS[slug].labelUrl === 'procedural') {
      const proc = createExistingSteamLabelTexture(
        slug as 'power' | 'recharge' | 'original',
        maxAniso
      );
      fallbackTextures[slug].dispose();
      labelTextures[slug] = proc;
      loadedLabels.add(slug);
      if (bottle && currentFlavor === slug) {
        bottle.labelMaterial.map = proc;
        bottle.labelMaterial.needsUpdate = true;
      }
      syncLabelReadyFlag();
      onDone?.();
      return;
    }

    loader.load(
      FLAVORS[slug].labelUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = Math.min(8, maxAniso);
        tex.needsUpdate = true;
        fallbackTextures[slug].dispose();
        labelTextures[slug] = tex;
        loadedLabels.add(slug);
        if (bottle && currentFlavor === slug) {
          bottle.labelMaterial.map = tex;
          bottle.labelMaterial.needsUpdate = true;
        }
        syncLabelReadyFlag();
        onDone?.();
      },
      undefined,
      () => {
        // Fallback to procedural canvas only if WebP truly fails to load
        const proc = createFlavorLabelTexture(slug, maxAniso);
        fallbackTextures[slug].dispose();
        labelTextures[slug] = proc;
        loadedLabels.add(slug);
        if (bottle && currentFlavor === slug) {
          bottle.labelMaterial.map = proc;
          bottle.labelMaterial.needsUpdate = true;
        }
        syncLabelReadyFlag();
        onDone?.();
      }
    );
  };

  loadFlavorLabel(initialFlavor, () => {
    (['burst', 'cola-boost', 'refresh', 'power', 'recharge', 'original'] as FlavorSlug[])
      .filter((s) => s !== initialFlavor)
      .forEach((slug) => loadFlavorLabel(slug));
  });

  // Hero stage group (moves with scroll & spring tilt)
  const stageGroup = new THREE.Group();
  stageGroup.name = 'HeroStageGroup';
  scene.add(stageGroup);

  bottle = buildPetBottle(
    labelTextures[initialFlavor],
    initialCfg.capHex,
    initialCfg.liquidHex
  );
  stageGroup.add(bottle.root);

  // Soft grounded contact shadow disc floating below the 400 ml PET bottle
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.CircleGeometry(1.05, 32);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(0, -1.86, 0);
  stageGroup.add(shadowDisc);

  // Sculpted 3D satin ribbons sweeping across the background strictly behind the bottle
  const garnishes: GarnishSystem = buildGarnishSystem(isSoftwareGl);
  garnishes.setActiveFlavor(initialFlavor, true);
  scene.add(garnishes.group);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let scrollProgress = 0;
  let targetScrollProgress = 0;
  let fizzCount = 0;
  let spinOffset = 0;
  let spinState = { offset: 0 };
  let garnishBurst = { value: 0 };
  let pendingSwap: FlavorSlug | null = null;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  let isDragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragMoved = 0;
  let dragTargetY = 0;
  let dragSpring: SpringState = { value: 0, velocity: 0 };

  let isHolding = false;
  let holdCharge = 0;
  let scaleSpringY: SpringState = { value: 1, velocity: 0 };
  let scaleSpringXZ: SpringState = { value: 1, velocity: 0 };

  const _color = new THREE.Color();

  const initialPose = computeScrollPose(0, isNarrow);
  stageGroup.position.set(initialPose.x, initialPose.y, initialPose.z);
  bottle.root.rotation.set(0.05, 0.08, -0.05);

  const triggerFizzBurst = (_originX?: number, _originY?: number, intensity = 1) => {
    fizzCount += 1;
    callbacks.onFizzBurst?.(fizzCount);
    fizzAudio.playPop(currentFlavor, intensity);

    gsap.killTweensOf(garnishBurst);
    gsap.fromTo(
      garnishBurst,
      { value: Math.min(1.25, 0.85 * intensity) },
      { value: 0, duration: 1.05, ease: 'elastic.out(1, 0.5)' }
    );
    scaleSpringY.velocity += 2.5 * intensity;
    scaleSpringXZ.velocity -= 1.4 * intensity;
  };

  const applyBottleColors = (slug: FlavorSlug, dur: number) => {
    if (!bottle) return;
    const cfg = FLAVORS[slug];
    const tweenCol = (col: THREE.Color, hex: number) => {
      _color.setHex(hex);
      gsap.to(col, { r: _color.r, g: _color.g, b: _color.b, duration: dur, ease: 'power2.out' });
    };
    tweenCol(bottle.capMaterial.color, cfg.capHex);
    tweenCol(bottle.liquidMaterial.color, cfg.liquidHex);
    tweenCol(bottle.liquidMaterial.emissive, cfg.liquidHex);
  };

  const setFlavor = (slug: FlavorSlug, animate = true) => {
    const cfg = FLAVORS[slug];
    if (!cfg || !bottle) return;
    currentFlavor = slug;
    syncLabelReadyFlag();
    garnishes.setActiveFlavor(slug, !animate);

    const dur = animate && !reducedMotion ? 0.85 : 0;
    const tweenColor = (target: THREE.Color, hex: number) => {
      _color.setHex(hex);
      gsap.to(target, { r: _color.r, g: _color.g, b: _color.b, duration: dur, ease: 'power2.out' });
    };

    tweenColor(rimLight.color, cfg.rimLightHex);
    tweenColor(secondaryRim.color, cfg.secondaryRimHex);
    tweenColor(keyLight.color, cfg.keyLightHex);
    tweenColor(hemiLight.color, cfg.hemiSkyHex);
    tweenColor(hemiLight.groundColor, cfg.hemiGroundHex);
    applyBottleColors(slug, dur);

    if (animate && !reducedMotion) {
      fizzAudio.playWhoosh();
      pendingSwap = slug;
      const startOffset = spinState.offset;
      const endOffset = startOffset + Math.PI * 2;
      gsap.killTweensOf(spinState);
      gsap.to(spinState, {
        offset: endOffset,
        duration: 1.05,
        ease: 'power3.inOut',
        onUpdate: () => {
          spinOffset = spinState.offset;
          const progress = (spinState.offset - startOffset) / (Math.PI * 2);
          if (pendingSwap && progress >= 0.36 && bottle) {
            bottle.labelMaterial.map = labelTextures[pendingSwap];
            bottle.labelMaterial.needsUpdate = true;
            pendingSwap = null;
          }
        },
        onComplete: () => {
          if (pendingSwap && bottle) {
            bottle.labelMaterial.map = labelTextures[pendingSwap];
            bottle.labelMaterial.needsUpdate = true;
            pendingSwap = null;
          }
        },
      });

      gsap.killTweensOf(garnishBurst);
      gsap.fromTo(
        garnishBurst,
        { value: 0.78 },
        { value: 0, duration: 0.95, ease: 'power3.out' }
      );
    } else {
      bottle.labelMaterial.map = labelTextures[slug];
      bottle.labelMaterial.needsUpdate = true;
      pendingSwap = null;
    }
  };

  const lenis = new Lenis({
    duration: reducedMotion ? 0.1 : 1.05,
    smoothWheel: !reducedMotion,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', (e: { progress?: number }) => {
    ScrollTrigger.update();
    if (typeof e.progress === 'number') {
      targetScrollProgress = Math.max(0, Math.min(1, e.progress));
    }
  });

  const updateScrollTarget = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetScrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  };
  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  updateScrollTarget();

  const onPointerMove = (e: PointerEvent) => {
    pointerX = (e.clientX / width) * 2 - 1;
    pointerY = (e.clientY / height) * 2 - 1;

    if (isDragging) {
      const dx = e.clientX - dragLastX;
      dragMoved += Math.abs(e.clientX - dragStartX);
      dragLastX = e.clientX;
      dragTargetY += dx * 0.011;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.target !== canvas) return;
    isDragging = true;
    isHolding = true;
    dragStartX = e.clientX;
    dragLastX = e.clientX;
    dragMoved = 0;
  };

  const onPointerUp = (e: PointerEvent) => {
    if (isDragging) {
      const wasTap = dragMoved < 18 || holdCharge > 0.22;
      if (wasTap) {
        const power = 0.85 + holdCharge * 0.75;
        triggerFizzBurst(e.clientX, e.clientY, power);
      }
      isDragging = false;
      isHolding = false;
      dragTargetY *= 0.28;
    }
  };

  const onWindowResize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    isNarrow = width < 820;
    camera.aspect = width / height;
    camera.position.z = isNarrow ? 12.1 : 8.2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2));
    renderer.setSize(width, height, false);
    ScrollTrigger.refresh();
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerUp, { passive: true });
  window.addEventListener('resize', onWindowResize);
  canvas.addEventListener('webglcontextlost', onContextLost);

  let disposed = false;
  let lastReportedScroll = -1;
  let elapsed = 0;
  let prevTime = performance.now() / 1000;
  let timerId = 0;

  const advanceAndRender = (nowSec: number) => {
    if (!bottle) return;
    const rawDt = nowSec - prevTime;
    prevTime = nowSec;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    elapsed += reducedMotion ? 0 : dt;

    lenis.raf(nowSec * 1000);

    scrollProgress += (targetScrollProgress - scrollProgress) * Math.min(1, dt * 8.5);
    if (Math.abs(scrollProgress - lastReportedScroll) > 0.015) {
      lastReportedScroll = scrollProgress;
      callbacks.onScrollProgress?.(scrollProgress);
    }

    smoothPointerX += (pointerX - smoothPointerX) * Math.min(1, dt * 5.0);
    smoothPointerY += (pointerY - smoothPointerY) * Math.min(1, dt * 5.0);

    const pose = computeScrollPose(scrollProgress, isNarrow);
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.65) * 0.06;
    stageGroup.position.set(pose.x, pose.y + bob, pose.z);

    shadowDisc.position.y = -1.86 - bob * 0.4;
    const shadowScale = 1 - bob * 0.35;
    shadowDisc.scale.set(shadowScale, shadowScale, 1);

    dragSpring = stepSpring(dragSpring, dragTargetY, 130, 15, dt);
    if (!isDragging && Math.abs(dragTargetY) > 0.001) {
      dragTargetY *= Math.pow(0.08, dt);
    }

    if (isHolding) {
      holdCharge = Math.min(1, holdCharge + dt * 1.55);
    } else {
      holdCharge = Math.max(0, holdCharge - dt * 5.0);
    }
    const targetScale = computePressureScale(holdCharge);
    scaleSpringY = stepSpring(scaleSpringY, targetScale.sy, 220, 16, dt);
    scaleSpringXZ = stepSpring(scaleSpringXZ, targetScale.sx, 220, 16, dt);
    bottle.root.scale.set(scaleSpringXZ.value, scaleSpringY.value, scaleSpringXZ.value);

    const swayY = reducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.07;
    const baseHeroTiltY = 0.06;
    bottle.root.rotation.set(
      pose.rotX + smoothPointerY * 0.1 + 0.04,
      baseHeroTiltY + pose.rotY + spinOffset + dragSpring.value + swayY + smoothPointerX * 0.2,
      pose.rotZ - 0.04 - smoothPointerX * 0.05
    );

    garnishes.update(elapsed, dt, smoothPointerX, smoothPointerY, garnishBurst.value, holdCharge);

    renderer.render(scene, camera);
  };

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timerId = window.setTimeout(cb, 80);
      }
    };
    timerId = window.setTimeout(poll, 5);
  };

  const tickerFn = () => {
    if (disposed) return;
    advanceAndRender(performance.now() / 1000);
  };

  const softwareTick = () => {
    if (disposed) return;
    advanceAndRender(performance.now() / 1000);
    afterDraw(softwareTick);
  };

  if (isSoftwareGl) {
    softwareTick();
  } else {
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);
  }

  return {
    setFlavor,
    triggerFizzBurst,
    scrollToSection: (selector: string) => {
      const target = document.querySelector(selector);
      if (!target) return;
      if (reducedMotion) {
        target.scrollIntoView({ behavior: 'auto' });
      } else {
        lenis.scrollTo(target as HTMLElement, { offset: -64, duration: 1.0 });
      }
    },
    isFallback: () => false,
    isSoftwareRenderer: () => isSoftwareGl,
    dispose: () => {
      disposed = true;
      gsap.ticker.remove(tickerFn);
      window.clearTimeout(timerId);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onWindowResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('scroll', updateScrollTarget);
      lenis.destroy();
      bottle?.dispose();
      garnishes.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTex.dispose();
      Object.values(labelTextures).forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
