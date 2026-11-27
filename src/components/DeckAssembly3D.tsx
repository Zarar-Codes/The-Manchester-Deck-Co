import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

type FinishPresetId = 'natural' | 'antislip' | 'cedar' | 'capecod';
type CameraPresetId = 'overview' | 'subframe' | 'antislip' | 'screening';

interface FinishPreset {
  id: FinishPresetId;
  label: string;
  swatch: string;
  baseHex: string;
  grainHex: string;
  roughness: number;
  showAntiSlip: boolean;
}

const FINISH_PRESETS: FinishPreset[] = [
  {
    id: 'natural',
    label: 'Natural SYP (Radius Edge)',
    swatch: '#D49B56',
    baseHex: '#D59C58',
    grainHex: '#9C6329',
    roughness: 0.72,
    showAntiSlip: false,
  },
  {
    id: 'antislip',
    label: 'SYP + Anti-Slip Inserts',
    swatch: '#C98E48',
    baseHex: '#D29854',
    grainHex: '#965E24',
    roughness: 0.7,
    showAntiSlip: true,
  },
  {
    id: 'cedar',
    label: 'Honey / Cedar Oiled',
    swatch: '#B4692D',
    baseHex: '#B86A2E',
    grainHex: '#733B14',
    roughness: 0.56,
    showAntiSlip: false,
  },
  {
    id: 'capecod',
    label: 'Cape Cod Grey Oil',
    swatch: '#7B7E7C',
    baseHex: '#7D807D',
    grainHex: '#4E514F',
    roughness: 0.64,
    showAntiSlip: false,
  },
];

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { label: 'Overview', pos: [4.2, 2.85, 4.4], target: [0, 0.52, 0] },
  subframe: { label: 'Subframe & Joists', pos: [3.2, 1.05, 3.6], target: [0, 0.25, 0.1] },
  antislip: { label: 'Boards & Fixings', pos: [1.65, 1.55, 2.15], target: [-0.2, 0.42, 0.35] },
  screening: { label: 'Screening & Planter', pos: [2.8, 2.05, -2.9], target: [-0.6, 0.9, -0.7] },
};

// Scratch math objects outside render loop (zero GC)
const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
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

