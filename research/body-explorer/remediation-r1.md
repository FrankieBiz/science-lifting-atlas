# ATLAS-A remediation after independent review r1 (2026-12-06)

Author: Claude Research role (Lane A). Responds to `reviews/citations/ATLAS-A-r1.md`
(43 pass, 329 fail at manifest commit `c9a1d9b`). Verdict files were not edited.

## Counts

- Passed in r1 and left byte-for-byte unchanged (still published): **43**
- Withdrawn: **10** (listed below with reasons)
- Corrected and waiting for the bounded recheck (r2): **319**
- Total now drafted: **362**

Nothing that failed r1 is published. Every corrected claim has a new checksum, so
the r1 verdicts no longer match it and `compile.mjs` keeps it out of the public
build until an r2 verdict passes it.

## Patterns fixed at the root

1. **Gray (1918) page locators.** The page lookup joined `hocr_pageindex.json` to
   `page_numbers.json` by array position. The page list starts at leaf 1 and the
   index at leaf 0, so every printed page came out one too high. The builder
   check (`check-citations.mjs`) had the same bug and also accepted a heading on
   the previous page, which hid it. Fixed: the checker now joins on `leafNum` and
   looks only at the cited pages. All Gray locators of non-passing claims were
   moved to the printed page the reviewer reported, or, where the note gave no
   page, re-found with the corrected mapping; passed claims were not touched.
   The checker now reports 5 heading misses: 3 on claims r1 passed as cited, and
   2 where the OCR spells the heading "Glutseus" (the reviewer confirmed p. 474).
2. **StatPearls author lists.** The catalog builder collected every `<surname>`
   in the chapter, including the reference list. Authors now come only from the
   chapter's contributor group (e.g. Teres Major: Syros A, Rizzo MG; Forearm
   Muscles: Mitchell B, Whited L).
3. **One-source details.** Where a fact had a detail only one source states
   (a facet, a lip, an extent such as "upper two-thirds", a root range), the
   claim text was cut back to what both sources state. Where the two sources
   disagree (root levels, posterior scalene levels, rectus femoris tendon names,
   supinator attachment, psoas levels), the claim states the common ground and
   the qualifier names each source's account.
4. **Wrong second source.** Claims whose second citation did not cover the
   point were re-cited to a chapter that does (e.g. adductor actions to Medial
   Thigh Muscles, anconeus nerve to Arm Muscles, transversus insertion to
   Anterolateral Abdominal Wall), or withdrawn.
5. **Movement lens.** Phase and population are now stated where a finding is
   phase-specific (squat adductor and erector items, curl items); "did not
   change" became "did not differ significantly"; hip-thrust ordering is
   described as a ranking of excitation, not a timeline; the deadlift erector
   item is a stabilizer, with the role marked as the atlas's anatomical reading;
   brachialis in the curl is a synergist (unmeasured, inferred); the squat
   quadriceps item is marked inference because neither abstract ranks it.

## Withdrawn claims

- `bx-anconeus-actions`: Only Gray (1918) states its action; no second source found.
- `bx-erector-spinae-origin`: StatPearls does not give the common tendon of origin; only Gray (1918) does.
- `bx-extensor-carpi-radialis-longus-actions`: The cited StatPearls chapter (ECRB) does not state ECRL actions; no second source found.
- `bx-pectoralis-major-abdominal-origin`: The cited StatPearls section does not describe the abdominal part separately.
- `bx-pectoralis-major-sternocostal-actions`: Head-specific actions are supported by StatPearls only; Gray (1918) gives actions for the whole muscle.
- `bx-pronator-quadratus-innervation`: The cited StatPearls passage does not mention pronator quadratus; no second source found.
- `bx-transversus-abdominis-actions`: The cited StatPearls passage gives abdominal-wall functions in general, not for transversus abdominis.
- `bx-trapezius-ascending-insertion`: StatPearls gives insertions for the whole muscle only, not for the inferior fibres.
- `bx-trapezius-descending-insertion`: StatPearls gives insertions for the whole muscle only, not for the superior fibres.
- `bx-trapezius-transverse-insertion`: StatPearls gives insertions for the whole muscle only, not for the middle fibres.

