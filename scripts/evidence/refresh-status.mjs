/**
 * Recheck every production source against its authoritative status services
 * and write a dated, append-only receipt file that content:slice:promote
 * applies on top of the original SBLA-009 extraction.
 *
 *   node scripts/evidence/refresh-status.mjs            # dry run, summary only
 *   node scripts/evidence/refresh-status.mjs --write    # write the receipt file
 *
 * Receipts keep URLs, HTTP outcomes, byte counts, SHA-256 digests and the
 * status-relevant fields observed. Response bodies are not stored. A request
 * that fails after one retry marks the source failed; it is never current.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { format as formatWithPrettier } from 'prettier';

import { canonicalJson } from '../../src/lib/content/checksum.ts';
import {
  STATUS_REFRESH_INTERVAL_DAYS,
  addDays,
  applySourceStatusRefresh,
  crossrefUpdateFilterNotices,
  crossrefUpdatedByNotices,
  parseCsv,
  pubmedRecordStatus,
  retractionWatchNotices,
  sourceStatusRefreshSchema,
  statusForNotices,
  verifiedRefreshHistory,
} from '../../src/lib/content/source-status-refresh.ts';

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const write = process.argv.includes('--write');
const checkedAt = new Date().toISOString().slice(0, 10);
const userAgent =
  'science-lifting-atlas-source-status/1.0 (scheduled status maintenance)';
const retractionWatchUrl = 'https://api.labs.crossref.org/data/retractionwatch';
const cacheDirectory = path.join(repositoryRoot, '.cache/source-status');
const outputPath = path.join(
  repositoryRoot,
  `research/source-status/${checkedAt}-status-refresh.json`,
);
const PAGE_NOTICE_PATTERN =
  /\b(retract\w*|withdrawn|withdrawal|expression of concern|erratum|corrigendum)\b/i;

/** @param {number} milliseconds */
const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

/** @param {Buffer | string} body */
const sha256 = (body) => createHash('sha256').update(body).digest('hex');

/**
 * One GET with a single retry for network errors, 429 and 5xx responses.
 *
 * @param {string} method
 * @param {string} url
 */
async function fetchReceipt(method, url) {
  let lastFailure = '';
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const retrievedAt = new Date().toISOString();
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': userAgent },
        redirect: 'follow',
        signal: AbortSignal.timeout(120_000),
      });
      const body = Buffer.from(await response.arrayBuffer());
      const receipt = {
        method,
        url,
        retrievedAt,
        outcome: response.ok ? 'ok' : 'failed',
        httpStatus: response.status,
        bytes: response.ok ? body.length : null,
        sha256: response.ok ? sha256(body) : null,
        observed: response.ok
          ? 'pending'
          : `HTTP ${response.status}; status not verified`,
      };
      if (response.ok) return { receipt, body };
      lastFailure = `HTTP ${response.status}`;
      if (response.status !== 429 && response.status < 500) {
        return { receipt, body: null };
      }
    } catch (error) {
      lastFailure = error instanceof Error ? error.message : String(error);
    }
    if (attempt === 1) await sleep(3_000);
  }
  return {
    receipt: {
      method,
      url,
      retrievedAt: new Date().toISOString(),
      outcome: 'failed',
      httpStatus: null,
      bytes: null,
      sha256: null,
      observed: `Request failed after one retry (${lastFailure}); status not verified`,
    },
    body: null,
  };
}

/** @param {string} method @param {string} url */
async function politeFetch(method, url) {
  const result = await fetchReceipt(method, url);
  await sleep(350);
  return result;
}

async function loadRetractionWatch() {
  const csvPath = path.join(cacheDirectory, `retractionwatch-${checkedAt}.csv`);
  const metaPath = `${csvPath}.receipt.json`;
  try {
    const receipt = JSON.parse(await readFile(metaPath, 'utf8'));
    const body = await readFile(csvPath);
    if (sha256(body) === receipt.sha256) return { receipt, body };
  } catch {
    // No same-day cached download; fetch it below.
  }
  const { receipt, body } = await fetchReceipt(
    'retraction-watch-csv',
    retractionWatchUrl,
  );
  if (body) {
    await mkdir(cacheDirectory, { recursive: true });
    await writeFile(csvPath, body);
    await writeFile(metaPath, JSON.stringify(receipt));
  }
  return { receipt, body };
}

async function loadSources() {
  const directory = path.join(repositoryRoot, 'content/sources');
  const names = (await readdir(directory))
    .filter((name) => name.endsWith('.json'))
    .sort();
  return Promise.all(
    names.map(async (name) =>
      JSON.parse(await readFile(path.join(directory, name), 'utf8')),
    ),
  );
}

