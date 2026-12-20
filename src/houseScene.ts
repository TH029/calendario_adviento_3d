import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createClayBumpTexture,
  createContactShadowTexture,
  createSkyDomeTexture,
  createSoftCircleTexture,
  createWindowInteriorTexture,
  createWindowNumberTexture,
} from './sceneTextures';

export interface SceneCallbacks {
  onWindowClick: (day: number) => void;
  onWebGLUnavailable?: () => void;
}

export interface AdventSceneController {
  setOpenedDays: (days: number[]) => void;
  focusWindow: (day: number) => void;
  resetCamera: () => void;
  dispose: () => void;
}

interface WindowRig {
  day: number;
  pivot: THREE.Group;
  shutterMesh: THREE.Mesh;
  shutterMat: THREE.MeshStandardMaterial;
  frameMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshBasicMaterial;
  haloSprite: THREE.Sprite;
  hitMesh: THREE.Mesh;
  isOpen: boolean;
  currentAngle: number;
  currentGlow: number;
}

interface SmokeParticle {
  sprite: THREE.Sprite;
  material: THREE.SpriteMaterial;
  age: number;
  life: number;
  speedY: number;
  driftX: number;
  driftZ: number;
  startX: number;
  startY: number;
  startZ: number;
  phase: number;
}

interface GarlandBulb {
  material: THREE.MeshStandardMaterial;
  phase: number;
  speed: number;
}