## Claims for the bounded recheck (r2)

Exactly these ids, at the checksums in `research/body-explorer/claims-manifest.json`:

```
bx-abductor-pollicis-longus-insertion
bx-adductor-brevis-actions
bx-adductor-brevis-innervation
bx-adductor-brevis-insertion
bx-adductor-brevis-origin
bx-adductor-longus-actions
bx-adductor-longus-innervation
bx-adductor-longus-insertion
bx-adductor-longus-origin
bx-adductor-magnus-actions
bx-adductor-magnus-innervation
bx-adductor-magnus-insertion
bx-adductor-magnus-origin
bx-anconeus-innervation
bx-anconeus-insertion
bx-anconeus-origin
bx-biceps-brachii-actions
bx-biceps-brachii-innervation
bx-biceps-femoris-actions
bx-biceps-femoris-innervation
bx-biceps-femoris-long-head-origin
bx-biceps-long-head-origin
bx-biceps-short-head-origin
bx-brachialis-actions
bx-brachialis-innervation
bx-brachialis-insertion
bx-brachioradialis-actions
bx-brachioradialis-innervation
bx-brachioradialis-insertion
bx-brachioradialis-origin
bx-calcaneal-tendon-insertion
bx-coracobrachialis-actions
bx-coracobrachialis-innervation
bx-coracobrachialis-insertion
bx-coracobrachialis-origin
bx-deep-hip-rotators-actions
bx-deltoid-acromial-actions
bx-deltoid-acromial-origin
bx-deltoid-actions
bx-deltoid-clavicular-actions
bx-deltoid-clavicular-origin
bx-deltoid-innervation
bx-deltoid-spinal-actions
bx-deltoid-spinal-origin
bx-erector-spinae-actions
bx-erector-spinae-innervation
bx-extensor-carpi-radialis-brevis-actions
bx-extensor-carpi-radialis-brevis-innervation
bx-extensor-carpi-radialis-brevis-insertion
bx-extensor-carpi-radialis-brevis-origin
bx-extensor-carpi-radialis-longus-innervation
bx-extensor-carpi-radialis-longus-insertion
bx-extensor-carpi-radialis-longus-origin
bx-extensor-carpi-ulnaris-actions
bx-extensor-carpi-ulnaris-innervation
bx-extensor-carpi-ulnaris-insertion
bx-extensor-carpi-ulnaris-origin
bx-extensor-digitorum-innervation
bx-extensor-digitorum-insertion
bx-extensor-digitorum-longus-actions
bx-extensor-digitorum-longus-innervation
bx-extensor-digitorum-longus-origin
bx-extensor-digitorum-origin
bx-extensor-hallucis-longus-actions
bx-extensor-hallucis-longus-innervation
bx-extensor-hallucis-longus-insertion
bx-extensor-hallucis-longus-origin
bx-extensor-indicis-insertion
bx-extensor-indicis-origin
bx-extensor-pollicis-brevis-insertion
bx-extensor-pollicis-longus-insertion
bx-extensor-pollicis-longus-origin
bx-external-oblique-actions
bx-external-oblique-innervation
bx-external-oblique-origin
bx-fibularis-brevis-actions
bx-fibularis-brevis-innervation
bx-fibularis-brevis-insertion
bx-fibularis-brevis-origin
bx-fibularis-longus-actions
bx-fibularis-longus-innervation
bx-fibularis-longus-insertion
bx-fibularis-longus-origin
bx-fibularis-tertius-actions
bx-fibularis-tertius-insertion
bx-fibularis-tertius-origin
bx-flexor-carpi-radialis-innervation
bx-flexor-carpi-radialis-insertion
bx-flexor-carpi-radialis-origin
bx-flexor-carpi-ulnaris-actions
bx-flexor-carpi-ulnaris-innervation
bx-flexor-carpi-ulnaris-insertion
bx-flexor-digitorum-longus-actions
bx-flexor-digitorum-longus-innervation
bx-flexor-digitorum-longus-insertion
bx-flexor-digitorum-longus-origin
bx-flexor-digitorum-profundus-actions
bx-flexor-digitorum-profundus-innervation
bx-flexor-digitorum-profundus-insertion
bx-flexor-digitorum-profundus-origin
bx-flexor-digitorum-superficialis-actions
bx-flexor-digitorum-superficialis-innervation
bx-flexor-digitorum-superficialis-insertion
bx-flexor-digitorum-superficialis-origin
bx-flexor-hallucis-longus-actions
bx-flexor-hallucis-longus-innervation
bx-flexor-hallucis-longus-insertion
bx-flexor-hallucis-longus-origin
bx-flexor-pollicis-longus-innervation
bx-flexor-pollicis-longus-insertion
bx-flexor-pollicis-longus-origin
bx-gastrocnemius-actions
bx-gastrocnemius-innervation
bx-gastrocnemius-insertion
bx-gastrocnemius-lateral-head-origin
bx-gastrocnemius-medial-head-origin
bx-gemelli-actions
bx-gemelli-insertion
bx-gemelli-origin
bx-gluteus-maximus-actions
bx-gluteus-maximus-innervation
bx-gluteus-maximus-insertion
bx-gluteus-maximus-origin
bx-gluteus-medius-actions
bx-gluteus-medius-innervation
bx-gluteus-medius-insertion
bx-gluteus-minimus-actions
bx-gluteus-minimus-innervation
bx-gluteus-minimus-insertion
bx-gluteus-minimus-origin
bx-gracilis-actions
bx-gracilis-innervation
bx-gracilis-origin
bx-iliacus-innervation
bx-iliacus-origin
bx-iliopsoas-actions
bx-iliotibial-tract-insertion
bx-infraspinatus-actions
bx-infraspinatus-innervation
bx-infraspinatus-insertion
bx-infraspinatus-origin
bx-intercostals-innervation
bx-intercostals-origin
bx-internal-oblique-actions
bx-internal-oblique-innervation
bx-internal-oblique-insertion
bx-internal-oblique-origin
bx-latissimus-dorsi-actions
bx-latissimus-dorsi-innervation
bx-latissimus-dorsi-origin
bx-levator-scapulae-actions
bx-levator-scapulae-innervation
bx-levator-scapulae-insertion
bx-levator-scapulae-origin
bx-longissimus-insertion
bx-multifidus-innervation
bx-multifidus-insertion
bx-multifidus-origin
bx-obturator-externus-actions
bx-obturator-externus-innervation
bx-obturator-externus-insertion
bx-obturator-externus-origin
bx-obturator-internus-innervation
bx-obturator-internus-insertion
bx-obturator-internus-origin
bx-palmaris-longus-insertion
bx-palmaris-longus-origin
bx-pectineus-actions
bx-pectineus-innervation
bx-pectineus-insertion
bx-pectineus-origin
bx-pectoralis-major-actions
bx-pectoralis-major-clavicular-actions
bx-pectoralis-major-innervation
bx-pectoralis-major-insertion
bx-pectoralis-major-sternocostal-innervation
bx-pectoralis-minor-innervation
bx-piriformis-actions
bx-piriformis-innervation
bx-piriformis-insertion
bx-piriformis-origin
bx-plantaris-actions
bx-plantaris-insertion
bx-plantaris-origin
bx-popliteus-actions
bx-popliteus-innervation
bx-pronator-quadratus-actions
bx-pronator-quadratus-insertion
bx-pronator-quadratus-origin
bx-pronator-teres-actions
bx-pronator-teres-innervation
bx-pronator-teres-insertion
bx-pronator-teres-origin
bx-psoas-major-innervation
bx-psoas-major-origin
bx-quadratus-lumborum-actions
bx-quadratus-lumborum-insertion
bx-quadratus-lumborum-origin
bx-quadriceps-actions
bx-quadriceps-innervation
bx-quadriceps-insertion
bx-rectus-abdominis-actions
bx-rectus-abdominis-innervation
bx-rectus-femoris-actions
bx-rectus-femoris-origin
bx-rhomboid-major-insertion
bx-rhomboid-major-origin
bx-rhomboid-minor-insertion
bx-rhomboid-minor-origin
bx-rhomboids-actions
bx-rhomboids-innervation
bx-sartorius-actions
bx-sartorius-innervation
bx-sartorius-insertion
bx-sartorius-origin
bx-scalenes-actions
bx-scalenes-innervation
bx-scalenes-insertion
bx-scalenes-origin
bx-semimembranosus-actions
bx-semimembranosus-innervation
bx-semimembranosus-insertion
bx-semimembranosus-origin
bx-semispinalis-innervation
bx-semispinalis-insertion
bx-semispinalis-origin
bx-semitendinosus-actions
bx-semitendinosus-innervation
bx-semitendinosus-insertion
bx-semitendinosus-origin
bx-serratus-anterior-actions
bx-serratus-anterior-innervation
bx-serratus-anterior-insertion
bx-serratus-anterior-origin
bx-soleus-actions
bx-soleus-innervation
bx-soleus-insertion
bx-soleus-origin
bx-splenius-actions
bx-splenius-innervation
bx-splenius-insertion
bx-splenius-origin
bx-sternocleidomastoid-actions
bx-sternocleidomastoid-innervation
bx-sternocleidomastoid-insertion
bx-sternocleidomastoid-origin
bx-subclavius-innervation
bx-subclavius-insertion
bx-subclavius-origin
bx-subscapularis-actions
bx-subscapularis-innervation
bx-subscapularis-insertion
bx-subscapularis-origin
bx-supinator-actions
bx-supinator-innervation
bx-supinator-insertion
bx-supinator-origin
bx-supraspinatus-actions
bx-supraspinatus-innervation
bx-supraspinatus-origin
bx-tensor-fasciae-latae-actions
bx-tensor-fasciae-latae-innervation
bx-tensor-fasciae-latae-insertion
bx-tensor-fasciae-latae-origin
bx-teres-major-actions
bx-teres-major-innervation
bx-teres-major-insertion
bx-teres-major-origin
bx-teres-minor-actions
bx-teres-minor-innervation
bx-teres-minor-insertion
bx-teres-minor-origin
bx-tibialis-anterior-actions
bx-tibialis-anterior-innervation
bx-tibialis-anterior-insertion
bx-tibialis-anterior-origin
bx-tibialis-posterior-actions
bx-tibialis-posterior-innervation
bx-tibialis-posterior-origin
bx-transversus-abdominis-innervation
bx-transversus-abdominis-insertion
bx-transversus-abdominis-origin
bx-trapezius-actions
bx-trapezius-ascending-actions
bx-trapezius-ascending-origin
bx-trapezius-descending-actions
bx-trapezius-descending-origin
bx-trapezius-innervation
bx-trapezius-insertion
bx-trapezius-origin
bx-trapezius-transverse-actions
bx-trapezius-transverse-origin
bx-triceps-brachii-actions
bx-triceps-brachii-innervation
bx-triceps-brachii-insertion
bx-triceps-lateral-head-origin
bx-triceps-long-head-origin
bx-triceps-medial-head-origin
bx-vastus-intermedius-origin
bx-vastus-lateralis-origin
bx-vastus-medialis-insertion
bx-vastus-medialis-origin
lens-back-squat-adductor-longus
lens-back-squat-biceps-femoris
lens-back-squat-erector-spinae
lens-back-squat-quadriceps
lens-barbell-row-biceps-brachii
lens-barbell-row-rhomboids
lens-bench-press-triceps-brachii
lens-biceps-curl-biceps-brachii
lens-biceps-curl-brachialis
lens-biceps-curl-deltoid-clavicular
lens-deadlift-erector-spinae
lens-hip-thrust-erector-spinae
lens-hip-thrust-gluteus-maximus
lens-hip-thrust-quadriceps
lens-overhead-press-deltoid
lens-overhead-press-serratus-anterior
lens-overhead-press-trapezius
```
