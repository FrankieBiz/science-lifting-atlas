import CameraControls from 'camera-controls';
import {
  ACESFilmicToneMapping,
  AgXToneMapping,
  Box3,
  BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Scene,
  Sphere,
  Spherical,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

import {
  ContactShadow,
  createStudioEnvironment,
  createStudioLights,
} from './studio';

CameraControls.install({
  THREE: {
    Vector2,
    Vector3,
    Vector4,
    Quaternion,
    Matrix4,
    Spherical,
    Box3,
    Sphere,
    Raycaster,
  },
});

/** Upper bound on drawing-buffer pixels. */
const MAX_PIXELS = 6_000_000;

export interface StageOptions {
  /** Cap on devicePixelRatio; phones get a lower cap than desktops. */
  maxPixelRatio?: number;
  toneMapping?: 'agx' | 'aces';
  exposure?: number;
}

export interface LoadedPart {
  id: string;
  mesh: Mesh;
}

/**
 * Renderer, camera, controls, studio lighting and an on-demand frame loop.
 * Nothing renders while the scene is still: `invalidate()` requests a frame,
 * and camera motion keeps requesting frames until it settles.
 */
export class Stage {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  readonly controls: CameraControls;
  readonly root = new Group();
  readonly lights: ReturnType<typeof createStudioLights>;
  readonly contactShadow = new ContactShadow();

  private readonly maxRatio: number;
  private lastFrameTime = 0;
  private frameRequested = false;
  private disposed = false;
  private readonly tickers = new Set<(delta: number) => boolean>();
  private readonly resizeObserver: ResizeObserver;
  frameListener: ((ms: number) => void) | null = null;

  constructor(
    readonly canvas: HTMLCanvasElement,
    options: StageOptions = {},
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = SRGBColorSpace;
    // ACES keeps muscle a deep crimson with real tonal range; AgX (compared
    // side by side) washed it toward pink clay.
    this.renderer.toneMapping =
      options.toneMapping === 'agx' ? AgXToneMapping : ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = options.exposure ?? 0.86;
    this.maxRatio = options.maxPixelRatio ?? 2;

    this.camera = new PerspectiveCamera(27, 1, 0.05, 30);
    this.camera.position.set(0, 1.15, 5.2);

    this.scene.environment = createStudioEnvironment(this.renderer);
    this.scene.environmentIntensity = 0.5;

    this.lights = createStudioLights();
    this.camera.add(
      this.lights.front,
      this.lights.front.target,
      this.lights.rim,
      this.lights.rim.target,
    );
    this.scene.add(
      this.camera,
      this.lights.key,
      this.lights.key.target,
      this.lights.backKey,
      this.lights.backKey.target,
      this.lights.fill,
      this.lights.contact,
      this.contactShadow.mesh,
    );
    this.scene.add(this.root);

    this.controls = new CameraControls(this.camera, canvas);
    this.controls.smoothTime = 0.28;
    this.controls.draggingSmoothTime = 0.09;
    this.controls.minDistance = 0.7;
    this.controls.maxDistance = 7.5;
    this.controls.minPolarAngle = 0.22;
    this.controls.maxPolarAngle = Math.PI - 0.5;
    this.controls.dollyToCursor = true;
    this.controls.azimuthRotateSpeed = 0.75;
    this.controls.polarRotateSpeed = 0.6;
    this.controls.restThreshold = 0.0025;
    this.controls.addEventListener('update', () => this.invalidate());
    this.controls.addEventListener('wake', () => this.invalidate());
    void this.controls.setLookAt(0, 1.15, 5.2, 0, 1.0, 0, false);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });
    this.resizeObserver.observe(canvas);
    this.resize();
  }

  resize(): void {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width === 0 || height === 0) return;
    // Pixel budget: 4K projectors and 2× laptops on big displays would draw
    // 8+ megapixels; cap the drawing buffer at ~6 MP (measured: keeps the
    // isolated view under the 16.7 ms frame on an integrated GPU).
    const budget = Math.sqrt(MAX_PIXELS / (width * height));
    const ratio = Math.min(window.devicePixelRatio || 1, this.maxRatio, budget);
    if (Math.abs(this.renderer.getPixelRatio() - ratio) > 0.01) {
      this.renderer.setPixelRatio(ratio);
    }
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  async load(url: string): Promise<LoadedPart[]> {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);
    const parts: LoadedPart[] = [];
    gltf.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      prepareGeometry(object.geometry as BufferGeometry);
      parts.push({ id: object.name, mesh: object });
    });
    this.root.add(gltf.scene);
    this.root.updateMatrixWorld(true);
    return parts;
  }

  /** Recompute the floor contact shadow from what is visible now. */
  updateContactShadow(): void {
    this.root.updateMatrixWorld(true);
    this.contactShadow.update(this.renderer, this.scene, [this.lights.contact]);
    this.invalidate();
  }

  addTicker(ticker: (delta: number) => boolean): () => void {
    this.tickers.add(ticker);
    this.invalidate();
    return () => this.tickers.delete(ticker);
  }

  invalidate(): void {
    if (this.frameRequested || this.disposed) return;
    this.frameRequested = true;
    requestAnimationFrame(() => {
      this.frameRequested = false;
      this.frame();
    });
  }

  private frame(): void {
    const now = performance.now();
    const delta = this.lastFrameTime
      ? Math.min((now - this.lastFrameTime) / 1000, 0.1)
      : 0;
    this.lastFrameTime = now;
    let keepGoing = this.controls.update(delta);
    for (const ticker of this.tickers) {
      if (ticker(delta)) keepGoing = true;
    }
    const start = performance.now();
    this.renderer.render(this.scene, this.camera);
    this.frameListener?.(performance.now() - start);
    if (keepGoing) this.invalidate();
    // Idle: the next frame starts a fresh delta instead of one huge step.
    else this.lastFrameTime = 0;
  }

  /** Render synchronously, e.g. for a deterministic screenshot. */
  renderNow(): void {
    this.controls.update(0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.disposed = true;
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.contactShadow.dispose();
    this.renderer.dispose();
  }
}

/** glTF COLOR_0 carries the tissue mask; move it off `color` so three.js does not tint by it. */
function prepareGeometry(geometry: BufferGeometry): void {
  const color = geometry.getAttribute('color');
  if (color) {
    geometry.setAttribute('tissue', color);
    geometry.deleteAttribute('color');
  } else if (!geometry.getAttribute('tissue')) {
    const count = geometry.getAttribute('position').count;
    geometry.setAttribute(
      'tissue',
      new BufferAttribute(new Float32Array(count * 4).fill(0), 4),
    );
  }
}
