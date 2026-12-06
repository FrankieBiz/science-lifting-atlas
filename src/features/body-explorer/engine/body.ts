import {
  Color,
  DoubleSide,
  FrontSide,
  Raycaster,
  Sphere,
  Vector3,
  type Vector2,
  type BufferGeometry,
  type Camera,
  type Mesh,
} from 'three';

import type { Layer } from '../catalog';
import {
  createTissueMaterial,
  NO_CLIP,
  type TissueMaterial,
  type TissueOptions,
} from './materials';
import { Spring } from './spring';

/** Layer stops on the peel scrubber. */
export const LAYER_STOPS = ['skin', 'superficial', 'deep', 'skeleton'] as const;
export type LayerStop = (typeof LAYER_STOPS)[number];

/** Height range the peel section plane sweeps, top of head to below the feet (m). */
const PEEL_TOP = 1.93;
const PEEL_BOTTOM = -0.04;

export interface Palette {
  muscle: TissueOptions;
  bone: TissueOptions;
  skin: TissueOptions;
  ghost: { color: string; opacity: number };
  /** Bones stay solid while a muscle is isolated, but step back in tone. */
  boneDim: { color: string; amount: number };
  selected: { color: string; amount: number };
  hover: { color: string; amount: number };
}

/** Warm satin-matte ecorche palette (see DESIGN.md, Body explorer). */
export const PALETTE: Palette = {
  muscle: {
    color: '#8a3d36',
    secondaryColor: '#e9e4dc',
    roughness: 0.58,
    secondaryRoughness: 0.34,
    sheen: 0.2,
    sheenColor: '#e0aa9e',
    sheenRoughness: 0.55,
    scatterColor: '#a5473a',
    scatterWrap: 0.3,
    aoStrength: 1,
    cavityStrength: 0.55,
    fiberHeight: 0.00012,
    fiberFrequency: 260,
    edgeFalloff: '#7a4a48',
    sectionColor: '#5e2723',
  },
  bone: {
    color: '#cec5b6',
    secondaryColor: '#ddd8cf',
    roughness: 0.58,
    secondaryRoughness: 0.42,
    sheen: 0.22,
    sheenColor: '#fff6ea',
    scatterColor: '#e0a27e',
    scatterWrap: 0.3,
    aoStrength: 1,
    cavityStrength: 0.6,
    mottle: 0.09,
    edgeLift: 0.14,
    edgeFalloff: '#b3aba2',
    sectionColor: '#9c9284',
  },
  skin: {
    color: '#cfc9c0',
    secondaryColor: '#cfc9c0',
    roughness: 0.7,
    sheen: 0.14,
    sheenColor: '#f2ece4',
    sheenRoughness: 0.6,
    scatterColor: '#b5a89c',
    scatterWrap: 0.22,
    aoStrength: 1,
    cavityStrength: 0.45,
    mottle: 0.02,
    edgeFalloff: '#a39a92',
    sectionColor: '#8f8780',
  },
  ghost: { color: '#a9a6a1', opacity: 0.08 },
  boneDim: { color: '#242528', amount: 0.78 },
  selected: { color: '#c9573f', amount: 0.24 },
  hover: { color: '#d07a64', amount: 0.2 },
};

type Kind = 'muscle' | 'bone' | 'skin';

interface Entry {
  id: string;
  mesh: Mesh;
  material: TissueMaterial;
  baseColor: Color;
  kind: Kind;
  layer: Layer;
  ghost: Spring;
  highlight: Spring;
  hover: Spring;
  /** Fades newly streamed meshes in instead of popping them. */
  reveal: Spring;
  sphere: Sphere;
  /** Pending ghost target and the delay before it applies (ripple). */
  ghostPending: { target: number; delay: number } | null;
  /** Dims instead of ghosting while something else is isolated. */
  solid: boolean;
}

export interface BodyModelOptions {
  reducedMotion: boolean;
  layerOf: (id: string) => Layer | null;
}

