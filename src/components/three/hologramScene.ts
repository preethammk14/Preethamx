import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type OrbViewMode = "composite" | "arch" | "holo" | "chrome";

export interface HologramSceneController {
  setMode: (mode: OrbViewMode) => void;
  setPaused: (paused: boolean) => void;
  setPointer: (nx: number, ny: number) => void;
  setScrollProgress: (progress: number) => void;
  resetView: () => void;
  dispose: () => void;
}

function detectSoftwareGl(): boolean {
  if (typeof document === "undefined") return false;
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
  if (!gl) return true;

  let rendererName = "";
  const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
  if (debugExt) {
    rendererName = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? "");
  } else {
    rendererName = String(gl.getParameter(gl.RENDERER) ?? "");
  }

  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(56, 189, 248, 0.22)");
    grad.addColorStop(0.38, "rgba(37, 99, 235, 0.13)");
    grad.addColorStop(0.72, "rgba(139, 92, 246, 0.05)");
    grad.addColorStop(1, "rgba(8, 10, 18, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArchitecturalFrameGeometry(
  outerHalf: number,
  innerHalf: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-outerHalf, -outerHalf);
  shape.lineTo(outerHalf, -outerHalf);
  shape.lineTo(outerHalf, outerHalf);
  shape.lineTo(-outerHalf, outerHalf);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-innerHalf, -innerHalf);
  hole.lineTo(innerHalf, -innerHalf);
  hole.lineTo(innerHalf, innerHalf);
  hole.lineTo(-innerHalf, innerHalf);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createLiquidChromeMaterial(
  seed: number,
  sharedUniforms: { uTime: { value: number } },
  tintHex: number
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: tintHex,
    metalness: 1.0,
    roughness: 0.045,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    iridescence: 0.55,
    iridescenceIOR: 1.42,
    envMapIntensity: 1.7,
  });

  mat.customProgramCacheKey = () => `liquid-chrome-arch-${seed.toFixed(2)}`;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uSeed = { value: seed };

    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      `#include <common>
      uniform float uTime;
      uniform float uSeed;
      vec3 liquidOffset(vec3 p, float t, float s) {
        vec3 dir = normalize(p + vec3(0.0001));
        float w1 = sin(p.x * 4.2 + t * 1.35 + s) * cos(p.y * 3.8 - t * 1.1);
        float w2 = sin(p.z * 4.6 + t * 1.65 - s * 1.3) * 0.65;
        float w3 = cos((p.x + p.y + p.z) * 3.0 - t * 1.2 + s * 0.7) * 0.45;
        return dir * ((w1 + w2 + w3) * 0.085);
      }`
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      `#include <beginnormal_vertex>
      {
        vec3 n0 = normalize(objectNormal);
        vec3 upVec = abs(n0.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 t1 = normalize(cross(upVec, n0));
        vec3 t2 = normalize(cross(n0, t1));
        float eps = 0.025;
        vec3 d0 = liquidOffset(position, uTime, uSeed);
        vec3 d1 = liquidOffset(position + t1 * eps, uTime, uSeed);
        vec3 d2 = liquidOffset(position + t2 * eps, uTime, uSeed);
        vec3 v1 = t1 * eps + (d1 - d0);
        vec3 v2 = t2 * eps + (d2 - d0);
        objectNormal = normalize(cross(v1, v2));
      }`
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      transformed += liquidOffset(position, uTime, uSeed);`
    );
  };

  return mat;
}

function createEnergyWaveMaterial(
  colorHex: number,
  secondaryHex: number,
  freq: number,
  speed: number,
  phase: number,
  sharedUniforms: { uTime: { value: number }; uWaveOpacity: { value: number } }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: sharedUniforms.uTime,
      uOpacity: sharedUniforms.uWaveOpacity,
      uColorA: { value: new THREE.Color(colorHex) },
      uColorB: { value: new THREE.Color(secondaryHex) },
      uFreq: { value: freq },
      uSpeed: { value: speed },
      uPhase: { value: phase },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uFreq;
      uniform float uSpeed;
      uniform float uPhase;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        float angle = atan(position.y, position.x);
        float wave = sin(angle * uFreq - uTime * uSpeed + uPhase);
        float harmonic = cos(angle * (uFreq + 2.0) + uTime * (uSpeed * 0.65) - uPhase);
        vWave = wave;
        vec3 displaced = position;
        displaced.z += wave * 0.08 + harmonic * 0.035;
        vec2 radial = normalize(position.xy + vec2(0.0001));
        displaced.xy += radial * (harmonic * 0.03);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uPhase;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float pulse = 0.55 + 0.45 * sin(vUv.x * 6.28318 * 2.0 - uTime * 2.2 + uPhase);
        vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * vWave);
        float core = smoothstep(0.0, 0.48, 0.5 - abs(vUv.y - 0.5));
        float alpha = (0.3 + 0.52 * pulse) * core * uOpacity;
        gl_FragColor = vec4(col * (1.05 + 0.45 * pulse), alpha);
      }
    `,
  });
}

