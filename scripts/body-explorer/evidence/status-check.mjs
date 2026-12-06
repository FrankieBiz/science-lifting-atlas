#!/usr/bin/env node
// Retraction and correction check for the body explorer's cited sources.
//
//   node scripts/body-explorer/evidence/status-check.mjs [--write]
//
// For every PMID in research/body-explorer/sources.json it fetches the
// PubMed record (NCBI E-utilities efetch) and looks for a "Retracted
// Publication" type or a retraction, erratum or expression-of-concern link.
// For every DOI it asks Crossref for update notices (updated-by). Network
// failures are reported as "unchecked", never as "current". With --write the
// receipt goes to research/body-explorer/source-status-<date>.json.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const { sources } = JSON.parse(
  await readFile(join(ROOT, 'research/body-explorer/sources.json'), 'utf8'),
);
const today = new Date().toISOString().slice(0, 10);
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi';
const FLAGS =
  /RetractionIn|ErratumIn|ExpressionOfConcernIn|CorrectedandRepublishedIn/;

/** @param {number} ms */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** @param {string} url */
async function get(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'science-lifting-atlas-evidence-check' },
      });
      if (response.ok) return await response.text();
    } catch {
      // retry
    }
    await sleep(1500);
  }
  return null;
}

/** @type {Array<Record<string, unknown>>} */
const results = [];
const entries = Object.entries(sources).filter(
  ([, record]) => record.pmid || record.doi,
);
for (const [id, record] of entries) {
  /** @type {Record<string, unknown>} */
  const row = { id, pmid: record.pmid ?? null, doi: record.doi ?? null };
  if (record.pmid) {
    const xml = await get(
      `${EUTILS}?db=pubmed&retmode=xml&id=${encodeURIComponent(record.pmid)}`,
    );
    if (xml === null) {
      row['pubmed'] = 'unchecked';
    } else {
      const retracted = /<PublicationType[^>]*>Retracted Publication</.test(
        xml,
      );
      const links = [...xml.matchAll(/RefType="([A-Za-z]+)"/g)]
        .map((match) => match[1] ?? '')
        .filter((type) => FLAGS.test(type));
      row['pubmed'] = retracted || links.length ? 'flagged' : 'no notice';
      if (links.length) row['pubmedLinks'] = [...new Set(links)];
    }
    await sleep(400);
  }
  if (record.doi) {
    const json = await get(
      `https://api.crossref.org/works/${encodeURIComponent(record.doi)}`,
    );
    if (json === null) {
      row['crossref'] = 'unchecked';
    } else {
      const message = JSON.parse(json).message ?? {};
      const updates = message['updated-by'] ?? [];
      row['crossref'] = updates.length ? 'flagged' : 'no notice';
      if (updates.length) row['crossrefUpdates'] = updates;
    }
  }
  results.push(row);
}

const flagged = results.filter(
  (row) => row['pubmed'] === 'flagged' || row['crossref'] === 'flagged',
);
const unchecked = results.filter(
  (row) => row['pubmed'] === 'unchecked' || row['crossref'] === 'unchecked',
);
console.log(
  `status-check ${today}: ${results.length} sources, ${flagged.length} flagged, ${unchecked.length} unchecked`,
);
for (const row of flagged) console.log(`  flagged: ${JSON.stringify(row)}`);
if (process.argv.includes('--write')) {
  await writeFile(
    join(ROOT, `research/body-explorer/source-status-${today}.json`),
    `${JSON.stringify(
      {
        $comment:
          'Receipt from scripts/body-explorer/evidence/status-check.mjs: PubMed efetch publication types and comment/correction links, and Crossref updated-by notices. Gray (1918) has no identifier and is out of scope.',
        checkedAt: today,
        sources: results,
      },
      null,
      2,
    )}\n`,
  );
}
if (flagged.length || unchecked.length) process.exitCode = 1;
