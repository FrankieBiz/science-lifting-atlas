// Body explorer evidence: turn Claude Research drafts into atomic claims,
// join them with an independent review's verdicts, and keep only the claims
// that passed. Publication is fail-closed: a claim reaches the public build
// only when a verdict exists for its exact content checksum and says "pass".
import { createHash } from 'node:crypto';

export const FACT_FIELDS = Object.freeze([
  'origin',
  'insertion',
  'innervation',
  'actions',
]);
export const LENS_ROLES = Object.freeze(['prime', 'synergist', 'stabilizer']);
export const LENS_CERTAINTIES = Object.freeze(['moderate', 'low', 'inference']);

/** @param {unknown} value @returns {value is Record<string, any>} */
export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Stable JSON: object keys sorted, so the checksum does not depend on the
 * order a writer happened to use.
 * @param {unknown} value
 * @returns {string}
 */
export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (isRecord(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

/** @param {unknown} value */
export function checksum(value) {
  return createHash('sha256').update(canonicalJson(value)).digest('hex');
}

/**
 * @typedef {{ id: string, loc: string }} SourceLink
 * @typedef {{
 *   id: string,
 *   kind: 'fact' | 'lens',
 *   structure: string,
 *   field?: string,
 *   lift?: string,
 *   role?: string,
 *   certainty: string,
 *   text: string,
 *   qualifier?: string,
 *   sources: SourceLink[],
 *   checksum: string,
 * }} Claim
 */

/**
 * @param {Record<string, any>} entry
 * @param {string} where
 * @param {string[]} errors
 * @returns {SourceLink[]}
 */
function readSources(entry, where, errors) {
  if (!Array.isArray(entry['sources']) || entry['sources'].length === 0) {
    errors.push(`${where}: no sources`);
    return [];
  }
  return entry['sources'].map((source, index) => {
    if (
      !isRecord(source) ||
      typeof source['id'] !== 'string' ||
      typeof source['loc'] !== 'string' ||
      !source['loc'].trim()
    ) {
      errors.push(`${where}: source ${index} needs an id and a locator`);
      return { id: '', loc: '' };
    }
    return { id: source['id'], loc: source['loc'] };
  });
}

/**
 * Expand the drafts into atomic claims.
 * @param {Array<{ file: string, data: unknown }>} factFiles
 * @param {unknown} lens
 * @returns {{ claims: Claim[], errors: string[] }}
 */
export function buildClaims(factFiles, lens) {
  /** @type {Claim[]} */
  const claims = [];
  /** @type {string[]} */
  const errors = [];
  const seen = new Set();

  /** @param {Omit<Claim, 'checksum'>} claim */
  const add = (claim) => {
    if (seen.has(claim.id)) {
      errors.push(`${claim.id}: duplicate claim id`);
      return;
    }
    seen.add(claim.id);
    claims.push({ ...claim, checksum: checksum(claim) });
  };

  for (const { file, data } of factFiles) {
    if (!isRecord(data) || !isRecord(data['structures'])) {
      errors.push(`${file}: expected { structures: {...} }`);
      continue;
    }
    for (const [structure, fields] of Object.entries(data['structures'])) {
      if (!isRecord(fields)) continue;
      for (const [field, entry] of Object.entries(fields)) {
        const where = `${file} ${structure}.${field}`;
        if (!FACT_FIELDS.includes(field)) {
          errors.push(`${where}: unknown field`);
          continue;
        }
        if (!isRecord(entry) || typeof entry['text'] !== 'string') {
          errors.push(`${where}: needs text`);
          continue;
        }
        const sources = readSources(entry, where, errors);
        if (new Set(sources.map((source) => source.id)).size < 2) {
          errors.push(`${where}: needs two distinct sources`);
        }
        /** @type {Omit<Claim, 'checksum'>} */
        const claim = {
          id: `bx-${structure}-${field}`,
          kind: 'fact',
          structure,
          field,
          certainty:
            typeof entry['certainty'] === 'string'
              ? entry['certainty']
              : 'established-descriptive-fact',
          text: entry['text'].trim(),
          sources,
        };
        if (typeof entry['qualifier'] === 'string') {
          claim.qualifier = entry['qualifier'].trim();
        }
        add(claim);
      }
    }
  }

  const lifts =
    isRecord(lens) && Array.isArray(lens['lifts']) ? lens['lifts'] : [];
  for (const lift of lifts) {
    if (!isRecord(lift) || typeof lift['id'] !== 'string') {
      errors.push('movement-lens: lift without id');
      continue;
    }
    const items = Array.isArray(lift['items']) ? lift['items'] : [];
    for (const item of items) {
      const where = `movement-lens ${lift['id']}`;
      if (!isRecord(item) || typeof item['structure'] !== 'string') {
        errors.push(`${where}: item without structure`);
        continue;
      }
      if (!LENS_ROLES.includes(item['role'])) {
        errors.push(`${where} ${item['structure']}: unknown role`);
      }
      if (!LENS_CERTAINTIES.includes(item['certainty'])) {
        errors.push(`${where} ${item['structure']}: unknown certainty`);
      }
      add({
        id: `lens-${lift['id']}-${item['structure']}`,
        kind: 'lens',
        structure: item['structure'],
        lift: lift['id'],
        role: String(item['role']),
        certainty: String(item['certainty']),
        text: typeof item['note'] === 'string' ? item['note'].trim() : '',
        sources: readSources(item, `${where} ${item['structure']}`, errors),
      });
    }
  }

  claims.sort((a, b) => a.id.localeCompare(b.id));
  return { claims, errors };
}

/**
 * Which claims an independent review passed for their exact content.
 * @param {Claim[]} claims
 * @param {unknown} verdicts the parsed verdict file, or null when none exists
 */
export function passedClaims(claims, verdicts) {
  /** @type {Map<string, { verdict: string, checksum: string }>} */
  const byId = new Map();
  const valid =
    isRecord(verdicts) &&
    verdicts['independent'] === true &&
    typeof verdicts['reviewer'] === 'string' &&
    verdicts['reviewer'].trim() !== '' &&
    isRecord(verdicts['claims']);
  if (valid) {
    for (const [id, entry] of Object.entries(verdicts['claims'])) {
      if (
        isRecord(entry) &&
        typeof entry['verdict'] === 'string' &&
        typeof entry['checksum'] === 'string'
      ) {
        byId.set(id, {
          verdict: entry['verdict'],
          checksum: entry['checksum'],
        });
      }
    }
  }
  const passed = [];
  const withheld = [];
  for (const claim of claims) {
    const verdict = byId.get(claim.id);
    if (
      verdict &&
      verdict.verdict === 'pass' &&
      verdict.checksum === claim.checksum
    ) {
      passed.push(claim);
    } else {
      withheld.push({
        id: claim.id,
        reason: !verdict
          ? 'not reviewed'
          : verdict.checksum !== claim.checksum
            ? 'changed since review'
            : `review verdict: ${verdict.verdict}`,
      });
    }
  }
  return { passed, withheld, reviewValid: valid };
}

/**
 * The public payload: only passed claims and the sources they cite. With
 * `draft: true` (local owner-review builds only) every drafted claim is
 * included and the payload is marked as a draft.
 * @param {{ claims: Claim[], verdicts: unknown, sources: Record<string, any>, lens: unknown, draft?: boolean }} input
 */
export function publicPayload({
  claims,
  verdicts,
  sources,
  lens,
  draft = false,
}) {
  const { passed, withheld, reviewValid } = passedClaims(claims, verdicts);
  const shown = draft ? claims : passed;
  /** @type {Record<string, Record<string, any>>} */
  const structures = {};
  const usedSources = new Set();
  /** @type {Map<string, any[]>} */
  const lensItems = new Map();
  for (const claim of shown) {
    for (const source of claim.sources) usedSources.add(source.id);
    const entry = {
      text: claim.text,
      certainty: claim.certainty,
      sources: claim.sources,
      ...(claim.qualifier ? { qualifier: claim.qualifier } : {}),
    };
    if (claim.kind === 'fact' && claim.field) {
      const fields = structures[claim.structure] ?? {};
      fields[claim.field] = entry;
      structures[claim.structure] = fields;
    } else if (claim.kind === 'lens' && claim.lift) {
      const items = lensItems.get(claim.lift) ?? [];
      items.push({ structure: claim.structure, role: claim.role, ...entry });
      lensItems.set(claim.lift, items);
    }
  }
  // A lift is shown only when every prime mover drafted for it is shown, so
  // a partly reviewed lift never presents a misleading list of movers.
  const shownIds = new Set(shown.map((claim) => claim.id));
  const lifts = (
    isRecord(lens) && Array.isArray(lens['lifts']) ? lens['lifts'] : []
  )
    .filter((lift) => {
      if (!isRecord(lift) || !lensItems.has(lift['id'])) return false;
      const items = Array.isArray(lift['items']) ? lift['items'] : [];
      const primes = items.filter((item) => item?.role === 'prime');
      return (
        primes.length > 0 &&
        primes.every((item) =>
          shownIds.has(`lens-${lift['id']}-${item.structure}`),
        )
      );
    })
    .map((lift) => ({
      pendingItems:
        (Array.isArray(lift['items']) ? lift['items'].length : 0) -
        (lensItems.get(lift['id']) ?? []).length,
      id: lift['id'],
      name: lift['name'],
      jointActions: lift['jointActions'],
      phaseNote: lift['phaseNote'],
      items: (lensItems.get(lift['id']) ?? []).sort(
        (a, b) => LENS_ROLES.indexOf(a.role) - LENS_ROLES.indexOf(b.role),
      ),
    }));
  /** @type {Record<string, any>} */
  const sourceTable = {};
  for (const id of [...usedSources].sort()) {
    const record = sources[id];
    if (!isRecord(record)) continue;
    sourceTable[id] = {
      label: record['shortLabel'],
      citation: record['citation'],
      url: record['url'],
      licence: record['licence'] ?? null,
    };
  }
  return {
    schemaVersion: 1,
    draft,
    review:
      reviewValid && isRecord(verdicts)
        ? {
            reviewer: verdicts['reviewer'],
            reviewedAt: verdicts['reviewedAt'] ?? null,
            report: verdicts['report'] ?? null,
          }
        : null,
    counts: {
      drafted: claims.length,
      published: passed.length,
      withheld: withheld.length,
    },
    roleDefinitions: isRecord(lens) ? (lens['roleDefinitions'] ?? {}) : {},
    certaintyDefinitions: isRecord(lens)
      ? (lens['certaintyDefinitions'] ?? {})
      : {},
    structures,
    lifts,
    sources: sourceTable,
  };
}