const ghostColor = new Color();
const tintColor = new Color();

export class BodyModel {
  readonly entries = new Map<string, Entry>();
  readonly layer = new Spring(1, 0.42, 1);
  private selected = new Set<string>();
  private hoverId: string | null = null;
  private readonly raycaster = new Raycaster();
  private reducedMotion: boolean;

  constructor(private readonly options: BodyModelOptions) {
    this.reducedMotion = options.reducedMotion;
    ghostColor.set(PALETTE.ghost.color);
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  /**
   * Register meshes from a loaded file. Unknown meshes are ignored. Pass
   * `reveal` for files that stream in after first paint: their meshes fade in.
   */
  add(
    meshes: Array<{ id: string; mesh: Mesh }>,
    options: { reveal?: boolean } = {},
  ): void {
    for (const { id, mesh } of meshes) {
      const layer = this.options.layerOf(id);
      if (!layer) continue;
      const kind: Kind =
        layer === 'skeleton'
          ? 'bone'
          : layer === 'skin' || layer === 'head'
            ? 'skin'
            : 'muscle';
      const material = createTissueMaterial(PALETTE[kind]);
      material.userData.tissue.uDimColor.value.set(PALETTE.boneDim.color);
      mesh.material = material;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrixWorld(true);
      const geometry = mesh.geometry as BufferGeometry;
      geometry.computeBoundingSphere();
      const sphere = geometry
        .boundingSphere!.clone()
        .applyMatrix4(mesh.matrixWorld);
      if (kind === 'muscle') {
        // Quiet tonal variation per muscle, deterministic from its id; deep
        // muscles sit a touch darker so depth reads even in a still frame.
        const h = hash(id);
        material.color.offsetHSL(
          (h - 0.5) * 0.014,
          (hash(`${id}s`) - 0.5) * 0.08,
          (hash(`${id}l`) - 0.5) * 0.05 - (layer === 'deep' ? 0.025 : 0),
        );
        material.userData.tissue.uFiberAxis.value.copy(principalAxis(mesh));
      }
      const reveal = new Spring(
        options.reveal && !this.reducedMotion ? 0 : 1,
        0.6,
        1,
      );
      reveal.target = 1;
      const entry: Entry = {
        id,
        mesh,
        material,
        baseColor: material.color.clone(),
        kind,
        layer,
        ghost: new Spring(0, 0.4, 1),
        highlight: new Spring(0, 0.32, 1),
        hover: new Spring(0, 0.18, 1),
        reveal,
        sphere,
        ghostPending: null,
        solid: kind === 'bone' || layer === 'head',
      };
      if (this.selected.size > 0) {
        const isSelected = this.selected.has(id);
        entry.ghost.snap(isSelected ? 0 : 1);
        entry.highlight.snap(isSelected ? 1 : 0);
      }
      this.entries.set(id, entry);
    }
    this.apply();
  }

  get selection(): ReadonlySet<string> {
    return this.selected;
  }

  has(id: string): boolean {
    return this.entries.has(id);
  }

  get layerValue(): number {
    return this.layer.value;
  }

  /** Animate (or snap) the peel position, 0 = skin ... 3 = skeleton. */
  setLayer(
    value: number,
    options: { immediate?: boolean; velocity?: number | undefined } = {},
  ): void {
    const clamped = Math.min(3, Math.max(0, value));
    if (options.immediate || this.reducedMotion) {
      this.layer.snap(clamped);
    } else {
      this.layer.target = clamped;
      if (options.velocity !== undefined)
        this.layer.velocity = options.velocity;
    }
    this.apply();
  }

  /**
   * Isolate these structures (ids may belong to a file not loaded yet).
   * Context fades as a ripple outward from the selection; a new call
   * re-targets every spring from wherever it is, so rapid changes interrupt
   * cleanly instead of queueing.
   */
  select(ids: readonly string[]): void {
    this.selected = new Set(ids);
    const any = this.selected.size > 0;
    const focus = any ? this.focusOf(ids)?.sphere.center : undefined;
    // The porcelain head stays solid (a ghosted head would expose the skull).
    for (const entry of this.entries.values()) {
      const isSelected = this.selected.has(entry.id);
      const ghost = any && !isSelected ? 1 : 0;
      const highlight = isSelected ? 1 : 0;
      if (this.reducedMotion) {
        entry.ghost.snap(ghost);
        entry.highlight.snap(highlight);
        entry.ghostPending = null;
        continue;
      }
      entry.highlight.target = highlight;
      if (isSelected) {
        // The selection is solid from the first frame; only context fades.
        entry.ghost.snap(0);
        entry.ghostPending = null;
        continue;
      }
      // Already heading there (or already queued): leave it alone, so rapid
      // re-selection never restarts a delay.
      if ((entry.ghostPending?.target ?? entry.ghost.target) === ghost)
        continue;
      const distance = focus ? entry.sphere.center.distanceTo(focus) : 0.4;
      const delay = Math.min(1, distance / 1.1) * 0.12;
      if (delay < 0.01) {
        entry.ghost.target = ghost;
        entry.ghostPending = null;
      } else {
        entry.ghostPending = { target: ghost, delay };
      }
    }
    this.apply();
  }

  setHover(id: string | null): void {
    if (id === this.hoverId) return;
    this.hoverId = id;
    for (const entry of this.entries.values()) {
      const target = entry.id === id ? 1 : 0;
      if (this.reducedMotion) entry.hover.snap(target);
      else entry.hover.target = target;
    }
  }

  /** Advance animations; returns true while anything is still moving. */
  tick(dt: number): boolean {
    let moving = this.layer.step(dt);
    for (const entry of this.entries.values()) {
      if (entry.ghostPending) {
        entry.ghostPending.delay -= dt;
        if (entry.ghostPending.delay <= 0) {
          entry.ghost.target = entry.ghostPending.target;
          entry.ghostPending = null;
        }
        moving = true;
      }
      if (entry.reveal.step(dt)) moving = true;
      if (entry.ghost.step(dt)) moving = true;
      if (entry.highlight.step(dt)) moving = true;
      if (entry.hover.step(dt)) moving = true;
    }
    this.apply();
    return moving;
  }

  /**
   * Peel progress of a layer at a scrubber value: 0 while the layer is fully
   * present, 1 once it has been peeled away. Each layer is removed by a
   * horizontal section plane sweeping from the head down to the feet, so a
   * held mid-scrub frame is a clean anatomical cut, not a dissolve.
   */
  private peel(layer: Layer, value: number): number {
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    switch (layer) {
      case 'skin':
        return clamp(value);
      case 'superficial':
        return clamp(value - 1);
      case 'deep':
      case 'head':
        return clamp(value - 2);
      case 'skeleton':
        return 0;
    }
  }

  /**
   * Fraction of a layer still present (0..1) at a scrubber value. Deep
   * muscles and the skeleton are drawn as soon as the skin starts to peel,
   * so nothing behind a cut surface is ever missing.
   */
  layerOpacity(layer: Layer, value = this.layer.value): number {
    if ((layer === 'deep' || layer === 'skeleton') && value <= 0.001) return 0;
    return 1 - this.peel(layer, value);
  }

  /** World height of a layer's section plane (NO_CLIP when uncut). */
  clipHeight(layer: Layer, value = this.layer.value): number {
    const peel = this.peel(layer, value);
    if (peel <= 0.0005) return NO_CLIP;
    return PEEL_TOP - (PEEL_TOP - PEEL_BOTTOM) * peel;
  }

  private apply(): void {
    const value = this.layer.value;
    for (const entry of this.entries.values()) {
      const { material } = entry;
      const uniforms = material.userData.tissue;
      const present = this.layerOpacity(entry.layer, value) > 0.0005;
      const clip = this.clipHeight(entry.layer, value);
      // Cut away only while the plane is actually inside this mesh.
      const cut =
        clip < NO_CLIP &&
        clip < entry.sphere.center.y + entry.sphere.radius &&
        clip > entry.sphere.center.y - entry.sphere.radius;
      const below = clip < entry.sphere.center.y - entry.sphere.radius;
      uniforms.uClipY.value = cut ? clip : NO_CLIP;
      const layerOpacity = present && !below ? entry.reveal.value : 0;
      this.setSide(entry, cut);
      if (entry.solid) {
        // Bones and the porcelain head never ghost: they dim (after the
        // cartilage blend, so cartilage dims too), keeping attachments
        // readable and the skull covered.
        uniforms.uDim.value =
          (entry.kind === 'bone' ? PALETTE.boneDim.amount : 0.84) *
          entry.ghost.value;
        uniforms.uTintAmount.value = 0;
        this.setVisibility(entry, layerOpacity);
        continue;
      }
      const ghost = entry.ghost.value;
      // Ghost only the outermost visible muscle layer: deep muscles behind a
      // superficial ghost add overdraw and clutter, not context.
      const buried = entry.layer === 'deep' && value < 1.6;
      const ghostOpacity = buried ? 0 : PALETTE.ghost.opacity;
      const opacity = layerOpacity * (1 - ghost + ghost * ghostOpacity);
      // Fibre relief only on surfaces that are actually read (not ghosts).
      uniforms.uFiberHeight.value =
        (PALETTE[entry.kind].fiberHeight ?? 0) * Math.max(0, 1 - ghost * 1.5);
      this.setVisibility(entry, opacity);
      // Ghosts lose their colour and tendon contrast so the selection reads first.
      material.color.copy(entry.baseColor).lerp(ghostColor, ghost);
      const highlight = entry.highlight.value;
      const hover = entry.hover.value * (1 - highlight);
      if (highlight > 0.001) {
        uniforms.uTint.value.set(PALETTE.selected.color);
        uniforms.uTintAmount.value = PALETTE.selected.amount * highlight;
      } else if (hover > 0.001) {
        uniforms.uTint.value.copy(tintColor.set(PALETTE.hover.color));
        uniforms.uTintAmount.value = PALETTE.hover.amount * hover;
      } else {
        uniforms.uTintAmount.value = 0;
      }
    }
  }

  /** Cut shells show their inside, so they render both faces while cut. */
  private setSide(entry: Entry, cut: boolean): void {
    const side = cut ? DoubleSide : FrontSide;
    if (entry.material.side !== side) {
      entry.material.side = side;
      entry.material.needsUpdate = true;
    }
  }

  /**
   * Partial visibility is only ever an isolation ghost or a streamed-in
   * mesh fading up: both blend as quiet translucent context without
   * writing depth, drawn in a fixed outer-to-inner order. Layer peeling
   * never uses transparency (see the section plane above).
   */
  private setVisibility(entry: Entry, opacity: number): void {
    const { material } = entry;
    entry.mesh.visible = opacity > 0.004;
    entry.mesh.renderOrder = RENDER_ORDER[entry.layer];
    material.opacity = Math.min(1, opacity);
    const blend = opacity < 0.995;
    if (material.transparent !== blend || material.alphaHash) {
      material.transparent = blend;
      material.alphaHash = false;
      material.needsUpdate = true;
    }
    material.depthWrite = !blend;
  }

  /**
   * Pick the structure under a normalised device coordinate. While something
   * is selected, a hit on the selection keeps it (ghosts in front of it do
   * not steal the tap). Skin and bone never resolve to a selection.
   */
  pick(ndc: Vector2, camera: Camera): string | null {
    this.raycaster.setFromCamera(ndc, camera);
    const candidates: Mesh[] = [];
    for (const entry of this.entries.values()) {
      if (!entry.mesh.visible) continue;
      if (this.selected.size === 0 && entry.material.opacity < 0.5) continue;
      candidates.push(entry.mesh);
    }
    // Surfaces above a layer's section plane have been cut away.
    const hits = this.raycaster
      .intersectObjects(candidates, false)
      .filter(
        (hit) =>
          hit.point.y <=
          (this.entries.get(hit.object.name)?.material.userData.tissue.uClipY
            .value ?? NO_CLIP),
      );
    if (hits.length === 0) return null;
    const keep = hits.find((hit) => this.selected.has(hit.object.name));
    if (keep) return keep.object.name;
    for (const hit of hits) {
      const entry = this.entries.get(hit.object.name);
      if (!entry) continue;
      if (entry.kind === 'muscle') {
        // With nothing selected, only the visible (front-most opaque) surface counts.
        if (this.selected.size === 0 && entry.material.opacity < 0.5) continue;
        return entry.id;
      }
      if (this.selected.size === 0 && entry.material.opacity > 0.5) return null;
    }
    return null;
  }

  /**
   * Bounding sphere of a set of structures, and which way to look at it:
   * + front, - back, 0 either. Muscles are closed shells, so their mean normal
   * cancels out; position relative to the trunk's mid-plane is what tells
   * front from back.
   */
  focusOf(ids: readonly string[]): { sphere: Sphere; facing: number } | null {
    const found = ids
      .map((id) => this.entries.get(id))
      .filter((e): e is Entry => Boolean(e));
    if (found.length === 0) return null;
    const sphere = found[0]!.sphere.clone();
    for (const entry of found.slice(1)) sphere.union(entry.sphere);
    const spine = this.entries.get('skeleton-spine')?.sphere.center.z ?? 0;
    const thorax =
      this.entries.get('skeleton-thorax')?.sphere.center.z ?? spine;
    const mid = (spine + thorax) / 2;
    const depth = sphere.center.z - mid;
    const facing = Math.abs(depth) < 0.025 ? 0 : Math.sign(depth);
    return { sphere, facing };
  }
}

/** Draw order: inner layers first, so translucent outer context blends last. */
const RENDER_ORDER: Record<Layer, number> = {
  skeleton: 0,
  deep: 1,
  superficial: 2,
  head: 3,
  skin: 4,
};

/** Deterministic 0..1 hash of a string (FNV-1a). */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

/**
 * Principal axis of a muscle's right-hand half (world space): a proxy for its
 * fibre direction. Power iteration on the covariance of sampled vertices.
 */
function principalAxis(mesh: Mesh): Vector3 {
  const position = (mesh.geometry as BufferGeometry).getAttribute('position');
  const v = new Vector3();
  const points: Vector3[] = [];
  const step = Math.max(1, Math.floor(position.count / 2500));
  for (let i = 0; i < position.count; i += step) {
    v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    if (v.x > 0) points.push(v.clone());
  }
  if (points.length < 12) return new Vector3(0, 1, 0);
  const mean = new Vector3();
  for (const p of points) mean.add(p);
  mean.divideScalar(points.length);
  let xx = 0,
    xy = 0,
    xz = 0,
    yy = 0,
    yz = 0,
    zz = 0;
  for (const p of points) {
    const x = p.x - mean.x;
    const y = p.y - mean.y;
    const z = p.z - mean.z;
    xx += x * x;
    xy += x * y;
    xz += x * z;
    yy += y * y;
    yz += y * z;
    zz += z * z;
  }
  const axis = new Vector3(0.1, 1, 0.05).normalize();
  for (let i = 0; i < 24; i += 1) {
    axis
      .set(
        xx * axis.x + xy * axis.y + xz * axis.z,
        xy * axis.x + yy * axis.y + yz * axis.z,
        xz * axis.x + yz * axis.y + zz * axis.z,
      )
      .normalize();
  }
  return axis;
}
