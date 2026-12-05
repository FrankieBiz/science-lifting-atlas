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
    new MeshBasicMaterial({ color: new Color(0x16130f), side: BackSide }),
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
  const key = softbox(5, 3.2, 6, 0xfff1e2);
  key.position.set(-1.2, 7.8, 2.6);
  key.lookAt(0, 1, 0);
  room.add(key);

  // Tall strip light behind and to the right: separates the silhouette.
  const strip = softbox(0.7, 5, 4.5, 0xf1f2f6);
  strip.position.set(4.2, 3.2, -4.6);
  strip.lookAt(0, 1.2, 0);
  room.add(strip);

  // Low frontal card: a gentle fill so the face of the body never goes flat black.
  const card = softbox(6, 1.6, 0.9, 0xffe7d1);
  card.position.set(1.5, 0.9, 6.5);
  card.lookAt(0, 1, 0);
  room.add(card);

  // Warm floor bounce.
  const floor = softbox(14, 14, 0.18, 0xc79a78);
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
  const key = new DirectionalLight(0xffe1c2, 2.75);
  key.position.set(-2.2, 2.6, 1.2);
  key.target.position.set(0, 0, -5);

  const rim = new DirectionalLight(0xe4ebf5, 1.6);
  rim.position.set(3.2, 2.2, -10);
  rim.target.position.set(0, 0, -5);

  const fill = new HemisphereLight(0xfff3e6, 0x3a2a22, 0.3);

  const contact = new Mesh(
    new PlaneGeometry(1.1, 1.1),
    new MeshBasicMaterial({
      map: radialShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.001;
  contact.renderOrder = -1;

  return { key, rim, fill, contact };
}
function radialShadowTexture(): CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, 'rgba(8,6,4,0.85)');
    gradient.addColorStop(0.35, 'rgba(8,6,4,0.4)');
    gradient.addColorStop(1, 'rgba(8,6,4,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
