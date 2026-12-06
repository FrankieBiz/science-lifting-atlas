import { catalog } from './catalog';
import tourNotes from './data/tour-notes.json';

/**
 * Guided tour for presenting the explorer (projector, clicker, keyboard).
 *
 * Each step is a camera, a layer and a set of highlighted muscles. Captions
 * are built only from catalog facts (names, layer); a step may also show a
 * public note keyed by its id in `data/tour-notes.json`. That file is the
 * hook for reviewed editorial text: a missing note shows nothing at all,
 * never a placeholder.
 */
export interface TourStep {
  id: string;
  title: string;
  /** 0 skin, 1 superficial, 2 deep, 3 skeleton. */
  layer: 0 | 1 | 2 | 3;
  /** Muscle or part ids from the catalog to highlight. */
  select: string[];
  /** Camera azimuth around the body (radians, 0 = front, π = back). */
  azimuth: number;
  /** Camera polar angle (π/2 = level). */
  polar?: number;
  /** Extra framing room around the highlighted muscles (1 = tight). */
  padding?: number;
}

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'superficial-front',
    title: 'Superficial muscles',
    layer: 1,
    select: [],
    azimuth: 0.36,
  },
  {
    id: 'superficial-back',
    title: 'Superficial back',
    layer: 1,
    select: [
      'trapezius',
      'latissimus-dorsi',
      'deltoid',
      'infraspinatus',
      'teres-major',
      'teres-minor',
    ],
    azimuth: Math.PI - 0.32,
    padding: 1.18,
  },
  {
    id: 'rotator-cuff',
    title: 'Rotator cuff',
    layer: 1,
    select: ['supraspinatus', 'infraspinatus', 'teres-minor', 'subscapularis'],
    azimuth: Math.PI - 0.62,
    polar: Math.PI / 2 - 0.16,
    padding: 1.28,
  },
  {
    id: 'upper-push',
    title: 'Upper\u2011body push',
    layer: 1,
    select: ['pectoralis-major', 'deltoid-clavicular', 'triceps-brachii'],
    azimuth: 0.52,
    padding: 1.2,
  },
  {
    id: 'upper-pull',
    title: 'Upper\u2011body pull',
    layer: 1,
    select: [
      'latissimus-dorsi',
      'teres-major',
      'rhomboids',
      'trapezius-transverse',
      'deltoid-spinal',
      'biceps-brachii',
      'brachialis',
    ],
    azimuth: Math.PI - 0.42,
    padding: 1.15,
  },
  {
    id: 'core',
    title: 'Abdominal wall',
    layer: 1,
    select: [
      'rectus-abdominis',
      'external-oblique',
      'internal-oblique',
      'transversus-abdominis',
    ],
    azimuth: 0.48,
    padding: 1.45,
  },
  {
    id: 'lower-push',
    title: 'Lower\u2011body push',
    layer: 1,
    select: ['quadriceps', 'gluteus-maximus', 'adductor-magnus'],
    azimuth: 1.05,
    padding: 1.0,
  },
  {
    id: 'hip-hinge',
    title: 'Hip hinge',
    layer: 1,
    select: [
      'gluteus-maximus',
      'biceps-femoris',
      'semitendinosus',
      'semimembranosus',
      'erector-spinae',
      'adductor-magnus',
    ],
    azimuth: Math.PI - 0.5,
    padding: 0.95,
  },
  {
    id: 'deep-back',
    title: 'Deep muscles',
    layer: 2,
    select: [],
    azimuth: Math.PI - 0.4,
  },
  {
    id: 'skeleton',
    title: 'Skeleton',
    layer: 3,
    select: [],
    azimuth: 0.4,
  },
];

const LAYER_LABEL = ['Skin', 'Superficial layer', 'Deep layer', 'Skeleton'];

export interface TourCaption {
  index: number;
  total: number;
  kicker: string;
  title: string;
  /** Names of the highlighted muscles, in step order. */
  names: string[];
  /** Reviewed public note for this step, or null (render nothing). */
  note: string | null;
}

const notes = tourNotes as { steps?: Record<string, string> };

/** Structure ids to isolate for a step (muscle ids expand to their parts). */
export function tourStructureIds(step: TourStep): string[] {
  const ids: string[] = [];
  for (const id of step.select) {
    const muscle = catalog.muscles.find((m) => m.id === id);
    if (muscle) ids.push(...muscle.structureIds);
    else if (catalog.get(id)) ids.push(id);
  }
  return [...new Set(ids)];
}

export function tourCaption(index: number): TourCaption {
  const step = TOUR_STEPS[index]!;
  const names = step.select.map((id) => {
    const muscle = catalog.muscles.find((m) => m.id === id);
    if (muscle) return muscle.name;
    const structure = catalog.get(id);
    return structure ? structure.name : id;
  });
  const note = notes.steps?.[step.id]?.trim();
  return {
    index,
    total: TOUR_STEPS.length,
    kicker: LAYER_LABEL[step.layer]!,
    title: step.title,
    names,
    note: note ? note : null,
  };
}
