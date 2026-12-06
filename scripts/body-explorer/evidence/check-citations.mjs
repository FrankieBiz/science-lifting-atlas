#!/usr/bin/env node
// Mechanical citation check for the body explorer claims (builder self-check;
// NOT the independent review). Needs the pinned texts from fetch-sources.sh.
//
//   node scripts/body-explorer/evidence/check-citations.mjs [--write]
//
// For every claim it confirms that:
//  - each StatPearls locator names section titles that exist in that chapter
//    and that the chapter file matches its pinned SHA-256;
//  - each Gray (1918) locator names printed pages that exist, and the named
//    heading appears on (or continues onto) those pages.
// It cannot judge whether a source supports a statement; reviewers do that.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const CACHE = join(ROOT, '.cache/atlas-sources');
const MANIFEST = join(ROOT, 'research/body-explorer/claims-manifest.json');
const SOURCES = join(ROOT, 'research/body-explorer/sources.json');
const REPORT = join(ROOT, 'research/body-explorer/citation-check.json');

/** @param {string} text */
const letters = (text) => text.toLowerCase().replace(/[^a-z]/g, '');

/** @param {string} xml */
function sectionTitles(xml) {
  const body = xml.split('<body>')[1] ?? '';
  return [...body.matchAll(/<sec[^>]*>\s*<title>([\s\S]*?)<\/title>/g)].map(
    (match) =>
      (match[1] ?? '')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
  );
}

async function loadGray() {
  const text = await readFile(join(CACHE, 'gray/hocr_searchtext.txt'), 'utf8');
  /** @type {number[][]} */
  const index = JSON.parse(
    await readFile(join(CACHE, 'gray/hocr_pageindex.json'), 'utf8'),
  );
  /** @type {{ pages: Array<{ leafNum: number, pageNumber: string }> }} */
  const numbers = JSON.parse(
    await readFile(join(CACHE, 'gray/page_numbers.json'), 'utf8'),
  );
  // page_numbers.json is keyed by leafNum (starting at 1); hocr_pageindex.json
  // is indexed by leaf from 0. Join on leafNum, never on array position.
  /** @type {Map<string, string>} */
  const pages = new Map();
  for (const { leafNum, pageNumber } of numbers.pages) {
    const range = index[leafNum];
    if (!pageNumber || !range) continue;
    const slice = text.slice(range[0] ?? 0, range[1] ?? 0);
    pages.set(pageNumber, (pages.get(pageNumber) ?? '') + slice);
  }
  return pages;
}

/** @param {string} loc */
function grayPages(loc) {
  const head = loc.split(',')[0] ?? '';
  const pages = [];
  for (const match of loc.matchAll(/(\d{3,4})(?:\s*[–-]\s*(\d{3,4}))?/g)) {
    const from = Number(match[1]);
    const to = match[2] ? Number(match[2]) : from;
    if (!/^pp?\./.test(head.trim())) break;
    for (let page = from; page <= to; page += 1) pages.push(page);
  }
  return pages;
}

async function main() {
  if (!existsSync(join(CACHE, 'gray/hocr_searchtext.txt'))) {
    console.error(
      'check-citations: sources not fetched; run scripts/body-explorer/evidence/fetch-sources.sh first. Check NOT run.',
    );
    process.exitCode = 2;
    return;
  }
  const { claims } = JSON.parse(await readFile(MANIFEST, 'utf8'));
  const { sources } = JSON.parse(await readFile(SOURCES, 'utf8'));
  const gray = await loadGray();
  /** @type {Map<string, string[]>} */
  const titles = new Map();
  /** @type {string[]} */
  const integrity = [];
  for (const [id, record] of Object.entries(sources)) {
    const file = record?.retrieval?.file;
    if (!file) continue;
    const xml = await readFile(join(CACHE, 'statpearls', file));
    const sum = createHash('sha256').update(xml).digest('hex');
    if (sum !== record.retrieval.fileSha256)
      integrity.push(`${id}: file hash differs from pin`);
    titles.set(id, sectionTitles(xml.toString('utf8')));
  }

  /** @type {Array<{ claim: string, source: string, loc: string, problem: string }>} */
  const issues = [];
  let checked = 0;
  for (const claim of claims) {
    for (const { id, loc } of claim.sources) {
      checked += 1;
      if (id === 'gray-1918') {
        const pages = grayPages(loc);
        if (pages.length === 0) {
          issues.push({
            claim: claim.id,
            source: id,
            loc,
            problem: 'no page number',
          });
          continue;
        }
        const missing = pages.filter((page) => !gray.has(String(page)));
        if (missing.length) {
          issues.push({
            claim: claim.id,
            source: id,
            loc,
            problem: `page ${missing.join(', ')} not in the scan's page map`,
          });
          continue;
        }
        const heading = (
          loc.split(',').slice(1).join(',').split(/[;(]/)[0] ?? ''
        ).trim();
        const word = letters(heading.split(/\s+/)[0] ?? '').slice(0, 5);
        const text = letters(
          pages.map((page) => gray.get(String(page)) ?? '').join(' '),
        );
        if (word.length >= 4 && !text.includes(word)) {
          issues.push({
            claim: claim.id,
            source: id,
            loc,
            problem: `"${heading}" not found on the cited pages`,
          });
        }
      } else if (id.startsWith('statpearls-')) {
        const known = titles.get(id) ?? [];
        for (const part of loc.split(';')) {
          const name = part
            .replace(/\(.*?\)/g, '')
            .trim()
            .toLowerCase();
          if (!name || name === 'none') continue;
          const hit = known.some((title) => {
            const t = title.toLowerCase();
            return t.includes(name) || name.includes(t);
          });
          if (!hit) {
            issues.push({
              claim: claim.id,
              source: id,
              loc,
              problem: `section "${part.trim()}" not found (sections: ${known.join(' | ')})`,
            });
          }
        }
      }
    }
  }
  const report = {
    $comment:
      'Builder self-check from scripts/body-explorer/evidence/check-citations.mjs. Mechanical only: it confirms locators point at real pages and sections; it does not judge support.',
    claims: claims.length,
    links: checked,
    integrity,
    issues,
  };
  if (process.argv.includes('--write')) {
    await writeFile(REPORT, `${JSON.stringify(report, null, 2)}\n`);
  }
  console.log(
    `check-citations: ${claims.length} claims, ${checked} links, ${issues.length} locator issues, ${integrity.length} integrity problems`,
  );
  for (const issue of issues.slice(0, 200))
    console.log(
      `  ${issue.claim} [${issue.source}] ${issue.loc}: ${issue.problem}`,
    );
  if (integrity.length) process.exitCode = 1;
}

await main();
