import { prototypePreviewEnabled } from './sbla012';

/**
 * Routes whose content rests on reviewed-but-unpublished claims or on
 * editorial science prose that has not passed the evidence pipeline. They are
 * built only inside the explicit local owner-review prototype
 * (`SBLA_012_PROTOTYPE=local-owner-review`), never in a normal or CI build.
 */
export const PROTOTYPE_ROUTES = [
  {
    pattern: '/anatomy',
    entrypoint: 'src/prototype-pages/anatomy/index.astro',
  },
  {
    pattern: '/compare',
    entrypoint: 'src/prototype-pages/compare/index.astro',
  },
  {
    pattern: '/exercises',
    entrypoint: 'src/prototype-pages/exercises/index.astro',
  },
  {
    pattern: '/exercises/barbell-flat-bench-press',
    entrypoint: 'src/prototype-pages/exercises/barbell-flat-bench-press.astro',
  },
  {
    pattern: '/exercises/cable-fly-standing-bilateral-shoulder-height',
    entrypoint:
      'src/prototype-pages/exercises/cable-fly-standing-bilateral-shoulder-height.astro',
  },
  {
    pattern: '/muscles/pectoralis-major',
    entrypoint: 'src/prototype-pages/muscles/pectoralis-major.astro',
  },
] as const;

/** True only for an explicit, local, non-CI, non-production review build. */
export function localOwnerReview(): boolean {
  return prototypePreviewEnabled(process.env);
}
