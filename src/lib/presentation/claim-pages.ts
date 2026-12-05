/**
 * Claim placement comes from the reviewed entity records
 * (`content/muscles/*.json`, `content/exercises/*.json`): each record's
 * `sections[].claimIds` is the approved set and order for its page. Pages and
 * cross-links read it from here instead of keeping their own lists.
 */
export type EntityRecord = Readonly<{
  slug: string;
  sections: ReadonlyArray<Readonly<{ claimIds: readonly string[] }>>;
}>;

export type ClaimPages = ReadonlyMap<string, readonly string[]>;

/** The record's claim IDs in section order, without duplicates. */
export function entityClaimIds(record: EntityRecord): string[] {
  return [...new Set(record.sections.flatMap((section) => section.claimIds))];
}

/**
 * Page path (relative to the site root, no leading slash) to claim IDs.
 * Muscles come first, so a claim shared with an exercise links to the muscle.
 */
export function buildClaimPages(
  muscles: readonly EntityRecord[],
  exercises: readonly EntityRecord[],
): ClaimPages {
  return new Map([
    ...muscles.map(
      (record) => [`muscles/${record.slug}/`, entityClaimIds(record)] as const,
    ),
    ...exercises.map(
      (record) =>
        [`exercises/${record.slug}/`, entityClaimIds(record)] as const,
    ),
  ]);
}

/**
 * Path and anchor of the first page that shows a claim. Throws for a claim
 * no page renders, so a cross-link can never point at a missing anchor.
 */
export function claimHref(pages: ClaimPages, claimId: string): string {
  for (const [page, ids] of pages) {
    if (ids.includes(claimId)) return `${page}#${claimId}`;
  }
  throw new Error(`No atlas page renders claim ${claimId}.`);
}

/** The claim IDs a page renders; throws for a page with no entity record. */
export function claimsForPage(pages: ClaimPages, page: string): string[] {
  const ids = pages.get(page);
  if (!ids) throw new Error(`No reviewed entity record for page ${page}.`);
  return [...ids];
}
