import { Vector2, Vector3 } from 'three';

import {
  applyDrafts,
  catalog,
  searchStructures,
  type DraftEntry,
  type Layer,
  type Muscle,
  type Structure,
} from './catalog';
import { BodyModel, LAYER_STOPS } from './engine/body';
import { project } from './engine/spring';
import { Stage } from './engine/stage';

const LAYER_TEXT = ['Skin', 'Superficial muscles', 'Deep muscles', 'Skeleton'];
const LAYER_NAME: Record<string, string> = {
  superficial: 'Superficial',
  deep: 'Deep',
};
// Hero: a gentle three-quarter turn from slightly below chest height.
const HERO = { azimuth: 0.42, polar: Math.PI / 2 + 0.05 };
/** Chrome that the figure must clear: top bar and layer scrubber, in px. */
const CHROME = { top: 64, bottom: 104 };
const HEADLINE_MIN_WIDTH = 1100;
const BODY_TARGET = new Vector3(0, 0.9, 0);

interface Selection {
  /** Mesh ids that are isolated. */
  ids: string[];
  muscle: Muscle;
  /** The part being shown, or null when the whole muscle is selected. */
  part: Structure | null;
}

interface ReviewData {
  drafts: Record<string, DraftEntry>;
  exercises: Record<string, string>;
}

const muscleById = new Map(
  catalog.muscles.map((muscle) => [muscle.id, muscle]),
);

function layerOf(id: string): Layer | null {
  const structure = catalog.get(id);
  if (structure) return structure.layer;
  if (catalog.skeletonIds.includes(id)) return 'skeleton';
  return catalog.skinIds.find((skin) => skin.id === id)?.layer ?? null;
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

function $(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`body explorer: missing ${selector}`);
  return element;
}