/** @param {string[]} items */
function listText(items) {
  return items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** @param {any[]} notices */
function describeNotices(notices) {
  return notices.length === 0
    ? 'none'
    : notices
        .map((notice) => `${notice.label} [${notice.identifier}]`)
        .join('; ');
}

const sources = await loadSources();
/** @type {{ extractions: Array<{ proposedSourceId: string, sourceSchemaFields: any }> }} */
const extractionArtifact = JSON.parse(
  await readFile(
    path.join(
      repositoryRoot,
      'research/extractions/SBLA-009-source-extractions.json',
    ),
    'utf8',
  ),
);
const extractions = new Map(
  extractionArtifact.extractions.map((entry) => [
    entry.proposedSourceId,
    entry.sourceSchemaFields,
  ]),
);
const historyDirectory = path.join(repositoryRoot, 'research/source-status');
const historyNames = await readdir(historyDirectory).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
const history = verifiedRefreshHistory(
  await Promise.all(
    historyNames
      .filter((name) => name.endsWith('.json'))
      .sort()
      .map(async (name) =>
        sourceStatusRefreshSchema.parse(
          JSON.parse(await readFile(path.join(historyDirectory, name), 'utf8')),
        ),
      ),
  ),
);
const retractionWatch = await loadRetractionWatch();
const retractionWatchRows = retractionWatch.body
  ? parseCsv(retractionWatch.body.toString('utf8'))
  : null;
if (retractionWatchRows) {
  retractionWatch.receipt.observed = `Crossref Retraction Watch CSV export, ${retractionWatchRows.length - 1} rows`;
}

const pmids = sources
  .map((source) => source.identifiers.pmid)
  .filter((pmid) => pmid !== null);
const pubmedUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id=${pmids.join(',')}`;
const pubmed = await politeFetch('pubmed-efetch', pubmedUrl);
const pubmedXml = pubmed.body?.toString('utf8') ?? null;

const entries = [];
for (const source of sources) {
  const { doi, pmid, pmcid } = source.identifiers;
  const extracted = extractions.get(source.id);
  const previousEntries = history.get(source.id) ?? [];
  // The first recorded version is the source version in use. A routine check
  // does not approve adoption of a newer edition/version for existing claims.
  const previousVersion =
    previousEntries.find((entry) => entry.version !== null)?.version ?? null;
  /** @type {any[]} */
  const receipts = [];
  /** @type {any[]} */
  const notices = [];
  /** @type {string[]} */
  const checks = [];
  /** @type {string[]} */
  const problems = [];
  const disclosures = [];
  let version = null;

  if (doi) {
    const work = await politeFetch(
      'crossref-work',
      `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
    );
    if (work.body) {
      const message = JSON.parse(work.body.toString('utf8')).message;
      const found = crossrefUpdatedByNotices(message);
      notices.push(...found);
      work.receipt.observed = `Crossref work ${message.DOI}; updated-by: ${describeNotices(found)}`;
    }
    receipts.push(work.receipt);

    const updates = await politeFetch(
      'crossref-updates',
      `https://api.crossref.org/works?filter=updates:${encodeURIComponent(doi)}&rows=100`,
    );
    if (updates.body) {
      const message = JSON.parse(updates.body.toString('utf8')).message;
      const found = crossrefUpdateFilterNotices(message, doi);
      notices.push(...found);
      updates.receipt.observed = `${message['total-results']} works update ${doi}; notices: ${describeNotices(found)}`;
    }
    receipts.push(updates.receipt);
    checks.push(
      'the Crossref REST works record (updated-by) and updates filter',
    );
  }

  if (pmid) {
    const receipt = { ...pubmed.receipt };
    if (pubmedXml) {
      const record = pubmedRecordStatus(pubmedXml, pmid);
      if (!record.found) {
        receipt.outcome = 'failed';
        receipt.observed = `PMID ${pmid} absent from the efetch response`;
      } else {
        notices.push(...record.notices);
        if (record.contributionDate) {
          version = `PubMed ContributionDate ${record.contributionDate}`;
          if (previousVersion !== null && version !== previousVersion) {
            notices.push({
              kind: 'new-version',
              origin: 'pubmed-efetch',
              identifier: `PMID:${pmid}`,
              label: `${version} differs from the recorded source version ${previousVersion}`,
              date: record.contributionDate,
            });
          }
        }
        receipt.observed = `PMID ${pmid}; comments-and-corrections and publication-type notices: ${describeNotices(record.notices)}${version ? `; ${version}` : ''}`;
      }
    }
    receipts.push(receipt);
    checks.push(
      'the PubMed efetch comments-and-corrections and publication-type fields',
    );
    if (source.type === 'book-textbook') {
      disclosures.push(
        'Publisher edition page not checked on this run. Version evidence is indirect PubMed ContributionDate metadata, not a verified publisher edition/errata page; the inaccessible Bookshelf pages recorded in PLAN-003 remain a coverage limitation.',
      );
    }
  }

  if (doi || pmid) {
    const receipt = { ...retractionWatch.receipt };
    if (retractionWatchRows) {
      const found = retractionWatchNotices(retractionWatchRows, { doi, pmid });
      notices.push(...found);
      receipt.observed = `Rows matching ${[doi && `DOI ${doi}`, pmid && `PMID ${pmid}`].filter(Boolean).join(' or ')}: ${describeNotices(found)}`;
    }
    receipts.push(receipt);
    checks.push('the Crossref Retraction Watch CSV export');
  }

  if (
    source.publication.statusMethod ===
    'institutional-repository-manual-verification'
  ) {
    const handle = /handle\/(\d+\/\d+)/.exec(source.urls.primary ?? '')?.[1];
    const item = handle
      ? await politeFetch(
          'repository-api',
          `https://minds.wisc.edu/server/api/pid/find?id=hdl:${handle}`,
        )
      : null;
    if (!item) {
      problems.push('no repository handle to query');
    } else {
      if (item.body) {
        const data = JSON.parse(item.body.toString('utf8'));
        version = `DSpace lastModified ${data.lastModified}`;
        if (
          typeof data.lastModified !== 'string' ||
          !Number.isFinite(Date.parse(data.lastModified))
        ) {
          problems.push(
            'repository response lacks a valid lastModified version',
          );
        } else if (previousVersion !== null && version !== previousVersion) {
          notices.push({
            kind: 'new-version',
            origin: 'repository-api',
            identifier: `hdl:${handle}`,
            label: `${version} differs from the recorded source version ${previousVersion}`,
            date: data.lastModified.slice(0, 10),
          });
        }
        if (data.withdrawn !== false || data.inArchive !== true) {
          notices.push({
            kind: 'retraction',
            origin: 'repository-api',
            identifier: `hdl:${handle}`,
            label: `Repository item withdrawn=${data.withdrawn}, inArchive=${data.inArchive}`,
            date: null,
          });
        }
        item.receipt.observed = `DSpace item ${data.uuid} handle ${data.handle}: withdrawn=${data.withdrawn}, inArchive=${data.inArchive}, discoverable=${data.discoverable}, lastModified=${data.lastModified}`;
      }
      receipts.push(item.receipt);
      checks.push('the MINDS@UW DSpace REST item record');
    }
    // Retain the stable identifier from immutable receipts or the extraction,
    // not solely from an overwritten production provenance sentence.
    const openAlexId =
      previousEntries
        .flatMap((entry) => entry.receipts)
        .filter((receipt) => receipt.method === 'openalex-work')
        .map(
          (receipt) =>
            /^https:\/\/api\.openalex\.org\/works\/(W\d+)$/.exec(
              receipt.url,
            )?.[1],
        )
        .find(Boolean) ??
      /OpenAlex (W\d+)/.exec(
        extracted?.publication.statusSource ??
          source.publication.statusSource ??
          '',
      )?.[1];
    if (openAlexId) {
      const work = await politeFetch(
        'openalex-work',
        `https://api.openalex.org/works/${openAlexId}`,
      );
      if (work.body) {
        const data = JSON.parse(work.body.toString('utf8'));
        if (data.is_retracted !== false) {
          notices.push({
            kind: 'retraction',
            origin: 'openalex-work',
            identifier: openAlexId,
            label: `OpenAlex is_retracted=${data.is_retracted}`,
            date: null,
          });
        }
        work.receipt.observed = `OpenAlex ${openAlexId}: is_retracted=${data.is_retracted}`;
      }
      receipts.push(work.receipt);
      checks.push(`the OpenAlex ${openAlexId} work record`);
    }
  }

  if (source.publication.statusMethod === 'publisher-landing-page') {
    const page = await politeFetch('publisher-page', source.urls.primary);
    if (page.body) {
      const text = page.body
        .toString('utf8')
        .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');
      const mention = PAGE_NOTICE_PATTERN.exec(text)?.[0];
      if (mention) {
        problems.push(
          `the publisher page mentions "${mention}" and needs manual verification`,
        );
      }
      page.receipt.observed = mention
        ? `Publisher page text mentions "${mention}"`
        : 'Publisher page live; no retraction, withdrawal, concern, erratum or corrigendum text';
    }
    receipts.push(page.receipt);
    checks.push('the publisher landing page');
  }

  if (receipts.length === 0) problems.push('no authoritative status route');
  if (version !== null && previousVersion === null)
    problems.push(
      'no recorded source version for comparison; manual verification required',
    );
  for (const receipt of receipts) {
    if (receipt.outcome !== 'ok') {
      problems.push(`${receipt.method} ${receipt.observed}`);
    }
  }

  const identifiers = { doi, pmid, pmcid };
  notices.sort(
    (left, right) =>
      left.origin.localeCompare(right.origin) ||
      left.identifier.localeCompare(right.identifier) ||
      left.label.localeCompare(right.label),
  );
  if (problems.length > 0) {
    entries.push({
      sourceId: source.id,
      identifiers,
      outcome: 'failed',
      failureReason: `Not verified on ${checkedAt}: ${problems.join('; ')}.`,
      receipts,
    });
    continue;
  }
  const status = statusForNotices(notices);
  const entry = {
    sourceId: source.id,
    identifiers,
    outcome: 'verified',
    status,
    statusMethod: source.publication.statusMethod,
    statusSource: `Checked ${listText(checks)} on ${checkedAt}; ${
      notices.length === 0
        ? 'no correction, expression-of-concern, retraction, withdrawal or new-version notice found.'
        : `notices found: ${describeNotices(notices)}.`
    }${disclosures.length > 0 ? ` ${disclosures.join(' ')}` : ''}`,
    statusCheckedAt: checkedAt,
    nextStatusCheckAt: addDays(checkedAt, STATUS_REFRESH_INTERVAL_DAYS),
    version,
    notices,
    receipts,
  };
  try {
    // Fresh metadata cannot clear either the extraction or receipt history.
    const parsed = sourceStatusRefreshSchema.parse({
      schemaVersion: 1,
      id: `source-status-refresh-${checkedAt}`,
      task: 'PLAN-003',
      checkedAt,
      generatedBy: 'scripts/evidence/refresh-status.mjs',
      datasets: [],
      entries: [entry],
    }).entries[0];
    if (!parsed || parsed.outcome !== 'verified')
      throw new Error('Expected verified entry');
    applySourceStatusRefresh(source, parsed);
    if (extracted)
      applySourceStatusRefresh({ ...extracted, id: source.id }, parsed);
    const previous = previousEntries.at(-1);
    if (previous)
      applySourceStatusRefresh(
        {
          ...source,
          publication: {
            ...source.publication,
            status: previous.status,
            statusCheckedAt: previous.statusCheckedAt,
          },
        },
        parsed,
      );
    entries.push(parsed);
  } catch (error) {
    entries.push({
      sourceId: source.id,
      identifiers,
      outcome: 'failed',
      failureReason: `Not verified on ${checkedAt}: ${error instanceof Error ? error.message : String(error)}`,
      receipts,
    });
  }
}

