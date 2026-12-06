import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  HalfFloatType,
  HemisphereLight,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderTarget,
  type Object3D,
  type Texture,
  type WebGLRenderer,
} from 'three';

/**
 * A procedural photographic studio: one large overhead softbox, a narrow
 * strip light behind the subject, and a warm floor bounce, baked into a
 * prefiltered environment map. No HDR download, no fullscreen post passes.
 */
export function createStudioEnvironment(renderer: WebGLRenderer): Texture {
  const room = new Scene();
  const shell = new Mesh(
    new BoxGeometry(1, 1, 1),
    new MeshBasicMaterial({ color: new Color(0x131416), side: BackSide }),
  );
  shell.scale.set(14, 9, 14);
  shell.position.y = 3.5;
  room.add(shell);

  const softbox = (
    width: number,
    height: number,
    intensity: number,
    tint: number,
  ): Mesh => {
    const material = new MeshBasicMaterial({ color: new Color(tint) });
    material.color.multiplyScalar(intensity);
    return new Mesh(new PlaneGeometry(width, height), material);
  };

  // Overhead key softbox, slightly in front of the subject.
  const key = softbox(5, 3.2, 6, 0xfbf6f0);
  key.position.set(-1.2, 7.8, 2.6);
  key.lookAt(0, 1, 0);
  room.add(key);

  // Tall strip light behind and to the right: separates the silhouette.
  const strip = softbox(0.7, 5, 4.5, 0xf1f2f6);
  strip.position.set(4.2, 3.2, -4.6);
  strip.lookAt(0, 1.2, 0);
  room.add(strip);

  // Low frontal card: a gentle fill so the face of the body never goes flat black.
  const card = softbox(6, 1.6, 0.9, 0xf2ede6);
  card.position.set(1.5, 0.9, 6.5);
  card.lookAt(0, 1, 0);
  room.add(card);

  // Warm floor bounce.
  const floor = softbox(14, 14, 0.16, 0x9c8f84);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.98;
  room.add(floor);

  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(room, 0.035).texture;
  pmrem.dispose();
  room.traverse((object: Object3D) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      (object.material as MeshBasicMaterial).dispose();
    }
  });
  return envMap;
}

export interface StudioLights {
  key: DirectionalLight;
  backKey: DirectionalLight;
  front: DirectionalLight;
  rim: DirectionalLight;
  fill: HemisphereLight;
  contact: Mesh;
}

/**
 * Lights live in camera space so every viewing angle gets the same
 * hero-shot lighting: a warm key above-left of the viewer, and a cool dim rim
 * from behind the subject. Self-shadowing comes from baked per-vertex AO, so
 * there is no realtime shadow map to re-render as the camera moves.
 */
