import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  LICENSE_CLARITY_FLOOR,
  SPIKE_CRITERIA,
  evaluateInventory,
} from './scorecard.mjs';

// Usage: spike.mjs [inventory.json] [--as-of YYYY-MM-DD]
// --as-of exists so tests can score a fixture on a fixed date; the gate itself
// (pnpm assets:spike) always runs on today's date.
const args = process.argv.slice(2);
const asOfIndex = args.indexOf('--as-of');
const asOfDate =
  asOfIndex === -1 ? undefined : (args.splice(asOfIndex, 2)[1] ?? '');
const inventoryUrl = args[0]
  ? pathToFileURL(resolve(args[0]))
  : new URL('../../docs/licenses/asset-candidates.json', import.meta.url);

/** @type {{recordedOn?: string, reverifyBy?: string, candidates?: unknown}} */
let inventory;
try {
  inventory = JSON.parse(await readFile(inventoryUrl, 'utf8'));
} catch (error) {
  console.error('Asset spike failed: could not read or parse the inventory.');
  console.error(`- ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

const { issues, results } = evaluateInventory(inventory, asOfDate);

console.log(
  `Asset spike scorecard (recorded ${inventory.recordedOn ?? 'unknown'}, re-verify by ${inventory.reverifyBy ?? 'unknown'})`,
);
console.log(
  `Criteria: ${SPIKE_CRITERIA.map((c) => `${c.label} ${c.weight}%`).join('; ')}`,
);
console.log('');

for (const result of results) {
  if (result.malformed || result.issues.length > 0) {
    console.log(`- ${result.name}: INVALID — ${result.issues.join('; ')}`);
  } else if (result.status === 'placeholder') {
    console.log(
      `- ${result.name}: PLACEHOLDER — no vendor selected; not scored.`,
    );
  } else if (result.rejected) {
    console.log(`- ${result.name}: INELIGIBLE — ${result.rejectionReason}`);
  } else if (!result.complete) {
    if (result.licenceIssues.length > 0) {
      console.log(`- ${result.name}: INCOMPLETE — licence record invalid`);
    } else {
      console.log(
        `- ${result.name}: INCOMPLETE — licence recorded; ${result.unmeasured.length} criteria awaiting SBLA-005 measurement (${result.unmeasured.join(', ')})`,
      );
    }
  } else {
    console.log(
      `- ${result.name}: weighted total ${result.weightedTotal}/100 — measured recommendation only`,
    );
  }
}

console.log('');

if (issues.length > 0) {
  console.error('Asset spike failed:');
  for (const issue of issues) console.error(`- ${issue}`);
  process.exitCode = 1;
} else {
  const eligible = results.filter(
    (r) => r.status === 'inventoried' && !r.rejected,
  ).length;
  const ineligible = results.filter((r) => r.rejected).length;
  console.log(
    `Asset spike passed: ${results.length} candidate(s); ${eligible} eligible, ${ineligible} ineligible under the §8.3 licence-clarity floor of ${LICENSE_CLARITY_FLOOR}/5.`,
  );
  console.log(
    'SBLA-005 measurement remains 73/100. SBLA-006 selects BodyParts3D only as bounded optional 3D enhancement; the 2D/text path is authoritative; no asset was purchased.',
  );
}
