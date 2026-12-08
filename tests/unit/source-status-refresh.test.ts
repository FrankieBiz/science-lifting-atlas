import { execFile } from 'node:child_process';
import {
  cp,
  mkdir,
  readdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { describe, expect, it } from 'vitest';

import type { SourceRecord } from '../../src/lib/content/schemas';
import {
  addDays,
  applySourceStatusRefresh,
  crossrefUpdateFilterNotices,
  crossrefUpdatedByNotices,
  latestVerifiedRefreshes,
  parseCsv,
  pubmedRecordStatus,
  retractionWatchNotices,
  sourceStatusRefreshSchema,
  statusForNotices,
  type SourceStatusRefresh,
} from '../../src/lib/content/source-status-refresh';
import { validateSourceStatus } from '../../src/lib/content/validation';
import { canonicalJson } from '../../src/lib/graph/compiler';

const SHA = 'a'.repeat(64);

async function sourceFixture(): Promise<SourceRecord> {
  const fixtures = JSON.parse(
    await readFile(
      new URL(
        '../fixtures/evidence-schemas/records.valid.json',
        import.meta.url,
      ),
      'utf8',
    ),
  ) as { source: SourceRecord };
  const source = structuredClone(fixtures.source);
  source.publication.statusCheckedAt = '2026-09-13';
  source.publication.nextStatusCheckAt = '2026-10-13';
  return source;
}

function receipt(outcome: 'ok' | 'failed' = 'ok') {
  return {
    method: 'crossref-work',
    url: 'https://api.crossref.org/works/10.1000/valid',
    retrievedAt: '2026-10-14T12:00:00.000Z',
    outcome,
    httpStatus: outcome === 'ok' ? 200 : 503,
    bytes: outcome === 'ok' ? 1200 : null,
    sha256: outcome === 'ok' ? SHA : null,
    observed:
      outcome === 'ok' ? 'updated-by absent' : 'HTTP 503 Service Unavailable',
  };
}

const IDENTIFIERS = { doi: '10.1000/valid', pmid: '12345678', pmcid: null };

function verifiedEntry(overrides: Record<string, unknown> = {}) {
  return {
    sourceId: 'source-doi-10-1000-valid',
    identifiers: IDENTIFIERS,
    outcome: 'verified',
    status: 'current',
    statusMethod: 'doi-crossref-retraction-watch',
    statusSource:
      'Crossref works record and updates filter, PubMed efetch and the Crossref Retraction Watch CSV, fetched 2026-10-14',
    statusCheckedAt: '2026-10-14',
    nextStatusCheckAt: '2026-11-13',
    version: null,
    notices: [],
    receipts: [
      'crossref-work',
      'crossref-updates',
      'pubmed-efetch',
      'retraction-watch-csv',
    ].map((method) => ({ ...receipt(), method })),
    ...overrides,
  };
}

function artifact(
  entries: unknown[],
  overrides: Record<string, unknown> = {},
): SourceStatusRefresh {
  return sourceStatusRefreshSchema.parse({
    schemaVersion: 1,
    id: 'source-status-refresh-2026-10-14',
    task: 'PLAN-003',
    checkedAt: '2026-10-14',
    generatedBy: 'scripts/evidence/refresh-status.mjs',
    datasets: [],
    entries,
    ...overrides,
  });
}

const correction = {
  kind: 'correction',
  origin: 'crossref-work',
  identifier: '10.1000/erratum',
  label: 'erratum (publisher)',
  date: '2026-10-01',
};

describe('source-status refresh overlay', () => {
  it.each([
    ['retracted', 'current'],
    ['retracted', 'corrected'],
    ['superseded', 'current'],
    ['expression-of-concern', 'superseded'],
  ] as const)(
    'rejects receipt history %s → %s in either file order',
    (before, after) => {
      const kind = {
        retracted: 'retraction',
        superseded: 'new-version',
        'expression-of-concern': 'expression-of-concern',
        corrected: 'correction',
      };
      const first = artifact([
        verifiedEntry({
          status: before,
          notices: [{ ...correction, kind: kind[before] }],
        }),
      ]);
      const second = artifact(
        [
          verifiedEntry({
            status: after,
            notices:
              after === 'current' ? [] : [{ ...correction, kind: kind[after] }],
            statusCheckedAt: '2026-11-13',
            nextStatusCheckAt: '2026-12-13',
          }),
        ],
        { checkedAt: '2026-11-13' },
      );
      for (const history of [
        [first, second],
        [second, first],
      ]) {
        expect(() => latestVerifiedRefreshes(history)).toThrow(
          /cannot clear|less severe/,
        );
      }
    },
  );

  it('rejects a correction that downgrades an extracted retraction', async () => {
    const source = await sourceFixture();
    source.publication.status = 'retracted';
    const entry = latestVerifiedRefreshes([
      artifact([verifiedEntry({ status: 'corrected', notices: [correction] })]),
    ]).get(source.id)!;
    expect(() => applySourceStatusRefresh(source, entry)).toThrow(
      /cannot clear|less severe/,
    );
  });

  it('rejects a missing route receipt and indefinite or overlong next-check dates', () => {
    for (const method of [
      'crossref-work',
      'crossref-updates',
      'pubmed-efetch',
      'retraction-watch-csv',
    ]) {
      expect(() =>
        artifact([
          verifiedEntry({
            receipts: verifiedEntry().receipts.filter(
              (r) => r.method !== method,
            ),
          }),
        ]),
      ).toThrow(/requires/);
    }
    for (const nextStatusCheckAt of ['2099-01-01', '2026-11-14']) {
      expect(() => artifact([verifiedEntry({ nextStatusCheckAt })])).toThrow(
        /interval/,
      );
    }
  });

  it('preserves genuine DOI-only, PMID-only, repository and publisher routes', () => {
    for (const [statusMethod, identifiers, methods] of [
      [
        'doi-crossref-retraction-watch',
        { ...IDENTIFIERS, pmid: null },
        ['crossref-work', 'crossref-updates', 'retraction-watch-csv'],
      ],
      [
        'doi-crossref-retraction-watch',
        { ...IDENTIFIERS, doi: null },
        ['pubmed-efetch', 'retraction-watch-csv'],
      ],
      [
        'institutional-repository-manual-verification',
        { doi: null, pmid: null, pmcid: null },
        ['repository-api'],
      ],
      [
        'publisher-landing-page',
        { doi: null, pmid: null, pmcid: null },
        ['publisher-page'],
      ],
    ] as const) {
      const entry = verifiedEntry({
        statusMethod,
        identifiers,
        receipts: methods.map((method) => ({ ...receipt(), method })),
      });
      expect(() => artifact([entry])).not.toThrow();
      expect(() =>
        artifact([
          { ...entry, receipts: [{ ...receipt(), method: 'openalex-work' }] },
        ]),
      ).toThrow(/requires/);
      expect(() =>
        artifact([{ ...entry, nextStatusCheckAt: '2099-01-01' }]),
      ).toThrow(/interval/);
    }
  });

  it('rejects relabeling the extracted status method to bypass its route', async () => {
    const source = await sourceFixture();
    const entry = latestVerifiedRefreshes([artifact([verifiedEntry()])]).get(
      source.id,
    )!;
    expect(() =>
      applySourceStatusRefresh(source, {
        ...entry,
        statusMethod: 'publisher-landing-page',
      }),
    ).toThrow(/method/);
  });

  it('still reports a future status check at the actual validation date', async () => {
    const source = await sourceFixture();
    const entry = latestVerifiedRefreshes([
      artifact(
        [
          verifiedEntry({
            statusCheckedAt: '2098-01-01',
            nextStatusCheckAt: '2098-01-31',
          }),
        ],
        { checkedAt: '2098-01-01' },
      ),
    ]).get(source.id)!;
    expect(
      validateSourceStatus(applySourceStatusRefresh(source, entry), {
        asOf: new Date().toISOString().slice(0, 10),
      }).map((i) => i.code),
    ).toContain('SOURCE_STATUS_CHECKED_IN_FUTURE');
  });

  it('leaves a stale source overdue when no refresh exists', async () => {
    const source = await sourceFixture();
    const refreshes = latestVerifiedRefreshes([]);

    expect(refreshes.has(source.id)).toBe(false);
    expect(
      validateSourceStatus(source, { asOf: '2026-10-14' }).map((i) => i.code),
    ).toEqual(['SOURCE_STATUS_OVERDUE']);
  });

  it('never refreshes a source from a failed check', async () => {
    const source = await sourceFixture();
    const failed = {
      sourceId: source.id,
      identifiers: IDENTIFIERS,
      outcome: 'failed',
      failureReason: 'Crossref returned HTTP 503; status not verified.',
      receipts: [receipt('failed')],
    };
    const refreshes = latestVerifiedRefreshes([artifact([failed])]);

    expect(refreshes.has(source.id)).toBe(false);
    expect(
      validateSourceStatus(source, { asOf: '2026-10-14' }).map((i) => i.code),
    ).toEqual(['SOURCE_STATUS_OVERDUE']);
  });

  it('keeps the last verified check when a later check fails', async () => {
    const source = await sourceFixture();
    const later = artifact(
      [
        {
          sourceId: source.id,
          identifiers: IDENTIFIERS,
          outcome: 'failed',
          failureReason: 'Network unreachable.',
          receipts: [receipt('failed')],
        },
      ],
      { id: 'source-status-refresh-2026-11-13', checkedAt: '2026-11-13' },
    );
    const refreshes = latestVerifiedRefreshes([
      later,
      artifact([verifiedEntry()]),
    ]);
    const refreshed = applySourceStatusRefresh(
      source,
      refreshes.get(source.id)!,
    );

    expect(refreshed.publication.statusCheckedAt).toBe('2026-10-14');
    expect(
      validateSourceStatus(refreshed, { asOf: '2026-11-13' }).map(
        (i) => i.code,
      ),
    ).toEqual(['SOURCE_STATUS_OVERDUE']);
  });

  it('retains a verified retraction after a failed monthly check', async () => {
    const source = await sourceFixture();
    const first = artifact([
      verifiedEntry({
        status: 'retracted',
        notices: [{ ...correction, kind: 'retraction' }],
      }),
    ]);
    const failed = artifact(
      [
        {
          sourceId: source.id,
          identifiers: IDENTIFIERS,
          outcome: 'failed',
          failureReason: 'Network unavailable',
          receipts: [receipt('failed')],
        },
      ],
      { checkedAt: '2026-11-13' },
    );
    const entry = latestVerifiedRefreshes([failed, first]).get(source.id)!;
    expect(entry.statusCheckedAt).toBe('2026-10-14');
    expect(
      validateSourceStatus(applySourceStatusRefresh(source, entry), {
        asOf: '2026-11-13',
      }).map((i) => i.code),
    ).toEqual(
      expect.arrayContaining(['SOURCE_RETRACTED', 'SOURCE_STATUS_OVERDUE']),
    );
  });

  it('refreshes only status fields for an unchanged current source', async () => {
    const source = await sourceFixture();
    const entry = latestVerifiedRefreshes([artifact([verifiedEntry()])]).get(
      source.id,
    )!;
    const refreshed = applySourceStatusRefresh(source, entry);

    expect(validateSourceStatus(refreshed, { asOf: '2026-10-14' })).toEqual([]);
    expect({ ...refreshed, publication: null }).toEqual({
      ...source,
      publication: null,
    });
    expect(refreshed.publication).toEqual({
      stage: 'peer-reviewed',
      status: 'current',
      statusCheckedAt: '2026-10-14',
      statusSource: entry.statusSource,
      statusMethod: 'doi-crossref-retraction-watch',
      nextStatusCheckAt: '2026-11-13',
    });
    expect(source.publication.statusCheckedAt).toBe('2026-09-13');
  });

  it('applies a detected correction so dependent claims are blocked', async () => {
    const source = await sourceFixture();
    const entry = latestVerifiedRefreshes([
      artifact([verifiedEntry({ status: 'corrected', notices: [correction] })]),
    ]).get(source.id)!;
    const refreshed = applySourceStatusRefresh(source, entry);

    expect(refreshed.publication.status).toBe('corrected');
    expect(
      validateSourceStatus(refreshed, { asOf: '2026-10-14' }).map(
        (i) => i.code,
      ),
    ).toEqual(['SOURCE_REEVALUATION_REQUIRED']);
  });

  it('rejects a status that disagrees with the recorded notices', () => {
    expect(() =>
      artifact([verifiedEntry({ status: 'current', notices: [correction] })]),
    ).toThrow(/status must be corrected/);
  });

  it('rejects a verified entry with a failed receipt or no receipts', () => {
    expect(() =>
      artifact([verifiedEntry({ receipts: [receipt(), receipt('failed')] })]),
    ).toThrow(/every receipt/);
    expect(() => artifact([verifiedEntry({ receipts: [] })])).toThrow(
      /every receipt/,
    );
  });

  it('rejects duplicate sources and checks dated differently from the artifact', () => {
    expect(() => artifact([verifiedEntry(), verifiedEntry()])).toThrow(
      /unique/,
    );
    expect(() =>
      artifact([
        verifiedEntry({
          statusCheckedAt: '2026-10-13',
          nextStatusCheckAt: '2026-11-12',
        }),
      ]),
    ).toThrow(/checkedAt/);
  });

  it('refuses mismatched identifiers, backdated checks and cleared adverse statuses', async () => {
    const source = await sourceFixture();
    const entry = latestVerifiedRefreshes([artifact([verifiedEntry()])]).get(
      source.id,
    )!;

    expect(() =>
      applySourceStatusRefresh(source, {
        ...entry,
        identifiers: { ...IDENTIFIERS, pmid: '87654321' },
      }),
    ).toThrow(/identifiers/);

    const newer = structuredClone(source);
    newer.publication.statusCheckedAt = '2026-10-20';
    expect(() => applySourceStatusRefresh(newer, entry)).toThrow(/earlier/);

    const retracted = structuredClone(source);
    retracted.publication.status = 'retracted';
    expect(() => applySourceStatusRefresh(retracted, entry)).toThrow(
      /cannot clear/,
    );
  });

  it('regenerates identically regardless of artifact order', async () => {
    const source = await sourceFixture();
    const first = artifact([verifiedEntry()]);
    const second = artifact(
      [
        verifiedEntry({
          statusCheckedAt: '2026-11-13',
          nextStatusCheckAt: '2026-12-13',
        }),
      ],
      { id: 'source-status-refresh-2026-11-13', checkedAt: '2026-11-13' },
    );
    const forward = applySourceStatusRefresh(
      source,
      latestVerifiedRefreshes([first, second]).get(source.id)!,
    );
    const reverse = applySourceStatusRefresh(
      structuredClone(source),
      latestVerifiedRefreshes([second, first]).get(source.id)!,
    );

    expect(canonicalJson(forward)).toBe(canonicalJson(reverse));
    expect(forward.publication.statusCheckedAt).toBe('2026-11-13');
  });

  it('rejects two different verified checks for one source on one date', () => {
    const first = artifact([verifiedEntry()]);
    const second = artifact(
      [verifiedEntry({ status: 'corrected', notices: [correction] })],
      { id: 'source-status-refresh-2026-10-14-b' },
    );

    expect(() => latestVerifiedRefreshes([first, second])).toThrow(
      /conflicting/,
    );
  });
});

describe('source-status notice classification', () => {
  it('ranks notices from most to least severe', () => {
    const notice = (kind: string) => ({ ...correction, kind });

    expect(statusForNotices([])).toBe('current');
    expect(statusForNotices([notice('other-update')] as never)).toBe(
      'corrected',
    );
    expect(
      statusForNotices([notice('correction'), notice('new-version')] as never),
    ).toBe('superseded');
    expect(
      statusForNotices([
        notice('new-version'),
        notice('expression-of-concern'),
      ] as never),
    ).toBe('expression-of-concern');
    expect(
      statusForNotices([
        notice('expression-of-concern'),
        notice('retraction'),
      ] as never),
    ).toBe('retracted');
  });

  it('adds calendar days across month boundaries', () => {
    expect(addDays('2026-10-14', 30)).toBe('2026-11-13');
    expect(addDays('2026-12-15', 30)).toBe('2027-01-14');
  });

  it('reads Crossref updated-by and updates-filter notices', () => {
    const updated = {
      DOI: '10.1111/JOA.12903',
      'updated-by': [
        {
          DOI: '10.1111/joa.13417',
          type: 'erratum',
          label: 'Erratum',
          source: 'publisher',
          updated: { 'date-time': '2021-05-17T00:00:00Z' },
        },
        {
          DOI: '10.1111/joa.99999',
          type: 'retraction',
          label: 'Retraction',
          source: 'retraction-watch',
          updated: { 'date-time': '2024-01-02T00:00:00Z' },
        },
      ],
    };

    expect(crossrefUpdatedByNotices(updated)).toEqual([
      {
        kind: 'correction',
        origin: 'crossref-work',
        identifier: '10.1111/joa.13417',
        label: 'erratum (publisher)',
        date: '2021-05-17',
      },
      {
        kind: 'retraction',
        origin: 'crossref-work',
        identifier: '10.1111/joa.99999',
        label: 'retraction (retraction-watch)',
        date: '2024-01-02',
      },
    ]);
    expect(crossrefUpdatedByNotices({ DOI: '10.1/x' })).toEqual([]);

    const filter = {
      items: [
        {
          DOI: '10.1111/joa.13417',
          'update-to': [
            {
              DOI: '10.1111/JOA.12903',
              type: 'new_version',
              source: 'publisher',
              updated: { 'date-time': '2021-05-17T00:00:00Z' },
            },
            { DOI: '10.1111/other', type: 'retraction', source: 'publisher' },
          ],
        },
      ],
    };
    expect(crossrefUpdateFilterNotices(filter, '10.1111/joa.12903')).toEqual([
      {
        kind: 'new-version',
        origin: 'crossref-updates',
        identifier: '10.1111/joa.13417',
        label: 'new_version (publisher)',
        date: '2021-05-17',
      },
    ]);
  });

  it('reads PubMed comments-and-corrections, retraction type and version date', () => {
    const xml = `<PubmedArticleSet>
<PubmedArticle><MedlineCitation><PMID Version="1">111</PMID>
<Article><PublicationTypeList><PublicationType UI="D016428">Journal Article</PublicationType></PublicationTypeList></Article>
<CommentsCorrectionsList>
<CommentsCorrections RefType="CommentIn"><RefSource>Comment</RefSource><PMID Version="1">900</PMID></CommentsCorrections>
<CommentsCorrections RefType="ErratumIn"><RefSource>J Test. 2020;1:2</RefSource><PMID Version="1">901</PMID></CommentsCorrections>
</CommentsCorrectionsList></MedlineCitation></PubmedArticle>
<PubmedArticle><MedlineCitation><PMID Version="1">222</PMID>
<Article><PublicationTypeList><PublicationType UI="D016441">Retracted Publication</PublicationType></PublicationTypeList></Article>
</MedlineCitation></PubmedArticle>
<PubmedBookArticle><BookDocument><PMID Version="1">333</PMID>
<ContributionDate><Year>2023</Year><Month>7</Month><Day>24</Day></ContributionDate>
</BookDocument></PubmedBookArticle>
</PubmedArticleSet>`;

    expect(pubmedRecordStatus(xml, '111')).toEqual({
      found: true,
      contributionDate: null,
      notices: [
        {
          kind: 'correction',
          origin: 'pubmed-efetch',
          identifier: 'PMID:901',
          label: 'ErratumIn: J Test. 2020;1:2',
          date: null,
        },
      ],
    });
    expect(pubmedRecordStatus(xml, '222').notices).toEqual([
      {
        kind: 'retraction',
        origin: 'pubmed-efetch',
        identifier: 'PMID:222',
        label: 'PublicationType: Retracted Publication',
        date: null,
      },
    ]);
    expect(pubmedRecordStatus(xml, '333')).toEqual({
      found: true,
      contributionDate: '2023-07-24',
      notices: [],
    });
    expect(pubmedRecordStatus(xml, '444').found).toBe(false);
  });

  it('parses quoted CSV and matches Retraction Watch rows by DOI or PMID', () => {
    const rows = parseCsv(
      'Record ID,OriginalPaperDOI,OriginalPaperPubMedID,RetractionNature,RetractionDOI,RetractionDate\r\n' +
        '1,"10.1000/VALID",0,Correction,10.1000/fix,"5/1/2025 0:00"\r\n' +
        '2,"unavailable",12345678,"Expression of\nconcern",unavailable,1/2/2024 0:00\r\n' +
        '3,10.9/other,0,Retraction,10.9/r,1/1/2020 0:00\r\n',
    );

    expect(rows).toHaveLength(4);
    expect(rows[2]?.[3]).toBe('Expression of\nconcern');
    expect(
      retractionWatchNotices(rows, { doi: '10.1000/valid', pmid: '12345678' }),
    ).toEqual([
      {
        kind: 'correction',
        origin: 'retraction-watch-csv',
        identifier: 'RW:1',
        label: 'Correction; notice 10.1000/fix',
        date: '2025-05-01',
      },
      {
        kind: 'expression-of-concern',
        origin: 'retraction-watch-csv',
        identifier: 'RW:2',
        label: 'Expression of concern; notice unavailable',
        date: '2024-01-02',
      },
    ]);
    expect(retractionWatchNotices(rows, { doi: null, pmid: null })).toEqual([]);
  });
});

const execFileAsync = promisify(execFile);
const root = fileURLToPath(new URL('../../', import.meta.url));
const receiptPath = 'research/source-status/2026-10-14-status-refresh.json';

async function scratchRepository() {
  const directory = await mkdtemp(path.join(tmpdir(), 'plan003-refresh-'));
  for (const relative of [
    'src',
    'scripts/content',
    'scripts/evidence',
    'content',
    'content-drafts',
    'research',
  ]) {
    await cp(path.join(root, relative), path.join(directory, relative), {
      recursive: true,
    });
  }
  await symlink(
    path.join(root, 'node_modules'),
    path.join(directory, 'node_modules'),
  );
  await writeFile(path.join(directory, 'package.json'), '{"type":"module"}');
  return directory;
}

async function jsonAt(directory: string, relative: string) {
  return JSON.parse(await readFile(path.join(directory, relative), 'utf8'));
}

async function writeJson(directory: string, relative: string, value: unknown) {
  await writeFile(path.join(directory, relative), JSON.stringify(value));
}

describe('source-status command regressions in isolated repositories', () => {
  it.each([
    'current',
    'corrected',
    'extraction',
    'superseded',
    'identifier',
    '2099',
  ] as const)(
    'promotion refuses %s downgrade before writing production files',
    async (scenario) => {
      const directory = await scratchRepository();
      try {
        const history = await jsonAt(directory, receiptPath);
        const original = history.entries.find(
          (e: { sourceId: string }) => e.sourceId === 'source-pmid-33049982',
        );
        // Fictional adverse history only in this disposable repository. The
        // formerly used production source was withdrawn under PLAN-004 R2.
        original.status = 'retracted';
        original.notices = [{ ...correction, kind: 'retraction' }];
        await writeJson(directory, receiptPath, history);
        const sourcePath = `content/sources/${original.sourceId}.json`;
        const before = await readFile(path.join(directory, sourcePath), 'utf8');
        if (scenario === 'extraction') {
          const relative =
            'research/extractions/SBLA-009-source-extractions.json';
          const extraction = await jsonAt(directory, relative);
          extraction.extractions.find(
            (e: { proposedSourceId: string }) =>
              e.proposedSourceId === original.sourceId,
          ).sourceSchemaFields.publication.status = 'retracted';
          await writeJson(directory, relative, extraction);
          original.status = 'corrected';
          original.notices = [correction];
          await writeJson(directory, receiptPath, history);
        } else if (scenario === 'superseded') {
          const book = history.entries.find(
            (e: { sourceId: string }) =>
              e.sourceId === 'source-bookshelf-nbk525991',
          );
          const first = {
            ...history,
            checkedAt: '2026-11-13',
            entries: [
              {
                ...book,
                status: 'superseded',
                notices: [
                  {
                    ...correction,
                    kind: 'new-version',
                    origin: 'pubmed-efetch',
                  },
                ],
                statusCheckedAt: '2026-11-13',
                nextStatusCheckAt: '2026-12-13',
              },
            ],
          };
          const second = {
            ...history,
            checkedAt: '2026-12-13',
            entries: [
              {
                ...book,
                statusCheckedAt: '2026-12-13',
                nextStatusCheckAt: '2027-01-12',
              },
            ],
          };
          await writeJson(
            directory,
            'research/source-status/2026-11-13-status-refresh.json',
            first,
          );
          await writeJson(
            directory,
            'research/source-status/2026-12-13-status-refresh.json',
            second,
          );
        } else if (scenario === 'identifier' || scenario === '2099') {
          if (scenario === 'identifier') original.identifiers.pmid = '87654321';
          else original.nextStatusCheckAt = '2099-01-01';
          await writeJson(directory, receiptPath, history);
        } else {
          const later = {
            ...history,
            checkedAt: '2026-11-13',
            entries: [
              {
                ...original,
                status: scenario,
                notices: scenario === 'current' ? [] : [correction],
                statusCheckedAt: '2026-11-13',
                nextStatusCheckAt: '2026-12-13',
              },
            ],
          };
          await writeJson(
            directory,
            'research/source-status/2026-11-13-status-refresh.json',
            later,
          );
        }
        await expect(
          execFileAsync(
            process.execPath,
            ['scripts/content/promote-sbla-009.mjs', '--write'],
            { cwd: directory },
          ),
        ).rejects.toThrow(/cannot clear|less severe|identifiers|interval/);
        expect(await readFile(path.join(directory, sourcePath), 'utf8')).toBe(
          before,
        );
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
  );

  it.each(['changed', 'unchanged', 'no-openalex'] as const)(
    'refreshes twice with stable identifiers, versions and truthful provenance: %s',
    async (scenario) => {
      const directory = await scratchRepository();
      try {
        const ids = ['source-handle-1793-62857', 'source-bookshelf-nbk525991'];
        const sources = await Promise.all(
          ids.map((id) => jsonAt(directory, `content/sources/${id}.json`)),
        );
        if (scenario === 'no-openalex') {
          const original = await jsonAt(directory, receiptPath);
          const entry = original.entries.find(
            (e: { sourceId: string }) => e.sourceId === ids[0],
          );
          entry.receipts = entry.receipts.filter(
            (r: { method: string }) => r.method !== 'openalex-work',
          );
          await writeJson(directory, receiptPath, original);
          const extractionPath =
            'research/extractions/SBLA-009-source-extractions.json';
          const extraction = await jsonAt(directory, extractionPath);
          extraction.extractions.find(
            (e: { proposedSourceId: string }) => e.proposedSourceId === ids[0],
          ).sourceSchemaFields.publication.statusSource =
            'Institutional repository verified';
          await writeJson(directory, extractionPath, extraction);
        }
        const contribution =
          scenario === 'changed'
            ? '<Year>2026</Year><Month>10</Month><Day>1</Day>'
            : '<Year>2023</Year><Month>7</Month><Day>24</Day>';
        const modified =
          scenario === 'changed'
            ? '2026-10-01T00:00:00.000Z'
            : '2019-04-24T14:10:42.647+00:00';
        await rm(path.join(directory, 'content/sources'), { recursive: true });
        await mkdir(path.join(directory, 'content/sources'));
        for (const source of sources)
          await writeJson(
            directory,
            `content/sources/${source.id}.json`,
            source,
          );
        // Both changes precede the last check but differ from the recorded versions.
        // The real command clock is untouched; only remote responses are fixtures.
        const mockPath = path.join(directory, 'mock-fetch.mjs');
        await writeFile(
          mockPath,
          `
const realTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...args) => realTimeout(fn, ms === 350 || ms === 3000 ? 0 : ms, ...args);
globalThis.fetch = async (url) => {
  if (url.includes('retractionwatch')) return new Response('Record ID,OriginalPaperDOI,OriginalPaperPubMedID,RetractionNature,RetractionDOI,RetractionDate\\n');
  if (url.includes('efetch')) return new Response('<PubmedArticleSet><PubmedBookArticle><BookDocument><PMID>30252247</PMID><ContributionDate>${contribution}</ContributionDate></BookDocument></PubmedBookArticle></PubmedArticleSet>');
  if (url.includes('minds.wisc.edu')) return Response.json({ uuid: 'fixture', handle: '1793/62857', withdrawn: false, inArchive: true, discoverable: true, lastModified: '${modified}' });
  if (url.includes('api.openalex.org/works/W2902661686')) return Response.json({ is_retracted: false });
  throw new Error('Unexpected network request: ' + url);
};
`,
        );
        const output = `research/source-status/${new Date().toISOString().slice(0, 10)}-status-refresh.json`;
        // The scratch copy includes the real research/ directory. On a day a
        // genuine receipt was recorded, that file occupies today's output
        // slot; drop it from the copy only, so the first run starts from the
        // state this test describes. The repository's receipt is untouched.
        await rm(path.join(directory, output), { force: true });
        // Receipts recorded after the fixture history (2026-10-14) carry the
        // real OpenAlex entry and would leak into this scenario on any later
        // day. Keep only the fixture receipt so the test does not depend on
        // today's date.
        const historyDirectory = path.join(directory, 'research/source-status');
        for (const name of await readdir(historyDirectory))
          if (
            name.endsWith('-status-refresh.json') &&
            name !== path.basename(receiptPath)
          )
            await rm(path.join(historyDirectory, name), { force: true });
        const run = () =>
          execFileAsync(
            process.execPath,
            [
              '--import',
              mockPath,
              'scripts/evidence/refresh-status.mjs',
              '--write',
            ],
            { cwd: directory },
          );
        await run();
        const first = (await jsonAt(directory, output)) as SourceStatusRefresh;
        const repository = first.entries.find((e) => e.sourceId === ids[0])!;
        const book = first.entries.find((e) => e.sourceId === ids[1])!;
        expect(repository.outcome).toBe('verified');
        expect(book.outcome).toBe('verified');
        if (repository.outcome !== 'verified' || book.outcome !== 'verified')
          throw new Error('Expected verified fixture checks');
        if (scenario === 'no-openalex') {
          expect(repository.receipts.map((r) => r.method)).not.toContain(
            'openalex-work',
          );
          expect(repository.statusSource).not.toMatch(/OpenAlex/);
        } else {
          expect
            .soft(repository.receipts.map((r) => r.method))
            .toContain('openalex-work');
          expect.soft(repository.statusSource).toContain('W2902661686');
        }
        expect
          .soft(repository.status)
          .toBe(scenario === 'changed' ? 'superseded' : 'current');
        expect
          .soft(book.status)
          .toBe(scenario === 'changed' ? 'superseded' : 'current');
        expect
          .soft(book.statusSource)
          .toMatch(/publisher.*(not checked|unreadable|inaccessible)/i);
        for (const source of sources) {
          const entry = first.entries.find((e) => e.sourceId === source.id)!;
          if (entry.outcome === 'verified')
            source.publication = {
              ...source.publication,
              status: entry.status,
              statusSource: entry.statusSource,
              statusCheckedAt: entry.statusCheckedAt,
              nextStatusCheckAt: entry.nextStatusCheckAt,
            };
          await writeJson(
            directory,
            `content/sources/${source.id}.json`,
            source,
          );
        }
        const firstBytes = await readFile(path.join(directory, output), 'utf8');
        await expect(run()).rejects.toThrow(/EEXIST/);
        expect(await readFile(path.join(directory, output), 'utf8')).toBe(
          firstBytes,
        );
        // Keep the first run as history; remove only its temporary output slot.
        await writeJson(
          directory,
          'research/source-status/fixture-first-run.json',
          first,
        );
        await rm(path.join(directory, output));
        await run();
        const second = (await jsonAt(directory, output)) as SourceStatusRefresh;
        expect(
          second.entries.map(
            (e) =>
              e.outcome === 'verified' && [
                e.sourceId,
                e.status,
                e.version,
                e.notices,
                e.receipts.map((r) => r.method),
              ],
          ),
        ).toEqual(
          first.entries.map(
            (e) =>
              e.outcome === 'verified' && [
                e.sourceId,
                e.status,
                e.version,
                e.notices,
                e.receipts.map((r) => r.method),
              ],
          ),
        );
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
    20000,
  );
});