export async function mountBodyExplorer(root: HTMLElement): Promise<void> {
  const review = root.dataset.review === 'true';
  const assetBase = root.dataset.assetBase ?? '../body-explorer/';
  const siteBase = root.dataset.siteBase ?? '../';
  let reviewData: ReviewData | null = null;
  if (review && root.dataset.reviewJson) {
    reviewData = JSON.parse(root.dataset.reviewJson) as ReviewData;
    applyDrafts(reviewData.drafts);
  }

  const reducedMotionQuery = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  );
  const finePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)',
  ).matches;
  const canvas = $(root, '.bx-canvas') as HTMLCanvasElement;
  const statusText = $(root, '.bx-status__text');
  const hoverLabel = $(root, '.bx-hover-label');
  const sheet = $(root, '.bx-sheet');
  const track = $(root, '.bx-layers__track');
  const thumb = $(root, '.bx-layers__thumb');
  const stops = [
    ...root.querySelectorAll<HTMLButtonElement>('.bx-layers__stop'),
  ];
  const searchDialog = $(root, '.bx-search') as HTMLDialogElement;
  const aboutDialog = $(root, '.bx-about') as HTMLDialogElement;
  const searchInput = $(root, '.bx-search__input') as HTMLInputElement;
  const results = $(root, '.bx-search__results');
  const emptyResults = $(root, '.bx-search__empty');
  // The server-rendered, grouped muscle index shown while the query is empty.
  const staticResults = [...results.childNodes].map((node) =>
    node.cloneNode(true),
  );

  let selection: Selection | null = null;
  let stage: Stage | null = null;
  let body: BodyModel | null = null;
  let lastStop = 1;
  // `?static` (screenshots, poster capture) starts with the drift disabled.
  let interacted = new URLSearchParams(location.search).has('static');

  const announce = (text: string) => {
    statusText.textContent = text;
  };

  const haptic = () => {
    if ('vibrate' in navigator && !reducedMotionQuery.matches) {
      try {
        navigator.vibrate(8);
      } catch {
        // Unsupported; ignore.
      }
    }
  };

  // ---------------------------------------------------------------- sheet --
  const renderSheet = () => {
    if (!selection) {
      sheet.hidden = true;
      root.dataset.selected = 'false';
      root.dataset.sheet = 'peek';
      return;
    }
    const { muscle, part } = selection;
    const first = catalog.get(muscle.structureIds[0]!)!;
    const shown = part ?? first;
    sheet.hidden = false;
    root.dataset.selected = 'true';
    const layerLabel = part
      ? LAYER_NAME[part.layer]
      : [...new Set(muscle.structureIds.map((id) => catalog.get(id)!.layer))]
          .map((layer) => LAYER_NAME[layer])
          .join(' and ');
    $(sheet, '.bx-sheet__eyebrow').textContent = [
      shown.regionName,
      shown.group,
      `${layerLabel} layer`,
    ]
      .filter(Boolean)
      .join(' · ');
    $(sheet, '.bx-sheet__title').textContent = muscle.name;
    $(sheet, '.bx-sheet__common').textContent = part
      ? `${part.partName} · ${part.common}`
      : muscle.structureIds.length > 1
        ? `${muscle.common} · ${muscle.structureIds.length} parts`
        : muscle.common;

    const parts = $(sheet, '.bx-parts');
    parts.replaceChildren();
    parts.hidden = muscle.structureIds.length < 2;
    if (!parts.hidden) {
      const chip = (label: string, pressed: boolean, onPress: () => void) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bx-chip';
        button.textContent = label;
        button.setAttribute('aria-pressed', String(pressed));
        button.addEventListener('click', onPress);
        parts.append(button);
      };
      chip('Whole muscle', !part, () =>
        selectMuscle(muscle.id, { from: 'sheet' }),
      );
      for (const id of muscle.structureIds) {
        const structure = catalog.get(id)!;
        chip(structure.common, part?.id === id, () =>
          selectStructure(id, { from: 'sheet' }),
        );
      }
    }

    const facts = $(sheet, '.bx-facts');
    facts.replaceChildren();
    const fact = (term: string, value: string, meta?: string) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = term;
      dd.textContent = value;
      if (meta) {
        const small = document.createElement('span');
        small.className = 'bx-facts__meta';
        small.textContent = meta;
        dd.append(small);
      }
      row.append(dt, dd);
      facts.append(row);
    };
    const ta2 = part ? (part.ta2 ?? part.muscleTa2) : first.muscleTa2;
    if (ta2) fact('TA2 name', ta2.term, `TA2 ${ta2.id}`);
    if (part?.ta2 && first.muscleTa2 && part.ta2.id !== first.muscleTa2.id) {
      fact('Part of', first.muscleTa2.term, `TA2 ${first.muscleTa2.id}`);
    }

    const draft = $(sheet, '.bx-draft');
    const action = part
      ? (part.action ?? part.muscleAction)
      : first.muscleAction;
    draft.hidden = !review || !action;
    if (!draft.hidden) {
      $(draft, '.bx-draft__action').textContent = action ?? '';
      const lifts = $(draft, '.bx-draft__lifts');
      lifts.replaceChildren(
        ...first.lifts.map((lift) => {
          const li = document.createElement('li');
          li.className = 'bx-chip bx-chip--static';
          li.textContent = lift;
          return li;
        }),
      );
      lifts.hidden = first.lifts.length === 0;
      $(draft, '.bx-draft__lifts-heading').hidden = first.lifts.length === 0;
    }

    const evidence = $(sheet, '.bx-evidence');
    const links = $(evidence, '.bx-links');
    links.replaceChildren();
    if (review && reviewData) {
      if (muscle.id === 'pectoralis-major') {
        links.append(
          link(
            `${siteBase}muscles/pectoralis-major/`,
            'Pectoralis major · reviewed evidence',
          ),
        );
      }
      for (const id of first.exerciseIds) {
        const name = reviewData.exercises[id];
        if (name) links.append(link(`${siteBase}exercises/${id}/`, name));
      }
    }
    evidence.hidden = links.childElementCount === 0;
    $(sheet, '[data-public-note]').hidden = review;
  };

  const link = (href: string, text: string) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    li.append(a);
    return li;
  };

  // ------------------------------------------------------------ selection --
  const applySelection = (options: { from: string; focus?: boolean }) => {
    renderSheet();
    recenter.hidden = true;
    closeTools();
    const hash = selection
      ? `#${selection.part?.id ?? selection.muscle.id}`
      : '';
    if (location.hash !== hash) {
      history.replaceState(
        null,
        '',
        `${location.pathname}${location.search}${hash}`,
      );
    }
    body?.select(selection?.ids ?? []);
    if (selection) {
      const label = selection.part
        ? `${selection.muscle.name}, ${selection.part.partName}`
        : selection.muscle.name;
      announce(`Selected ${label}.`);
      if (options.focus !== false) focusCamera(selection.ids);
      if (options.from === 'search' || options.from === 'keyboard') {
        $(sheet, '.bx-sheet__title').focus({ preventScroll: true });
      }
    } else {
      announce('Selection cleared.');
      resetCamera();
    }
    stage?.invalidate();
  };

  const selectStructure = (
    id: string,
    options: { from: string; focus?: boolean },
  ) => {
    const structure = catalog.get(id);
    if (!structure) return;
    const muscle = muscleById.get(structure.muscleId)!;
    if (muscle.structureIds.length === 1) {
      selection = { ids: [id], muscle, part: null };
    } else {
      selection = { ids: [id], muscle, part: structure };
    }
    applySelection(options);
  };

  const selectMuscle = (
    id: string,
    options: { from: string; focus?: boolean },
  ) => {
    const muscle = muscleById.get(id);
    if (!muscle) return selectStructure(id, options);
    selection = { ids: [...muscle.structureIds], muscle, part: null };
    applySelection(options);
  };

  const clearSelection = () => {
    if (!selection) return;
    selection = null;
    applySelection({ from: 'clear' });
    canvas.focus({ preventScroll: true });
  };

  const step = (direction: 1 | -1) => {
    const list = catalog.muscles;
    const index = selection
      ? list.indexOf(selection.muscle)
      : direction > 0
        ? -1
        : 0;
    const next = list[(index + direction + list.length) % list.length]!;
    selectMuscle(next.id, { from: 'keyboard' });
  };

  // --------------------------------------------------------------- camera --
  /**
   * The part of the viewport the info sheet leaves free, as fractions of the
   * canvas, and the centre of that free area relative to the canvas centre.
   * Desktop: the sheet sits on the right. Phone: it rises from the bottom.
   */
  const freeArea = () => {
    const width = root.clientWidth;
    const height = root.clientHeight;
    const top = CHROME.top / height;
    const bottom = CHROME.bottom / height;
    if (!selection || sheet.hidden) {
      // Hero: clear the chrome; on wide screens leave the left third to the
      // headline so the composition is asymmetric, not a figure in a void.
      const left = width >= HEADLINE_MIN_WIDTH ? 0.34 : 0;
      return {
        w: 1 - left,
        h: 1 - top - bottom,
        dx: left / 2,
        dy: (bottom - top) / 2,
      };
    }
    const rect = sheet.getBoundingClientRect();
    if (width >= 721) {
      const covered = Math.min(0.6, (width - rect.left + 16) / width);
      return {
        w: 1 - covered,
        h: 1 - top - bottom,
        dx: -covered / 2,
        dy: (bottom - top) / 2,
      };
    }
    const covered = Math.min(0.7, (height - rect.top) / height);
    return { w: 1, h: 1 - covered - top, dx: 0, dy: (covered - top) / 2 };
  };

  const instant = () => reducedMotionQuery.matches;

  /**
   * Place the camera at `distance` from `target` and slide it (focal offset)
   * so the target lands in the centre of the free area.
   */
  const compose = (
    target: Vector3,
    distance: number,
    polar: number,
    azimuth: number,
    area: ReturnType<typeof freeArea>,
  ) => {
    if (!stage) return;
    const position = new Vector3()
      .setFromSphericalCoords(distance, polar, azimuth)
      .add(target);
    void stage.controls.setLookAt(
      position.x,
      position.y,
      position.z,
      target.x,
      target.y,
      target.z,
      !instant(),
    );
    const tanHalf = Math.tan((stage.camera.fov * Math.PI) / 360);
    const visibleHeight = 2 * distance * tanHalf;
    const visibleWidth = visibleHeight * stage.camera.aspect;
    // camera-controls' focal offset moves the view: +x shifts the subject
    // left, +y shifts it up.
    void stage.controls.setFocalOffset(
      -area.dx * visibleWidth,
      area.dy * visibleHeight,
      0,
      !instant(),
    );
  };

  const heroDistance = () => {
    if (!stage) return 4.6;
    const tanHalf = Math.tan((stage.camera.fov * Math.PI) / 360);
    const area = freeArea();
    const byHeight = 1.8 / 2 / tanHalf / area.h;
    const byWidth = 0.92 / 2 / (tanHalf * stage.camera.aspect * area.w);
    return Math.max(byHeight, byWidth);
  };

  const resetCamera = (options: { azimuth?: number } = {}) => {
    if (!stage) return;
    const azimuth = nearestAngle(
      stage.controls.azimuthAngle,
      options.azimuth ?? HERO.azimuth,
    );
    compose(BODY_TARGET, heroDistance(), HERO.polar, azimuth, freeArea());
  };

  const focusCamera = (ids: string[]) => {
    if (!stage || !body) return;
    const focus = body.focusOf(ids);
    if (!focus) return;
    const camera = stage.camera;
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    const area = freeArea();
    const radius = Math.max(focus.sphere.radius, 0.12);
    // Fit the sphere into the free area, whichever dimension is tighter.
    const fit = Math.min(area.h, camera.aspect * area.w);
    const distance = Math.min(6, Math.max(0.9, (radius * 1.1) / tanHalf / fit));
    let azimuth = stage.controls.azimuthAngle;
    if (focus.facing !== 0) {
      azimuth = nearestAngle(
        azimuth,
        focus.facing > 0 ? HERO.azimuth * 0.7 : Math.PI - HERO.azimuth * 0.7,
      );
    }
    // A slower, more cinematic ease for the move to an isolated muscle.
    if (!instant()) stage.controls.smoothTime = 0.42;
    compose(
      focus.sphere.center.clone(),
      distance,
      Math.PI / 2 - 0.06,
      azimuth,
      area,
    );
  };

  // --------------------------------------------------------------- layers --
  const trackGeometry = () => {
    const first = stops[0]!.getBoundingClientRect();
    const last = stops[stops.length - 1]!.getBoundingClientRect();
    const start = first.left + first.width / 2;
    const end = last.left + last.width / 2;
    return { start, end };
  };

  const renderLayerThumb = (value: number) => {
    const { start, end } = trackGeometry();
    const trackLeft = track.getBoundingClientRect().left;
    const x = start + ((end - start) * value) / 3 - trackLeft;
    const nearest = Math.round(value);
    const stopRect = stops[nearest]!.getBoundingClientRect();
    thumb.style.transform = `translateX(${x - stopRect.width / 2}px)`;
    thumb.style.width = `${stopRect.width}px`;
    stops.forEach((stop, index) =>
      stop.toggleAttribute('data-active', index === nearest),
    );
  };

  const setLayerStop = (
    index: number,
    options: { velocity?: number | undefined; announce?: boolean } = {},
  ) => {
    const clamped = Math.max(0, Math.min(3, index));
    body?.setLayer(clamped, { velocity: options.velocity });
    track.setAttribute('aria-valuenow', String(clamped));
    track.setAttribute('aria-valuetext', LAYER_TEXT[clamped]!);
    canvas.setAttribute(
      'aria-label',
      `Human body, ${LAYER_TEXT[clamped]!.toLowerCase()} layer. Use arrow keys to turn, plus and minus to zoom, 1 to 4 to change layer.`,
    );
    root.dataset.layer = LAYER_STOPS[clamped];
    if (clamped !== lastStop) {
      haptic();
      if (options.announce !== false) announce(`${LAYER_TEXT[clamped]}.`);
    }
    lastStop = clamped;
    if (!body) renderLayerThumb(clamped);
    stage?.invalidate();
  };

  let drag: {
    id: number;
    lastX: number;
    lastT: number;
    velocity: number;
  } | null = null;
  const rawValueAt = (clientX: number) => {
    const { start, end } = trackGeometry();
    return ((clientX - start) / (end - start)) * 3;
  };
  const valueAt = (clientX: number) =>
    Math.max(0, Math.min(3, rawValueAt(clientX)));
  /** Thumb position while dragging: rubber-bands past either end. */
  let thumbOverride: number | null = null;
  const rubberBand = (raw: number) => {
    const clamped = Math.max(0, Math.min(3, raw));
    const over = raw - clamped;
    return (
      clamped + Math.sign(over) * 0.28 * (1 - 1 / (1 + Math.abs(over) * 2.2))
    );
  };
  let pressX = 0;
  track.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    track.setPointerCapture(event.pointerId);
    pressX = event.clientX;
    drag = {
      id: event.pointerId,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
    };
    event.preventDefault();
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    // A press only becomes a scrub after a few pixels; a tap animates.
    if (root.dataset.scrubbing !== 'true') {
      if (Math.abs(event.clientX - pressX) < 5) return;
      root.dataset.scrubbing = 'true';
    }
    const dt = Math.max(1, event.timeStamp - drag.lastT) / 1000;
    const { start, end } = trackGeometry();
    const unitsPerPx = 3 / (end - start);
    const instantVelocity = ((event.clientX - drag.lastX) * unitsPerPx) / dt;
    drag.velocity = drag.velocity * 0.6 + instantVelocity * 0.4;
    drag.lastX = event.clientX;
    drag.lastT = event.timeStamp;
    body?.setLayer(valueAt(event.clientX), { immediate: true });
    thumbOverride = rubberBand(rawValueAt(event.clientX));
    renderLayerThumb(thumbOverride);
    stage?.invalidate();
  });
  const endDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const scrubbing = root.dataset.scrubbing === 'true';
    const value = valueAt(event.clientX);
    const resting = value + project(drag.velocity, 0.99);
    const velocity = drag.velocity;
    drag = null;
    thumbOverride = null;
    root.dataset.scrubbing = 'false';
    if (!scrubbing) {
      // A tap: animate to the stop under the finger.
      setLayerStop(Math.round(value));
      return;
    }
    setLayerStop(Math.round(Math.max(0, Math.min(3, resting))), {
      velocity: reducedMotionQuery.matches
        ? 0
        : Math.max(-6, Math.min(6, velocity)),
    });
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('keydown', (event) => {
    const current = lastStop;
    const map: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      Home: 0,
      End: 3,
    };
    if (event.key in map) {
      event.preventDefault();
      setLayerStop(map[event.key]!);
    }
  });

  // --------------------------------------------------------------- search --
  let activeOption: HTMLElement | null = null;
  const options = () => [
    ...results.querySelectorAll<HTMLElement>('[role="option"]'),
  ];
  const setActive = (option: HTMLElement | null) => {
    activeOption?.setAttribute('aria-selected', 'false');
    activeOption = option;
    if (option) {
      option.setAttribute('aria-selected', 'true');
      searchInput.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    } else {
      searchInput.removeAttribute('aria-activedescendant');
    }
  };
  const renderResults = () => {
    const query = searchInput.value;
    activeOption = null;
    searchInput.removeAttribute('aria-activedescendant');
    if (!query.trim()) {
      results.replaceChildren(
        ...staticResults.map((node) => node.cloneNode(true)),
      );
      emptyResults.hidden = true;
      return;
    }
    const found = searchStructures(query, 14);
    results.replaceChildren(
      ...found.map((structure) => {
        const option = document.createElement('div');
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.className = 'bx-option';
        option.id = `bx-result-${structure.id}`;
        option.dataset.structure = structure.id;
        const name = document.createElement('span');
        name.className = 'bx-option__name';
        name.textContent = structure.name;
        const meta = document.createElement('span');
        meta.className = 'bx-option__common';
        meta.textContent = `${structure.common} · ${structure.regionName}`;
        option.append(name, meta);
        return option;
      }),
    );
    emptyResults.hidden = found.length > 0;
    setActive(options()[0] ?? null);
  };
  const choose = (option: HTMLElement) => {
    const id = option.dataset.structure;
    searchDialog.close();
    if (!id) return;
    if (muscleById.has(id)) selectMuscle(id, { from: 'search' });
    else selectStructure(id, { from: 'search' });
  };
  const openSearch = () => {
    if (searchDialog.open) return;
    searchInput.value = '';
    renderResults();
    searchDialog.showModal();
    searchInput.focus();
  };
  searchInput.addEventListener('input', renderResults);
  searchInput.addEventListener('keydown', (event) => {
    const list = options();
    const index = activeOption ? list.indexOf(activeOption) : -1;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(list[Math.min(list.length - 1, index + 1)] ?? null);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(list[Math.max(0, index - 1)] ?? null);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeOption) choose(activeOption);
    }
  });
  results.addEventListener('click', (event) => {
    const option = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="option"]',
    );
    if (option) choose(option);
  });
  searchDialog.addEventListener('click', (event) => {
    if (event.target === searchDialog) searchDialog.close();
  });
  aboutDialog.addEventListener('click', (event) => {
    if (event.target === aboutDialog) aboutDialog.close();
  });

  // ----------------------------------------------------- view & sheet ----
  const toolsToggle = $(root, '.bx-viewtools__toggle');
  const recenter = $(root, '.bx-recenter');
  const closeTools = () => toolsToggle.setAttribute('aria-expanded', 'false');

  /**
   * Phone bottom sheet detents: "peek" shows the name, parts and key fact;
   * "full" shows everything. Drag the grabber or header; a flick projects to
   * the next detent, and a firm pull down past peek clears the selection.
   */
  const setSheetDetent = (detent: 'peek' | 'full') => {
    root.dataset.sheet = detent;
    sheet.style.removeProperty('--bx-sheet-drag');
    const grabber = $(sheet, '.bx-sheet__grabber');
    grabber.setAttribute('aria-expanded', String(detent === 'full'));
    grabber.setAttribute(
      'aria-label',
      detent === 'full' ? 'Show fewer details' : 'Show more details',
    );
  };
  let sheetDrag: {
    id: number;
    startY: number;
    lastY: number;
    lastT: number;
    v: number;
  } | null = null;
  const sheetHandle = (target: EventTarget | null) =>
    (target as HTMLElement).closest('.bx-sheet__grabber, .bx-sheet__header') &&
    !(target as HTMLElement).closest('.bx-sheet__close') &&
    root.clientWidth < 721;
  sheet.addEventListener('pointerdown', (event) => {
    if (!sheetHandle(event.target)) return;
    sheetDrag = {
      id: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastT: event.timeStamp,
      v: 0,
    };
  });
  sheet.addEventListener('pointermove', (event) => {
    if (!sheetDrag || event.pointerId !== sheetDrag.id) return;
    // Capture only once this is a drag, so taps still click the grabber.
    if (root.dataset.sheetDragging !== 'true') {
      if (Math.abs(event.clientY - sheetDrag.startY) < 6) return;
      sheet.setPointerCapture(event.pointerId);
      root.dataset.sheetDragging = 'true';
    }
    const dt = Math.max(1, event.timeStamp - sheetDrag.lastT);
    sheetDrag.v =
      sheetDrag.v * 0.6 + ((event.clientY - sheetDrag.lastY) / dt) * 0.4;
    sheetDrag.lastY = event.clientY;
    sheetDrag.lastT = event.timeStamp;
    let dy = event.clientY - sheetDrag.startY;
    // Rubber-band past the top detent.
    if (root.dataset.sheet === 'full' && dy < 0) dy *= 0.25;
    if (root.dataset.sheet !== 'full' && dy < -sheet.clientHeight)
      dy = -sheet.clientHeight;
    sheet.style.setProperty('--bx-sheet-drag', `${dy}px`);
  });
  const endSheetDrag = (event: PointerEvent) => {
    if (!sheetDrag || event.pointerId !== sheetDrag.id) return;
    const moved = event.clientY - sheetDrag.startY;
    const projected = moved + project(sheetDrag.v * 1000, 0.99);
    const wasDrag = Math.abs(moved) > 6;
    sheetDrag = null;
    root.dataset.sheetDragging = 'false';
    if (!wasDrag) {
      sheet.style.removeProperty('--bx-sheet-drag');
      return;
    }
    const full = root.dataset.sheet === 'full';
    if (!full && projected > 140) {
      sheet.style.removeProperty('--bx-sheet-drag');
      clearSelection();
    } else if (projected < -60) setSheetDetent('full');
    else if (projected > 60) setSheetDetent('peek');
    else setSheetDetent(full ? 'full' : 'peek');
    if (selection) focusCamera(selection.ids);
  };
  sheet.addEventListener('pointerup', endSheetDrag);
  sheet.addEventListener('pointercancel', endSheetDrag);
  setSheetDetent('peek');

  // -------------------------------------------------------------- actions --
  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-action]',
    );
    if (!button) {
      const quick = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-select]',
      );
      if (quick?.dataset.select)
        selectMuscle(quick.dataset.select, { from: 'pointer' });
      if (!(event.target as HTMLElement).closest('.bx-viewtools')) closeTools();
      return;
    }
    switch (button.dataset.action) {
      case 'search':
        openSearch();
        break;
      case 'about':
        aboutDialog.showModal();
        break;
      case 'clear':
        clearSelection();
        break;
      case 'prev':
        step(-1);
        break;
      case 'next':
        step(1);
        break;
      case 'turn-left':
        void stage?.controls.rotate(-Math.PI / 6, 0, !instant());
        break;
      case 'turn-right':
        void stage?.controls.rotate(Math.PI / 6, 0, !instant());
        break;
      case 'zoom-in':
        void stage?.controls.dolly(stage.controls.distance * 0.22, !instant());
        break;
      case 'zoom-out':
        void stage?.controls.dolly(-stage.controls.distance * 0.28, !instant());
        break;
      case 'reset':
        if (selection) focusCamera(selection.ids);
        else resetCamera();
        break;
      case 'toggle-tools': {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!expanded));
        break;
      }
      case 'sheet-toggle':
        setSheetDetent(root.dataset.sheet === 'full' ? 'peek' : 'full');
        break;
    }
    if (button.dataset.action === 'reset') recenter.hidden = true;
    else if (/^(turn|zoom)-/.test(button.dataset.action ?? '') && !selection) {
      recenter.hidden = false;
    }
    // Instant (reduced-motion) camera moves emit no update event of their own.
    stage?.invalidate();
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement;
    if (searchDialog.open || aboutDialog.open) return;
    const typing = target.closest(
      'input, textarea, select, [contenteditable="true"]',
    );
    if (typing || event.metaKey || event.ctrlKey || event.altKey) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
      return;
    }
    const onCanvas = target === canvas;
    switch (event.key) {
      case '/':
        event.preventDefault();
        openSearch();
        return;
      case 'Escape':
        if (toolsToggle.getAttribute('aria-expanded') === 'true') {
          closeTools();
          toolsToggle.focus();
          return;
        }
        if (selection) {
          event.preventDefault();
          clearSelection();
        }
        return;
      case '[':
        step(-1);
        return;
      case ']':
        step(1);
        return;
      case '1':
      case '2':
      case '3':
      case '4':
        if (target === track || onCanvas || target === document.body) {
          setLayerStop(Number(event.key) - 1);
        }
        return;
    }
    if (!onCanvas || !stage) return;
    const controls = stage.controls;
    const smooth = !instant();
    const handled: Record<string, () => void> = {
      ArrowLeft: () => void controls.rotate(-Math.PI / 9, 0, smooth),
      ArrowRight: () => void controls.rotate(Math.PI / 9, 0, smooth),
      ArrowUp: () => void controls.rotate(0, -Math.PI / 14, smooth),
      ArrowDown: () => void controls.rotate(0, Math.PI / 14, smooth),
      '+': () => void controls.dolly(controls.distance * 0.2, smooth),
      '=': () => void controls.dolly(controls.distance * 0.2, smooth),
      '-': () => void controls.dolly(-controls.distance * 0.25, smooth),
      '0': () => (selection ? focusCamera(selection.ids) : resetCamera()),
    };
    const action = handled[event.key];
    if (action) {
      event.preventDefault();
      action();
      stage.invalidate();
    }
  });

  // Deep link: /explore/#latissimus-dorsi selects on load.
  const selectFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    if (muscleById.has(id)) selectMuscle(id, { from: 'link' });
    else if (catalog.get(id)) selectStructure(id, { from: 'link' });
  };
  window.addEventListener('hashchange', selectFromHash);

  // ------------------------------------------------------------------ 3D --
  setLayerStop(1, { announce: false });
  selectFromHash();
  if (!webglAvailable()) {
    root.dataset.state = 'fallback';
    announce(
      'This browser cannot show the 3D body. Search still lists every muscle.',
    );
    return;
  }

  const coarse = window.matchMedia('(pointer: coarse)').matches;
  try {
    stage = new Stage(canvas, { maxPixelRatio: coarse ? 1.75 : 2 });
  } catch {
    root.dataset.state = 'fallback';
    announce(
      'This browser cannot show the 3D body. Search still lists every muscle.',
    );
    return;
  }
  const liveStage = stage;
  const model = new BodyModel({
    reducedMotion: reducedMotionQuery.matches,
    layerOf,
  });
  body = model;
  const applyMotionPreference = () => {
    const reduced = reducedMotionQuery.matches;
    model.setReducedMotion(reduced);
    liveStage.controls.smoothTime = reduced ? 0.04 : 0.28;
    liveStage.controls.draggingSmoothTime = reduced ? 0.01 : 0.09;
  };
  applyMotionPreference();
  reducedMotionQuery.addEventListener('change', applyMotionPreference);

  let thumbValue = -1;
  liveStage.addTicker((dt) => {
    const moving = model.tick(dt);
    if (
      thumbOverride === null &&
      Math.abs(model.layerValue - thumbValue) > 0.0005
    ) {
      thumbValue = model.layerValue;
      renderLayerThumb(thumbValue);
    }
    return moving;
  });
  window.addEventListener('resize', () => renderLayerThumb(model.layerValue));

  // Idle drift: a slow sway around the hero angle while nobody interacts.
  // Stops for good on the first interaction; never runs with reduced motion.
  let drifting = false;
  let driftTime = 0;
  let driftBase = HERO.azimuth;
  function startDrift() {
    if (instant() || selection || drifting || interacted) return;
    drifting = true;
    driftTime = 0;
    driftBase = liveStage.controls.azimuthAngle;
  }
  function stopDrift() {
    drifting = false;
  }
  liveStage.addTicker((dt) => {
    if (!drifting) return false;
    driftTime += dt;
    if (driftTime > 120) {
      stopDrift();
      return false;
    }
    // Ease in over the first seconds, then a 28 s sway of about ±10°.
    const ease = Math.min(1, driftTime / 4);
    const angle =
      driftBase + Math.sin((driftTime / 28) * Math.PI * 2) * 0.17 * ease;
    void liveStage.controls.rotateTo(
      angle,
      liveStage.controls.polarAngle,
      false,
    );
    return true;
  });
  liveStage.controls.addEventListener('controlstart', () => {
    liveStage.controls.smoothTime = instant() ? 0.04 : 0.28;
  });
  liveStage.controls.addEventListener('controlend', () => {
    if (!selection) recenter.hidden = false;
  });
  const noteInteraction = () => {
    interacted = true;
    stopDrift();
    liveStage.controls.smoothTime = instant() ? 0.04 : 0.28;
  };
  for (const type of [
    'pointerdown',
    'wheel',
    'keydown',
    'touchstart',
  ] as const) {
    root.addEventListener(type, noteInteraction, { passive: true });
  }

  // First frame is the hero framing itself, so the poster hands over to the
  // live canvas without a jump; motion then comes from the idle drift.
  {
    const distance = heroDistance();
    const area = freeArea();
    const start = new Vector3()
      .setFromSphericalCoords(distance, HERO.polar, HERO.azimuth)
      .add(BODY_TARGET);
    await liveStage.controls.setLookAt(
      start.x,
      start.y,
      start.z,
      BODY_TARGET.x,
      BODY_TARGET.y,
      BODY_TARGET.z,
      false,
    );
    const tanHalf = Math.tan((liveStage.camera.fov * Math.PI) / 360);
    const visibleHeight = 2 * distance * tanHalf;
    await liveStage.controls.setFocalOffset(
      -area.dx * visibleHeight * liveStage.camera.aspect,
      area.dy * visibleHeight,
      0,
      false,
    );
  }

  try {
    model.add(await liveStage.load(`${assetBase}models/body-core.glb`));
  } catch (error) {
    root.dataset.state = 'fallback';
    announce(
      'The 3D body could not be loaded. Search still lists every muscle.',
    );
    console.error(error);
    return;
  }
  model.setLayer(lastStop, { immediate: true });
  liveStage.renderNow();
  root.dataset.state = 'ready';
  announce(`Body loaded. ${LAYER_TEXT[lastStop]}.`);
  if (selection) applySelection({ from: 'load' });
  else startDrift();
  liveStage.invalidate();

  const loadDeep = async () => {
    try {
      model.add(await liveStage.load(`${assetBase}models/body-deep.glb`), {
        reveal: true,
      });
      root.dataset.deep = 'ready';
      if (selection) focusCamera(selection.ids);
      liveStage.invalidate();
    } catch (error) {
      console.error(error);
      root.dataset.deep = 'failed';
    }
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => void loadDeep(), { timeout: 1200 });
  } else {
    setTimeout(() => void loadDeep(), 300);
  }

  // ------------------------------------------------------------- picking --
  const ndc = new Vector2();
  const toNdc = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    return ndc;
  };
  let press: { x: number; y: number; t: number; id: number } | null = null;
  canvas.addEventListener('pointerdown', (event) => {
    press = {
      x: event.clientX,
      y: event.clientY,
      t: event.timeStamp,
      id: event.pointerId,
    };
    hoverLabel.hidden = true;
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!press || press.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    const held = event.timeStamp - press.t;
    press = null;
    if (moved > 7 || held > 650) return;
    const id = model.pick(toNdc(event), liveStage.camera);
    if (id) {
      if (selection?.ids.length === 1 && selection.ids[0] === id) return;
      haptic();
      selectStructure(id, { from: 'pointer' });
    } else if (selection) {
      clearSelection();
    }
  });

  if (finePointer) {
    let pending: PointerEvent | null = null;
    let lastPick = 0;
    const hoverFrame = () => {
      const event = pending;
      pending = null;
      if (!event) return;
      const now = performance.now();
      if (now - lastPick < 50) {
        pending = event;
        requestAnimationFrame(hoverFrame);
        return;
      }
      lastPick = now;
      const id = model.pick(toNdc(event), liveStage.camera);
      model.setHover(id);
      const structure = id ? catalog.get(id) : null;
      if (structure) {
        hoverLabel.textContent = structure.partName
          ? `${structure.muscleName} · ${structure.common}`
          : structure.name;
        hoverLabel.hidden = false;
        const rect = root.getBoundingClientRect();
        hoverLabel.style.transform = `translate(${event.clientX - rect.left + 14}px, ${event.clientY - rect.top + 16}px)`;
      } else {
        hoverLabel.hidden = true;
      }
      canvas.style.cursor = structure ? 'pointer' : '';
      liveStage.invalidate();
    };
    canvas.addEventListener('pointermove', (event) => {
      if (event.buttons !== 0 || event.pointerType !== 'mouse') return;
      if (!pending) requestAnimationFrame(hoverFrame);
      pending = event;
    });
    canvas.addEventListener('pointerleave', () => {
      pending = null;
      model.setHover(null);
      hoverLabel.hidden = true;
      liveStage.invalidate();
    });
  }

  // Debug and measurement hook for the headless harness (?perf).
  if (new URLSearchParams(location.search).has('perf')) {
    (window as unknown as { bxPerf: unknown }).bxPerf = {
      stage: liveStage,
      body: model,
      async measure(frames = 120) {
        // CPU time inside renderer.render(), plus frame-to-frame intervals
        // with a GPU sync (readPixels) so GPU work is included.
        const cpu: number[] = [];
        const interval: number[] = [];
        const gl = liveStage.renderer.getContext();
        const pixel = new Uint8Array(4);
        liveStage.frameListener = (ms) => {
          cpu.push(ms);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        };
        let last = performance.now();
        for (let i = 0; i < frames; i += 1) {
          void liveStage.controls.rotate((Math.PI * 2) / frames, 0, false);
          liveStage.invalidate();
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const now = performance.now();
          interval.push(now - last);
          last = now;
        }
        liveStage.frameListener = null;
        const stat = (values: number[]) => {
          const sorted = [...values].sort((a, b) => a - b);
          return {
            median: sorted[Math.floor(sorted.length / 2)],
            p95: sorted[Math.floor(sorted.length * 0.95)],
          };
        };
        return {
          frames,
          cpuRenderMs: stat(cpu),
          frameIntervalMs: stat(interval.slice(5)),
          drawCalls: liveStage.renderer.info.render.calls,
          triangles: liveStage.renderer.info.render.triangles,
          pixelRatio: liveStage.renderer.getPixelRatio(),
        };
      },
      selectStructure: (id: string) => selectStructure(id, { from: 'debug' }),
      selectMuscle: (id: string) => selectMuscle(id, { from: 'debug' }),
      setLayer: (index: number) => setLayerStop(index),
      /** Render one frame and return it as a WebP data URL (poster capture). */
      poster(quality = 0.86) {
        liveStage.renderNow();
        return canvas.toDataURL('image/webp', quality);
      },
    };
  }
}

/** The angle equivalent to `target` closest to `current` (no 360° spins). */
function nearestAngle(current: number, target: number): number {
  const turn = Math.PI * 2;
  return target + Math.round((current - target) / turn) * turn;
}
