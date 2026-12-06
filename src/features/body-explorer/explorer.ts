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
import {
  correctionUrl,
  factsFor,
  liftsFor,
  parseEvidence,
  renderFacts,
  renderLift,
  ROLE_LABELS,
} from './evidence';
import { project } from './engine/spring';
import { Stage } from './engine/stage';
import { TOUR_STEPS, tourCaption, tourStructureIds } from './tour';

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
/** Below this width the inspector is a bottom sheet, not a side panel. */
const SIDE_PANEL_MIN_WIDTH = 1024;
const BODY_TARGET = new Vector3(0, 0.9, 0);
/** Intro: skin peels to muscle once per session (under 3 s, skippable). */
const INTRO = { delay: 0.28, sweep: 1.75 };
const INTRO_KEY = 'bx-intro-seen';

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
  const aboutDialog = $(root, '.bx-about:not(.bx-lens)') as HTMLDialogElement;
  const lensDialog = $(root, '.bx-lens') as HTMLDialogElement;
  const evidenceData = parseEvidence(root.dataset.evidence);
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
  /** Guided tour state; null outside presentation mode. */
  let tour: { index: number } | null = null;
  const params = new URLSearchParams(location.search);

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
    const anatomy = $(sheet, '.bx-anatomy');
    const shownId = part ? part.id : muscle.id;
    const rows = evidenceData ? factsFor(evidenceData, shownId, muscle.id) : [];
    anatomy.hidden = rows.length === 0;
    if (evidenceData && rows.length) {
      renderFacts($(anatomy, '.bx-anatomy__facts'), evidenceData, rows);
    }
    const ta2Term = part ? (part.ta2 ?? part.muscleTa2) : first.muscleTa2;
    if (ta2Term?.term.startsWith('(')) {
      fact(
        'Note',
        'TA2 lists this part in parentheses: it is not present in everyone.',
      );
    }

    const liftsSection = $(sheet, '.bx-lifts');
    const liftList = $(liftsSection, '.bx-lifts__list');
    liftList.replaceChildren();
    const lifts = evidenceData
      ? liftsFor(
          evidenceData,
          part ? [part.id, muscle.id] : [muscle.id, ...muscle.structureIds],
        )
      : [];
    for (const { lift, item } of lifts) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bx-lifts__open';
      button.dataset.action = 'lens';
      button.dataset.lift = lift.id;
      button.textContent = `${lift.name} · ${ROLE_LABELS[item.role].replace(/s$/, '').toLowerCase()}`;
      li.append(button);
      liftList.append(li);
    }
    liftsSection.hidden = lifts.length === 0;

    const reportLink = $(sheet, '.bx-report__link') as HTMLAnchorElement;
    reportLink.href = correctionUrl(
      shownId,
      part ? `${muscle.name} · ${part.partName}` : muscle.name,
    );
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
    setMoved(false);
    closeTools();
    hideHover();
    syncInert();
    // Never isolate something the current layer hides: move to the nearest
    // layer at which every selected structure is drawn.
    if (selection) {
      const layers = new Set(
        selection.ids.map((id) => catalog.get(id)?.layer ?? 'superficial'),
      );
      const needsDeep = !layers.has('superficial');
      if (lastStop === 0 || (lastStop === 2 && !needsDeep)) {
        setLayerStop(1, { announce: false });
      } else if (lastStop === 3) {
        setLayerStop(needsDeep ? 2 : 1, { announce: false });
      }
    }
    layoutSheet(false);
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
    if (tour) {
      // Presentation: chrome is hidden. Wide screens keep the left third for
      // the caption; narrow ones keep the caption's band at the bottom.
      const margin = 0.05;
      if (tourWide()) {
        const left = 0.36;
        return {
          w: 1 - left,
          h: 1 - margin * 2,
          dx: left / 2,
          dy: 0,
        };
      }
      const caption = $(root, '.bx-tour__caption').offsetHeight + 40;
      const covered = Math.min(0.45, caption / height);
      return {
        w: 1,
        h: 1 - covered - margin,
        dx: 0,
        dy: (covered - margin) / 2,
      };
    }
    // Below the headline breakpoint the onboarding chips sit under the top
    // bar until something is selected.
    const onboarding = width < HEADLINE_MIN_WIDTH && !selection ? 52 : 0;
    const top = (CHROME.top + onboarding) / height;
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
    if (width >= SIDE_PANEL_MIN_WIDTH) {
      const rect = sheet.getBoundingClientRect();
      const covered = Math.min(0.6, (width - rect.left + 16) / width);
      return {
        w: 1 - covered,
        h: 1 - top - bottom,
        dx: -covered / 2,
        dy: (bottom - top) / 2,
      };
    }
    // Bottom sheet: use the detent's resting height (state, not the rect,
    // which is mid-transition when this runs).
    const covered = Math.min(0.7, sheetVisibleHeight() / height);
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
    // Fit the sphere into the free area, whichever dimension is tighter,
    // with enough room that neighbouring anatomy orients the eye.
    const fit = Math.min(area.h, camera.aspect * area.w);
    const distance = Math.min(
      6,
      Math.max(1.0, (radius * 1.32) / tanHalf / fit),
    );
    let azimuth = stage.controls.azimuthAngle;
    const preferred = selection?.part
      ? null
      : (selection?.muscle.azimuth ?? null);
    if (focus.facing !== 0 && preferred === null) {
      azimuth = nearestAngle(
        azimuth,
        focus.facing > 0 ? HERO.azimuth * 0.7 : Math.PI - HERO.azimuth * 0.7,
      );
    } else if (preferred !== null) {
      azimuth = nearestAngle(azimuth, preferred);
    } else if (selection?.part && selection.muscle.azimuth !== null) {
      azimuth = nearestAngle(azimuth, selection.muscle.azimuth);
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

  // ----------------------------------------------------------------- tour --
  const tourEl = $(root, '.bx-tour');
  const tourWide = () =>
    root.clientWidth >= 900 && root.clientWidth / root.clientHeight >= 1.15;
  let idleTimer = 0;
  const wakeTour = () => {
    if (!tour) return;
    root.dataset.tourIdle = 'false';
    window.clearTimeout(idleTimer);
    // Coarse pointers (phones, tablets) keep their controls visible.
    if (finePointer) {
      idleTimer = window.setTimeout(() => {
        if (tour) root.dataset.tourIdle = 'true';
      }, 2600);
    }
  };

  const renderTourCaption = (index: number) => {
    const caption = tourCaption(index);
    $(tourEl, '.bx-tour__count').textContent =
      `${String(index + 1).padStart(2, '0')} / ${String(caption.total).padStart(2, '0')}`;
    $(tourEl, '.bx-tour__kicker').textContent = caption.kicker;
    $(tourEl, '.bx-tour__title').textContent = caption.title;
    const names = $(tourEl, '.bx-tour__names');
    names.replaceChildren(
      ...caption.names.map((name) => {
        const li = document.createElement('li');
        li.textContent = name;
        return li;
      }),
    );
    names.hidden = caption.names.length === 0;
    const note = $(tourEl, '.bx-tour__note');
    note.textContent = caption.note ?? '';
    note.hidden = !caption.note;
    const progress = $(tourEl, '.bx-tour__progress');
    progress.style.setProperty(
      '--bx-tour-progress',
      String((index + 1) / caption.total),
    );
    ($(tourEl, '[data-action="tour-prev"]') as HTMLButtonElement).disabled =
      index === 0;
    ($(tourEl, '[data-action="tour-next"]') as HTMLButtonElement).disabled =
      index === caption.total - 1;
    // Replay the caption entrance on every step.
    const card = $(tourEl, '.bx-tour__caption');
    card.classList.remove('is-entering');
    void card.offsetWidth;
    card.classList.add('is-entering');
  };

  /** Frame the current tour step: its muscles, or the whole body. */
  const frameTourStep = () => {
    if (!tour || !stage) return;
    const step = TOUR_STEPS[tour.index]!;
    const ids = tourStructureIds(step);
    const polar = step.polar ?? HERO.polar;
    const azimuth = nearestAngle(stage.controls.azimuthAngle, step.azimuth);
    if (!instant()) stage.controls.smoothTime = 0.7;
    const focus = ids.length > 0 ? body?.focusOf(ids) : null;
    if (!focus) {
      compose(BODY_TARGET, heroDistance(), polar, azimuth, freeArea());
      return;
    }
    const area = freeArea();
    const tanHalf = Math.tan((stage.camera.fov * Math.PI) / 360);
    const fit = Math.min(area.h, stage.camera.aspect * area.w);
    const radius = Math.max(focus.sphere.radius, 0.12);
    const distance = Math.min(
      6,
      Math.max(1.0, (radius * (step.padding ?? 1.2)) / tanHalf / fit),
    );
    compose(focus.sphere.center.clone(), distance, polar, azimuth, area);
  };

  const goToStep = (index: number) => {
    if (!tour) return;
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, index));
    tour.index = clamped;
    const step = TOUR_STEPS[clamped]!;
    renderTourCaption(clamped);
    void loadDeepNow?.();
    setLayerStop(step.layer, { announce: false });
    body?.select(tourStructureIds(step));
    frameTourStep();
    announce(`Step ${clamped + 1} of ${TOUR_STEPS.length}: ${step.title}.`);
    const url = new URL(location.href);
    url.searchParams.set('tour', String(clamped + 1));
    url.hash = '';
    history.replaceState(null, '', url);
    wakeTour();
    stage?.invalidate();
  };

  const startTour = (index = 0) => {
    if (tour) return goToStep(index);
    skipIntro?.();
    if (selection) {
      selection = null;
      renderSheet();
      syncInert();
    }
    closeTools();
    hideHover();
    tour = { index };
    root.dataset.tour = 'on';
    tourEl.hidden = false;
    syncInert();
    goToStep(index);
    $(tourEl, '.bx-tour__title').focus({ preventScroll: true });
  };

  const exitTour = () => {
    if (!tour) return;
    tour = null;
    window.clearTimeout(idleTimer);
    root.dataset.tour = 'off';
    root.dataset.tourIdle = 'false';
    root.dataset.blackout = 'false';
    tourEl.hidden = true;
    syncInert();
    body?.select([]);
    setLayerStop(1, { announce: false });
    resetCamera();
    const url = new URL(location.href);
    url.searchParams.delete('tour');
    history.replaceState(null, '', url);
    announce('Tour ended.');
    $(root, '[data-action="tour"]').focus({ preventScroll: true });
    stage?.invalidate();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  };

  // Set once the 3D stage exists (the tour still works without it).
  let loadDeepNow: (() => Promise<void>) | null = null;
  let skipIntro: (() => void) | null = null;

  // --------------------------------------------------------------- layers --
  /** Stop centres and widths in the track's padding-box coordinates. */
  const stopGeometry = () =>
    stops.map((stop) => ({
      center: stop.offsetLeft + stop.offsetWidth / 2,
      width: stop.offsetWidth,
    }));

  /**
   * Piecewise-linear between the real stop centres (the labels differ in
   * width), so the pill lands exactly on each label and its width morphs
   * continuously between neighbours instead of jumping at .5.
   */
  const renderLayerThumb = (value: number) => {
    const geometry = stopGeometry();
    const i = Math.max(0, Math.min(2, Math.floor(value)));
    const t = value - i;
    const a = geometry[i]!;
    const b = geometry[i + 1]!;
    const center = a.center + (b.center - a.center) * t;
    const width = Math.max(
      24,
      a.width + (b.width - a.width) * Math.max(0, Math.min(1, t)),
    );
    thumb.style.transform = `translateX(${center - width / 2}px)`;
    thumb.style.width = `${width}px`;
    const nearest = Math.max(0, Math.min(3, Math.round(value)));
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
    if (clamped !== lastStop && options.announce !== false) {
      haptic();
      announce(`${LAYER_TEXT[clamped]}.`);
    }
    // A hover label for a muscle that is about to disappear would go stale.
    hoverLabel.hidden = true;
    body?.setHover(null);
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
    const geometry = stopGeometry();
    const x = clientX - track.getBoundingClientRect().left - track.clientLeft;
    for (let i = 0; i < 3; i += 1) {
      const a = geometry[i]!.center;
      const b = geometry[i + 1]!.center;
      if (x <= b || i === 2) return i + (x - a) / (b - a);
    }
    return 3;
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
    const instantVelocity =
      (rawValueAt(event.clientX) - rawValueAt(drag.lastX)) / dt;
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

  // ------------------------------------------------------ movement lens --
  const lensBody = $(lensDialog, '.bx-lens__body');
  const nameOf = (id: string) => {
    const muscle = muscleById.get(id);
    if (muscle) return muscle.name;
    return catalog.get(id)?.name ?? id;
  };
  const showLift = (id: string | undefined) => {
    if (!evidenceData) return;
    const lift =
      evidenceData.lifts.find((entry) => entry.id === id) ??
      evidenceData.lifts[0];
    if (!lift) return;
    for (const chip of lensDialog.querySelectorAll<HTMLElement>(
      '[data-lift]',
    )) {
      chip.setAttribute('aria-pressed', String(chip.dataset.lift === lift.id));
    }
    renderLift(lensBody, evidenceData, lift, nameOf);
  };
  const openLens = (id?: string) => {
    showLift(id);
    if (!lensDialog.open) lensDialog.showModal();
  };
  lensDialog.addEventListener('click', (event) => {
    if (event.target === lensDialog) {
      lensDialog.close();
      return;
    }
    const target = event.target as HTMLElement;
    const chip = target.closest<HTMLElement>('[data-lift]');
    if (chip && !chip.dataset.action) {
      showLift(chip.dataset.lift);
      return;
    }
    const pick = target.closest<HTMLElement>('[data-select]');
    if (pick?.dataset.select) {
      lensDialog.close();
      selectMuscle(pick.dataset.select, { from: 'pointer' });
      event.stopPropagation();
    }
  });

  // ----------------------------------------------------- view & sheet ----
  const toolsToggle = $(root, '.bx-viewtools__toggle');
  const recenter = $(root, '.bx-recenter');
  const hero = $(root, '.bx-hero');
  /** The camera left the hero framing: offer a reset, protect the headline. */
  function setMoved(moved: boolean): void {
    recenter.hidden = !moved;
    root.dataset.moved = String(moved);
  }
  const viewtools = $(root, '.bx-viewtools');
  /** Hidden controls leave the tab order and the accessibility tree. */
  const syncInert = () => {
    const selected = Boolean(selection);
    const presenting = Boolean(tour);
    hero.inert = selected || presenting;
    viewtools.inert =
      presenting || (selected && root.clientWidth < SIDE_PANEL_MIN_WIDTH);
    for (const element of [
      $(root, '.bx-topbar'),
      $(root, '.bx-layers'),
      sheet,
    ]) {
      element.inert = presenting;
    }
  };
  const hideHover = () => {
    hoverLabel.hidden = true;
    body?.setHover(null);
  };
  const closeTools = () => toolsToggle.setAttribute('aria-expanded', 'false');

  /**
   * Phone bottom sheet detents: "peek" shows the name, parts and key fact;
   * "full" shows everything. Drag the grabber or header; a flick projects to
   * the next detent, and a firm pull down past peek clears the selection.
   */
  /** Height of the sheet's peek detent: grabber, title block and parts. */
  const peekHeight = () => {
    const grabber = $(sheet, '.bx-sheet__grabber').offsetHeight;
    const header = $(sheet, '.bx-sheet__header').offsetHeight;
    const parts = $(sheet, '.bx-parts');
    const partsHeight = parts.hidden ? 0 : parts.offsetHeight + 12;
    // The layer control floats over the sheet's bottom padding.
    const reserved = parseFloat(getComputedStyle(sheet).paddingBottom) || 0;
    return grabber + header + partsHeight + 12 + reserved;
  };
  /** Visible sheet height at rest for the current detent (bottom mode). */
  function sheetVisibleHeight(): number {
    if (sheet.hidden) return 0;
    const full = sheet.offsetHeight;
    return root.dataset.sheet === 'full' ? full : Math.min(full, peekHeight());
  }
  /** Re-lay out the sheet for its detent and re-frame the camera to match. */
  const layoutSheet = (refocus: boolean) => {
    if (sheet.hidden || root.clientWidth >= SIDE_PANEL_MIN_WIDTH) {
      sheet.style.removeProperty('--bx-sheet-offset');
    } else {
      const offset = Math.max(0, sheet.offsetHeight - sheetVisibleHeight());
      sheet.style.setProperty('--bx-sheet-offset', `${offset}px`);
      // Only offer a second detent when there is more to show.
      $(sheet, '.bx-sheet__grabber').hidden =
        sheet.offsetHeight - peekHeight() < 24;
    }
    if (refocus && selection) focusCamera(selection.ids);
  };
  const setSheetDetent = (detent: 'peek' | 'full', refocus = true) => {
    root.dataset.sheet = detent;
    sheet.style.removeProperty('--bx-sheet-drag');
    const grabber = $(sheet, '.bx-sheet__grabber');
    grabber.setAttribute('aria-expanded', String(detent === 'full'));
    grabber.setAttribute(
      'aria-label',
      detent === 'full' ? 'Show fewer details' : 'Show more details',
    );
    layoutSheet(refocus);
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
    root.clientWidth < SIDE_PANEL_MIN_WIDTH;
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
  };
  sheet.addEventListener('pointerup', endSheetDrag);
  sheet.addEventListener('pointercancel', endSheetDrag);
  setSheetDetent('peek', false);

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
      case 'lens':
        openLens(button.dataset.lift);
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
      case 'tour':
        startTour(0);
        break;
      case 'tour-next':
        goToStep((tour?.index ?? 0) + 1);
        break;
      case 'tour-prev':
        goToStep((tour?.index ?? 0) - 1);
        break;
      case 'tour-exit':
        exitTour();
        break;
      case 'tour-fullscreen':
        toggleFullscreen();
        break;
    }
    if (button.dataset.action === 'reset') setMoved(false);
    else if (/^(turn|zoom)-/.test(button.dataset.action ?? '') && !selection) {
      setMoved(true);
    }
    // Instant (reduced-motion) camera moves emit no update event of their own.
    stage?.invalidate();
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement;
    if (searchDialog.open || aboutDialog.open || lensDialog.open) return;
    if (tour && !event.metaKey && !event.ctrlKey && !event.altKey) {
      // Presentation remotes send arrows, Page Up/Down, or "." / "b" to blank.
      const onButton = target.closest('button') && event.key === 'Enter';
      const tourKeys: Record<string, () => void> = {
        ArrowRight: () => goToStep(tour!.index + 1),
        ArrowDown: () => goToStep(tour!.index + 1),
        PageDown: () => goToStep(tour!.index + 1),
        ' ': () => goToStep(tour!.index + 1),
        Enter: () => goToStep(tour!.index + 1),
        ArrowLeft: () => goToStep(tour!.index - 1),
        ArrowUp: () => goToStep(tour!.index - 1),
        PageUp: () => goToStep(tour!.index - 1),
        Backspace: () => goToStep(tour!.index - 1),
        Home: () => goToStep(0),
        End: () => goToStep(TOUR_STEPS.length - 1),
        Escape: () => exitTour(),
        r: () => frameTourStep(),
        R: () => frameTourStep(),
        f: () => toggleFullscreen(),
        F: () => toggleFullscreen(),
        b: () => {
          root.dataset.blackout =
            root.dataset.blackout === 'true' ? 'false' : 'true';
        },
        '.': () => {
          root.dataset.blackout =
            root.dataset.blackout === 'true' ? 'false' : 'true';
        },
      };
      const run = onButton ? undefined : tourKeys[event.key];
      if (run) {
        event.preventDefault();
        if (root.dataset.blackout === 'true' && !/^[b.]$/.test(event.key)) {
          root.dataset.blackout = 'false';
        }
        run();
        stage?.invalidate();
      }
      wakeTour();
      return;
    }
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
      case 't':
      case 'T':
        event.preventDefault();
        startTour(0);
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

  root.addEventListener('pointermove', wakeTour, { passive: true });
  root.addEventListener('pointerdown', wakeTour, { passive: true });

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
  const tourParam = params.get('tour');
  if (tourParam !== null) startTour(Math.max(0, (Number(tourParam) || 1) - 1));
  else selectFromHash();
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
  // The contact shadow follows the visible anatomy: recomputed once the
  // layer settles on a stop, or when meshes stream in.
  let shadowStop = -1;
  const refreshShadow = () => {
    shadowStop = -1;
    liveStage.invalidate();
  };
  liveStage.addTicker((dt) => {
    const moving = model.tick(dt);
    const value = model.layerValue;
    const stop = Math.round(value);
    if (Math.abs(value - stop) < 0.002 && stop !== shadowStop) {
      shadowStop = stop;
      liveStage.updateContactShadow();
    }
    if (
      thumbOverride === null &&
      Math.abs(model.layerValue - thumbValue) > 0.0005
    ) {
      thumbValue = model.layerValue;
      renderLayerThumb(thumbValue);
    }
    return moving;
  });
  window.addEventListener('resize', () => {
    renderLayerThumb(model.layerValue);
    syncInert();
    layoutSheet(false);
    if (tour) frameTourStep();
  });

  liveStage.controls.addEventListener('controlstart', () => {
    liveStage.controls.smoothTime = instant() ? 0.04 : 0.28;
  });
  liveStage.controls.addEventListener('controlend', () => {
    if (!selection) setMoved(true);
  });
  // A static specimen: no idle motion. Any interaction restores the normal
  // orbit smoothing after a slower isolate ease.
  const noteInteraction = () => {
    root.dataset.interacted = 'true';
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
  // live canvas without a jump.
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
  // Intro: once per session, when nothing else was asked for, the skin
  // peels away top to bottom, a section plane sweeping down (under 3 s).
  // Any input finishes it at once; reduced motion never plays it.
  let introSeen = true;
  try {
    introSeen = sessionStorage.getItem(INTRO_KEY) === 'true';
    sessionStorage.setItem(INTRO_KEY, 'true');
  } catch {
    // Storage unavailable: play it.
    introSeen = false;
  }
  const playIntro =
    !introSeen &&
    !instant() &&
    !tour &&
    !selection &&
    !params.has('static') &&
    !params.has('perf');
  model.setLayer(playIntro ? 0 : lastStop, { immediate: true });
  liveStage.renderNow();
  root.dataset.state = 'ready';
  announce(`Body loaded. ${LAYER_TEXT[lastStop]}.`);
  if (selection) applySelection({ from: 'load' });
  const presenting = tour as { index: number } | null;
  if (presenting) goToStep(presenting.index);
  if (playIntro) {
    root.dataset.intro = 'playing';
    // The camera holds the hero framing (it matches the skin poster); only
    // the anatomy moves.
    // Wall-clock, not frame deltas: a slow GPU drops frames instead of
    // stretching the intro.
    const started = performance.now();
    let done = false;
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const removeIntro = liveStage.addTicker(() => {
      if (done) return false;
      const elapsed = (performance.now() - started) / 1000;
      const t = Math.min(1, Math.max(0, (elapsed - INTRO.delay) / INTRO.sweep));
      model.setLayer(ease(t), { immediate: true });
      if (t >= 1) finish();
      return !done;
    });
    const finish = () => {
      if (done) return;
      done = true;
      removeIntro();
      root.dataset.intro = 'done';
      // Hand over to the spring: whatever stop was chosen meanwhile wins.
      model.setLayer(lastStop);
      liveStage.controls.smoothTime = instant() ? 0.04 : 0.28;
      liveStage.invalidate();
    };
    skipIntro = finish;
    for (const type of [
      'pointerdown',
      'wheel',
      'keydown',
      'touchstart',
    ] as const) {
      // Capture on window: key presses on <body> never reach the root.
      window.addEventListener(type, finish, {
        once: true,
        passive: true,
        capture: true,
      });
    }
  }
  liveStage.invalidate();

  const loadDeep = async () => {
    try {
      model.add(await liveStage.load(`${assetBase}models/body-deep.glb`), {
        reveal: true,
      });
      root.dataset.deep = 'ready';
      refreshShadow();
      if (tour) {
        body?.select(tourStructureIds(TOUR_STEPS[tour.index]!));
        frameTourStep();
      } else if (selection) focusCamera(selection.ids);
      liveStage.invalidate();
    } catch (error) {
      console.error(error);
      root.dataset.deep = 'failed';
    }
  };
  let deepRequested: Promise<void> | null = null;
  loadDeepNow = () => (deepRequested ??= loadDeep());
  if (tour) void loadDeepNow();
  else if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => void loadDeepNow?.(), { timeout: 1200 });
  } else {
    setTimeout(() => void loadDeepNow?.(), 300);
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
    if (moved > 7 || held > 650 || tour) return;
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
      const id = tour ? null : model.pick(toNdc(event), liveStage.camera);
      model.setHover(id);
      const structure = id ? catalog.get(id) : null;
      if (structure) {
        hoverLabel.textContent = structure.partName
          ? `${structure.muscleName} · ${structure.common}`
          : structure.name;
        hoverLabel.hidden = false;
        const rect = root.getBoundingClientRect();
        const x = Math.min(
          event.clientX - rect.left + 14,
          rect.width - hoverLabel.offsetWidth - 12,
        );
        const y = Math.min(
          event.clientY - rect.top + 16,
          rect.height - hoverLabel.offsetHeight - 12,
        );
        hoverLabel.style.transform = `translate(${x}px, ${y}px)`;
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
      startTour: (index = 0) => startTour(index),
      /** Render one frame and return it as a WebP data URL (poster capture). */
      poster(quality = 0.86) {
        // No floor in the poster: its edges would show as a seam where the
        // image meets the CSS stage. The poster shows the skin, the first
        // frame of the intro.
        liveStage.lights.contact.visible = false;
        liveStage.contactShadow.mesh.visible = false;
        model.setLayer(0, { immediate: true });
        liveStage.renderNow();
        const url = canvas.toDataURL('image/webp', quality);
        model.setLayer(lastStop, { immediate: true });
        liveStage.lights.contact.visible = true;
        liveStage.contactShadow.mesh.visible = true;
        liveStage.renderNow();
        return url;
      },
    };
  }
}

/** The angle equivalent to `target` closest to `current` (no 360° spins). */
function nearestAngle(current: number, target: number): number {
  const turn = Math.PI * 2;
  return target + Math.round((current - target) / turn) * turn;
}
