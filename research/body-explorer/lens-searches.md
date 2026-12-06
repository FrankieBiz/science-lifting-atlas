# Movement lens: saved targeted searches (ATLAS-A, 2026-12-06)

Database: PubMed (NCBI), searched 2026-12-06 through the NCBI E-utilities
interface. Exercise-mechanics claims in `content-drafts/body-explorer/movement-lens.json`
cite only records found here. Statements are limited to what each abstract
reports (`access: abstract-read` in `sources.json`); full texts were not
extracted.

| #   | Query (PubMed syntax as entered)                                            | Hits                  | Records used          |
| --- | --------------------------------------------------------------------------- | --------------------- | --------------------- |
| 1   | `deadlift electromyographic systematic review`                              | 1                     | 32107499              |
| 2   | `bench press surface electromyography systematic review`                    | 3                     | 28170449              |
| 3   | `hip thrust muscular activation systematic review`                          | 1                     | 31191088              |
| 4   | `squat muscle activation review electromyography`                           | 37 (first 8 screened) | 22373894, 32132843    |
| 5   | `back squat electromyography depth gluteus maximus vastus`                  | 6                     | 12173958, 33477561    |
| 6   | `pull-up chin-up electromyographic muscle activation latissimus`            | 1                     | 21068680              |
| 7   | `shoulder press electromyography deltoid`                                   | 35 (first 8 screened) | 33555823 (bench grip) |
| 8   | `Saeterbakken shoulder presses body position loading modality` (known-item) | 1                     | 23096062              |
| 9   | `rowing exercises trunk muscle activation lumbar spine load`                | 5                     | 19620925              |
| 10  | `elbow flexors electromyography curl biceps brachioradialis`                | 5                     | 36976950, 30013836    |

Screening: titles and abstracts; included if the record reports surface EMG
in healthy trained adults for the named lift, or is a review of such studies.
Excluded from use: unstable-surface training meta-analysis (40718776, off
topic), single-joint threshold study (34611058), seated machine curls
(19387393), Swiss-ball pressing (20300023), incline chest press angles
(20512064; relevant to the incline bench, not the lifts here).

## Limits a reviewer should weigh

- Surface EMG amplitude is excitation, not force or hypertrophy stimulus. The
  lens says so on screen.
- Searches 6 to 10 found single small studies (n = 7 to 25). Those items are
  rated `low`.
- A dedicated contradiction search was not run per item. Known disagreement
  recorded: the squat review (22373894) reports that stance width did not
  significantly change activation, while 33477561 reports greater vastus
  lateralis and adductor longus activity with a wide stance in bodybuilders.
  The lens item for adductor longus states the stance-specific finding and is
  rated `low`.
- Items marked `inference` are not EMG findings. They rest on the muscle's
  anatomical action (Gray 1918 plus StatPearls) and are labelled as hypotheses.
