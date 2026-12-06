import { z } from 'zod';

import {
  checksumSchema,
  entityIdSchema,
  isoDateSchema,
  isoTimestampSchema,
  nonEmptyTextSchema,
} from './schemas.ts';
import type { SourceRecord } from './schemas';

/**
 * Dated source-status refreshes are an append-only overlay on the original
 * SBLA-009 extraction. Promotion applies the latest verified check for each
 * source only after validating its entire history; a failed check never refreshes it.
 */

export const STATUS_REFRESH_INTERVAL_DAYS = 30;

type SourceStatus = SourceRecord['publication']['status'];

const receiptMethodSchema = z.enum([
  'crossref-work',
  'crossref-updates',
  'pubmed-efetch',
  'retraction-watch-csv',
  'publisher-page',
  'repository-api',
  'openalex-work',
]);

const receiptSchema = z
  .object({
    method: receiptMethodSchema,
    url: z.string().startsWith('https://'),
    retrievedAt: isoTimestampSchema,
    outcome: z.enum(['ok', 'failed']),
    httpStatus: z.number().int().nullable(),
    bytes: z.number().int().nonnegative().nullable(),
    sha256: checksumSchema.nullable(),
    observed: nonEmptyTextSchema,
  })
  .strict()
  .superRefine((receipt, context) => {
    if (receipt.outcome === 'ok' && receipt.sha256 === null) {
      context.addIssue({
        code: 'custom',
        path: ['sha256'],
        message: 'A successful receipt must record the response checksum',
      });
    }
  });

const noticeSchema = z
  .object({
    kind: z.enum([
      'retraction',
      'expression-of-concern',
      'new-version',
      'correction',
      'other-update',
    ]),
    origin: receiptMethodSchema,
    identifier: nonEmptyTextSchema,
    label: nonEmptyTextSchema,
    date: isoDateSchema.nullable(),
  })
  .strict();

export type StatusNotice = z.infer<typeof noticeSchema>;

const identifiersSchema = z
  .object({
    doi: z.string().nullable(),
    pmid: z.string().nullable(),
    pmcid: z.string().nullable(),
  })
  .strict();

const verifiedEntrySchema = z
  .object({
    sourceId: entityIdSchema,
    identifiers: identifiersSchema,
    outcome: z.literal('verified'),
    status: z.enum([
      'current',
      'corrected',
      'expression-of-concern',
      'retracted',
      'superseded',
    ]),
    statusMethod: nonEmptyTextSchema,
    statusSource: nonEmptyTextSchema,
    statusCheckedAt: isoDateSchema,
    nextStatusCheckAt: isoDateSchema,
    version: nonEmptyTextSchema.nullable(),
    notices: z.array(noticeSchema),
    receipts: z.array(receiptSchema),
  })
  .strict();

const failedEntrySchema = z
  .object({
    sourceId: entityIdSchema,
    identifiers: identifiersSchema,
    outcome: z.literal('failed'),
    failureReason: nonEmptyTextSchema,
    receipts: z.array(receiptSchema),
  })
  .strict();

export type VerifiedStatusEntry = z.infer<typeof verifiedEntrySchema>;

const NOTICE_SEVERITY: ReadonlyArray<
  readonly [StatusNotice['kind'], SourceStatus]
> = [
  ['retraction', 'retracted'],
  ['expression-of-concern', 'expression-of-concern'],
  ['new-version', 'superseded'],
  ['correction', 'corrected'],
  ['other-update', 'corrected'],
];

/** The most severe status implied by the notices found; none means current. */
export function statusForNotices(
  notices: ReadonlyArray<Pick<StatusNotice, 'kind'>>,
): SourceStatus {
  const kinds = new Set(notices.map((notice) => notice.kind));
  return NOTICE_SEVERITY.find(([kind]) => kinds.has(kind))?.[1] ?? 'current';
}

/** Supported refresh routes retain their extraction labels, including legacy
 * PMID-only records labeled doi-crossref-retraction-watch. No route is inferred
 * by relabeling a source. Unknown routes need a separately reviewed adapter.
 */
function requiredReceiptMethods(entry: VerifiedStatusEntry): string[] {
  const methods: string[] = [];
  if (entry.identifiers.doi) methods.push('crossref-work', 'crossref-updates');
  if (entry.identifiers.pmid) methods.push('pubmed-efetch');
  if (entry.identifiers.doi || entry.identifiers.pmid)
    methods.push('retraction-watch-csv');
  switch (entry.statusMethod) {
    case 'doi-crossref-retraction-watch':
      if (!entry.identifiers.doi && !entry.identifiers.pmid) {
        throw new Error(
          'doi-crossref-retraction-watch requires a DOI or PMID route',
        );
      }
      break;
    case 'institutional-repository-manual-verification':
      methods.push('repository-api');
      break;
    case 'publisher-landing-page':
      methods.push('publisher-page');
      break;
    default:
      throw new Error(`Unsupported status method ${entry.statusMethod}`);
  }
  return methods;
}

