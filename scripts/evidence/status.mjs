import { fileURLToPath } from 'node:url';

import {
  validateAsOfDate,
  validateSourceStatus,
} from '../../src/lib/content/validation.ts';
import { loadAndValidateRecords, printIssues } from '../content/validate.mjs';

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const asOf = process.env.SBLA_AS_OF ?? '2026-09-15';
const asOfIssues = validateAsOfDate(asOf);

if (asOfIssues.length > 0) {
  printIssues('Evidence status', asOfIssues);
  process.exitCode = 1;
} else {
  const loaded = await loadAndValidateRecords(repositoryRoot);
  const sources = loaded.records
    .filter((record) => record.kind === 'source')
    .map((record) => record.data);
  const issues = [
    ...loaded.issues,
    ...sources.flatMap((source) => validateSourceStatus(source, { asOf })),
  ];

  if (issues.length > 0) {
    printIssues('Evidence status', issues);
    process.exitCode = 1;
  } else {
    console.log(
      `Evidence status passed: ${sources.length} sources checked as of ${asOf}; live network acquisition remains a later task.`,
    );
  }
}
