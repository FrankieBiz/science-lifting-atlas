import {
  Color,
  Raycaster,
  Sphere,
  type Vector2,
  type BufferGeometry,
  type Camera,
  type Mesh,
} from 'three';

import type { Layer } from '../catalog';
import {
  createTissueMaterial,
  type TissueMaterial,
  type TissueOptions,
} from './materials';
import { Spring } from './spring';

/** Layer stops on the peel scrubber. */
export const LAYER_STOPS = ['skin', 'superficial', 'deep', 'skeleton'] as const;
export type LayerStop = (typeof LAYER_STOPS)[number];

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
    color: '#8e3f33',
    secondaryColor: '#e4d9ca',
    roughness: 0.48,
    secondaryRoughness: 0.36,
    sheen: 0.42,
    sheenColor: '#e39a86',
    sheenRoughness: 0.48,
    scatterColor: '#b8452f',
    scatterWrap: 0.4,
    aoStrength: 1,
    cavityStrength: 0.55,
  },
  bone: {
    color: '#cdbfa9',
    secondaryColor: '#d9d3c8',
    roughness: 0.62,
    secondaryRoughness: 0.45,
    sheen: 0.2,
    sheenColor: '#ffffff',
    scatterColor: '#ffb08a',
    scatterWrap: 0.3,
    aoStrength: 1,
    cavityStrength: 0.5,
  },
  skin: {
    color: '#d4c6b4',
    secondaryColor: '#d4c6b4',
    roughness: 0.58,
    sheen: 0.3,
    sheenColor: '#f6e6d6',
    sheenRoughness: 0.5,
    scatterColor: '#d9684a',
    scatterWrap: 0.45,
    aoStrength: 1,
    cavityStrength: 0.35,
  },
  ghost: { color: '#b9aa99', opacity: 0.1 },
  boneDim: { color: '#3d3630', amount: 0.62 },
  selected: { color: '#d4643f', amount: 0.32 },
  hover: { color: '#d68a70', amount: 0.22 },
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
  sphere: Sphere;
}

export interface BodyModelOptions {
  reducedMotion: boolean;
  layerOf: (id: string) => Layer | null;
}

const ghostColor = new Color();
const boneDimColor = new Color();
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
    boneDimColor.set(PALETTE.boneDim.color);
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  /** Register meshes from a loaded file. Unknown meshes are ignored. */
  add(meshes: Array<{ id: string; mesh: Mesh }>): void {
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
      mesh.material = material;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrixWorld(true);
      const geometry = mesh.geometry as BufferGeometry;
      geometry.computeBoundingSphere();
      const sphere = geometry
        .boundingSphere!.clone()
        .applyMatrix4(mesh.matrixWorld);
      const entry: Entry = {
        id,
        mesh,
        material,
        baseColor: material.color.clone(),
        kind,
        layer,
        ghost: new Spring(0, 0.38, 1),
        highlight: new Spring(0, 0.3, 1),
        hover: new Spring(0, 0.18, 1),
        sphere,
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

  /** Isolate these structures (ids may belong to a file not loaded yet). */
  select(ids: readonly string[]): void {
    this.selected = new Set(ids);
    const any = this.selected.size > 0;
    for (const entry of this.entries.values()) {
      const isSelected = this.selected.has(entry.id);
      const ghost = any && !isSelected ? 1 : 0;
      const highlight = isSelected ? 1 : 0;
      if (this.reducedMotion) {
        entry.ghost.snap(ghost);
        entry.highlight.snap(highlight);
      } else {
        entry.ghost.target = ghost;
        entry.highlight.target = highlight;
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
      if (entry.ghost.step(dt)) moving = true;
      if (entry.highlight.step(dt)) moving = true;
      if (entry.hover.step(dt)) moving = true;
    }
    this.apply();
    return moving;
  }

  /** Effective layer visibility (0..1) at the current peel position. */
  layerOpacity(layer: Layer, value = this.layer.value): number {
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    switch (layer) {
      case 'skin':
        return 1 - clamp(value);
      case 'superficial':
        return 1 - clamp(value - 1);
      case 'deep':
        return value < 0.97 ? 0 : 1 - clamp(value - 2);
      case 'head':
        return 1 - clamp(value - 2);
      case 'skeleton':
        return value < 0.97 ? 0 : 1;
    }
  }

  private apply(): void {
    for (const entry of this.entries.values()) {
      const { material } = entry;
      const uniforms = material.userData.tissue;
      const layerOpacity = this.layerOpacity(entry.layer);
      if (entry.kind === 'bone') {
        // Bones never ghost: they dim, so attachments stay readable.
        entry.mesh.visible = layerOpacity > 0.004;
        const dim = PALETTE.boneDim.amount * entry.ghost.value;
        material.color.copy(entry.baseColor).lerp(boneDimColor, dim);
        material.sheen = (PALETTE.bone.sheen ?? 0) * (1 - dim) + 0.02;
        uniforms.uTintAmount.value = 0;
        continue;
      }
      const ghost = entry.ghost.value;
      const ghostOpacity = PALETTE.ghost.opacity;
      const opacity = layerOpacity * (1 - ghost + ghost * ghostOpacity);
      entry.mesh.visible = opacity > 0.004;
      material.opacity = Math.min(1, opacity);
      const transparent = opacity < 0.995;
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
      material.depthWrite = !transparent || ghost < 0.5;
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
    const hits = this.raycaster.intersectObjects(candidates, false);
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