/** §9.7: indexed sources at 30 days; manual web routes at six months.
 * The scheduled script still checks all supported routes every 30 days.
 */
function latestNextCheck(entry: VerifiedStatusEntry): string {
  if (entry.identifiers.doi || entry.identifiers.pmid) {
    return addDays(entry.statusCheckedAt, STATUS_REFRESH_INTERVAL_DAYS);
  }
  const date = new Date(`${entry.statusCheckedAt}T00:00:00Z`);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 6);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.toISOString().slice(0, 10);
}

const STATUS_SEVERITY: Readonly<Record<SourceStatus, number>> = {
  current: 0,
  corrected: 1,
  superseded: 2,
  'expression-of-concern': 3,
  retracted: 4,
};

function assertNoStatusDowngrade(
  sourceId: string,
  previous: SourceStatus,
  next: SourceStatus,
) {
  if (STATUS_SEVERITY[next] < STATUS_SEVERITY[previous]) {
    throw new Error(
      `${sourceId}: a status refresh cannot clear or make less severe the recorded ${previous} status (${next}); an independently reviewed disposition is required.`,
    );
  }
}

export const sourceStatusRefreshSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: entityIdSchema,
    task: nonEmptyTextSchema,
    checkedAt: isoDateSchema,
    generatedBy: nonEmptyTextSchema,
    datasets: z.array(receiptSchema),
    entries: z.array(
      z.discriminatedUnion('outcome', [verifiedEntrySchema, failedEntrySchema]),
    ),
  })
  .strict()
  .superRefine((refresh, context) => {
    const sourceIds = refresh.entries.map((entry) => entry.sourceId);
    if (new Set(sourceIds).size !== sourceIds.length) {
      context.addIssue({
        code: 'custom',
        path: ['entries'],
        message: 'Source IDs must be unique within one refresh',
      });
    }

    refresh.entries.forEach((entry, index) => {
      if (entry.outcome !== 'verified') return;
      const path = ['entries', index];
      if (
        entry.receipts.length === 0 ||
        entry.receipts.some((receipt) => receipt.outcome !== 'ok')
      ) {
        context.addIssue({
          code: 'custom',
          path: [...path, 'receipts'],
          message: `${entry.sourceId}: a verified check needs every receipt to succeed`,
        });
      }
      try {
        const methods = new Set(
          entry.receipts.map((receipt) => receipt.method),
        );
        for (const method of requiredReceiptMethods(entry)) {
          if (!methods.has(method as z.infer<typeof receiptMethodSchema>)) {
            throw new Error(`${entry.statusMethod} requires ${method}`);
          }
        }
      } catch (error) {
        context.addIssue({
          code: 'custom',
          path: [...path, 'receipts'],
          message: `${entry.sourceId}: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
      if (entry.nextStatusCheckAt > latestNextCheck(entry)) {
        context.addIssue({
          code: 'custom',
          path: [...path, 'nextStatusCheckAt'],
          message: `${entry.sourceId}: nextStatusCheckAt exceeds the applicable source-method interval`,
        });
      }
      const expected = statusForNotices(entry.notices);
      if (entry.status !== expected) {
        context.addIssue({
          code: 'custom',
          path: [...path, 'status'],
          message: `${entry.sourceId}: status must be ${expected} for the recorded notices`,
        });
      }
      if (entry.statusCheckedAt !== refresh.checkedAt) {
        context.addIssue({
          code: 'custom',
          path: [...path, 'statusCheckedAt'],
          message: `${entry.sourceId}: statusCheckedAt must equal the refresh checkedAt`,
        });
      }
      if (entry.nextStatusCheckAt <= entry.statusCheckedAt) {
        context.addIssue({
          code: 'custom',
          path: [...path, 'nextStatusCheckAt'],
          message: `${entry.sourceId}: nextStatusCheckAt must follow statusCheckedAt`,
        });
      }
    });
  });

export type SourceStatusRefresh = z.infer<typeof sourceStatusRefreshSchema>;

/** All verified checks in chronological order. A routine receipt cannot undo
 * an adverse finding, even if a still later receipt restores that finding.
 * Failed checks never advance freshness or erase verified history.
 */
export function verifiedRefreshHistory(
  refreshes: ReadonlyArray<SourceStatusRefresh>,
): Map<string, VerifiedStatusEntry[]> {
  const history = new Map<string, VerifiedStatusEntry[]>();
  for (const refresh of refreshes) {
    for (const entry of refresh.entries) {
      if (entry.outcome !== 'verified') continue;
      const entries = history.get(entry.sourceId) ?? [];
      entries.push(entry);
      history.set(entry.sourceId, entries);
    }
  }
  for (const [sourceId, entries] of history) {
    entries.sort((a, b) => a.statusCheckedAt.localeCompare(b.statusCheckedAt));
    for (let index = 1; index < entries.length; index += 1) {
      const previous = entries[index - 1]!;
      const entry = entries[index]!;
      if (
        entry.statusCheckedAt === previous.statusCheckedAt &&
        JSON.stringify(entry) !== JSON.stringify(previous)
      ) {
        throw new Error(
          `${sourceId} has conflicting verified status checks on ${entry.statusCheckedAt}.`,
        );
      }
      assertNoStatusDowngrade(sourceId, previous.status, entry.status);
    }
  }
  return history;
}

/** Latest verified check, after validating every preceding verified check. */
export function latestVerifiedRefreshes(
  refreshes: ReadonlyArray<SourceStatusRefresh>,
): Map<string, VerifiedStatusEntry> {
  return new Map(
    [...verifiedRefreshHistory(refreshes)].map(([id, entries]) => [
      id,
      entries.at(-1)!,
    ]),
  );
}

type RefreshableSource = Pick<SourceRecord, 'id' | 'publication'> & {
  identifiers: {
    doi: string | null;
    pmid: string | null;
    pmcid: string | null;
  };
};

/** Replace only the publication-status fields with a verified check. */
export function applySourceStatusRefresh<T extends RefreshableSource>(
  source: T,
  entry: VerifiedStatusEntry,
): T {
  const { doi, pmid, pmcid } = source.identifiers;
  if (
    entry.sourceId !== source.id ||
    entry.identifiers.doi !== doi ||
    entry.identifiers.pmid !== pmid ||
    entry.identifiers.pmcid !== pmcid
  ) {
    throw new Error(
      `${source.id}: status refresh identifiers do not match the source record.`,
    );
  }
  const previous = source.publication.statusCheckedAt;
  if (previous !== null && entry.statusCheckedAt < previous) {
    throw new Error(
      `${source.id}: status refresh ${entry.statusCheckedAt} is earlier than the recorded check ${previous}.`,
    );
  }
  if (entry.statusMethod !== source.publication.statusMethod) {
    throw new Error(
      `${source.id}: status refresh method does not match the extracted method.`,
    );
  }
  assertNoStatusDowngrade(source.id, source.publication.status, entry.status);
  return {
    ...source,
    publication: {
      ...source.publication,
      status: entry.status,
      statusCheckedAt: entry.statusCheckedAt,
      statusSource: entry.statusSource,
      statusMethod: entry.statusMethod,
      nextStatusCheckAt: entry.nextStatusCheckAt,
    },
  };
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const CROSSREF_KIND: Readonly<Record<string, StatusNotice['kind']>> = {
  retraction: 'retraction',
  partial_retraction: 'retraction',
  withdrawal: 'retraction',
  removal: 'retraction',
  expression_of_concern: 'expression-of-concern',
  new_version: 'new-version',
  correction: 'correction',
  erratum: 'correction',
  corrigendum: 'correction',
};

type CrossrefUpdate = {
  DOI?: string;
  type?: string;
  source?: string;
  updated?: { 'date-time'?: string };
};

function crossrefNotice(
  update: CrossrefUpdate,
  identifier: string,
  origin: 'crossref-work' | 'crossref-updates',
): StatusNotice {
  const type = update.type ?? 'unknown';
  return {
    kind: CROSSREF_KIND[type] ?? 'other-update',
    origin,
    identifier: identifier.toLowerCase(),
    label: `${type} (${update.source ?? 'unknown source'})`,
    date: update.updated?.['date-time']?.slice(0, 10) ?? null,
  };
}

/** Notices from the `updated-by` field of a Crossref works record. */
export function crossrefUpdatedByNotices(message: {
  DOI?: string;
  'updated-by'?: CrossrefUpdate[] | null;
}): StatusNotice[] {
  return (message['updated-by'] ?? []).map((update) =>
    crossrefNotice(update, update.DOI ?? 'unknown', 'crossref-work'),
  );
}

/** Notices from a Crossref `filter=updates:<doi>` works query. */
export function crossrefUpdateFilterNotices(
  message: {
    items?: Array<{ DOI?: string; 'update-to'?: CrossrefUpdate[] | null }>;
  },
  doi: string,
): StatusNotice[] {
  const target = doi.toLowerCase();
  return (message.items ?? []).flatMap((item) =>
    (item['update-to'] ?? [])
      .filter((update) => update.DOI?.toLowerCase() === target)
      .map((update) =>
        crossrefNotice(update, item.DOI ?? 'unknown', 'crossref-updates'),
      ),
  );
}

const PUBMED_KIND: Readonly<Record<string, StatusNotice['kind']>> = {
  RetractionIn: 'retraction',
  PartialRetractionIn: 'retraction',
  ExpressionOfConcernIn: 'expression-of-concern',
  ErratumIn: 'correction',
  CorrectedandRepublishedIn: 'correction',
  UpdateIn: 'other-update',
  RepublishedIn: 'other-update',
};

function decodeXmlText(value: string) {
  return value
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replaceAll('&amp;', '&')
    .trim();
}

/**
 * Status-relevant facts for one PMID in a PubMed efetch XML response:
 * linked retraction, concern, erratum and update notices; the Retracted
 * Publication type; and, for book chapters, the indexed contribution date.
 */
export function pubmedRecordStatus(xml: string, pmid: string) {
  const record = [
    ...xml.matchAll(/<(PubmedArticle|PubmedBookArticle)>([\s\S]*?)<\/\1>/g),
  ]
    .map((match) => match[2] ?? '')
    .find((body) => /<PMID[^>]*>(\d+)<\/PMID>/.exec(body)?.[1] === pmid);
  if (record === undefined) {
    return { found: false, contributionDate: null, notices: [] };
  }

  const notices: StatusNotice[] = [];
  for (const match of record.matchAll(
    /<CommentsCorrections RefType="([A-Za-z]+)">([\s\S]*?)<\/CommentsCorrections>/g,
  )) {
    const kind = PUBMED_KIND[match[1] ?? ''];
    if (!kind) continue;
    const body = match[2] ?? '';
    const refSource = decodeXmlText(
      /<RefSource>([\s\S]*?)<\/RefSource>/.exec(body)?.[1] ?? '',
    );
    const linked = /<PMID[^>]*>(\d+)<\/PMID>/.exec(body)?.[1];
    notices.push({
      kind,
      origin: 'pubmed-efetch',
      identifier: linked ? `PMID:${linked}` : refSource || 'unknown',
      label: `${match[1]}: ${refSource || 'no reference text'}`,
      date: null,
    });
  }
  for (const match of record.matchAll(
    /<PublicationType[^>]*>([^<]+)<\/PublicationType>/g,
  )) {
    if (match[1] === 'Retracted Publication') {
      notices.push({
        kind: 'retraction',
        origin: 'pubmed-efetch',
        identifier: `PMID:${pmid}`,
        label: 'PublicationType: Retracted Publication',
        date: null,
      });
    }
  }

  const contribution =
    /<ContributionDate>\s*<Year>(\d{4})<\/Year>\s*<Month>(\d{1,2})<\/Month>\s*<Day>(\d{1,2})<\/Day>\s*<\/ContributionDate>/.exec(
      record,
    );
  const contributionDate = contribution
    ? `${contribution[1]}-${contribution[2]!.padStart(2, '0')}-${contribution[3]!.padStart(2, '0')}`
    : null;

  return { found: true, contributionDate, notices };
}

/** RFC 4180 CSV parsing, including quoted commas, quotes and newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += character;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const RETRACTION_WATCH_KIND: Readonly<Record<string, StatusNotice['kind']>> = {
  retraction: 'retraction',
  'expression of concern': 'expression-of-concern',
  correction: 'correction',
};

function usDateToIso(value: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(value.trim());
  return match
    ? `${match[3]}-${match[1]!.padStart(2, '0')}-${match[2]!.padStart(2, '0')}`
    : null;
}

/** Retraction Watch rows whose original paper matches the DOI or PMID. */
export function retractionWatchNotices(
  rows: string[][],
  identifiers: { doi: string | null; pmid: string | null },
): StatusNotice[] {
  const [header, ...records] = rows;
  if (!header) return [];
  const column = (name: string) => {
    const index = header.indexOf(name);
    if (index < 0) throw new Error(`Retraction Watch CSV lacks ${name}.`);
    return index;
  };
  const recordId = column('Record ID');
  const originalDoi = column('OriginalPaperDOI');
  const originalPmid = column('OriginalPaperPubMedID');
  const nature = column('RetractionNature');
  const noticeDoi = column('RetractionDOI');
  const noticeDate = column('RetractionDate');
  const doi = identifiers.doi?.toLowerCase() ?? null;

  return records
    .filter(
      (record) =>
        (doi !== null && record[originalDoi]?.trim().toLowerCase() === doi) ||
        (identifiers.pmid !== null &&
          record[originalPmid]?.trim() === identifiers.pmid),
    )
    .map((record) => {
      const recordNature = (record[nature] ?? '').replace(/\s+/g, ' ').trim();
      return {
        kind:
          RETRACTION_WATCH_KIND[recordNature.toLowerCase()] ?? 'other-update',
        origin: 'retraction-watch-csv' as const,
        identifier: `RW:${record[recordId]}`,
        label: `${recordNature}; notice ${record[noticeDoi] || 'unavailable'}`,
        date: usDateToIso(record[noticeDate] ?? ''),
      };
    });
}
