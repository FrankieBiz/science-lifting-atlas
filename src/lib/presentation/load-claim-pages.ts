import { getCollection } from 'astro:content';

import { buildClaimPages, type ClaimPages } from './claim-pages';

/** Claim placement for this build, read from the reviewed entity records. */
export async function loadClaimPages(): Promise<ClaimPages> {
  const [muscles, exercises] = await Promise.all([
    getCollection('muscles'),
    getCollection('exercises'),
  ]);
  return buildClaimPages(
    muscles.map((entry) => entry.data),
    exercises.map((entry) => entry.data),
  );
}
