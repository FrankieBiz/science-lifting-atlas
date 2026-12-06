import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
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

  return { key, front, rim, fill, contact };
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
    shadow(0, 0.01, 0.42, 0.26, 0.42);
    shadow(-0.1, 0.03, 0.12, 0.16, 0.55);
    shadow(0.1, 0.03, 0.12, 0.16, 0.55);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
