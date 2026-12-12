# Graph Report - anti-slop-bootstrap  (2026-12-12)

## Corpus Check
- Large corpus: 424 files · ~1,044,765 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 2109 nodes · 3633 edges · 115 communities (106 shown, 9 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 191 edges (avg confidence: 0.85)
- Token cost: 1,591,956 input · 0 output

## Community Hubs (Navigation)
- Research Integrity Gate
- Asset Spike Scorecard
- Foundation Verify and Handoff
- Foundation Release Reviews
- Anatomy Asset Licensing
- Asset Full Benchmark
- SBLA-008/009 Evidence Reviews
- Evidence Zod Schemas
- Body Explorer Catalog and Tour
- Package Dependencies
- Pages Deploy Workflow
- Package Scripts
- Explorer Selection Controller
- Evidence Graph Compiler
- Explorer Sheet and Evidence UI
- Asset Mesh Mapping
- Explorer Model Manifest
- BodyParts3D Conversion Pipeline
- Content Validation Rules
- Content and Source Status Validators
- SBLA-004 to 007 Reviews
- Explorer Evidence Compiler
- Claim Cards and Owner Review Routes
- Runbooks and Execution Quality
- Product Truth and Infra ADRs
- Source Status Refresh Schema
- Explorer Body Materials
- Agent Operating Contract
- GLB Optimization Pipeline
- Explorer Stage and Studio
- Master Plan Core Concepts
- SBLA-011 Review R1
- Source Status Fetchers
- Pectoral Slice Content Drafts
- CI Workflow
- Static Portability Server
- Body Model Layers and Peel
- Source Status Workflow
- Claim Pages Loader
- Evidence Schema Design Docs
- MDX Claim Lint
- Asset Conversion Tests
- Explorer Asset Build Plan
- SBLA-009 Promotion Script
- SBLA-011 R3 Recheck
- Source Status Refresh Tests
- Handoffs and Publication States
- Playwright Site Crawl Tests
- Foundation Gate Tests
- Asset Decision Validator
- Same-Origin Resource Checks
- Design System and Explorer Look
- SBLA-008 Research Questions
- Role Path Boundaries
- Benchmark Test Fixtures
- Astro Claim Components
- Blender Subset Export
- Retraction and Source Control
- Explorer Screenshot Scripts
- Blender Release Provenance
- Licensing and Notices
- SBLA Task Queue and Plans
- Foundation Adapter Tests
- Movement Lens Evidence
- PLAN-004 Retraction Handling
- SBLA-008 Search Strategy
- Explorer Camera Framing
- Role Paths CLI Tests
- Architecture ADRs
- Windows Setup and AI Review
- Site Layout and Navigation
- Citation Locator Checker
- SBLA-009 Screening Handoff
- GLB Node Name Swap
- TypeScript Config
- SBLA-009 Evidence Synthesis
- GLB Mesh Health Checks
- Source Status Check Script
- Site Search Modal
- ATLAS-A Content Handoffs
- Relative Asset URL Rewriter
- ESLint Config
- Asset Benchmark Runner
- Staged Artifact Publishing
- Build Manifest Writer
- Blend File Inspector
- PLAN-004 Evidence Reviews
- Raw GLB Evidence
- 2D Anatomy Viewer
- pnpm Workspace Config
- ATLAS-A Remediation
- ATLAS-A Citation Reviews
- SBLA-003 Hosting Reviews
- Certainty Scale and Language
- Reserved Methodology Docs
- Review Stop Rule
- Anatomy Audit and Mesh Flags
- Asset Coverage Targets
- Explorer Asset Fetch Scripts
- Exercise Comparison Widget
- Explorer Structure Search
- Source Status Dates
- 3D Runtime Dependencies
- Screenshot Set Script
- UI Slop Gate
- Status Refresh Application
- SBLA-005 Poster Images
- Body Explorer Posters
- Evidence Source Fetch
- Retraction Watch Parsing
- remark-mdx Dependency
- remark-parse Dependency
- Health Check

## God Nodes (most connected - your core abstractions)
1. `mountBodyExplorer()` - 67 edges
2. `Master Product, Evidence, and Execution Plan` - 42 edges
3. `scripts` - 39 edges
4. `vitest` - 38 edges
5. `BodyModel` - 22 edges
6. `main()` - 20 edges
7. `@playwright/test` - 18 edges
8. `validateResearchBundle()` - 18 edges
9. `SBLA-009 appraisal` - 15 edges
10. `runFullBenchmark()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Explorer evidence gate (verdict file per checksum)` --semantically_similar_to--> `Publication guardrails`  [INFERRED] [semantically similar]
  .agents/handoffs/atlas-a-content-2026-12.md → AGENTS.md
- `I7-R3 closure remediation (two exception sites)` --references--> `crossesAssertionBoundary()`  [EXTRACTED]
  reviews/releases/SBLA-011-r3-remediation-handoff.md → src/lib/content/validation.ts
- `N9-R4: incomplete NEW_ASSERTION_BOUNDARY vocabulary` --references--> `crossesAssertionBoundary()`  [EXTRACTED]
  reviews/releases/SBLA-011-r4.md → src/lib/content/validation.ts
- `SBLA-011 criterion-13 focused recheck R3 (FAIL)` --references--> `lintClaimLanguage()`  [EXTRACTED]
  reviews/releases/SBLA-011-r3.md → src/lib/content/validation.ts
- `Drafts and published content separate trees` --conceptually_related_to--> `Roles and write boundaries (Codex, Claude Research, Claude Review)`  [INFERRED]
  docs/adr/0002-content-data-and-graph.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Static-first, zero-cost hosting and analytics decisions** — docs_adr_0001_static_first_architecture_static_first_decision, docs_adr_0003_hosting_and_asset_delivery_cloudflare_pages_primary, docs_adr_0004_analytics_launch_without_analytics, docs_adr_0005_zero_cost_infrastructure_model_zero_cost_model, docs_adr_0002_content_data_and_graph_generated_graph [INFERRED 0.85]
- **Risk-tiered review and parallel delivery policy** — docs_adr_0007_throughput_and_parallel_delivery_d1_risk_tiers, docs_adr_0007_throughput_and_parallel_delivery_d2_round_cap, docs_adr_0007_throughput_and_parallel_delivery_d4_claim_tier_pipeline, docs_adr_0007_throughput_and_parallel_delivery_d5_parallel_lanes, agents_review_tiers, agents_parallel_lanes, agents_evidence_pipeline_tiers [INFERRED 0.85]
- **Mixed licensing regime (GPL code, CC BY-SA models, reserved content)** — notice_gpl3_only_app_code, license_assets_z_anatomy_models_cc_by_sa, license_assets_bodyparts3d_cc_by, notice_content_all_rights_reserved, license_assets_share_alike_app_code [INFERRED 0.95]
- **Anatomy asset licensing decision chain** — docs_licenses_anatomy_assets_gate_a_decision, docs_product_gates_sbla_006_asset_decision_decision_yes, docs_superpowers_plans_2026_09_09_sbla_006_asset_decision_hybrid_direction, docs_product_master_plan_asset_scorecard [INFERRED 0.85]
- **Evidence validation toolchain** — docs_authoring_evidence_record_errors_validate_commands, docs_authoring_research_integrity_errors_validate_research, docs_superpowers_plans_2026_09_09_sbla_007_evidence_schemas_zod_schemas, docs_superpowers_plans_2026_09_09_sbla_007_evidence_schemas_cross_record_validation [INFERRED 0.85]
- **Multi-agent governance and handoff protocol** — docs_product_master_plan_ownership_matrix, docs_product_master_plan_conflict_edit_rules, docs_runbooks_branch_and_worktree_role_path_gate, docs_runbooks_current_work_ledger_rules, docs_runbooks_handoff_template_template_sections [INFERRED 0.85]
- **PLAN-004 retraction incident flow (decision, R1 remediation, application)** — research_packets_plan_004_handoff, research_packets_plan_004_r1_remediation_handoff, research_packets_plan_004_application_handoff, research_syntheses_plan_004_retraction_decision [EXTRACTED 1.00]
- **SBLA-008 scope packet (questions, search strategy, eligibility plan, handoff)** — research_questions_sbla_008_vertical_slice, research_searches_sbla_008_search_strategy, research_screening_sbla_008_eligibility_plan, research_packets_sbla_008_handoff [EXTRACTED 1.00]
- **ATLAS-A claim review cycle (brief, r1 remediation, r2 remediation, lens searches)** — research_body_explorer_review_brief, research_body_explorer_remediation_r1, research_body_explorer_remediation_r2, research_body_explorer_lens_searches [INFERRED 0.85]
- **PLAN-004 retraction decision, R1 and R2 reviews** — research_syntheses_plan_004_retraction_decision, reviews_evidence_plan_004_r1, reviews_evidence_plan_004_r2 [EXTRACTED 1.00]
- **SBLA-008 scope artifact, R1 review, and downstream SBLA-009 synthesis** — research_searches_sbla_008_search_strategy, reviews_evidence_sbla_008_r1, research_syntheses_sbla_009_synthesis [EXTRACTED 1.00]
- **ATLAS-A citation review rounds r1 and r2** — reviews_citations_atlas_a_r1, reviews_citations_atlas_a_r2, reviews_citations_atlas_a_r1_two_source_rule [EXTRACTED 1.00]
- **SBLA-008 review rounds r1 to r3 (FAIL, FAIL, PASS)** — reviews_evidence_sbla_008_r2, reviews_evidence_sbla_008_r3, reviews_evidence_sbla_008_r2_review_stop_rule [EXTRACTED 0.95]
- **SBLA-009 review rounds r1 to r4 (FAIL, FAIL, FAIL, PASS)** — reviews_evidence_sbla_009_r1, reviews_evidence_sbla_009_r2, reviews_evidence_sbla_009_r3, reviews_evidence_sbla_009_r4 [EXTRACTED 0.95]
- **Overstrong or universal wording defect class across SBLA-009 rounds** — reviews_evidence_sbla_009_r1_absence_unbounded_wording, reviews_evidence_sbla_009_r2_finding_n4_universal_wording, reviews_evidence_sbla_009_r3_finding_n5_1_unpropagated_weakening [INFERRED 0.85]
- **SBLA-002 review rounds R1 to R5** — reviews_releases_sbla_002_r1_document, reviews_releases_sbla_002_r2_document, reviews_releases_sbla_002_r3_document, reviews_releases_sbla_002_r4_document, reviews_releases_sbla_002_r5_document [EXTRACTED 1.00]
- **PLAN-001 execution-quality contract and its review cycle** — reviews_releases_plan_001_handoff_document, reviews_releases_plan_001_r1_document, reviews_releases_plan_001_remediation_handoff_document, reviews_releases_plan_001_r2_document, reviews_releases_plan_001_acceptance_document [EXTRACTED 1.00]
- **SBLA-002 role boundary enforcement (policy, checker, validator)** — reviews_releases_sbla_002_handoff_operating_policy_json, reviews_releases_sbla_002_handoff_role_path_boundary_checker, reviews_releases_sbla_002_handoff_operating_model_validator [EXTRACTED 1.00]
- **Asset license, benchmark and decision handoff chain (SBLA-004 to SBLA-006)** — reviews_releases_sbla_004_handoff, reviews_releases_sbla_005_handoff, reviews_releases_sbla_006_handoff [EXTRACTED 0.90]
- **SBLA-007 R1 Important findings against the evidence schema authority** — reviews_releases_sbla_007_r1_timestamp_ordering, reviews_releases_sbla_007_r1_change_record_review_dates, reviews_releases_sbla_007_r1_calibration_token_bypass [EXTRACTED 0.90]
- **SBLA-009 integrity gate build, review and remediation chain** — reviews_releases_sbla_009_research_integrity_gate_handoff, reviews_releases_sbla_009_research_integrity_gate_r1, reviews_releases_sbla_009_research_integrity_gate_r1_remediation_handoff, reviews_releases_sbla_009_research_integrity_gate_r2, reviews_releases_sbla_009_research_integrity_gate_r2_remediation_handoff, reviews_releases_sbla_009_research_integrity_gate_r3 [EXTRACTED 1.00]
- **SBLA-011 build, review and remediation chain** — reviews_releases_sbla_011_handoff, reviews_releases_sbla_011_r1, reviews_releases_sbla_011_r1_remediation_handoff, reviews_releases_sbla_011_r2, reviews_releases_sbla_011_r2_remediation_handoff [EXTRACTED 1.00]
- **SBLA-009 frozen scientific scope and evidence architecture decisions** — reviews_releases_sbla_009_prerequisite_decisions_u2_narrow_cable_fly, reviews_releases_sbla_009_prerequisite_decisions_a2_difference_in_change, reviews_releases_sbla_009_prerequisite_decisions_u3_contralateral_sensitivity, reviews_releases_sbla_009_prerequisite_decisions_u4_regional_secondary, reviews_releases_sbla_009_prerequisite_decisions_u5_include_non_english, reviews_releases_sbla_009_prerequisite_decisions_se_u2_packet_plus_companions, reviews_releases_sbla_009_prerequisite_decisions_se_u1_publication_stage [EXTRACTED 1.00]
- **SBLA-011 criterion-13 remediation and review chain** — reviews_releases_sbla_011_r3, reviews_releases_sbla_011_r3_remediation_handoff, reviews_releases_sbla_011_r4 [EXTRACTED 1.00]
- **Body explorer asset build pipeline** — scripts_body_explorer_readme_fetch_sources, scripts_body_explorer_build_plan, scripts_body_explorer_blender_export_subset, scripts_body_explorer_optimize, scripts_body_explorer_write_manifest [EXTRACTED 1.00]

## Communities (115 total, 9 thin omitted)

### Community 0 - "Research Integrity Gate"
Cohesion: 0.05
Nodes (63): Research companion integrity gate, Acquisition attempt structure, Four-file research bundle (search, screening, extraction, packet), Frozen reconciliation equations, Research gate stable issue codes, Retrieval events default contract, pnpm validate:research gate, SBLA-009 research-companion integrity gate handoff (+55 more)

### Community 1 - "Asset Spike Scorecard"
Cohesion: 0.06
Nodes (56): ACCEPTED_LEGACY_LICENSE_SHA256, ASSET_SCORE_RUBRIC, CRITERION_CONTRACT_SHA256, DATE_FIELDS, deepFreeze(), deriveCoverageScore(), deriveCriterionScore(), deriveLicenseScore() (+48 more)

### Community 2 - "Foundation Verify and Handoff"
Cohesion: 0.05
Nodes (45): EXPECTED_PACKAGE_MANAGER, hasOrderedVerifySteps(), REQUIRED_PATHS, REQUIRED_SCRIPTS, REQUIRED_VERIFY_STEPS, REQUIRED_WORKFLOW_SNIPPETS, validateFoundation(), FORBIDDEN_DOC_SNIPPETS (+37 more)

### Community 3 - "Foundation Release Reviews"
Cohesion: 0.05
Nodes (51): ADR 0006 execution quality and validation gates, Deferred Minor findings M-9 to M-11 (operating-model hardening), PLAN-001 owner acceptance, PLAN-001 handoff: execution quality correction, operating-policy.json qualityControl fields, SBLA-004 stale branch reconciliation direction, SBLA-012 3-5 participant formative usability check, PLAN-001 Round 1 review (FAIL) (+43 more)

### Community 4 - "Anatomy Asset Licensing"
Cohesion: 0.07
Nodes (51): Anatomy asset license inventory, BodyParts3D 4.0 / Anatomography (CC BY 4.0), Five 2D-only gaps (latissimus, rectus abdominis, internal oblique, transversus abdominis, multifidus), Gate A: 2D-authoritative hybrid, no purchase, Asset handling rules, Historical CC BY-SA 2.1 Japan notice, OpenStax A&P 2e (NC-SA, LLM ingestion prohibited), Path A purchased commercial asset (placeholder) (+43 more)

### Community 5 - "Asset Full Benchmark"
Cohesion: 0.09
Nodes (48): aggregates(), BENCHMARK_PROTOCOL, bindPerformanceEvidence(), browserMeasurement(), BUDGETS, bytesPerComponent(), CAMERA_FIT_CONTRACT, componentBytes (+40 more)

### Community 6 - "SBLA-008/009 Evidence Reviews"
Cohesion: 0.05
Nodes (39): Evidence review SBLA-008 round 2 (FAIL), Cochrane Search Manager grammar independently confirmed, evidencePacketSchema strict gap (SU8, SE-U2, SE-U1), I-3: S2 PubMed string returns HTTP 414 on GET API path, I-4: handoff acceptance criteria and files section describe round 1, Content validator exemption for evidence review reports, Evidence review SBLA-008 round 3 (PASS), M-11: declared-item count thirty-three vs 31 (+31 more)

### Community 7 - "Evidence Zod Schemas"
Cohesion: 0.07
Nodes (38): collections, approvalManifestSchema, Certainty, certaintySchema, changeRecordSchema, ClaimRecord, claimSchema, commonEntityFields (+30 more)

### Community 8 - "Body Explorer Catalog and Tour"
Cohesion: 0.07
Nodes (34): applyDrafts(), byId, catalog, DraftEntry, Muscle, MuscleLayer, MuscleRecord, muscles (+26 more)

### Community 9 - "Package Dependencies"
Cohesion: 0.07
Nodes (41): devDependencies, astro@7.2.9, @astrojs/check@0.9.10, cookie@2.0.1, eslint@9.39.5, eslint-plugin-jsx-a11y@6.10.2, parse5@8.0.1, prettier@3.9.6 (+33 more)

### Community 10 - "Pages Deploy Workflow"
Cohesion: 0.05
Nodes (39): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, environment, needs (+31 more)

### Community 11 - "Package Scripts"
Cohesion: 0.05
Nodes (39): scripts, assets:benchmark, assets:conversion:contract, assets:coverage, assets:decision, assets:full-benchmark, assets:mesh-map, assets:spike (+31 more)

### Community 12 - "Explorer Selection Controller"
Cohesion: 0.11
Nodes (32): mountBodyExplorer(), announce(), applySelection(), choose(), clearSelection(), closeTools(), endDrag(), endSheetDrag() (+24 more)

### Community 13 - "Evidence Graph Compiler"
Cohesion: 0.11
Nodes (28): asOfIssues, outputPath, repositoryRoot, asOfIssues, repositoryRoot, canonicalize(), canonicalJson(), compareCodepoint() (+20 more)

### Community 14 - "Explorer Sheet and Evidence UI"
Cohesion: 0.07
Nodes (28): byRegion, evidenceSources, exerciseRecords, layers, Props, quickStarts, root, CERTAINTY_LABELS (+20 more)

### Community 15 - "Asset Mesh Mapping"
Cohesion: 0.12
Nodes (28): ARCHIVES, argumentsFrom(), buildMeshMapping(), canonicalize(), crc32(), CRC32_TABLE, descendants(), inspectExtractedArchive() (+20 more)

### Community 16 - "Explorer Model Manifest"
Cohesion: 0.06
Nodes (35): appCodeLicence, bytes, sha256, bytes, sha256, changes, bytes, meshes (+27 more)

### Community 17 - "BodyParts3D Conversion Pipeline"
Cohesion: 0.09
Nodes (11): baseline_auth_probe(), digest_bytes(), git_command(), load_authenticated_baseline(), load_committed_receipt(), outside_repository(), publication_policy(), publication_policy_probe() (+3 more)

### Community 18 - "Content Validation Rules"
Cohesion: 0.13
Nodes (27): ChangeRecord, assertIsoDate(), clauseContaining(), clausePrefixBefore(), clauseSuffixAfter(), COUNT_VALUES, countValue(), crossesAssertionBoundary() (+19 more)

### Community 19 - "Content and Source Status Validators"
Cohesion: 0.13
Nodes (25): SBLA-008 evidence-review Markdown validation repair handoff, Append-only -r<number>.md exemption under reviews/evidence, SBLA-009 content-drafts validation handoff, content-drafts is an authoring workspace, not a structured-record root, collectCrossLinks(), visit(), CROSS_LINK_ROOTS, crossLinkPath() (+17 more)

### Community 20 - "SBLA-004 to 007 Reviews"
Cohesion: 0.13
Nodes (26): SBLA-004 Handoff: asset license inventory and spike, BodyParts3D FJ1446.obj lawful sample, 28-target coverage evaluator (23 present, 5 absent), Deterministic fail-closed asset scorecard, SBLA-004 Review R1 (FAIL), I-2 coverage observation wrong in both directions, I-1 placeholder status bypasses license validation, SBLA-004 Review R2 (PASS) (+18 more)

### Community 21 - "Explorer Evidence Compiler"
Cohesion: 0.14
Nodes (23): CATALOG, DRAFTS, latestVerdicts(), main(), MANIFEST, OUTPUT, readJson(), REVIEWS (+15 more)

### Community 22 - "Claim Cards and Owner Review Routes"
Cohesion: 0.13
Nodes (18): certaintyLabels, eligibility, hasMixedEvidence, Props, sourceMap, typeLabels, localOwnerReview(), PROTOTYPE_ROUTES (+10 more)

### Community 23 - "Runbooks and Execution Quality"
Cohesion: 0.11
Nodes (26): ADR 0006 Execution quality and validation gates, ADR 0007 Throughput, risk-tiered review, parallel delivery, Conflict and edit rules, Handoff packet format, Branch and worktree runbook, Role-based branch naming codex/claude-research/claude-review, Finishing a task, Codex-only fast-forward integration (+18 more)

### Community 24 - "Product Truth and Infra ADRs"
Cohesion: 0.10
Nodes (19): Exploration before grep: query graphify-out/graph.json first, repo-anti-slop-bootstrap (missing-baseline rule), Run scripts/ui-slop-gate.sh and agent-browser before finishing UI work, No runtime AI in Release 1, Cloudflare Pages Free as proposed primary host, GitHub Pages second host proof, R2 not activated, Seven enumerated custom events (+11 more)

### Community 25 - "Source Status Refresh Schema"
Cohesion: 0.08
Nodes (24): RFC-4180, checksumSchema, entityIdSchema, isoDateSchema, isoTimestampSchema, nonEmptyTextSchema, CROSSREF_KIND, CrossrefUpdate (+16 more)

### Community 26 - "Explorer Body Materials"
Cohesion: 0.12
Nodes (18): three, Entry, ghostColor, Kind, LAYER_STOPS, LayerStop, Palette, PALETTE (+10 more)

### Community 27 - "Agent Operating Contract"
Cohesion: 0.13
Nodes (19): Gemini commit 7677f4a verified problems, PR handoff checklist, Command contract (pnpm verify etc.), Evidence pipeline tiers, Model routing and dispatch (copied from global AGENTS.md), operating-policy.json, Three parallel lanes: Product, Evidence, 3D, Publication guardrails (+11 more)

### Community 28 - "GLB Optimization Pipeline"
Cohesion: 0.08
Nodes (18): @gltf-transform/core@4.5.1, @gltf-transform/extensions@4.5.1, @gltf-transform/functions@4.5.1, meshoptimizer@1.3.0, @gltf-transform/core, @gltf-transform/extensions, @gltf-transform/functions, meshoptimizer (+10 more)

### Community 29 - "Explorer Stage and Studio"
Cohesion: 0.14
Nodes (9): LoadedPart, prepareGeometry(), Stage, StageOptions, ContactShadow, createStudioEnvironment(), createStudioLights(), floorTexture() (+1 more)

### Community 30 - "Master Plan Core Concepts"
Cohesion: 0.13
Nodes (18): ADR format and immutability rule, Graph integrity and approval manifest issue codes, Master Product, Evidence, and Execution Plan, Final acceptance rubric, WCAG 2.2 AA accessibility target, Immutable approval manifests, Enforceable claim rendering (Claim component, MDX AST lint), Claim-tier pipeline (ADR 0007 D4) (+10 more)

### Community 31 - "SBLA-011 Review R1"
Cohesion: 0.11
Nodes (23): SBLA-007 Review R2 (evidence schemas and validators), Proposed fix: whole-clause scan with digit-aware may/might exclusion, I-3: non-canonical date phrasing disables categorical-causal certainty gate, M-11: trailing same-clause calibration wrongly rejected, SBLA-011 production evidence vertical slice handoff, Approval manifest schema and publication coverage, Certainty-language lint exceptions, Deterministic evidence graph compiler (+15 more)

### Community 32 - "Source Status Fetchers"
Cohesion: 0.11
Nodes (19): cacheDirectory, checkedAt, entries, extractionArtifact, extractions, fetchReceipt(), history, historyDirectory (+11 more)

### Community 33 - "Pectoral Slice Content Drafts"
Cohesion: 0.12
Nodes (19): Bench angle and regional activation (unsettled), SBLA-009 atomic claims (referenced by claim ID), Draft status: unpublished, pending SBLA-010 audit, Grip width evidence mixed, Pec thickness gain, low certainty, Absence: no study of index cable fly, SBLA-009 atomic claims (referenced by claim ID), Draft status: unpublished, pending SBLA-010 audit (+11 more)

### Community 34 - "CI Workflow"
Cohesion: 0.09
Nodes (21): jobs, verify, name, on, pull_request, push, permissions, contents (+13 more)

### Community 35 - "Static Portability Server"
Cohesion: 0.16
Nodes (12): CONTENT_TYPES, filesystemErrorStatus(), isInside(), ADR-0003, respondToFilesystemError(), serveRequest(), serveStaticDirectory(), ADR-0003 (+4 more)

### Community 36 - "Body Model Layers and Peel"
Cohesion: 0.14
Nodes (3): Layer, BodyModel, BodyModelOptions

### Community 37 - "Source Status Workflow"
Cohesion: 0.10
Nodes (20): runs-on, steps, timeout-minutes, jobs, foundation-source-status, name, on, schedule (+12 more)

### Community 38 - "Claim Pages Loader"
Cohesion: 0.20
Nodes (12): buildClaimPages(), ClaimPages, claimsForPage(), entityClaimIds(), EntityRecord, loadClaimPages(), review, claimIds (+4 more)

### Community 39 - "Evidence Schema Design Docs"
Cohesion: 0.15
Nodes (19): Evidence record authoring errors, Fail-closed exit behavior, Record discovery and parsing issue codes, Review freshness issue codes, SBLA_AS_OF deterministic date, validate:content, validate:graph, evidence:status commands, Knowledge graph entity and relationship types, Update cadence (+11 more)

### Community 40 - "MDX Claim Lint"
Cohesion: 0.18
Nodes (17): contentRoot, issues, paths, repositoryRoot, AstNode, hasAttribute(), hasNamedAttribute(), isPresentationNode() (+9 more)

### Community 41 - "Asset Conversion Tests"
Cohesion: 0.14
Nodes (14): ArtifactFinals, baselineFixture(), conversionPath, MutableGlbDocument, receiptPath, runBaselineAuthProbe(), runPolicyProbe(), runPython() (+6 more)

### Community 42 - "Explorer Asset Build Plan"
Cohesion: 0.11
Nodes (14): catalog, ids, LAYER_BAKE, LAYER_FILE, missingTa2, nodes, plan, ROOT (+6 more)

### Community 43 - "SBLA-009 Promotion Script"
Cohesion: 0.15
Nodes (18): assertValid(), claimIdsInMarkdown(), claimLifecycle(), claimRecord(), claimsPath, expectedFiles(), extractionsPath, formattedJson() (+10 more)

### Community 44 - "SBLA-011 R3 Recheck"
Cohesion: 0.15
Nodes (17): SBLA-011 criterion-13 focused recheck R3 (FAIL), Criterion 13: certainty-lint exceptions narrowly bounded, Owner governance options after R3 FAIL, I5-R2 finding (whole-clause exemption inheritance), I7-R3 finding (two lax certainty exceptions), Mechanism A: negation-prefix window launders universal, Mechanism B: single-causal-token whole-clause fallback, R2 Minor N1 closed: eight branches load-bearing (+9 more)

### Community 45 - "Source Status Refresh Tests"
Cohesion: 0.12
Nodes (12): crossrefNotice(), crossrefUpdatedByNotices(), crossrefUpdateFilterNotices(), parseCsv(), SourceStatusRefresh, correction, execFileAsync, IDENTIFIERS (+4 more)

### Community 46 - "Handoffs and Publication States"
Cohesion: 0.13
Nodes (14): CI repair (no clock faked), Draft function text excluded from public build, Porcelain head decision, Retracted source PMID 39764299 withdrawn, body-core and body-deep GLB loading, Z-Anatomy musculoskeletal+skin source decision, FrankieBiz/puffin vs merged product line conflict, Restored fail-closed publication (SBLA_012_PROTOTYPE) (+6 more)

### Community 47 - "Playwright Site Crawl Tests"
Cohesion: 0.16
Nodes (9): @playwright/test@1.62.1, @playwright/test, results, [url, gl = 'hardware', set = 'default'], VIEWPORTS, PROTOTYPE_ONLY, CrawlReport, crawlSite() (+1 more)

### Community 48 - "Foundation Gate Tests"
Cohesion: 0.16
Nodes (6): vitest, findUnexpectedRecordFiles(), FOUNDATION_PAGE_CONTRACT, FOUNDATION_PERFORMANCE_BUDGETS, FOUNDATION_VIEWPORTS, graph

### Community 49 - "Asset Decision Validator"
Cohesion: 0.21
Nodes (14): EXPECTED_DECISION, EXPECTED_EVIDENCE_PATHS, EXPECTED_MISSING_TARGET_IDS, extractGatePacketDecisionDigest(), isNonEmptyString(), isRecord(), readJson(), resolveRepositoryRoot() (+6 more)

### Community 50 - "Same-Origin Resource Checks"
Cohesion: 0.19
Nodes (15): appendSameOriginReferences(), collectSameOriginNavigationReferences(), collectSameOriginResourceReferences(), isElement(), isPathInsideMount(), isResourceMetadata(), NavigationReference, parseSrcset() (+7 more)

### Community 51 - "Design System and Explorer Look"
Cohesion: 0.15
Nodes (14): ACES tone mapping and contact shadow, Vercel preview deployment protection, Guided tour (10 steps, keyboard/clicker), Remaining mesh and presentation flaws, Section-plane peel rendering, Two-critique triage and polish pass, Body explorer design extension (--bx-* tokens), Clinical Cinematic aesthetic direction (+6 more)

### Community 52 - "SBLA-008 Research Questions"
Cohesion: 0.16
Nodes (13): SBLA-002 readiness fixture extraction, SBLA Claude Research Readiness Fixture (CC0), SBLA-008 handoff (scope, search strategy, eligibility plan), Cochrane Search Manager syntax unverified (SU9), D13: Europe PMC E1 unanchored count 334 disclosure, Finding I-3: PubMed GET 414 for S2, POST transport required, Three review rounds lineage (r1 FAIL, r2 FAIL, round 3 pending), SBLA-002 readiness research question (+5 more)

### Community 53 - "Role Path Boundaries"
Cohesion: 0.17
Nodes (13): allowedPaths, arguments_, changedEntries, changedPaths, execFileAsync, git(), issues, rawTokens (+5 more)

### Community 54 - "Benchmark Test Fixtures"
Cohesion: 0.17
Nodes (14): cameraFit, glbUrl, harnessUrl, manifestUrl, MutableProfile, MutableRecord, MutableRun, PerformanceAssessment (+6 more)

### Community 55 - "Astro Claim Components"
Cohesion: 0.16
Nodes (9): Claim and ClaimGroup Astro components, I1: preview prop bypasses publication eligibility, mixed, Props, sourceById, claimIds, Props, sources (+1 more)

### Community 56 - "Blender Subset Export"
Cohesion: 0.20
Nodes (7): apply_modifier_stack(), build_envelope(), is_secondary(), joined_bmesh(), link_new_object(), resolve_sources(), smooth_rims()

### Community 57 - "Retraction and Source Control"
Cohesion: 0.16
Nodes (15): Source status issue codes, Emergency static-site unpublish response, Explicitly prohibited behavior, Retraction and source status control, SBLA-009 appraisal, Q1 anatomy: regional differentiation five methods, G0132 duplicated pectoralis values, G0521 unread correction (+7 more)

### Community 58 - "Explorer Screenshot Scripts"
Cohesion: 0.18
Nodes (6): [url], report, [url, outDir], [outDir, ...shots], errors, [url, outDir, size = '1920x1080', prefix = 'tour']

### Community 59 - "Blender Release Provenance"
Cohesion: 0.18
Nodes (9): args_after_double_dash(), digest(), external_source(), main(), run_identity(), selected_meshes(), triangle_referenced_bounds(), validate_staged_release() (+1 more)

### Community 60 - "Licensing and Notices"
Cohesion: 0.22
Nodes (10): Open-source licensing decision GPL-3.0-only, FJ1446.obj sample (FMA45874), BodyParts3D sample and benchmark mesh CC BY 4.0, OpenStax A&P 2e (ineligible, not used), Share-alike reason for GPL app code, Z-Anatomy derived models CC BY-SA 4.0, Editorial content all rights reserved (open owner decision), Application code GPL-3.0-only (CC proxy section 14) (+2 more)

### Community 61 - "SBLA Task Queue and Plans"
Cohesion: 0.19
Nodes (11): Repository command contract (pnpm verify etc), First 20 tasks queue SBLA-001 to SBLA-020, Transfer state: SBLA-001..006 accepted, SBLA-007 in progress, SBLA-001 repository foundation plan, CI and source-status workflows, Stable package command scripts, contract.mjs foundation validator, Pinned stack Node 24.20.0 pnpm 11.24.0 Astro 7.2.9 (+3 more)

### Community 62 - "Foundation Adapter Tests"
Cohesion: 0.22
Nodes (9): copyScript(), createAdapterFixture(), execFileAsync, expectAdapterToRejectSymlink(), repositoryRoot, runAdapter(), runAdapterAt(), execFileAsync (+1 more)

### Community 63 - "Movement Lens Evidence"
Cohesion: 0.15
Nodes (10): Movement lens saved PubMed searches, Squat stance width contradictory findings, ATLAS-A after independent review r2, 334 published claims (307 anatomy, 27 lens), G1016 Schanke thesis decides Y attribute test (related, not index Y), Tier-1 estimand: difference in change in pectoralis size, Exercise X: barbell flat bench press definition, Exercise Y: bilateral standing cable fly at shoulder height (+2 more)

### Community 64 - "PLAN-004 Retraction Handling"
Cohesion: 0.19
Nodes (12): PLAN-004 application of R2-approved edits handoff, Builder integration and lifecycle tasks (promote, delete source, graph compile), Scientific field delta map for claims[13], PLAN-004 retraction decision handoff, claim-bench-press-inclination-shifts-regional-activation, Blocker B1: validator rejects .md in research/packets, Retracted source source-pmid-39764299 (DOI 10.1589/jpts.37.48), PLAN-004 R1 remediation handoff (+4 more)

### Community 65 - "SBLA-008 Search Strategy"
Cohesion: 0.15
Nodes (11): Cochrane Search Manager syntax unverified (SU9), Deliberate contradiction search plan, MeSH cannot address pectoralis major (D010369 no children), Search route map S1-S6, E1, C1, T1, O1, X1, P1, R1, V1, claim-bench-press-inclination-shifts-regional-activation, Retracted source source-pmid-39764299 (Chigira 2025 retraction), Contradiction map C-1 to C-17, SBLA-009 limitations L-1 to L-12 (+3 more)

### Community 66 - "Explorer Camera Framing"
Cohesion: 0.28
Nodes (13): compose(), focusCamera(), frameTourStep(), freeArea(), heroDistance(), instant(), loadDeep(), noteInteraction() (+5 more)

### Community 67 - "Role Paths CLI Tests"
Cohesion: 0.24
Nodes (12): checkerPath, commitFile(), commitSymlink(), createRepository(), execFileAsync, git(), operatingPolicyPath, removeAndCommit() (+4 more)

### Community 68 - "Architecture ADRs"
Cohesion: 0.18
Nodes (11): ADR README, ADR 0001 Static-first architecture, ADR 0002 Content data model and graph generation, ADR 0003 Hosting and asset delivery, ADR 0004 Analytics in Release 1, ADR 0005 $0/month infrastructure model, provider-quotas.json recorded external facts, Non-negotiable no-WebGL fallback (+3 more)

### Community 69 - "Windows Setup and AI Review"
Cohesion: 0.17
Nodes (12): Gate boundaries: bookkeeping not science, AI cross-review protocol, Work ownership matrix (Codex, Claude Research, Claude Review, owner), Windows setup runbook, Branch meanings main vs task branch, GitHub safety rules, Pinned Node 24.20.0 and pnpm 11.24.0, Windows transfer handoff (+4 more)

### Community 70 - "Site Layout and Navigation"
Cohesion: 0.17
Nodes (6): Props, Props, publicNavItems, reviewNavItems, Props, review

### Community 71 - "Citation Locator Checker"
Cohesion: 0.23
Nodes (10): CACHE, grayPages(), letters(), loadGray(), main(), MANIFEST, REPORT, ROOT (+2 more)

### Community 72 - "SBLA-009 Screening Handoff"
Cohesion: 0.23
Nodes (10): SBLA-009 handoff (R1 and R2 bounded remediations), Four access classes (HTTP fact, metadata inference, bot protection, true access control), 2023 meta-analysis sign convention inverts between contrast families (N-2), Reconciliation equations (1956 = 1842+26+88; 2343 = 387+1956), Packet version/governingReview blocked by strict schema, routed to Codex, SBLA-008 eligibility and screening plan, awaiting-full-text state (neither included nor excluded), 28 stable exclusion reason codes (E-POP, E-EXP, E-OUT, E-DES, E-MET, E-REC, E-ADM) (+2 more)

### Community 73 - "GLB Node Name Swap"
Cohesion: 0.17
Nodes (11): a, b, [file, idA, idB], header, json, jsonLength, manifest, manifestPath (+3 more)

### Community 74 - "TypeScript Config"
Cohesion: 0.20
Nodes (9): astro/tsconfigs/strictest, compilerOptions, allowJs, checkJs, exactOptionalPropertyTypes, noUncheckedIndexedAccess, exclude, extends (+1 more)

### Community 75 - "SBLA-009 Evidence Synthesis"
Cohesion: 0.20
Nodes (8): Anchored zero-yield parse test, Europe PMC E1 composite hitCount 334 (route-level count), Per-search record fields vs evidencePacketSchema (SU8), SBLA-009 Evidence synthesis, Q2 (bench press vs cable fly hypertrophy) has no answer, Pectoralis major regional differentiation (five method families), SBLA-008 R1 I-1 composite Europe PMC query executed but denied, SBLA-008 R1 I-2 schema cannot hold awaiting-full-text and search fields

### Community 76 - "GLB Mesh Health Checks"
Cohesion: 0.20
Nodes (6): clear_scene(), decoded_glb_structure(), geometry_fingerprint(), mesh_health(), normal_winding_health(), scene_bounds()

### Community 77 - "Source Status Check Script"
Cohesion: 0.22
Nodes (9): entries, flagged, get(), results, ROOT, sleep(), { sources }, today (+1 more)

### Community 78 - "Site Search Modal"
Cohesion: 0.31
Nodes (8): claimLinks, escapeHtml(), hrefFor(), loadGraphData(), openSearch(), Props, quickIndex, render()

### Community 79 - "ATLAS-A Content Handoffs"
Cohesion: 0.31
Nodes (7): 336 anatomy facts (Gray 1918 + StatPearls), Explorer evidence gate (verdict file per checksum), Movement lens (EMG, six lifts), 334 published explorer claims (307 anatomy, 27 lens), ATLAS-A independent reviews r1 and r2, Mesh and layer flags for Lane B, Trapezius ascending/descending swap fix

### Community 80 - "Relative Asset URL Rewriter"
Cohesion: 0.42
Nodes (6): collectHtmlFiles(), collectJsFiles(), relativeAssetUrls(), rewriteAssetPrefix(), rewriteChunkAssetPrefix(), rewriteRelativeAssetUrls()

### Community 81 - "ESLint Config"
Cohesion: 0.22
Nodes (8): eslint-config-prettier@10.1.8, eslint-plugin-astro@1.6.0, globals@17.11.0, typescript-eslint@8.68.0, eslint-config-prettier, eslint-plugin-astro, globals, typescript-eslint

### Community 82 - "Asset Benchmark Runner"
Cohesion: 0.36
Nodes (6): median(), parseObjStats(), runBenchmark(), SAMPLE, startServer(), validateSampleIdentity()

### Community 83 - "Staged Artifact Publishing"
Cohesion: 0.22
Nodes (4): promote_staged_artifacts(), publish_staged_artifacts(), transaction_paths(), transaction_probe()

### Community 84 - "Build Manifest Writer"
Cohesion: 0.22
Nodes (8): [buildDir], exportReport, files, manifest, MODELS, optimize, ROOT, sourcesById

### Community 85 - "Blend File Inspector"
Cohesion: 0.29
Nodes (3): tree_walk(), tri_count(), walk()

### Community 86 - "PLAN-004 Evidence Reviews"
Cohesion: 0.36
Nodes (8): PLAN-004 retraction decision synthesis (packet), Appendix A.1 proposed diff to SBLA-009-atomic-claims.json, Coratella locator phase split (R1 finding I-1), Luczak 2013 metadata defect M1 (wrong PMCID and authors), PLAN-004 evidence review R1 (FAIL), R1 finding I-1 Coratella locator missing phase, PLAN-004 evidence review R2 (PASS), PLAN-004 integration blockers (source freshness, lifecycle stamping, M1)

### Community 87 - "Raw GLB Evidence"
Cohesion: 0.32
Nodes (6): accessor_values(), finite_number(), finite_vector(), glb_document_and_binary(), identity_node_transform(), raw_glb_evidence()

### Community 88 - "2D Anatomy Viewer"
Cohesion: 0.32
Nodes (5): claimLinks, init3DViewer(), Props, setViewMode(), claimHref()

### Community 89 - "pnpm Workspace Config"
Cohesion: 0.29
Nodes (6): allowBuilds, esbuild, engineStrict, packages, saveExact, strictPeerDependencies

### Community 90 - "ATLAS-A Remediation"
Cohesion: 0.33
Nodes (7): ATLAS-A remediation after review r1, Gray 1918 page locator off-by-one bug, 319 corrected claims queued for r2 recheck, Ten claims withdrawn after r1, Independent review brief: ATLAS-A body explorer claims, compile.mjs publishes only pass verdict with matching checksum, Per-claim pass rule (two sources, no overstatement, original wording)

### Community 91 - "ATLAS-A Citation Reviews"
Cohesion: 0.33
Nodes (6): ATLAS-A-r1 independent citation review, Gray printed-page locator mapping defect (leafNum), StatPearls catalog author-list defect, ATLAS-A-r2 independent citation review, ATLAS-A-r2 21 remaining nonpassing claims, ATLAS-A ten withdrawn claim IDs

### Community 92 - "SBLA-003 Hosting Reviews"
Cohesion: 0.43
Nodes (7): SBLA-003 Review R1 (FAIL), R1-I-2 assetsPrefix '.' breaks nested routes, R1-I-1 ADR 0003 vs 0005 Netlify contradiction, R1-I-3 Subresource Integrity gap in analytics ADR, SBLA-003 Review R2 (PASS), Content-manifest SHA-256 reproducibility (second-host proof), 71-probe adversarial resource-reference parser suite

### Community 93 - "Certainty Scale and Language"
Cohesion: 0.40
Nodes (6): Claim wording issue codes (CERTAINTY_UNIVERSAL etc), Closed access-level and fact-basis vocabularies, Evidence certainty scale, Claim taxonomy, Certainty language calibration, Certainty ceilings per claim family

### Community 94 - "Reserved Methodology Docs"
Cohesion: 0.50
Nodes (3): Master plan (docs/product/master-plan.md), Editorial style reserved placeholder, Evidence methodology reserved placeholder

### Community 95 - "Review Stop Rule"
Cohesion: 0.50
Nodes (4): Review stop rule, Execution-quality correction design, Progress as capabilities, not percentage, SBLA-012 3-5 participant usability check

### Community 96 - "Anatomy Audit and Mesh Flags"
Cohesion: 0.40
Nodes (4): Body explorer anatomy audit (ATLAS-A), Lane B mesh and layer flags, TA2 and Z-Anatomy audit method (mesh, attachment patches, layer), Trapezius descending/ascending mislabel fix

### Community 98 - "Explorer Asset Fetch Scripts"
Cohesion: 0.50
Nodes (3): build-assets.sh script, fetch(), fetch-sources.sh script

### Community 100 - "Explorer Structure Search"
Cohesion: 0.40
Nodes (5): searchStructures(), openSearch(), options(), renderResults(), setActive()

### Community 101 - "Source Status Dates"
Cohesion: 0.40
Nodes (5): addDays(), latestNextCheck(), requiredReceiptMethods(), sourceStatusRefreshSchema, statusForNotices()

### Community 102 - "3D Runtime Dependencies"
Cohesion: 0.50
Nodes (4): dependencies, camera-controls@3.1.2, three@0.187.0, camera-controls

### Community 103 - "Screenshot Set Script"
Cohesion: 0.67
Nodes (3): shot-set.sh script, shoot(), SHOOT_SETTLE_MS

### Community 104 - "UI Slop Gate"
Cohesion: 0.83
Nodes (3): emit(), search(), ui-slop-gate.sh script

### Community 105 - "Status Refresh Application"
Cohesion: 0.50
Nodes (4): applySourceStatusRefresh(), assertNoStatusDowngrade(), latestVerifiedRefreshes(), verifiedRefreshHistory()

### Community 106 - "SBLA-005 Poster Images"
Cohesion: 0.67
Nodes (3): SBLA-005 muscular system poster (derived BodyParts3D render), 3D muscular anatomy render on dark charcoal background, SBLA-005 muscular system poster (public anatomy)

### Community 107 - "Body Explorer Posters"
Cohesion: 0.67
Nodes (3): Body explorer poster image (3D model placeholder), Body explorer portrait poster (male figure, 3/4 view), Body explorer wide poster (male figure, offset right)

## Knowledge Gaps
- **153 isolated node(s):** `SHOOT_SETTLE_MS`, `ADR-0007`, `ADR-0003`, `ADR-0007`, `RFC-4180` (+148 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 815 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Master Product, Evidence, and Execution Plan` connect `Master Plan Core Concepts` to `Anatomy Asset Licensing`, `Windows Setup and AI Review`, `Architecture ADRs`, `Evidence Schema Design Docs`, `SBLA Task Queue and Plans`, `Content and Source Status Validators`, `Runbooks and Execution Quality`, `Retraction and Source Control`, `Certainty Scale and Language`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `mountBodyExplorer()` (e.g. with `.add()` and `.pick()`) actually correct?**
  _`mountBodyExplorer()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `SHOOT_SETTLE_MS`, `ADR-0007`, `ADR-0003` to the rest of the system?**
  _153 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Research Integrity Gate` be split into smaller, more focused modules?**
  _Cohesion score 0.05370843989769821 - nodes in this community are weakly interconnected._
- **Why does `SBLA-009 content-drafts validation handoff` connect `Content and Source Status Validators` to `Master Plan Core Concepts`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `Asset Spike Scorecard` be split into smaller, more focused modules?**
  _Cohesion score 0.06284153005464481 - nodes in this community are weakly interconnected._
- **Should `Foundation Verify and Handoff` be split into smaller, more focused modules?**
  _Cohesion score 0.05367231638418079 - nodes in this community are weakly interconnected._