export function createStudioLights(): StudioLights {
  // World-space key: broad, near-neutral, about 40° above and 35° to the
  // body's right. Orbiting rolls highlights across the forms instead of
  // carrying a fixed pre-lit look around with the camera.
  const key = new DirectionalLight(0xfff0e2, 2.3);
  key.position.set(-1.7, 3.3, 2.5);
  key.target.position.set(0, 1.0, 0);

  // Camera-attached: a weak frontal fill so no angle goes dead, and a
  // restrained cool rim from behind for silhouette.
  const front = new DirectionalLight(0xf3eee8, 0.55);
  front.position.set(0.6, 0.8, 1.0);
  front.target.position.set(0, 0, -5);

  const rim = new DirectionalLight(0xdde6f2, 1.05);
  rim.position.set(3.0, 2.0, -10);
  rim.target.position.set(0, 0, -5);

  // Second world-space key behind the body, opposite side: back views get
  // modelled light instead of only the camera fill, and front views gain a
  // soft edge on the far silhouette.
  const backKey = new DirectionalLight(0xf2f0ee, 1.25);
  backKey.position.set(1.9, 3.0, -2.6);
  backKey.target.position.set(0, 1.0, 0);

  const fill = new HemisphereLight(0xf4f1ec, 0x26262a, 0.32);

  // Floor: a warm, glow-free pool of light with soft contact shadows under
  // the feet, baked into one small texture (no shadow map, no post pass).
  const contact = new Mesh(
    new PlaneGeometry(3.2, 3.2),
    new MeshBasicMaterial({
      map: floorTexture(),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.002;
  contact.renderOrder = -1;

  return { key, backKey, front, rim, fill, contact };
}
function floorTexture(): CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const c = size / 2;
    // Pool of light: barely lighter than the cyclorama, warm, no hot spot.
    const pool = context.createRadialGradient(c, c, 0, c, c, c);
    pool.addColorStop(0, 'rgba(236, 232, 226, 0.06)');
    pool.addColorStop(0.45, 'rgba(236, 232, 226, 0.032)');
    pool.addColorStop(1, 'rgba(236, 232, 226, 0)');
    context.fillStyle = pool;
    context.fillRect(0, 0, size, size);
    // Broad soft occlusion around the stance, then tighter shadows per foot.
    const metre = size / 3.2;
    const shadow = (
      x: number,
      z: number,
      rx: number,
      rz: number,
      alpha: number,
    ) => {
      context.save();
      context.translate(c + x * metre, c + z * metre);
      context.scale(1, rz / rx);
      const g = context.createRadialGradient(0, 0, 0, 0, 0, rx * metre);
      g.addColorStop(0, `rgba(6, 6, 7, ${alpha})`);
      g.addColorStop(0.5, `rgba(6, 6, 7, ${alpha * 0.45})`);
      g.addColorStop(1, 'rgba(6, 6, 7, 0)');
      context.fillStyle = g;
      context.beginPath();
      context.arc(0, 0, rx * metre, 0, Math.PI * 2);
      context.fill();
      context.restore();
    };
    // A broad, faint occlusion under the stance; the feet themselves cast
    // real contact shadows (ContactShadow below).
    shadow(0, 0.01, 0.46, 0.3, 0.26);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Soft contact shadow from the actual geometry near the floor. The body is
 * rendered once from below with an orthographic camera into a small target,
 * each fragment darkened by its closeness to the floor, then blurred. It is
 * recomputed only when the visible anatomy changes (load, layer stop), never
 * per frame, so it costs nothing while orbiting.
 */
export class ContactShadow {
  readonly mesh: Mesh;
  private readonly camera: OrthographicCamera;
  private readonly target: WebGLRenderTarget;
  private readonly scratch: WebGLRenderTarget;
  private readonly heightMaterial: ShaderMaterial;
  private readonly blurMaterial: ShaderMaterial;
  private readonly blurScene = new Scene();
  private readonly blurCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor(
    readonly size = 1.6,
    readonly height = 0.22,
    readonly resolution = 256,
  ) {
    const options = {
      type: HalfFloatType,
      magFilter: LinearFilter,
      minFilter: LinearFilter,
    };
    this.target = new WebGLRenderTarget(resolution, resolution, options);
    this.scratch = new WebGLRenderTarget(resolution, resolution, options);
    const half = size / 2;
    // Looks up from the floor: nearest geometry casts the darkest shadow.
    this.camera = new OrthographicCamera(-half, half, half, -half, 0, height);
    this.camera.position.set(0, -0.001, 0);
    this.camera.lookAt(0, 1, 0);
    this.camera.up.set(0, 0, -1);
    this.camera.lookAt(0, 1, 0);
    this.camera.updateMatrixWorld();
    this.heightMaterial = new ShaderMaterial({
      uniforms: { uHeight: { value: height } },
      vertexShader: /* glsl */ `
        varying float vY;
        void main() {
          vec4 world = modelMatrix * vec4( position, 1.0 );
          vY = world.y;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uHeight;
        varying float vY;
        void main() {
          float k = 1.0 - clamp( vY / uHeight, 0.0, 1.0 );
          gl_FragColor = vec4( k * k * k, 0.0, 0.0, 1.0 );
        }`,
    });
    this.heightMaterial.side = 2; // DoubleSide: soles face down, shells are closed.
    this.blurMaterial = new ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uStep: { value: new Vector2() },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform vec2 uStep;
        varying vec2 vUv;
        void main() {
          float w[5] = float[5]( 0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216 );
          float sum = texture2D( uMap, vUv ).r * w[0];
          for ( int i = 1; i < 5; i ++ ) {
            sum += texture2D( uMap, vUv + uStep * float( i ) ).r * w[i];
            sum += texture2D( uMap, vUv - uStep * float( i ) ).r * w[i];
          }
          gl_FragColor = vec4( sum, 0.0, 0.0, 1.0 );
        }`,
      depthTest: false,
      depthWrite: false,
    });
    this.blurScene.add(new Mesh(new PlaneGeometry(2, 2), this.blurMaterial));

    const shadowMaterial = new ShaderMaterial({
      uniforms: {
        uMap: { value: this.target.texture },
        uStrength: { value: 0.62 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          // Fade to nothing well inside the plane so its edge never shows.
          vec2 c = vUv * 2.0 - 1.0;
          float edge = 1.0 - smoothstep( 0.6, 0.98, length( c ) );
          float a = texture2D( uMap, vUv ).r * uStrength * edge;
          gl_FragColor = vec4( 0.02, 0.02, 0.025, a );
        }`,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    this.mesh = new Mesh(new PlaneGeometry(size, size), shadowMaterial);
    this.mesh.rotation.x = -Math.PI / 2;
    // The capture looks up from below, which mirrors x; flip the plane back.
    this.mesh.scale.x = -1;
    this.mesh.position.y = 0.003;
    this.mesh.renderOrder = -1;
  }

  /** Re-render the shadow from the meshes currently visible in `scene`. */
  update(renderer: WebGLRenderer, scene: Scene, hide: Object3D[]): void {
    const previousTarget = renderer.getRenderTarget();
    const previousOverride = scene.overrideMaterial;
    const previousBackground = scene.background;
    const previousEnvironment = scene.environment;
    const autoClear = renderer.autoClear;
    const visible = hide.map((object) => object.visible);
    for (const object of hide) object.visible = false;
    this.mesh.visible = false;
    scene.overrideMaterial = this.heightMaterial;
    scene.background = null;
    scene.environment = null;
    renderer.autoClear = true;
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, this.camera);
    scene.overrideMaterial = previousOverride;
    scene.background = previousBackground;
    scene.environment = previousEnvironment;
    hide.forEach((object, index) => (object.visible = visible[index]!));
    this.mesh.visible = true;
    // Two separable blur passes: a tight one and a wide one.
    const texel = 1 / this.resolution;
    for (const spread of [1.2, 2.6]) {
      this.blurMaterial.uniforms.uMap!.value = this.target.texture;
      (this.blurMaterial.uniforms.uStep!.value as Vector2).set(
        texel * spread,
        0,
      );
      renderer.setRenderTarget(this.scratch);
      renderer.render(this.blurScene, this.blurCamera);
      this.blurMaterial.uniforms.uMap!.value = this.scratch.texture;
      (this.blurMaterial.uniforms.uStep!.value as Vector2).set(
        0,
        texel * spread,
      );
      renderer.setRenderTarget(this.target);
      renderer.render(this.blurScene, this.blurCamera);
    }
    renderer.setRenderTarget(previousTarget);
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = autoClear;
  }

  dispose(): void {
    this.target.dispose();
    this.scratch.dispose();
    this.heightMaterial.dispose();
    this.blurMaterial.dispose();
  }
}