interface WindowPlacement {
  day: number;
  pos: [number, number, number];
  rotY: number;
  scale?: number;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(6.8, 6.4, 19.6);
const DEFAULT_TARGET = new THREE.Vector3(0, 3.25, 0);

// 24 well-spaced interactive windows distributed across all 4 walls and the front attic gable
const WINDOW_PLACEMENTS: WindowPlacement[] = [
  // Front wall (z = +2.50, facing +Z) — 11 windows including Day 24 peak hero window
  { day: 1, pos: [-2.32, 1.62, 2.51], rotY: 0 },
  { day: 2, pos: [-1.32, 1.62, 2.51], rotY: 0 },
  { day: 3, pos: [1.32, 1.62, 2.51], rotY: 0 },
  { day: 4, pos: [2.32, 1.62, 2.51], rotY: 0 },
  { day: 5, pos: [-2.22, 3.24, 2.51], rotY: 0 },
  { day: 6, pos: [-0.74, 3.24, 2.51], rotY: 0 },
  { day: 7, pos: [0.74, 3.24, 2.51], rotY: 0 },
  { day: 8, pos: [2.22, 3.24, 2.51], rotY: 0 },
  { day: 9, pos: [-0.9, 4.92, 2.51], rotY: 0, scale: 0.94 },
  { day: 10, pos: [0.9, 4.92, 2.51], rotY: 0, scale: 0.94 },
  { day: 24, pos: [0, 5.92, 2.51], rotY: 0, scale: 1.06 },

  // Right wall (x = +3.20, facing +X) — 4 windows
  { day: 11, pos: [3.21, 1.66, 1.18], rotY: Math.PI / 2 },
  { day: 12, pos: [3.21, 1.66, -1.18], rotY: Math.PI / 2 },
  { day: 13, pos: [3.21, 3.24, 1.18], rotY: Math.PI / 2 },
  { day: 14, pos: [3.21, 3.24, -1.18], rotY: Math.PI / 2 },

  // Left wall (x = -3.20, facing -X) — 4 windows
  { day: 15, pos: [-3.21, 1.66, -1.18], rotY: -Math.PI / 2 },
  { day: 16, pos: [-3.21, 1.66, 1.18], rotY: -Math.PI / 2 },
  { day: 17, pos: [-3.21, 3.24, -1.18], rotY: -Math.PI / 2 },
  { day: 18, pos: [-3.21, 3.24, 1.18], rotY: -Math.PI / 2 },

  // Back wall (z = -2.50, facing -Z) — 5 windows
  { day: 19, pos: [1.68, 1.66, -2.51], rotY: Math.PI },
  { day: 20, pos: [0, 1.66, -2.51], rotY: Math.PI },
  { day: 21, pos: [-1.68, 1.66, -2.51], rotY: Math.PI },
  { day: 22, pos: [1.05, 3.24, -2.51], rotY: Math.PI },
  { day: 23, pos: [-1.05, 3.24, -2.51], rotY: Math.PI },
];

// Reusable math helpers outside render loop (zero GC churn)
const _pointer = new THREE.Vector2();
const _targetCamGoal = new THREE.Vector3();
const _targetLookGoal = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

export function createAdventHouseScene(
  container: HTMLElement,
  initialOpenedDays: number[],
  callbacks: SceneCallbacks
): AdventSceneController {
  const isSoftwareGl = detectSoftwareGl();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
  } catch {
    callbacks.onWebGLUnavailable?.();
    return {
      setOpenedDays: () => {},
      focusWindow: () => {},
      resetCamera: () => {},
      dispose: () => {},
    };
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  renderer.setSize(width, height);
  renderer.domElement.setAttribute('data-testid', 'advent-canvas');
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d2450');
  scene.fog = new THREE.FogExp2('#312c5e', 0.015);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.28;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.2, 160);
  camera.position.copy(DEFAULT_CAMERA_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 8.5;
  controls.maxDistance = 30;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.update();

  let cameraResetActive = false;
  controls.addEventListener('start', () => {
    cameraResetActive = false;
  });

  // Track disposable textures/geometries/materials
  const disposables: Array<{ dispose: () => void }> = [envTex];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // ---- Shared procedural textures (all circular soft gradients for particles!) ----
  const snowFlakeTex = track(
    createSoftCircleTexture(
      'rgba(255, 255, 255, 1)',
      'rgba(238, 246, 255, 0.72)',
      'rgba(220, 232, 255, 0)',
      64
    )
  );
  const starTex = track(
    createSoftCircleTexture(
      'rgba(255, 253, 242, 1)',
      'rgba(255, 235, 198, 0.55)',
      'rgba(200, 210, 255, 0)',
      64
    )
  );
  const smokeTex = track(
    createSoftCircleTexture(
      'rgba(248, 240, 248, 0.72)',
      'rgba(226, 214, 236, 0.36)',
      'rgba(210, 200, 228, 0)',
      128
    )
  );
  const warmHaloTex = track(
    createSoftCircleTexture(
      'rgba(255, 236, 170, 0.92)',
      'rgba(255, 196, 108, 0.36)',
      'rgba(255, 165, 80, 0)',
      128
    )
  );
  const clayBumpTex = track(createClayBumpTexture(256));
  const contactShadowTex = track(createContactShadowTexture());
  const skyDomeTex = track(createSkyDomeTexture());

  // ---- Winter Night Gradient Sky Dome ----
  const skyGeo = track(new THREE.SphereGeometry(78, 32, 20));
  const skyMat = track(
    new THREE.MeshBasicMaterial({
      map: skyDomeTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Soft glowing winter moon framing the open left sky clear of header text
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-25, 11.2, -26);
  const moonMat = track(
    new THREE.MeshBasicMaterial({ color: '#fff3d6', fog: false })
  );
  const moonMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.3, 24, 24)),
    moonMat
  );
  moonGroup.add(moonMesh);
  const moonHaloMat = track(
    new THREE.SpriteMaterial({
      map: starTex,
      color: '#f5dff5',
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(13, 13, 1);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // ---- Lighting Rig: Balanced Winter Night Mood (Cool Moonlight + Warm Cottage Glow) ----
  const hemiLight = new THREE.HemisphereLight('#8ca4e0', '#4d3352', 0.46);
  hemiLight.position.set(0, 24, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffdfb5', 1.12);
  keyLight.position.set(9.5, 13.5, 11.5);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -10.5;
    keyLight.shadow.camera.right = 10.5;
    keyLight.shadow.camera.top = 10.5;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#9ab2ff', 0.48);
  rimLight.position.set(-10, 9, -11);
  scene.add(rimLight);

  // Cozy warm point lights at porch & flanking garden
  const porchLight = new THREE.PointLight('#ffa94d', 2.4, 7.2, 2.0);
  porchLight.position.set(0, 2.25, 3.6);
  scene.add(porchLight);

  const sideGlowLeft = new THREE.PointLight('#ffbf75', 1.15, 7.5, 2.0);
  sideGlowLeft.position.set(-4.6, 2.6, 0.8);
  scene.add(sideGlowLeft);

  const sideGlowRight = new THREE.PointLight('#ffbf75', 1.15, 7.5, 2.0);
  sideGlowRight.position.set(4.6, 2.6, 0.8);
  scene.add(sideGlowRight);

  const backGlow = new THREE.PointLight('#ffc078', 1.35, 8.0, 2.0);
  backGlow.position.set(0, 2.8, -4.4);
  scene.add(backGlow);

  // ---- Shared Claymorphism / Papercraft PBR Materials ----
  const pinkWallMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e592ab',
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: clayBumpTex,
      bumpScale: 0.015,
    })
  );
  const pinkAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cf7492',
      roughness: 0.72,
      metalness: 0.03,
      bumpMap: clayBumpTex,
      bumpScale: 0.015,
    })
  );
  const creamTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f5e2cf',
      roughness: 0.68,
      metalness: 0.04,
      bumpMap: clayBumpTex,
      bumpScale: 0.01,
    })
  );
  const plinthMat = track(
    new THREE.MeshStandardMaterial({
      color: '#bd7088',
      roughness: 0.84,
      metalness: 0.02,
      bumpMap: clayBumpTex,
      bumpScale: 0.022,
    })
  );
  const snowMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dfe6f7',
      roughness: 0.9,
      metalness: 0.0,
      bumpMap: clayBumpTex,
      bumpScale: 0.018,
    })
  );
  const roofUnderMat = track(
    new THREE.MeshStandardMaterial({
      color: '#9c566e',
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const chimneyMat = track(
    new THREE.MeshStandardMaterial({
      color: '#b85f6a',
      roughness: 0.82,
      metalness: 0.02,
      bumpMap: clayBumpTex,
      bumpScale: 0.025,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d8a856',
      roughness: 0.34,
      metalness: 0.72,
    })
  );
  const woodBrownMat = track(
    new THREE.MeshStandardMaterial({
      color: '#805540',
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const doorBerryMat = track(
    new THREE.MeshStandardMaterial({
      color: '#a33856',
      roughness: 0.54,
      metalness: 0.06,
    })
  );
  const pineGreenMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2e6350',
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  const pineLightGreenMat = track(
    new THREE.MeshStandardMaterial({
      color: '#3f7c66',
      roughness: 0.8,
      metalness: 0.02,
    })
  );
  const islandUndersideMat = track(
    new THREE.MeshStandardMaterial({
      color: '#8f7ba6',
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const wireMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2e4a3d',
      roughness: 0.7,
      metalness: 0.1,
    })
  );
  const stonePathMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dcd2e2',
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  // ---- Diorama Snowy Island Base (seated flush at y = 0) ----
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const snowBaseGeo = track(new THREE.CylinderGeometry(8.6, 8.2, 0.72, 48));
  const snowBase = new THREE.Mesh(snowBaseGeo, snowMat);
  snowBase.position.y = -0.36;
  snowBase.receiveShadow = true;
  worldGroup.add(snowBase);

  // Soft beveled rim around the snow island
  const snowRimGeo = track(new THREE.TorusGeometry(8.36, 0.42, 16, 56));
  const snowRim = new THREE.Mesh(snowRimGeo, snowMat);
  snowRim.rotation.x = Math.PI / 2;
  snowRim.position.y = -0.26;
  snowRim.receiveShadow = true;
  worldGroup.add(snowRim);

  // Gently sculpted underside cake/clay slab for miniature diorama silhouette
  const underGeo = track(new THREE.CylinderGeometry(8.15, 6.2, 1.35, 48));
  const underMesh = new THREE.Mesh(underGeo, islandUndersideMat);
  underMesh.position.y = -1.32;
  worldGroup.add(underMesh);

  // Subtle snow drifts around the cottage yard
  const driftGeo = track(new THREE.SphereGeometry(1, 20, 14));
  const drifts: [number, number, number, number, number, number][] = [
    [-4.8, -0.05, 3.6, 1.9, 0.48, 1.6],
    [4.9, -0.04, 3.2, 2.0, 0.45, 1.7],
    [-4.2, -0.02, -3.9, 2.3, 0.62, 1.8],
    [4.4, -0.02, -3.6, 2.2, 0.58, 1.7],
    [0.2, -0.02, -4.8, 3.1, 0.54, 1.6],
    [-6.1, -0.06, -0.2, 1.5, 0.42, 2.2],
    [6.1, -0.06, -0.4, 1.5, 0.44, 2.0],
  ];
  for (const [x, y, z, sx, sy, sz] of drifts) {
    const d = new THREE.Mesh(driftGeo, snowMat);
    d.position.set(x, y, z);
    d.scale.set(sx, sy, sz);
    d.receiveShadow = true;
    worldGroup.add(d);
  }

  // Contact shadow disc directly beneath the house
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  const houseShadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(5.2, 36)),
    contactShadowMat
  );
  houseShadow.rotation.x = -Math.PI / 2;
  houseShadow.position.y = 0.015;
  worldGroup.add(houseShadow);

  // ---- House Group (Claymorphism / RoundedBoxGeometry) ----
  const house = new THREE.Group();
  worldGroup.add(house);

  // Base plinth (rose-terracotta clay cushion)
  const plinth = new THREE.Mesh(
    track(new RoundedBoxGeometry(6.72, 0.64, 5.32, 4, 0.16)),
    plinthMat
  );
  plinth.position.y = 0.3;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  house.add(plinth);

  // Snow skirt peeking along the plinth top edge
  const skirt = new THREE.Mesh(
    track(new RoundedBoxGeometry(6.82, 0.14, 5.42, 3, 0.06)),
    creamTrimMat
  );
  skirt.position.y = 0.62;
  skirt.receiveShadow = true;
  house.add(skirt);

  // Main pastel pink house body with soft rounded edges
  const body = new THREE.Mesh(
    track(new RoundedBoxGeometry(6.4, 3.82, 5.0, 5, 0.24)),
    pinkWallMat
  );
  body.position.y = 2.52;
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);

  // Decorative cream corner pilasters (4 corners)
  const pilasterGeo = track(new RoundedBoxGeometry(0.32, 3.74, 0.32, 3, 0.09));
  const corners: [number, number][] = [
    [-3.12, 2.42],
    [3.12, 2.42],
    [-3.12, -2.42],
    [3.12, -2.42],
  ];
  for (const [cx, cz] of corners) {
    const p = new THREE.Mesh(pilasterGeo, creamTrimMat);
    p.position.set(cx, 2.52, cz);
    p.castShadow = true;
    p.receiveShadow = true;
    house.add(p);
  }

  // Horizontal cream belt trim between ground & second floor
  const belt = new THREE.Mesh(
    track(new RoundedBoxGeometry(6.62, 0.16, 5.22, 3, 0.06)),
    creamTrimMat
  );
  belt.position.y = 2.42;
  belt.castShadow = true;
  belt.receiveShadow = true;
  house.add(belt);

  // Upper Attic Gable Prism (beveled ExtrudeGeometry matching roof pitch)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.18, 0);
  gableShape.lineTo(3.18, 0);
  gableShape.lineTo(0, 2.86);
  gableShape.closePath();

  const gableGeo = track(
    new THREE.ExtrudeGeometry(gableShape, {
      depth: 4.84,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.09,
      bevelSegments: 3,
    })
  );
  gableGeo.translate(0, 0, -2.42);
  const gableMesh = new THREE.Mesh(gableGeo, pinkWallMat);
  gableMesh.position.y = 4.34;
  gableMesh.castShadow = true;
  gableMesh.receiveShadow = true;
  house.add(gableMesh);

  // Delicate rose scalloped bargeboard trim under front & back gables
  const roofAngle = Math.atan2(3.04, 3.68);
  const slopeLen = Math.hypot(3.68, 3.04) + 0.56;

  // Under-roof rosy eave slabs
  const underSlabGeo = track(
    new RoundedBoxGeometry(slopeLen, 0.24, 5.88, 3, 0.08)
  );
  const leftUnder = new THREE.Mesh(underSlabGeo, roofUnderMat);
  leftUnder.position.set(-1.92, 5.8, 0);
  leftUnder.rotation.z = roofAngle;
  leftUnder.castShadow = true;
  leftUnder.receiveShadow = true;
  house.add(leftUnder);

  const rightUnder = new THREE.Mesh(underSlabGeo, roofUnderMat);
  rightUnder.position.set(1.92, 5.8, 0);
  rightUnder.rotation.z = -roofAngle;
  rightUnder.castShadow = true;
  rightUnder.receiveShadow = true;
  house.add(rightUnder);

  // Fluffy snow roof slabs (thick RoundedBoxGeometry pillows!)
  const snowSlabGeo = track(
    new RoundedBoxGeometry(slopeLen + 0.24, 0.44, 6.14, 5, 0.2)
  );
  const leftSnowRoof = new THREE.Mesh(snowSlabGeo, snowMat);
  leftSnowRoof.position.set(-1.86, 6.08, 0);
  leftSnowRoof.rotation.z = roofAngle;
  leftSnowRoof.castShadow = true;
  leftSnowRoof.receiveShadow = true;
  house.add(leftSnowRoof);

  const rightSnowRoof = new THREE.Mesh(snowSlabGeo, snowMat);
  rightSnowRoof.position.set(1.86, 6.08, 0);
  rightSnowRoof.rotation.z = -roofAngle;
  rightSnowRoof.castShadow = true;
  rightSnowRoof.receiveShadow = true;
  house.add(rightSnowRoof);

  // Rounded snow ridge pillow crowning the peak
  const ridgeSnow = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.95, 0.48, 6.24, 5, 0.22)),
    snowMat
  );
  ridgeSnow.position.set(0, 7.62, 0);
  ridgeSnow.castShadow = true;
  ridgeSnow.receiveShadow = true;
  house.add(ridgeSnow);

  // Tiny scalloped snow puffs hanging along front/back eaves + glossy icicles
  const eavePuffGeo = track(new THREE.SphereGeometry(0.32, 14, 10));
  const icicleGeo = track(new THREE.ConeGeometry(0.06, 0.34, 8));
  const icicleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#e5f2ff',
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    })
  );

  for (const side of [-1, 1]) {
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const pz = -2.65 + t * 5.3;
      const puff = new THREE.Mesh(eavePuffGeo, snowMat);
      puff.position.set(side * 3.86, 4.35, pz);
      puff.scale.set(0.95, 0.65, 1.35);
      house.add(puff);

      if (i % 2 === 0 && i < 6) {
        const icicle = new THREE.Mesh(icicleGeo, icicleMat);
        icicle.position.set(side * 3.88, 4.04, pz + 0.35);
        icicle.rotation.x = Math.PI;
        house.add(icicle);
      }
    }
  }

  // Soft seamless scalloped snow beads bordering the front & back gable edges
  const gableBeadGeo = track(new THREE.SphereGeometry(0.19, 12, 10));
  for (const zSign of [-1, 1]) {
    const gz = zSign * 2.98;
    for (let i = 0; i <= 9; i++) {
      const frac = i / 9;
      const bx = 0.22 + frac * 3.46;
      const by = 7.46 - frac * 2.98;
      for (const xSign of [-1, 1]) {
        const b = new THREE.Mesh(gableBeadGeo, snowMat);
        b.position.set(xSign * bx, by, gz);
        b.scale.set(1.2, 0.85, 0.95);
        house.add(b);
      }
    }
  }

  // ---- Cute Chimney with Puffy Snow Cap & Animated Smoke ----
  const chimney = new THREE.Group();
  chimney.position.set(1.92, 6.22, -0.82);

  const chimBase = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.98, 2.05, 0.98, 4, 0.14)),
    chimneyMat
  );
  chimBase.position.y = 0.85;
  chimBase.castShadow = true;
  chimBase.receiveShadow = true;
  chimney.add(chimBase);

  const chimRim = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.18, 0.34, 1.18, 4, 0.1)),
    creamTrimMat
  );
  chimRim.position.y = 1.92;
  chimRim.castShadow = true;
  chimney.add(chimRim);

  const chimSnow = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.24, 0.24, 1.24, 4, 0.11)),
    snowMat
  );
  chimSnow.position.y = 2.12;
  chimney.add(chimSnow);

  const chimHole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 16)),
    track(new THREE.MeshBasicMaterial({ color: '#38222a' }))
  );
  chimHole.position.y = 2.2;
  chimney.add(chimHole);
  house.add(chimney);

  // ---- Arched Front Door + Porch Canopy + Wreath + Lantern ----
  const porchGroup = new THREE.Group();
  porchGroup.position.set(0, 0.62, 2.52);
  house.add(porchGroup);

  // Cozy front stone step
  const step1 = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.86, 0.28, 0.92, 3, 0.08)),
    stonePathMat
  );
  step1.position.set(0, -0.18, 0.42);
  step1.receiveShadow = true;
  step1.castShadow = true;
  porchGroup.add(step1);

  const step2 = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.14, 0.24, 1.28, 3, 0.07)),
    stonePathMat
  );
  step2.position.set(0, -0.44, 0.66);
  step2.receiveShadow = true;
  porchGroup.add(step2);

  // Door arch frame
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-0.46, 0);
  doorShape.lineTo(0.46, 0);
  doorShape.lineTo(0.46, 1.15);
  doorShape.absarc(0, 1.15, 0.46, 0, Math.PI, false);
  doorShape.closePath();

  const doorFrameShape = new THREE.Shape();
  doorFrameShape.moveTo(-0.58, 0);
  doorFrameShape.lineTo(0.58, 0);
  doorFrameShape.lineTo(0.58, 1.18);
  doorFrameShape.absarc(0, 1.18, 0.58, 0, Math.PI, false);
  doorFrameShape.closePath();

  const doorFrame = new THREE.Mesh(
    track(
      new THREE.ExtrudeGeometry(doorFrameShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      })
    ),
    creamTrimMat
  );
  doorFrame.position.set(0, 0, -0.02);
  porchGroup.add(doorFrame);

  const doorLeaf = new THREE.Mesh(
    track(
      new THREE.ExtrudeGeometry(doorShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    ),
    doorBerryMat
  );
  doorLeaf.position.set(0, 0, 0.04);
  doorLeaf.castShadow = true;
  porchGroup.add(doorLeaf);

  // Golden door knob
  const knob = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.065, 12, 12)),
    goldMat
  );
  knob.position.set(0.32, 0.72, 0.2);
  porchGroup.add(knob);

  // Warm miniature circular window on door
  const doorWindow = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.18, 18)),
    track(
      new THREE.MeshBasicMaterial({ color: '#ffd98a' })
    )
  );
  doorWindow.position.set(0, 1.14, 0.19);
  porchGroup.add(doorWindow);

  // Wreath on door
  const wreath = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.24, 0.065, 10, 20)),
    pineGreenMat
  );
  wreath.position.set(0, 1.14, 0.2);
  porchGroup.add(wreath);

  const wreathBow = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.065, 10, 10)),
    track(new THREE.MeshStandardMaterial({ color: '#e6556e', roughness: 0.5 }))
  );
  wreathBow.position.set(0, 1.38, 0.23);
  wreathBow.scale.set(1.4, 0.85, 0.7);
  porchGroup.add(wreathBow);

  // Little porch snow canopy above the door (narrowed slightly so windows #2 and #3 stay clear)
  const canopy = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.48, 0.16, 0.78, 3, 0.065)),
    pinkAccentMat
  );
  canopy.position.set(0, 1.84, 0.34);
  canopy.rotation.x = 0.2;
  canopy.castShadow = true;
  porchGroup.add(canopy);

  const canopySnow = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.54, 0.16, 0.82, 4, 0.075)),
    snowMat
  );
  canopySnow.position.set(0, 1.95, 0.36);
  canopySnow.rotation.x = 0.2;
  porchGroup.add(canopySnow);

  // Tiny porch columns
  const colGeo = track(new THREE.CylinderGeometry(0.052, 0.065, 1.82, 12));
  for (const sx of [-0.58, 0.58]) {
    const col = new THREE.Mesh(colGeo, creamTrimMat);
    col.position.set(sx, 0.88, 0.6);
    col.castShadow = true;
    porchGroup.add(col);
  }

  // Porch warm glowing lantern hanging from canopy
  const lanternBulb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.11, 12, 12)),
    track(
      new THREE.MeshStandardMaterial({
        color: '#fff1b8',
        emissive: '#ffb84d',
        emissiveIntensity: 2.2,
        roughness: 0.2,
      })
    )
  );
  lanternBulb.position.set(0, 1.62, 0.56);
  porchGroup.add(lanternBulb);

  const lanternHalo = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: warmHaloTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
  );
  lanternHalo.position.set(0, 1.62, 0.58);
  lanternHalo.scale.set(0.95, 0.95, 1);
  porchGroup.add(lanternHalo);

  // Stepping stone path leading from porch step toward viewer
  const stonePositions: [number, number, number][] = [
    [0.05, 4.18, 0.52],
    [-0.22, 5.05, 0.44],
    [0.18, 5.88, 0.48],
    [-0.12, 6.72, 0.42],
  ];
  for (const [sx, sz, r] of stonePositions) {
    const stone = new THREE.Mesh(
      track(new THREE.CylinderGeometry(r, r * 1.08, 0.14, 14)),
      stonePathMat
    );
    stone.position.set(sx, 0.03, sz);
    stone.scale.set(1.15, 1, 0.85);
    stone.receiveShadow = true;
    worldGroup.add(stone);
  }

  // ---- Build 24 Interactive Advent Windows (Raycaster targets) ----
  const windowRigs: WindowRig[] = [];
  const hitMeshes: THREE.Mesh[] = [];
  const openedSet = new Set<number>(initialOpenedDays);

  const winFrameGeo = track(new RoundedBoxGeometry(0.76, 0.92, 0.12, 3, 0.045));
  const winSillGeo = track(new RoundedBoxGeometry(0.86, 0.11, 0.22, 3, 0.04));
  const winSillSnowGeo = track(new RoundedBoxGeometry(0.82, 0.075, 0.16, 3, 0.035));
  const winBackingGeo = track(new THREE.PlaneGeometry(0.58, 0.74));
  const shutterGeo = track(new RoundedBoxGeometry(0.6, 0.75, 0.065, 2, 0.024));
  const shutterKnobGeo = track(new THREE.SphereGeometry(0.038, 10, 10));
  const hitGeo = track(new THREE.BoxGeometry(0.86, 1.04, 0.4));

  for (const placement of WINDOW_PLACEMENTS) {
    const { day, pos, rotY, scale = 1 } = placement;
    const isDay24 = day === 24;

    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], pos[2]);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    // Outer frame (soft gold for even & special Day 24, warm soft brown for odd)
    const frameMat = track(
      new THREE.MeshStandardMaterial({
        color: isDay24 ? '#e6b85c' : day % 2 === 0 ? '#d6a45b' : '#9c6e54',
        roughness: isDay24 ? 0.3 : 0.48,
        metalness: isDay24 ? 0.76 : day % 2 === 0 ? 0.48 : 0.12,
      })
    );
    const frame = new THREE.Mesh(winFrameGeo, frameMat);
    frame.position.z = 0.01;
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);

    // Day 24 special little golden star crest on top of the frame
    if (isDay24) {
      const crest = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(0.16, 0)),
        goldMat
      );
      crest.position.set(0, 0.62, 0.09);
      crest.scale.set(1, 1, 0.45);
      group.add(crest);
    }

    // Little snowy sill at bottom of window
    const sill = new THREE.Mesh(winSillGeo, creamTrimMat);
    sill.position.set(0, -0.47, 0.07);
    sill.castShadow = true;
    group.add(sill);

    const sillSnow = new THREE.Mesh(winSillSnowGeo, snowMat);
    sillSnow.position.set(0, -0.4, 0.09);
    group.add(sillSnow);

    // Warm glowing interior backing (revealed when shutter opens)
    const interiorTex = track(createWindowInteriorTexture(day));
    const glowMat = track(
      new THREE.MeshBasicMaterial({
        map: interiorTex,
        color: '#ffe2aa',
      })
    );
    const backing = new THREE.Mesh(winBackingGeo, glowMat);
    backing.position.z = 0.072;
    group.add(backing);

    // Soft additive halo sprite in front of open window
    const haloMat = track(
      new THREE.SpriteMaterial({
        map: warmHaloTex,
        transparent: true,
        opacity: openedSet.has(day) ? 0.6 : 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.position.set(0, 0, 0.22);
    haloSprite.scale.set(1.38, 1.52, 1);
    group.add(haloSprite);

    // Hinged numbered shutter pivoted cleanly at its left edge
    const pivot = new THREE.Group();
    pivot.position.set(-0.3, 0, 0.095);

    const numTex = track(createWindowNumberTexture(day, isDay24, maxAniso));
    const shutterSideMat = track(
      new THREE.MeshStandardMaterial({
        color: isDay24 ? '#d9a452' : day % 2 === 0 ? '#e8d0ba' : '#e8bcc9',
        roughness: 0.62,
        metalness: 0.08,
      })
    );
    const shutterFaceMat = track(
      new THREE.MeshStandardMaterial({
        map: numTex,
        roughness: 0.56,
        metalness: isDay24 ? 0.16 : 0.04,
      })
    );

    const shutterMesh = new THREE.Mesh(shutterGeo, [
      shutterSideMat,
      shutterSideMat,
      shutterSideMat,
      shutterSideMat,
      shutterFaceMat, // +Z visible numbered face
      shutterSideMat, // -Z inner face
    ]);
    shutterMesh.position.set(0.3, 0, 0);
    shutterMesh.castShadow = true;
    pivot.add(shutterMesh);

    // Tiny golden handle knob on the shutter right edge
    const sKnob = new THREE.Mesh(shutterKnobGeo, goldMat);
    sKnob.position.set(0.51, 0, 0.055);
    pivot.add(sKnob);

    const isOpen = openedSet.has(day);
    const startAngle = isOpen ? -Math.PI * 0.66 : 0;
    pivot.rotation.y = startAngle;
    group.add(pivot);

    // Simplified invisible raycaster hitbox for reliable clicking even at steep angles
    const hitMesh = new THREE.Mesh(
      hitGeo,
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hitMesh.position.z = 0.14;
    hitMesh.userData = { day };
    group.add(hitMesh);
    hitMeshes.push(hitMesh);

    house.add(group);
    windowRigs.push({
      day,
      pivot,
      shutterMesh,
      shutterMat: shutterFaceMat,
      frameMat,
      glowMat,
      haloSprite,
      hitMesh,
      isOpen,
      currentAngle: startAngle,
      currentGlow: isOpen ? 1 : 0,
    });
  }

  // ---- Twinkling Warm Fairy-Light Garlands ----
  const garlandBulbs: GarlandBulb[] = [];
  const bulbGeo = track(new THREE.SphereGeometry(0.085, 10, 10));
  const bulbColors = ['#ffd97d', '#ffefc2', '#ffbc80', '#ffe6a3'];

  function addGarland(points: THREE.Vector3[], bulbCount: number) {
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(
      track(new THREE.TubeGeometry(curve, 24, 0.025, 6, false)),
      wireMat
    );
    house.add(tube);

    for (let i = 0; i < bulbCount; i++) {
      const t = i / Math.max(1, bulbCount - 1);
      const pt = curve.getPointAt(t);
      const color = bulbColors[i % bulbColors.length];
      const mat = track(
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 1.85,
          roughness: 0.25,
        })
      );
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.copy(pt);
      bulb.position.y -= 0.04;
      house.add(bulb);
      garlandBulbs.push({
        material: mat,
        phase: Math.random() * Math.PI * 2,
        speed: 1.8 + (i % 5) * 0.45,
      });
    }
  }

  // Front gable roofline garlands
  addGarland(
    [
      new THREE.Vector3(-3.55, 4.35, 2.98),
      new THREE.Vector3(-2.6, 5.12, 3.05),
      new THREE.Vector3(-1.75, 5.95, 3.02),
      new THREE.Vector3(-0.85, 6.72, 3.05),
      new THREE.Vector3(0, 7.42, 3.02),
    ],
    9
  );
  addGarland(
    [
      new THREE.Vector3(0, 7.42, 3.02),
      new THREE.Vector3(0.85, 6.72, 3.05),
      new THREE.Vector3(1.75, 5.95, 3.02),
      new THREE.Vector3(2.6, 5.12, 3.05),
      new THREE.Vector3(3.55, 4.35, 2.98),
    ],
    9
  );
  // Side eaves garlands
  addGarland(
    [
      new THREE.Vector3(3.85, 4.18, 2.7),
      new THREE.Vector3(3.88, 3.92, 0.9),
      new THREE.Vector3(3.88, 4.1, -0.9),
      new THREE.Vector3(3.85, 4.18, -2.7),
    ],
    8
  );
  addGarland(
    [
      new THREE.Vector3(-3.85, 4.18, 2.7),
      new THREE.Vector3(-3.88, 3.92, 0.9),
      new THREE.Vector3(-3.88, 4.1, -0.9),
      new THREE.Vector3(-3.85, 4.18, -2.7),
    ],
    8
  );
  // Front balcony belt festoon (tucked right along belt trim so windows #1-#4 remain unobstructed)
  addGarland(
    [
      new THREE.Vector3(-3.26, 2.48, 2.66),
      new THREE.Vector3(-2.1, 2.4, 2.7),
      new THREE.Vector3(-0.95, 2.48, 2.68),
      new THREE.Vector3(0, 2.68, 2.72),
      new THREE.Vector3(0.95, 2.48, 2.68),
      new THREE.Vector3(2.1, 2.4, 2.7),
      new THREE.Vector3(3.26, 2.48, 2.66),
    ],
    13
  );

  // ---- Composite Pine Trees with Colorful Baubles & Snow Caps ----
  const ornamentColors = ['#f06c88', '#ffd166', '#8ecae6', '#c7a2f0', '#fff2cc'];
  const ornamentMats = ornamentColors.map((hex) =>
    track(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.22,
        metalness: 0.45,
      })
    )
  );
  const ornamentGeo = track(new THREE.SphereGeometry(0.11, 10, 10));
  const trunkGeo = track(new THREE.CylinderGeometry(0.18, 0.26, 0.95, 10));
  const treeTierGeo1 = track(new THREE.ConeGeometry(1.12, 1.48, 16));
  const treeTierGeo2 = track(new THREE.ConeGeometry(0.88, 1.32, 16));
  const treeTierGeo3 = track(new THREE.ConeGeometry(0.6, 1.08, 16));
  const treeSnowCapGeo = track(new THREE.ConeGeometry(0.42, 0.56, 16));

  function buildPineTree(x: number, z: number, scale: number, seed: number) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const leafMat = seed % 2 === 0 ? pineGreenMat : pineLightGreenMat;

    // Grounded contact shadow disc
    const tShadow = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.18, 18)),
      contactShadowMat
    );
    tShadow.rotation.x = -Math.PI / 2;
    tShadow.position.y = 0.02;
    tree.add(tShadow);

    const trunk = new THREE.Mesh(trunkGeo, woodBrownMat);
    trunk.position.y = 0.42;
    trunk.castShadow = true;
    tree.add(trunk);

    const tier1 = new THREE.Mesh(treeTierGeo1, leafMat);
    tier1.position.y = 1.32;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    tree.add(tier1);

    const tier2 = new THREE.Mesh(treeTierGeo2, leafMat);
    tier2.position.y = 2.16;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    tree.add(tier2);

    const tier3 = new THREE.Mesh(treeTierGeo3, leafMat);
    tier3.position.y = 2.9;
    tier3.castShadow = true;
    tree.add(tier3);

    const cap = new THREE.Mesh(treeSnowCapGeo, snowMat);
    cap.position.y = 3.24;
    tree.add(cap);

    // Colorful glossy baubles around tiers
    const ringConfigs: [number, number, number][] = [
      [0.92, 0.94, 5],
      [0.68, 1.82, 4],
      [0.42, 2.58, 3],
    ];
    let idx = seed;
    for (const [rad, yPos, count] of ringConfigs) {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + seed * 0.7;
        const b = new THREE.Mesh(
          ornamentGeo,
          ornamentMats[idx % ornamentMats.length]
        );
        b.position.set(Math.cos(angle) * rad, yPos, Math.sin(angle) * rad);
        tree.add(b);
        idx++;
      }
    }

    // Little golden star topper on taller hero pines
    if (scale >= 0.95) {
      const topStar = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(0.16, 0)),
        goldMat
      );
      topStar.position.y = 3.58;
      tree.add(topStar);
    }

    worldGroup.add(tree);
  }

  buildPineTree(-5.25, 1.95, 1.15, 1);
  buildPineTree(-6.2, -0.55, 0.88, 2);
  buildPineTree(5.35, 1.55, 1.04, 3);
  buildPineTree(5.85, -1.35, 0.92, 4);
  buildPineTree(-4.2, -4.35, 1.25, 5);
  buildPineTree(3.75, -4.55, 1.12, 6);
  buildPineTree(-0.9, -5.85, 0.82, 7);

  // ---- Rounded Clay Gift Boxes with Cross Ribbons & Bows ----
  function buildGiftBox(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    boxColor: string,
    ribbonColor: string,
    rotY: number
  ) {
    const gift = new THREE.Group();
    gift.position.set(x, 0, z);
    gift.rotation.y = rotY;

    const bMat = track(
      new THREE.MeshStandardMaterial({
        color: boxColor,
        roughness: 0.62,
        metalness: 0.04,
      })
    );
    const rMat = track(
      new THREE.MeshStandardMaterial({
        color: ribbonColor,
        roughness: 0.34,
        metalness: 0.25,
      })
    );

    const box = new THREE.Mesh(
      track(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.14)),
      bMat
    );
    box.position.y = h / 2;
    box.castShadow = true;
    box.receiveShadow = true;
    gift.add(box);

    // Lid
    const lid = new THREE.Mesh(
      track(
        new RoundedBoxGeometry(
          w + 0.06,
          Math.max(0.14, h * 0.24),
          d + 0.06,
          3,
          0.04
        )
      ),
      bMat
    );
    lid.position.y = h - Math.max(0.05, h * 0.06);
    lid.castShadow = true;
    gift.add(lid);

    // Cross ribbons
    const ribA = new THREE.Mesh(
      track(new THREE.BoxGeometry(w + 0.08, h + 0.06, 0.09)),
      rMat
    );
    ribA.position.y = h / 2 + 0.01;
    gift.add(ribA);

    const ribB = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.09, h + 0.06, d + 0.08)),
      rMat
    );
    ribB.position.y = h / 2 + 0.01;
    gift.add(ribB);

    // Cute clay bow loops on top
    const loopGeo = track(new THREE.TorusGeometry(0.095, 0.032, 8, 14));
    for (const s of [-1, 1]) {
      const loop = new THREE.Mesh(loopGeo, rMat);
      loop.position.set(s * 0.09, h + 0.12, 0);
      loop.rotation.y = s * 0.35;
      loop.rotation.x = 0.5;
      gift.add(loop);
    }

    worldGroup.add(gift);
  }

  buildGiftBox(-2.2, 3.85, 0.66, 0.56, 0.66, '#f28ca6', '#fff2cc', 0.25);
  buildGiftBox(-1.45, 3.55, 0.48, 0.44, 0.48, '#a4d4c6', '#e65c7a', -0.4);
  buildGiftBox(-2.85, 3.52, 0.52, 0.66, 0.52, '#c8b4f0', '#ffd470', 0.55);
  buildGiftBox(2.2, 3.72, 0.62, 0.52, 0.62, '#ffe59c', '#d45873', -0.22);
  buildGiftBox(2.92, 3.42, 0.48, 0.42, 0.48, '#b8d8f8', '#f28ca6', 0.38);
  buildGiftBox(4.3, 1.9, 0.58, 0.54, 0.58, '#e890a8', '#fff4e0', 0.18);
  buildGiftBox(-4.25, 2.75, 0.54, 0.48, 0.54, '#f7d288', '#b84b68', -0.5);

  // ---- Two Cozy Garden Lamp Posts Flanking the Walkway ----
  const postGeo = track(new THREE.CylinderGeometry(0.055, 0.08, 1.65, 10));
  const lampOrbGeo = track(new THREE.SphereGeometry(0.18, 14, 14));
  const lampOrbMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fff4c8',
      emissive: '#ffbe66',
      emissiveIntensity: 2.3,
      roughness: 0.2,
    })
  );
  const lampCapGeo = track(new THREE.ConeGeometry(0.24, 0.18, 12));

  for (const lx of [-1.82, 1.82]) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, 5.12);

    const base = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 12)),
      plinthMat
    );
    base.position.y = 0.09;
    lamp.add(base);

    const post = new THREE.Mesh(postGeo, woodBrownMat);
    post.position.y = 0.88;
    post.castShadow = true;
    lamp.add(post);

    const orb = new THREE.Mesh(lampOrbGeo, lampOrbMat);
    orb.position.y = 1.8;
    lamp.add(orb);

    const cap = new THREE.Mesh(lampCapGeo, goldMat);
    cap.position.y = 2.0;
    lamp.add(cap);

    const halo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: warmHaloTex,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    halo.position.y = 1.8;
    halo.scale.set(1.25, 1.25, 1);
    lamp.add(halo);

    worldGroup.add(lamp);
  }

  // ---- Circular Animated Smoke Puffs Rising from Chimney ----
  const smokeParticles: SmokeParticle[] = [];
  const smokeOrigin = new THREE.Vector3(1.92, 8.48, -0.82);
  for (let i = 0; i < 12; i++) {
    const mat = track(
      new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(smokeOrigin);
    house.add(sprite);
    smokeParticles.push({
      sprite,
      material: mat,
      age: (i / 12) * 4.8,
      life: 4.8 + (i % 3) * 0.45,
      speedY: 0.72 + (i % 4) * 0.08,
      driftX: 0.14 + ((i % 3) - 1) * 0.08,
      driftZ: -0.06 + (i % 2) * 0.05,
      startX: smokeOrigin.x + ((i % 3) - 1) * 0.08,
      startY: smokeOrigin.y,
      startZ: smokeOrigin.z + ((i % 2) - 0.5) * 0.08,
      phase: i * 1.15,
    });
  }

  // ---- Circular Twinkling Stars (never square Points!) ----
  const starCount = 260;
  const starPositions = new Float32Array(starCount * 3);
  const starPhases = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.18 + Math.random() * 0.82); // upper sky hemisphere
    const radius = 34 + Math.random() * 24;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi) + 4;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    starPhases[i] = Math.random() * Math.PI * 2;
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = track(
    new THREE.PointsMaterial({
      map: starTex,
      size: 0.95,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: '#fff6e8',
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ---- Soft Falling Snow (circular radial-gradient CanvasTexture!) ----
  const snowCount = 280;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowDrifts = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 32;
    snowPositions[i * 3 + 1] = Math.random() * 18 - 1;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 30;
    snowSpeeds[i] = 0.65 + Math.random() * 0.85;
    snowDrifts[i] = Math.random() * Math.PI * 2;
  }
  const snowGeo = track(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowPointsMat = track(
    new THREE.PointsMaterial({
      map: snowFlakeTex,
      size: 0.36,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      color: '#ffffff',
    })
  );
  const snowField = new THREE.Points(snowGeo, snowPointsMat);
  scene.add(snowField);

  // ---- Raycaster Interaction (click vs orbit drag separation) ----
  const raycaster = new THREE.Raycaster();
  let pointerDownX = 0;
  let pointerDownY = 0;
  let hoveredDay: number | null = null;
  let lastHoverCheck = 0;

  function updatePointer(clientX: number, clientY: number) {
    const rect = renderer.domElement.getBoundingClientRect();
    _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickWindowDay(clientX: number, clientY: number): number | null {
    updatePointer(clientX, clientY);
    raycaster.setFromCamera(_pointer, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    if (hits.length > 0) {
      const day = hits[0].object.userData?.day;
      if (typeof day === 'number') return day;
    }
    return null;
  }

  const onPointerDown = (e: PointerEvent) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - pointerDownX;
    const dy = e.clientY - pointerDownY;
    if (Math.hypot(dx, dy) > 8) return; // Ignore drags
    const day = pickWindowDay(e.clientX, e.clientY);
    if (day !== null) {
      callbacks.onWindowClick(day);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 50) return;
    lastHoverCheck = now;
    const day = pickWindowDay(e.clientX, e.clientY);
    if (day !== hoveredDay) {
      hoveredDay = day;
      renderer.domElement.style.cursor = day !== null ? 'pointer' : 'grab';
      for (const rig of windowRigs) {
        const isHovered = rig.day === hoveredDay;
        rig.frameMat.emissive.set(isHovered ? '#ffbf66' : '#000000');
        rig.frameMat.emissiveIntensity = isHovered ? 0.55 : 0;
      }
    }
  };

  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  // ---- Responsive Resize ----
  let userMovedCamera = false;
  controls.addEventListener('start', () => {
    userMovedCamera = true;
  });

  const applyDefaultFraming = () => {
    camera.position.copy(DEFAULT_CAMERA_POS);
    if (camera.aspect < 0.85) {
      camera.position.set(8.2, 7.6, 26.8);
    }
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
  };

  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    if (!userMovedCamera && !cameraResetActive) {
      applyDefaultFraming();
    } else if (cameraResetActive) {
      _targetCamGoal.copy(DEFAULT_CAMERA_POS);
      if (camera.aspect < 0.85) _targetCamGoal.set(8.2, 7.6, 26.8);
    }
  };
  applyDefaultFraming();
  window.addEventListener('resize', onResize);

  // ---- Pre-warm shaders on GPU devices ----
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // ---- Animation Loop (paced safely on software WebGL via afterDraw) ----
  let disposed = false;
  let frameId = 0;
  let timeoutId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timeoutId = window.setTimeout(cb, 80);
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
        timeoutId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timeoutId = window.setTimeout(cb, 80);
      }
    };
    timeoutId = window.setTimeout(poll, 5);
  }

  function stepScene(dt: number) {
    elapsed += dt;

    // Smooth camera reset transition (damped, never fighting manual orbit)
    if (cameraResetActive) {
      camera.position.lerp(_targetCamGoal, 1 - Math.exp(-5.5 * dt));
      controls.target.lerp(_targetLookGoal, 1 - Math.exp(-6.0 * dt));
      if (
        camera.position.distanceTo(_targetCamGoal) < 0.04 &&
        controls.target.distanceTo(_targetLookGoal) < 0.02
      ) {
        camera.position.copy(_targetCamGoal);
        controls.target.copy(_targetLookGoal);
        cameraResetActive = false;
      }
    }
    controls.update();

    // Animate 24 hinged shutters swinging outward + warm glow fade
    for (const rig of windowRigs) {
      const targetAngle = rig.isOpen ? -Math.PI * 0.66 : 0;
      const targetGlow = rig.isOpen ? 1 : 0;
      rig.currentAngle = THREE.MathUtils.damp(
        rig.currentAngle,
        targetAngle,
        7.5,
        dt
      );
      rig.currentGlow = THREE.MathUtils.damp(
        rig.currentGlow,
        targetGlow,
        6.5,
        dt
      );
      rig.pivot.rotation.y = rig.currentAngle;

      const flicker =
        rig.isOpen
          ? 0.92 + Math.sin(elapsed * 3.1 + rig.day * 0.9) * 0.08
          : 1;
      rig.haloSprite.material.opacity = rig.currentGlow * 0.56 * flicker;
      const hScale = 1.25 + rig.currentGlow * 0.25 * flicker;
      rig.haloSprite.scale.set(hScale, hScale * 1.1, 1);
    }

    // Twinkling warm fairy-light garlands
    for (const bulb of garlandBulbs) {
      const tw = 0.5 + 0.5 * Math.sin(elapsed * bulb.speed + bulb.phase);
      bulb.material.emissiveIntensity = 1.05 + tw * 1.55;
    }

    // Cozy subtle porch light breathing
    porchLight.intensity = 2.25 + Math.sin(elapsed * 2.4) * 0.25;

    // Gentle starfield twinkle
    starMat.opacity = 0.78 + Math.sin(elapsed * 1.1) * 0.14;

    // Rising soft circular smoke puffs from chimney
    for (const p of smokeParticles) {
      p.age += dt;
      if (p.age >= p.life) p.age -= p.life;
      const progress = p.age / p.life;
      const sway = Math.sin(elapsed * 1.2 + p.phase) * 0.18 * progress;
      p.sprite.position.set(
        p.startX + p.driftX * p.age + sway,
        p.startY + p.speedY * p.age,
        p.startZ + p.driftZ * p.age
      );
      const s = 0.42 + progress * 1.7;
      p.sprite.scale.set(s, s, 1);
      const fadeIn = Math.min(1, progress / 0.18);
      const fadeOut = Math.max(0, 1 - Math.pow(progress, 1.35));
      p.material.opacity = 0.62 * fadeIn * fadeOut;
    }

    // Falling circular snow
    const posAttr = snowGeo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < snowCount; i++) {
      const ix = i * 3;
      arr[ix + 1] -= snowSpeeds[i] * dt;
      arr[ix] += Math.sin(elapsed * 0.8 + snowDrifts[i]) * 0.25 * dt;
      if (arr[ix + 1] < -1.2) {
        arr[ix + 1] = 17 + Math.random() * 2;
        arr[ix] = (Math.random() - 0.5) * 32;
        arr[ix + 2] = (Math.random() - 0.5) * 30;
      }
    }
    posAttr.needsUpdate = true;
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    stepScene(dt);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setOpenedDays(days: number[]) {
      const set = new Set(days);
      for (const rig of windowRigs) {
        rig.isOpen = set.has(rig.day);
      }
    },
    focusWindow(day: number) {
      const placement = WINDOW_PLACEMENTS.find((w) => w.day === day);
      if (!placement) return;
      const dist = camera.aspect < 0.85 ? 24.5 : 18.2;
      const normalX = Math.sin(placement.rotY);
      const normalZ = Math.cos(placement.rotY);
      // Slight gentle angle so the 3D depth of the cottage reads beautifully
      const sideX = Math.cos(placement.rotY) * 0.24;
      const sideZ = -Math.sin(placement.rotY) * 0.24;
      _targetCamGoal.set(
        placement.pos[0] * 0.35 + (normalX + sideX) * dist,
        Math.max(5.0, placement.pos[1] + 2.8),
        placement.pos[2] * 0.35 + (normalZ + sideZ) * dist
      );
      _targetLookGoal.set(0, Math.min(4.2, Math.max(2.6, placement.pos[1] * 0.82)), 0);
      cameraResetActive = true;
    },
    resetCamera() {
      _targetCamGoal.copy(DEFAULT_CAMERA_POS);
      if (camera.aspect < 0.85) _targetCamGoal.multiplyScalar(1.35);
      _targetLookGoal.copy(DEFAULT_TARGET);
      cameraResetActive = true;
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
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