export function createHologramScene(
  container: HTMLElement
): HologramSceneController | null {
  const isSoftwareGl = detectSoftwareGl();
  const isMobile =
    typeof window !== "undefined" &&
    (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches);
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: isMobile ? "default" : "high-performance",
    });
  } catch {
    return null;
  }

  const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.setAttribute(
    "aria-label",
    "Interactive 3D architectural environment with floating glass frames, liquid-chrome spheres, holographic core, and orbital particles"
  );

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0x080a12);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0x080a12, 0.042);

  const initialWidth = Math.max(1, container.clientWidth);
  const initialHeight = Math.max(1, container.clientHeight);
  const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.1, 45);
  camera.position.set(0.28, 0.34, 6.45);

  renderer.setSize(initialWidth, initialHeight, false);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.rotateSpeed = 0.65;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.8;
  controls.target.set(0, 0, 0);
  controls.update();

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;

  // Studio 3-point + warm/cool rim lighting rig
  const hemiLight = new THREE.HemisphereLight(0xbbeeff, 0x16182c, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff2e0, 2.35);
  keyLight.position.set(4.8, 6.2, 5.4);
  scene.add(keyLight);

  const cyanRim = new THREE.PointLight(0x38bdf8, 4.2, 14, 1.5);
  cyanRim.position.set(-3.6, 1.8, 2.5);
  scene.add(cyanRim);

  const cobaltBackRim = new THREE.PointLight(0x7c3aed, 4.8, 14, 1.5);
  cobaltBackRim.position.set(3.4, -1.2, -3.0);
  scene.add(cobaltBackRim);

  const warmAccent = new THREE.PointLight(0x3b82f6, 2.4, 12, 1.6);
  warmAccent.position.set(2.4, 2.8, 2.8);
  scene.add(warmAccent);

  const disposables: { dispose: () => void }[] = [envRT, roomEnv, pmremGenerator];

  const sharedUniforms = {
    uTime: { value: 0 },
    uHoloOpacity: { value: 1 },
    uWaveOpacity: { value: 0.72 },
  };

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Grounding contact glow disc
  const contactTex = createContactShadowTexture();
  disposables.push(contactTex);
  const contactGeo = new THREE.PlaneGeometry(5.0, 5.0);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  const contactMesh = new THREE.Mesh(contactGeo, contactMat);
  contactMesh.rotation.x = -Math.PI / 2;
  contactMesh.position.y = -2.28;
  contactMesh.renderOrder = 1;
  scene.add(contactMesh);
  disposables.push(contactGeo, contactMat);

  // 1. Floating Architectural Structures Group (Brushed Titanium Portal Frames & Dimensional Monoliths)
  const archGroup = new THREE.Group();
  rootGroup.add(archGroup);

  const brushedTitaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.92,
    roughness: 0.32,
    anisotropy: 0.85,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.4,
  });
  const satinSilverMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.95,
    roughness: 0.14,
    anisotropy: 0.65,
    envMapIntensity: 1.6,
  });
  disposables.push(brushedTitaniumMat, satinSilverMat);

  const portalFrameLargeGeo = createArchitecturalFrameGeometry(1.78, 1.56, 0.08);
  const portalFrameMidGeo = createArchitecturalFrameGeometry(1.42, 1.24, 0.06);
  const pillarGeo = new THREE.BoxGeometry(0.085, 0.96, 0.085);
  const prismGeo = new THREE.OctahedronGeometry(0.18, 0);
  disposables.push(portalFrameLargeGeo, portalFrameMidGeo, pillarGeo, prismGeo);

  const portalLarge = new THREE.Mesh(portalFrameLargeGeo, brushedTitaniumMat);
  portalLarge.rotation.set(0.32, -0.45, 0.18);
  archGroup.add(portalLarge);

  const portalMid = new THREE.Mesh(portalFrameMidGeo, satinSilverMat);
  portalMid.rotation.set(-0.48, 0.55, -0.25);
  archGroup.add(portalMid);

  const architecturalMonoliths: { mesh: THREE.Mesh; basePos: THREE.Vector3; phase: number; speed: number }[] = [];
  const monolithOffsets = [
    new THREE.Vector3(-1.85, 0.72, -0.55),
    new THREE.Vector3(1.88, -0.68, 0.45),
    new THREE.Vector3(-1.55, -0.92, 0.62),
    new THREE.Vector3(1.62, 0.86, -0.48),
  ];

  monolithOffsets.forEach((pos, idx) => {
    const isPillar = idx % 2 === 0;
    const mesh = new THREE.Mesh(
      isPillar ? pillarGeo : prismGeo,
      idx % 2 === 0 ? brushedTitaniumMat : satinSilverMat
    );
    mesh.position.copy(pos);
    mesh.rotation.set(0.4 + idx * 0.5, 0.25 * idx, 0.3);
    archGroup.add(mesh);
    architecturalMonoliths.push({
      mesh,
      basePos: pos.clone(),
      phase: idx * 1.4,
      speed: 0.45 + idx * 0.1,
    });
  });

  // 2. Floating Holographic Sphere Group
  const holoGroup = new THREE.Group();
  rootGroup.add(holoGroup);

  const sphereSegs = isMobile || isSoftwareGl ? 32 : 52;
  const innerCoreGeo = new THREE.IcosahedronGeometry(0.42, isMobile ? 2 : 3);
  const innerCoreMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
    roughness: 0.18,
    metalness: 0.28,
    clearcoat: 1.0,
  });
  const innerCoreMesh = new THREE.Mesh(innerCoreGeo, innerCoreMat);
  holoGroup.add(innerCoreMesh);
  disposables.push(innerCoreGeo, innerCoreMat);

  const latticeBaseGeo = new THREE.IcosahedronGeometry(0.84, 2);
  const latticeWireGeo = new THREE.WireframeGeometry(latticeBaseGeo);
  latticeBaseGeo.dispose();
  const latticeMat = new THREE.LineBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const latticeLines = new THREE.LineSegments(latticeWireGeo, latticeMat);
  latticeLines.renderOrder = 2;
  holoGroup.add(latticeLines);
  disposables.push(latticeWireGeo, latticeMat);

  const holoShellGeo = new THREE.SphereGeometry(0.96, sphereSegs, sphereSegs);
  const holoShellMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {
      uTime: sharedUniforms.uTime,
      uOpacity: sharedUniforms.uHoloOpacity,
      uCyan: { value: new THREE.Color(0x38bdf8) },
      uBlue: { value: new THREE.Color(0x2563eb) },
      uViolet: { value: new THREE.Color(0x818cf8) },
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCyan;
      uniform vec3 uBlue;
      uniform vec3 uViolet;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.45);
        float scan = 0.8 + 0.2 * sin(vLocalPos.y * 26.0 - uTime * 3.0);
        float band = clamp(vLocalPos.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 holoCol = mix(uViolet, mix(uBlue, uCyan, smoothstep(0.25, 0.9, band)), 0.76);
        float alpha = (fresnel * 0.82 + 0.06) * scan * uOpacity;
        gl_FragColor = vec4(holoCol * (0.9 + fresnel * 1.1), clamp(alpha, 0.0, 0.88));
      }
    `,
  });
  const holoShellMesh = new THREE.Mesh(holoShellGeo, holoShellMat);
  holoShellMesh.renderOrder = 3;
  holoGroup.add(holoShellMesh);
  disposables.push(holoShellGeo, holoShellMat);

  // 3. Rotating Glass Rings & Dimensional Glass Crystals
  const glassGroup = new THREE.Group();
  rootGroup.add(glassGroup);

  interface RingSpec {
    radius: number;
    tube: number;
    tiltX: number;
    tiltY: number;
    speedX: number;
    speedY: number;
    speedZ: number;
    color: number;
    attenuation: number;
  }

  const ringSpecs: RingSpec[] = [
    {
      radius: 1.24,
      tube: 0.034,
      tiltX: 1.08,
      tiltY: 0.32,
      speedX: 0.14,
      speedY: 0.38,
      speedZ: 0.1,
      color: 0xe0f2fe,
      attenuation: 0x38bdf8,
    },
    {
      radius: 1.54,
      tube: 0.024,
      tiltX: -0.64,
      tiltY: 0.72,
      speedX: -0.18,
      speedY: -0.3,
      speedZ: 0.14,
      color: 0xdbeafe,
      attenuation: 0x2563eb,
    },
    {
      radius: 1.88,
      tube: 0.017,
      tiltX: 0.42,
      tiltY: -0.88,
      speedX: 0.12,
      speedY: 0.24,
      speedZ: -0.2,
      color: 0xe0e7ff,
      attenuation: 0x818cf8,
    },
  ];

  const glassRingMeshes: { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; spec: RingSpec }[] = [];
  const ringRadialSegs = isMobile || isSoftwareGl ? 14 : 22;
  const ringTubularSegs = isMobile || isSoftwareGl ? 64 : 112;

  for (const spec of ringSpecs) {
    const geo = new THREE.TorusGeometry(spec.radius, spec.tube, ringRadialSegs, ringTubularSegs);
    const mat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      roughness: 0.05,
      metalness: 0.02,
      ior: 1.54,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.7,
      transmission: isSoftwareGl ? 0 : 0.92,
      thickness: isSoftwareGl ? 0 : 0.4,
      attenuationColor: new THREE.Color(spec.attenuation),
      attenuationDistance: 1.15,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 1.0,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(geo, mat);
    ringMesh.rotation.set(spec.tiltX, spec.tiltY, 0);
    ringMesh.renderOrder = 4;
    glassGroup.add(ringMesh);
    glassRingMeshes.push({ mesh: ringMesh, mat, spec });
    disposables.push(geo, mat);
  }

  // 4. Restrained Energy Wave Rings
  const wavesGroup = new THREE.Group();
  rootGroup.add(wavesGroup);

  const waveConfigs = [
    { radius: 1.16, cA: 0x38bdf8, cB: 0x2563eb, freq: 5.0, speed: 2.3, phase: 0.0, rx: 1.24, ry: 0.34, spin: 0.24 },
    { radius: 1.44, cA: 0x2563eb, cB: 0x818cf8, freq: 6.0, speed: -1.9, phase: 2.2, rx: -0.74, ry: 0.82, spin: -0.18 },
  ];

  const waveMeshes: { mesh: THREE.Mesh; spin: number }[] = [];
  const waveTubular = isMobile || isSoftwareGl ? 84 : 132;

  for (const cfg of waveConfigs) {
    const geo = new THREE.TorusGeometry(cfg.radius, 0.013, 10, waveTubular);
    const mat = createEnergyWaveMaterial(
      cfg.cA,
      cfg.cB,
      cfg.freq,
      cfg.speed,
      cfg.phase,
      sharedUniforms
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(cfg.rx, cfg.ry, 0);
    mesh.renderOrder = 5;
    wavesGroup.add(mesh);
    waveMeshes.push({ mesh, spin: cfg.spin });
    disposables.push(geo, mat);
  }

  // 5. Fluid Liquid-Chrome Shapes
  const chromeGroup = new THREE.Group();
  rootGroup.add(chromeGroup);

  interface ChromeBlobSpec {
    size: number;
    orbitRadius: number;
    orbitSpeed: number;
    phase: number;
    inclination: number;
    bobAmp: number;
    seed: number;
    tint: number;
  }

  const blobSpecs: ChromeBlobSpec[] = [
    { size: 0.24, orbitRadius: 1.44, orbitSpeed: 0.42, phase: 0.5, inclination: 0.38, bobAmp: 0.2, seed: 1.2, tint: 0xf1f5f9 },
    { size: 0.19, orbitRadius: 1.72, orbitSpeed: -0.34, phase: 2.5, inclination: -0.5, bobAmp: 0.25, seed: 3.6, tint: 0xe0f2fe },
    { size: 0.17, orbitRadius: 1.58, orbitSpeed: 0.48, phase: 4.3, inclination: 0.8, bobAmp: 0.18, seed: 5.8, tint: 0xe0e7ff },
  ];

  const blobDetail = isMobile || isSoftwareGl ? 24 : 42;
  const chromeBlobs: { mesh: THREE.Mesh; spec: ChromeBlobSpec }[] = [];

  for (const spec of blobSpecs) {
    const geo = new THREE.SphereGeometry(spec.size, blobDetail, blobDetail);
    const mat = createLiquidChromeMaterial(spec.seed, sharedUniforms, spec.tint);
    const mesh = new THREE.Mesh(geo, mat);
    chromeGroup.add(mesh);
    chromeBlobs.push({ mesh, spec });
    disposables.push(geo, mat);
  }

  // 6. 3D Orbiting Particles (GPU shader-animated orbit)
  const particleCount = isMobile || isSoftwareGl ? 130 : 240;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const pOrbit = new Float32Array(particleCount * 4);
  const pSize = new Float32Array(particleCount);

  const palette = [
    new THREE.Color(0x38bdf8),
    new THREE.Color(0x3b82f6),
    new THREE.Color(0x818cf8),
    new THREE.Color(0xe2e8f0),
  ];

  for (let i = 0; i < particleCount; i++) {
    const r = 1.32 + ((i * 73) % 100) / 100 * 1.85;
    const angle = ((i * 137.5) % 360) * (Math.PI / 180);
    const bandY = (((i * 29) % 100) / 100 - 0.5) * 1.55;
    pPositions[i * 3] = Math.cos(angle) * r;
    pPositions[i * 3 + 1] = bandY;
    pPositions[i * 3 + 2] = Math.sin(angle) * r;

    const col = palette[i % palette.length];
    pColors[i * 3] = col.r;
    pColors[i * 3 + 1] = col.g;
    pColors[i * 3 + 2] = col.b;

    pOrbit[i * 4] = r;
    pOrbit[i * 4 + 1] = (0.16 + ((i * 41) % 100) / 100 * 0.3) * (i % 2 === 0 ? 1 : -1);
    pOrbit[i * 4 + 2] = angle;
    pOrbit[i * 4 + 3] = (((i * 19) % 100) / 100 - 0.5) * 1.05;

    pSize[i] = 1.6 + ((i * 17) % 100) / 100 * 2.4;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute("aColor", new THREE.BufferAttribute(pColors, 3));
  particleGeo.setAttribute("aOrbit", new THREE.BufferAttribute(pOrbit, 4));
  particleGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));
  particleGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 3.8);

  const particleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: sharedUniforms.uTime,
      uPixelRatio: { value: dpr },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute vec4 aOrbit;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        float radius = aOrbit.x;
        float speed = aOrbit.y;
        float phase = aOrbit.z;
        float tilt = aOrbit.w;
        float ang = phase + uTime * speed;
        vec3 p = vec3(
          cos(ang) * radius,
          position.y * cos(tilt) - sin(ang) * radius * sin(tilt) * 0.45,
          sin(ang) * radius * cos(tilt) + position.y * sin(tilt)
        );
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * uPixelRatio * (17.0 / max(1.0, -mvPos.z));
        vAlpha = smoothstep(-9.0, -2.5, mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        float glow = smoothstep(0.5, 0.05, dist);
        if (glow < 0.01) discard;
        gl_FragColor = vec4(vColor * 1.15, glow * 0.78 * vAlpha);
      }
    `,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  particles.frustumCulled = false;
  particles.renderOrder = 6;
  rootGroup.add(particles);
  disposables.push(particleGeo, particleMat);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let currentMode: OrbViewMode = "composite";
  let isPaused = prefersReducedMotion;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let targetScroll = 0;
  let smoothScroll = 0;
  let elapsed = 0;
  let lastTime = performance.now();
  let disposed = false;
  let rafId = 0;
  let swTimerId = 0;

  let currentHoloScale = 1;
  let currentArchScale = 1;
  let currentChromeScale = 1;

  const afterDraw = (fn: () => void) => {
    const gl = renderer.getContext();
    const gl2 = gl instanceof WebGL2RenderingContext ? gl : null;
    if (!gl2) {
      swTimerId = window.setTimeout(fn, 80);
      return;
    }
    const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl2.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl2.deleteSync(sync);
        return;
      }
      if (!sync || gl2.clientWaitSync(sync, 0, 0) !== gl2.TIMEOUT_EXPIRED) {
        if (sync) gl2.deleteSync(sync);
        swTimerId = window.setTimeout(fn, 75);
      } else {
        swTimerId = window.setTimeout(poll, 16);
      }
    };
    swTimerId = window.setTimeout(poll, 40);
  };

  const renderOnce = () => {
    renderer.render(scene, camera);
  };

  const scheduleNext = () => {
    if (disposed || isPaused) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    if (disposed) return;

    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!isPaused) {
      elapsed += dt;
      sharedUniforms.uTime.value = elapsed;
    }

    smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 5.5, dt);
    smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 5.5, dt);
    smoothScroll = THREE.MathUtils.damp(smoothScroll, targetScroll, 4.5, dt);

    const targetHoloOpacity =
      currentMode === "chrome" ? 0.3 : currentMode === "arch" ? 0.45 : 1.0;
    const targetWaveOpacity =
      currentMode === "chrome" ? 0.28 : currentMode === "arch" ? 0.35 : 0.72;
    const targetHoloScale =
      currentMode === "holo" ? 1.12 : currentMode === "chrome" ? 0.84 : 1.0;
    const targetArchScale =
      currentMode === "arch" ? 1.12 : currentMode === "holo" ? 0.74 : 1.0;
    const targetChromeScale =
      currentMode === "chrome" ? 1.24 : currentMode === "holo" ? 0.56 : 1.0;
    const targetGlassOpacity = isSoftwareGl
      ? currentMode === "holo"
        ? 0.22
        : 0.38
      : currentMode === "holo"
      ? 0.45
      : 1.0;

    sharedUniforms.uHoloOpacity.value = THREE.MathUtils.damp(
      sharedUniforms.uHoloOpacity.value,
      targetHoloOpacity,
      6,
      dt
    );
    sharedUniforms.uWaveOpacity.value = THREE.MathUtils.damp(
      sharedUniforms.uWaveOpacity.value,
      targetWaveOpacity,
      6,
      dt
    );
    currentHoloScale = THREE.MathUtils.damp(currentHoloScale, targetHoloScale, 6, dt);
    currentArchScale = THREE.MathUtils.damp(currentArchScale, targetArchScale, 6, dt);
    currentChromeScale = THREE.MathUtils.damp(currentChromeScale, targetChromeScale, 6, dt);

    holoGroup.scale.setScalar(currentHoloScale);
    archGroup.scale.setScalar(currentArchScale);
    chromeGroup.scale.setScalar(currentChromeScale);

    const floatY = Math.sin(elapsed * 1.1) * 0.08 - smoothScroll * 0.25;
    rootGroup.position.y = floatY;
    rootGroup.position.z = -smoothScroll * 0.45;
    rootGroup.rotation.y = elapsed * 0.12 + smoothPointerX * 0.44 + smoothScroll * 1.15;
    rootGroup.rotation.x = smoothPointerY * 0.3 + smoothScroll * 0.2;

    // Architectural structures kinetic counter-rotation
    portalLarge.rotation.y = -0.45 + Math.sin(elapsed * 0.35) * 0.18;
    portalLarge.rotation.z = 0.18 + elapsed * 0.06;
    portalMid.rotation.x = -0.48 + Math.cos(elapsed * 0.4) * 0.16;
    portalMid.rotation.y = 0.55 - elapsed * 0.08;

    for (const item of architecturalMonoliths) {
      item.mesh.position.y =
        item.basePos.y + Math.sin(elapsed * item.speed + item.phase) * 0.12;
      item.mesh.rotation.y += 0.22 * dt * (isPaused ? 0 : 1);
      item.mesh.rotation.x += 0.12 * dt * (isPaused ? 0 : 1);
    }

    // Holographic core & lattice
    innerCoreMesh.rotation.y = -elapsed * 0.38;
    innerCoreMesh.rotation.x = elapsed * 0.22;
    innerCoreMesh.scale.setScalar(1 + Math.sin(elapsed * 2.1) * 0.04);
    latticeLines.rotation.y = elapsed * 0.2;
    latticeLines.rotation.z = elapsed * 0.1;

    // Glass rings
    for (const item of glassRingMeshes) {
      item.mesh.rotation.x += item.spec.speedX * dt * (isPaused ? 0 : 1);
      item.mesh.rotation.y += item.spec.speedY * dt * (isPaused ? 0 : 1);
      item.mesh.rotation.z += item.spec.speedZ * dt * (isPaused ? 0 : 1);
      item.mat.opacity = THREE.MathUtils.damp(item.mat.opacity, targetGlassOpacity, 6, dt);
    }

    // Energy waves
    for (const item of waveMeshes) {
      item.mesh.rotation.z += item.spin * dt * (isPaused ? 0 : 1);
    }

    // Fluid liquid chrome shapes
    for (const item of chromeBlobs) {
      const ang = elapsed * item.spec.orbitSpeed + item.spec.phase;
      const r = item.spec.orbitRadius;
      item.mesh.position.set(
        Math.cos(ang) * r,
        Math.sin(ang * 1.25 + item.spec.phase) * item.spec.bobAmp +
          Math.sin(ang) * r * Math.sin(item.spec.inclination) * 0.42,
        Math.sin(ang) * r * Math.cos(item.spec.inclination)
      );
      item.mesh.rotation.y = elapsed * 0.45 + item.spec.phase;
      item.mesh.rotation.x = elapsed * 0.3;
    }

    cyanRim.position.x = -3.6 + Math.sin(elapsed * 0.55) * 0.75 + smoothPointerX * 1.1;
    cyanRim.position.y = 1.8 + Math.cos(elapsed * 0.48) * 0.55 - smoothPointerY * 0.9;
    cobaltBackRim.position.x = 3.4 + Math.cos(elapsed * 0.5) * 0.7;

    controls.update();
    renderOnce();
    scheduleNext();
  };

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (isPaused) renderOnce();
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  for (const item of chromeBlobs) {
    const ang = item.spec.phase;
    const r = item.spec.orbitRadius;
    item.mesh.position.set(
      Math.cos(ang) * r,
      Math.sin(ang * 1.25 + item.spec.phase) * item.spec.bobAmp +
        Math.sin(ang) * r * Math.sin(item.spec.inclination) * 0.42,
      Math.sin(ang) * r * Math.cos(item.spec.inclination)
    );
  }
  renderOnce();

  if (!isPaused) {
    lastTime = performance.now();
    scheduleNext();
  }

  return {
    setMode: (mode: OrbViewMode) => {
      currentMode = mode;
      if (isPaused) renderOnce();
    },
    setPaused: (paused: boolean) => {
      const next = prefersReducedMotion ? true : paused;
      if (next === isPaused) return;
      isPaused = next;
      if (isPaused) {
        if (rafId) window.cancelAnimationFrame(rafId);
        if (swTimerId) window.clearTimeout(swTimerId);
        renderOnce();
      } else {
        lastTime = performance.now();
        scheduleNext();
      }
    },
    setPointer: (nx: number, ny: number) => {
      targetPointerX = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    setScrollProgress: (progress: number) => {
      targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
    },
    resetView: () => {
      controls.reset();
      camera.position.set(0.28, 0.34, 6.45);
      controls.target.set(0, 0, 0);
      controls.update();
      targetPointerX = 0;
      targetPointerY = 0;
      if (isPaused) renderOnce();
    },
    dispose: () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (swTimerId) window.clearTimeout(swTimerId);
      resizeObserver.disconnect();
      controls.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