function createWoodGrainTextures(
  baseHex: string,
  grainHex: string,
  maxAnisotropy: number,
  seedOffset = 0,
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const width = 512;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, width, height);

  rCtx.fillStyle = '#b4b4b4';
  rCtx.fillRect(0, 0, width, height);

  // Subtle plank longitudinal grain & cathedral latewood growth rings typical of Southern Yellow Pine
  for (let y = 0; y < height; y += 2) {
    const wave = Math.sin(y * 0.045 + seedOffset) * 18 + Math.sin(y * 0.13) * 6;
    const alpha = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(y * 0.18 + wave * 0.12));
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 32) {
      const yy = y + Math.sin(x * 0.015 + y * 0.02 + seedOffset) * 4.5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    const rVal = Math.round(150 + 55 * Math.sin(y * 0.22 + seedOffset));
    rCtx.strokeStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.lineWidth = 1.5;
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(width, y);
    rCtx.stroke();
  }
  ctx.globalAlpha = 1;

  // Occasional warm resinous knots
  for (let k = 0; k < 3; k++) {
    const kx = ((k * 173 + 91 + seedOffset * 53) % (width - 80)) + 40;
    const ky = ((k * 139 + 67 + seedOffset * 31) % (height - 60)) + 30;
    const grad = ctx.createRadialGradient(kx, ky, 2, kx, ky, 20);
    grad.addColorStop(0, grainHex);
    grad.addColorStop(0.6, 'rgba(110, 62, 22, 0.35)');
    grad.addColorStop(1, 'rgba(110, 62, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 22, 11, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

function createGravelGroundTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#25221E';
  ctx.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.8;
    const shade = Math.round(32 + rand() * 34);
    ctx.fillStyle = `rgb(${shade + 4},${shade + 2},${shade})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createRadiusBoardGeometry(length: number, width: number, thickness: number): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const ht = thickness / 2;
  const r = Math.min(0.007, ht * 0.35);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -ht);
  shape.lineTo(hw - r, -ht);
  shape.quadraticCurveTo(hw, -ht, hw, -ht + r);
  shape.lineTo(hw, ht - r);
  shape.quadraticCurveTo(hw, ht, hw - r, ht);
  shape.lineTo(-hw + r, ht);
  shape.quadraticCurveTo(-hw, ht, -hw, ht - r);
  shape.lineTo(-hw, -ht + r);
  shape.quadraticCurveTo(-hw, -ht, -hw + r, -ht);

  const geom = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geom.rotateY(Math.PI / 2);
  geom.translate(-length / 2, 0, 0);
  geom.computeVertexNormals();
  return geom;
}

export function DeckAssembly3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [exploded, setExploded] = useState<number>(0.18);
  const [finishId, setFinishId] = useState<FinishPresetId>('antislip');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const explodedRef = useRef<number>(0.18);
  const finishRef = useRef<FinishPresetId>('antislip');
  const cameraTargetRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  const requestRenderRef = useRef<() => void>(() => {});
  const applyFinishRef = useRef<(id: FinishPresetId) => void>(() => {});

  useEffect(() => {
    explodedRef.current = exploded;
    requestRenderRef.current();
  }, [exploded]);

  useEffect(() => {
    finishRef.current = finishId;
    applyFinishRef.current(finishId);
    requestRenderRef.current();
  }, [finishId]);

  const selectCameraPreset = (presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    const p = CAMERA_PRESETS[presetId];
    cameraTargetRef.current.pos.set(...p.pos);
    cameraTargetRef.current.target.set(...p.target);
    cameraTargetRef.current.active = true;
    requestRenderRef.current();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const bgHex = 0x141210;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.055);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    // Studio PBR environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Balanced 3-point warm/cool outdoor studio rig
    const hemiLight = new THREE.HemisphereLight(0xd9e8ff, 0x3b2d1f, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(5.5, 7.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb85c, 0.75);
    rimLight.position.set(-5, 3.5, -4.5);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotate = false;

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];
    const disposableTextures: THREE.Texture[] = [];

    // Ground gravel pad & radial contact shadow
    const gravelTex = createGravelGroundTexture(maxAnisotropy);
    const contactTex = createContactShadowTexture();
    disposableTextures.push(gravelTex, contactTex);

    const groundGeo = new THREE.CircleGeometry(14, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      map: gravelTex,
      roughness: 0.94,
      metalness: 0.02,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = 0;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);
    disposableGeometries.push(groundGeo);
    disposableMaterials.push(groundMat);

    const shadowPlaneGeo = new THREE.PlaneGeometry(5.2, 4.4);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.006;
    scene.add(shadowPlane);
    disposableGeometries.push(shadowPlaneGeo);
    disposableMaterials.push(shadowPlaneMat);

    // Procedural timber materials
    const initialFinish = FINISH_PRESETS.find((f) => f.id === finishRef.current) || FINISH_PRESETS[1];
    const deckTex = createWoodGrainTextures(initialFinish.baseHex, initialFinish.grainHex, maxAnisotropy, 1);
    const structTex = createWoodGrainTextures('#B88446', '#7A4F22', maxAnisotropy, 5);
    disposableTextures.push(deckTex.map, deckTex.roughnessMap, structTex.map, structTex.roughnessMap);

    const deckBoardMat = new THREE.MeshStandardMaterial({
      map: deckTex.map,
      roughnessMap: deckTex.roughnessMap,
      roughness: initialFinish.roughness,
      metalness: 0.02,
    });

    const structuralTimberMat = new THREE.MeshStandardMaterial({
      map: structTex.map,
      roughnessMap: structTex.roughnessMap,
      roughness: 0.85,
      metalness: 0.02,
    });

    const postTimberMat = new THREE.MeshStandardMaterial({
      map: structTex.map,
      roughnessMap: structTex.roughnessMap,
      color: new THREE.Color('#CFA26B'),
      roughness: 0.82,
      metalness: 0.02,
    });

    const steelHangerMat = new THREE.MeshStandardMaterial({
      color: 0xbac0c6,
      metalness: 0.88,
      roughness: 0.28,
    });

    const stainlessScrewMat = new THREE.MeshStandardMaterial({
      color: 0xe3e7ec,
      metalness: 0.94,
      roughness: 0.2,
    });

    const antiSlipMat = new THREE.MeshStandardMaterial({
      color: 0x262422,
      roughness: 0.92,
      metalness: 0.04,
    });

    const concretePierMat = new THREE.MeshStandardMaterial({
      color: 0x6b6b66,
      roughness: 0.95,
      metalness: 0.02,
    });

    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x4b6440,
      roughness: 0.78,
      metalness: 0.02,
    });

    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x2f2419,
      roughness: 0.96,
      metalness: 0.0,
    });

    disposableMaterials.push(
      deckBoardMat,
      structuralTimberMat,
      postTimberMat,
      steelHangerMat,
      stainlessScrewMat,
      antiSlipMat,
      concretePierMat,
      foliageMat,
      soilMat,
    );

    // Master Deck Assembly Group
    const assemblyGroup = new THREE.Group();
    scene.add(assemblyGroup);

    // Layer groups for exploded view
    const footingsGroup = new THREE.Group();
    const subframeGroup = new THREE.Group();
    const hangersGroup = new THREE.Group();
    const boardsGroup = new THREE.Group();
    const screwsGroup = new THREE.Group();
    const screeningGroup = new THREE.Group();
    const planterGroup = new THREE.Group();

    assemblyGroup.add(
      footingsGroup,
      subframeGroup,
      hangersGroup,
      boardsGroup,
      screwsGroup,
      screeningGroup,
      planterGroup,
    );

    const deckWidth = 2.8;
    const deckDepth = 2.1;

    // 1. Footings & #1 Construction Grade 90x90mm Support Posts (bottom-center flush at y=0)
    const pierGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.08, 16);
    const postGeo = new THREE.BoxGeometry(0.09, 0.28, 0.09);
    disposableGeometries.push(pierGeo, postGeo);

    const postCoords: Array<[number, number]> = [
      [-1.25, -0.9],
      [0, -0.9],
      [1.25, -0.9],
      [-1.25, 0.9],
      [0, 0.9],
      [1.25, 0.9],
    ];
    for (const [px, pz] of postCoords) {
      const pier = new THREE.Mesh(pierGeo, concretePierMat);
      pier.position.set(px, 0.04, pz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      footingsGroup.add(pier);

      const post = new THREE.Mesh(postGeo, postTimberMat);
      post.position.set(px, 0.22, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      footingsGroup.add(post);
    }

    // 2. Dense Select Structural 38x140mm Rim Joists & Internal Joists
    const rimFrontBackGeo = new THREE.BoxGeometry(deckWidth, 0.145, 0.042);
    const rimSideGeo = new THREE.BoxGeometry(0.042, 0.145, deckDepth - 0.084);
    const joistGeo = new THREE.BoxGeometry(0.038, 0.14, deckDepth - 0.088);
    disposableGeometries.push(rimFrontBackGeo, rimSideGeo, joistGeo);

    const frontRim = new THREE.Mesh(rimFrontBackGeo, structuralTimberMat);
    frontRim.position.set(0, 0.34, deckDepth / 2 - 0.021);
    frontRim.castShadow = true;
    frontRim.receiveShadow = true;

    const backRim = new THREE.Mesh(rimFrontBackGeo, structuralTimberMat);
    backRim.position.set(0, 0.34, -deckDepth / 2 + 0.021);
    backRim.castShadow = true;
    backRim.receiveShadow = true;

    const leftRim = new THREE.Mesh(rimSideGeo, structuralTimberMat);
    leftRim.position.set(-deckWidth / 2 + 0.021, 0.34, 0);
    leftRim.castShadow = true;

    const rightRim = new THREE.Mesh(rimSideGeo, structuralTimberMat);
    rightRim.position.set(deckWidth / 2 - 0.021, 0.34, 0);
    rightRim.castShadow = true;

    subframeGroup.add(frontRim, backRim, leftRim, rightRim);

    const joistXs = [-0.92, -0.46, 0, 0.46, 0.92];
    const hangerU = new THREE.BoxGeometry(0.052, 0.11, 0.034);
    disposableGeometries.push(hangerU);

    for (const jx of joistXs) {
      const joist = new THREE.Mesh(joistGeo, structuralTimberMat);
      joist.position.set(jx, 0.34, 0);
      joist.castShadow = true;
      joist.receiveShadow = true;
      subframeGroup.add(joist);

      const hFront = new THREE.Mesh(hangerU, steelHangerMat);
      hFront.position.set(jx, 0.32, deckDepth / 2 - 0.056);
      const hBack = new THREE.Mesh(hangerU, steelHangerMat);
      hBack.position.set(jx, 0.32, -deckDepth / 2 + 0.056);
      hangersGroup.add(hFront, hBack);
    }

    // 3. Clear Grade 25x140mm Radius-Edge Decking Boards + Optional Anti-Slip Resin Inserts
    const boardCount = 13;
    const boardPitch = deckDepth / boardCount;
    const boardWidth = boardPitch - 0.008;
    const boardGeo = createRadiusBoardGeometry(deckWidth + 0.02, boardWidth, 0.028);
    const insertGeo = new THREE.BoxGeometry(deckWidth + 0.015, 0.004, 0.011);
    disposableGeometries.push(boardGeo, insertGeo);

    const antiSlipMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < boardCount; i++) {
      const bz = -deckDepth / 2 + boardPitch / 2 + i * boardPitch;
      const board = new THREE.Mesh(boardGeo, deckBoardMat);
      board.position.set(0, 0.43, bz);
      board.castShadow = true;
      board.receiveShadow = true;
      boardsGroup.add(board);

      // Dual anti-slip resin insert strips per board
      for (const offset of [-0.032, 0.032]) {
        const strip = new THREE.Mesh(insertGeo, antiSlipMat);
        strip.position.set(0, 0.445, bz + offset);
        strip.visible = initialFinish.showAntiSlip;
        boardsGroup.add(strip);
        antiSlipMeshes.push(strip);
      }
    }

    // 4. InstancedMesh of A4 Stainless-Steel Torx Deck Screws (2 per board × 5 joists = 130 screws!)
    const screwGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 10);
    disposableGeometries.push(screwGeo);
    const screwXs = [-1.3, -0.92, -0.46, 0, 0.46, 0.92, 1.3];
    const totalScrews = boardCount * screwXs.length * 2;
    const screwInstanced = new THREE.InstancedMesh(screwGeo, stainlessScrewMat, totalScrews);

    let sIdx = 0;
    for (let i = 0; i < boardCount; i++) {
      const bz = -deckDepth / 2 + boardPitch / 2 + i * boardPitch;
      for (const sx of screwXs) {
        for (const szOff of [-0.044, 0.044]) {
          _dummyObj.position.set(sx, 0.4455, bz + szOff);
          _dummyObj.rotation.set(0, 0, 0);
          _dummyObj.scale.set(1, 1, 1);
          _dummyObj.updateMatrix();
          screwInstanced.setMatrixAt(sIdx++, _dummyObj.matrix);
        }
      }
    }
    screwInstanced.instanceMatrix.needsUpdate = true;
    screwInstanced.computeBoundingSphere();
    screwsGroup.add(screwInstanced);

    // 5. Clear Grade 19x88mm S4S Horizontal Privacy Screening & Corner Posts
    const screenPostGeo = new THREE.BoxGeometry(0.09, 1.52, 0.09);
    const screenBattenGeo = new THREE.BoxGeometry(0.038, 1.34, 0.022);
    const screenSlatGeo = createRadiusBoardGeometry(deckWidth - 0.06, 0.088, 0.02);
    disposableGeometries.push(screenPostGeo, screenBattenGeo, screenSlatGeo);

    for (const spx of [-deckWidth / 2 + 0.045, 0, deckWidth / 2 - 0.045]) {
      const sPost = new THREE.Mesh(screenPostGeo, postTimberMat);
      sPost.position.set(spx, 0.95, -deckDepth / 2 - 0.02);
      sPost.castShadow = true;
      sPost.receiveShadow = true;
      screeningGroup.add(sPost);

      const batten = new THREE.Mesh(screenBattenGeo, structuralTimberMat);
      batten.position.set(spx, 1.04, -deckDepth / 2 + 0.035);
      screeningGroup.add(batten);
    }

    const slatCount = 9;
    for (let i = 0; i < slatCount; i++) {
      const slat = new THREE.Mesh(screenSlatGeo, deckBoardMat);
      slat.rotation.x = Math.PI / 2;
      slat.position.set(0, 0.62 + i * 0.118, -deckDepth / 2 + 0.056);
      slat.castShadow = true;
      slat.receiveShadow = true;
      screeningGroup.add(slat);
    }

    // 6. Architectural SYP Corner Timber Planter (multi-part composite)
    const planterBaseGeo = new THREE.BoxGeometry(0.68, 0.44, 0.68);
    const planterTrimGeo = new THREE.BoxGeometry(0.73, 0.04, 0.73);
    const planterSoilGeo = new THREE.BoxGeometry(0.6, 0.06, 0.6);
    const shrubCrownGeo = new THREE.DodecahedronGeometry(0.18, 1);
    const shrubSideGeo = new THREE.DodecahedronGeometry(0.13, 1);
    disposableGeometries.push(planterBaseGeo, planterTrimGeo, planterSoilGeo, shrubCrownGeo, shrubSideGeo);

    const pX = -deckWidth / 2 + 0.42;
    const pZ = -deckDepth / 2 + 0.48;

    const planterBox = new THREE.Mesh(planterBaseGeo, deckBoardMat);
    planterBox.position.set(pX, 0.66, pZ);
    planterBox.castShadow = true;
    planterBox.receiveShadow = true;

    const planterRim = new THREE.Mesh(planterTrimGeo, postTimberMat);
    planterRim.position.set(pX, 0.89, pZ);
    planterRim.castShadow = true;

    const planterSoil = new THREE.Mesh(planterSoilGeo, soilMat);
    planterSoil.position.set(pX, 0.87, pZ);

    const shrubMain = new THREE.Mesh(shrubCrownGeo, foliageMat);
    shrubMain.position.set(pX, 1.03, pZ);
    shrubMain.castShadow = true;

    const shrubA = new THREE.Mesh(shrubSideGeo, foliageMat);
    shrubA.position.set(pX - 0.13, 0.98, pZ + 0.1);
    const shrubB = new THREE.Mesh(shrubSideGeo, foliageMat);
    shrubB.position.set(pX + 0.12, 0.99, pZ - 0.08);

    planterGroup.add(planterBox, planterRim, planterSoil, shrubMain, shrubA, shrubB);

    // Finish update callback
    applyFinishRef.current = (id: FinishPresetId) => {
      const preset = FINISH_PRESETS.find((f) => f.id === id) || FINISH_PRESETS[0];
      const nextTex = createWoodGrainTextures(preset.baseHex, preset.grainHex, maxAnisotropy, 1);
      deckBoardMat.map?.dispose();
      deckBoardMat.roughnessMap?.dispose();
      deckBoardMat.map = nextTex.map;
      deckBoardMat.roughnessMap = nextTex.roughnessMap;
      deckBoardMat.roughness = preset.roughness;
      deckBoardMat.needsUpdate = true;
      disposableTextures.push(nextTex.map, nextTex.roughnessMap);

      for (const strip of antiSlipMeshes) {
        strip.visible = preset.showAntiSlip;
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentExplode = explodedRef.current;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsMore = false;

        // Smooth exploded layer separation
        const targetExplode = explodedRef.current;
        if (Math.abs(currentExplode - targetExplode) > 0.001) {
          currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7, dt);
          needsMore = true;
        } else {
          currentExplode = targetExplode;
        }

        subframeGroup.position.y = currentExplode * 0.22;
        hangersGroup.position.y = currentExplode * 0.34;
        boardsGroup.position.y = currentExplode * 0.62;
        screwsGroup.position.y = currentExplode * 0.88;
        screeningGroup.position.z = -currentExplode * 0.32;
        screeningGroup.position.y = currentExplode * 0.16;
        planterGroup.position.y = currentExplode * 0.72;

        // Smooth damped camera preset transitions (cancelled if user touches OrbitControls)
        if (cameraTargetRef.current.active) {
          _tmpPos.copy(cameraTargetRef.current.pos);
          _tmpTarget.copy(cameraTargetRef.current.target);
          const factor = 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(_tmpPos, factor);
          controls.target.lerp(_tmpTarget, factor);
          if (
            camera.position.distanceTo(_tmpPos) < 0.015 &&
            controls.target.distanceTo(_tmpTarget) < 0.015
          ) {
            camera.position.copy(_tmpPos);
            controls.target.copy(_tmpTarget);
            cameraTargetRef.current.active = false;
          } else {
            needsMore = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    const onControlsStart = () => {
      cameraTargetRef.current.active = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Initial render
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[560px] md:h-[640px] rounded-xl overflow-hidden bg-[#141210] border border-[#2D2926]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#141210]/90 text-white p-6 text-center">
          <div>
            <p className="font-display text-lg font-semibold">3D Viewport Paused</p>
            <p className="text-sm text-[#CCCCCC] mt-1">
              Graphics context is restoring. Please refresh if the model does not reappear.
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Viewport Title */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 bg-[#1A1A1A]/90 border border-white/10 rounded-lg px-3.5 py-2.5">
        <p className="text-xs font-medium text-[#FF9900]">Interactive 3D Anatomy</p>
        <p className="font-display text-sm md:text-base font-semibold text-white">
          Southern Yellow Pine Deck &amp; Subframe Assembly
        </p>
        <p className="text-xs text-[#CCCCCC] mt-0.5">
          Drag to orbit · Scroll to zoom · Separate structural layers below
        </p>
      </div>

      {/* Unified Collapsible Bottom Control Dock (solid/rgba surface — no backdrop-filter over WebGL) */}
      <div
        className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(920px,94%)] transition-transform duration-300 ${
          dockCollapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#1F1D1A] text-xs font-medium text-[#E5E5E5] border border-b-0 border-white/15 hover:text-[#FF9900] cursor-pointer whitespace-nowrap"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Show 3D Controls
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Hide Controls
              </>
            )}
          </button>
        </div>

        <div className="bg-[#1F1D1A]/95 border border-white/15 rounded-xl p-3 md:p-4 text-white shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center">
            {/* Exploded View Slider */}
            <div className="md:col-span-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="explode-range" className="font-medium text-[#E5E5E5]">
                  Explode Structural Layers
                </label>
                <span className="font-mono tabular-nums text-[#FF9900]">
                  {Math.round(exploded * 100)}%
                </span>
              </div>
              <input
                id="explode-range"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={exploded}
                onChange={(e) => setExploded(Number(e.target.value))}
                className="w-full accent-[#FF9900] cursor-pointer"
              />
            </div>

            {/* Timber Finish Swatches */}
            <div className="md:col-span-4">
              <p className="text-xs font-medium text-[#E5E5E5] mb-1.5">Board Profile &amp; Finish</p>
              <div className="flex flex-wrap gap-1.5">
                {FINISH_PRESETS.map((preset) => {
                  const active = finishId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setFinishId(preset.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FF9900] text-[#1A1A1A]'
                          : 'bg-[#2B2824] text-[#E5E5E5] hover:bg-[#38342E]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm border border-black/25 shrink-0"
                        style={{ backgroundColor: preset.swatch }}
                        aria-hidden="true"
                      />
                      <span>{preset.label.split(' (')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Camera Views & Reset */}
            <div className="md:col-span-4">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-[#E5E5E5]">Inspect Angle</p>
                <button
                  type="button"
                  onClick={() => {
                    setExploded(0);
                    selectCameraPreset('overview');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#CCCCCC] hover:text-[#FF9900] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pid) => {
                  const active = cameraPreset === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => selectCameraPreset(pid)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#1A1A1A]'
                          : 'bg-[#2B2824] text-[#CCCCCC] hover:bg-[#38342E] hover:text-white'
                      }`}
                    >
                      {CAMERA_PRESETS[pid].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
