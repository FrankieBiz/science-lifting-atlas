# Independent review brief: ATLAS-A body explorer claims

Reviewer role: Claude Review (or any reviewer on an account that did not
author the drafts). Write only `reviews/citations/ATLAS-A-r1.md` and
`reviews/citations/ATLAS-A-r1.verdicts.json`. Do not edit the drafts.

## What to review

`research/body-explorer/claims-manifest.json` lists every claim (372 at the
time of writing): 336 anatomy facts (origin, insertion, innervation, actions)
and 36 movement-lens items. Each has an id, text, optional qualifier,
certainty, cited sources with locators, and a content checksum.

Sources and how to get the exact texts: `research/body-explorer/sources.json`
and `scripts/body-explorer/evidence/fetch-sources.sh` (pins every file by
SHA-256). Gray (1918) locators are printed page numbers in the Internet Archive
scan; StatPearls locators are section titles in the cited chapter; journal
locators are the PubMed abstract.

A builder self-check (`node scripts/body-explorer/evidence/check-citations.mjs`)
only confirms that the pages and sections exist. It does not judge support.

## Pass rule per claim

Pass only if, reading the cited passages yourself:

1. every part of the text is supported by at least two of the cited sources
   (lens items: by the cited source for `low`/`moderate`; by the anatomy
   sources for `inference`), or the qualifier states where the sources differ;
2. the wording does not overstate the certainty (master plan section 9.5);
3. the text is original wording, not copied from the source;
4. for lens items, the role label is a fair reading of the source and the
   certainty matches the definitions in `movement-lens.json`.

Fail anything else, with a one-line reason. Do not repair claims.

## Verdict file format

```json
{
  "reviewer": "<role and account, not the author's>",
  "independent": true,
  "reviewedAt": "YYYY-MM-DD",
  "reviewedCommit": "<commit of the manifest you reviewed>",
  "report": "reviews/citations/ATLAS-A-r1.md",
  "claims": {
    "<claim id>": { "checksum": "<checksum from the manifest>", "verdict": "pass" | "fail", "note": "..." }
  }
}
```

`scripts/body-explorer/evidence/compile.mjs` publishes a claim only when its
verdict is `pass` and its checksum still matches. Anything not reviewed, failed,
or changed since review stays out of the public build.