const refresh = sourceStatusRefreshSchema.parse({
  schemaVersion: 1,
  id: `source-status-refresh-${checkedAt}`,
  task: 'PLAN-003',
  checkedAt,
  generatedBy: 'scripts/evidence/refresh-status.mjs',
  datasets: [retractionWatch.receipt],
  entries,
});

const summary = refresh.entries.reduce((counts, entry) => {
  const key = entry.outcome === 'verified' ? entry.status : 'failed';
  counts[key] = (counts[key] ?? 0) + 1;
  return counts;
}, /** @type {Record<string, number>} */ ({}));
console.log(
  `Source status ${checkedAt}: ${refresh.entries.length} sources; ${JSON.stringify(summary)}`,
);
for (const entry of refresh.entries) {
  if (entry.outcome === 'failed') {
    console.log(`- FAILED ${entry.sourceId}: ${entry.failureReason}`);
  } else if (entry.status !== 'current') {
    console.log(
      `- ${entry.status.toUpperCase()} ${entry.sourceId}: ${describeNotices(entry.notices)}`,
    );
  }
}

if (write) {
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    await formatWithPrettier(canonicalJson(refresh), { parser: 'json' }),
    { encoding: 'utf8', flag: 'wx' },
  );
  console.log(`Wrote ${path.relative(repositoryRoot, outputPath)}`);
}
