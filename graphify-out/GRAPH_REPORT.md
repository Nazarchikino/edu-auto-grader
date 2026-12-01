# Graph Report - edu-auto-grader  (2026-12-02)

## Corpus Check
- 186 files · ~364,149 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 3005 nodes · 9585 edges · 102 communities (78 shown, 24 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1100 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1c60bf59`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- quiz_service.py
- postgres
- compilerOptions
- PracticalFormat
- practicals.py
- ci.yml
- get_admin_audit_logs
- deps.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- _build_college_import_docx
- fixtures.ts
- test_graders.py
- SqliteAsyncSessionAdapter
- CourseSlug
- export_service.py
- edu-auto-grader-backend
- package.json
- App.tsx
- admin.py
- adminUsersUtils.ts
- PracticalFormat
- lucide-react
- AuthContext.tsx
- reviewQueueUtils.ts
- test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure
- environment
- DomainError
- HtmlSandbox.tsx
- render_group_journal_pdf
- ExportService
- export_group_journal
- extractApiErrorMessage
- xlsx_grader.py
- gradebookUtils.ts
- rewrite_openxml_core_metadata
- test_export_service.py
- env
- moduleUtils.ts
- get_submissions_review_queue
- SlidingWindowRateLimiter
- 0002_restrict_course_year_to_4.py
- cleanup_expired_submissions
- build_accdb_bytes
- _collect_docx_body_fragments
- student_import_service.py
- AdminAcademicYearPage.tsx
- render_group_journal_xlsx
- db
- User
- QuizQuestionUpdate
- DocxGrader
- schemas/__init__.py
- Course
- test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation
- backend
- create_application
- SqliteAsyncSessionAdapter
- with
- hash_password
- asyncio
- .__call__
- AdminAuditLogsPage.tsx
- eslint.config.js
- services/__init__.py
- run_retention_cleanup_once
- ExportFormat
- _extract_css_property_blocks
- test_postgresql_advisory_lock_skips_when_already_held
- steps
- accdb_grader.py
- env.py
- GradingRule
- _resolve_backend_path
- docx_grader.py
- _question_signature
- e2e
- deadline_service.py
- test_read_upload_file_limited_stops_reading_chunks_early
- change_password
- vite.config.ts
- _FormulaParser
- scripts
- monacoSetup.ts
- _compile_jsonb_for_sqlite
- AsyncClient
- _SeedCoursePayload
- lifespan
- courses.py
- frontend
- backend
- healthcheck
- docker-compose.prod.yml
- backup.sh
- restore.sh

## God Nodes (most connected - your core abstractions)
1. `SqliteAsyncSessionAdapter` - 119 edges
2. `User` - 111 edges
3. `GradingRule` - 110 edges
4. `CourseSlug` - 104 edges
5. `DomainError` - 93 edges
6. `make_auth_headers()` - 77 edges
7. `react` - 75 edges
8. `UserRole` - 72 edges
9. `Module` - 69 edges
10. `PracticalFormat` - 67 edges

## Surprising Connections (you probably didn't know these)
- `get_current_user()` --uses--> `User`  [INFERRED]
  backend/app/api/deps.py → backend/app/models/user.py
- `require_role()` --uses--> `User`  [INFERRED]
  backend/app/api/deps.py → backend/app/models/user.py
- `require_role()` --uses--> `UserRole`  [INFERRED]
  backend/app/api/deps.py → backend/app/models/user.py
- `ensure_course_owner_or_admin()` --uses--> `Course`  [INFERRED]
  backend/app/api/deps.py → backend/app/models/course.py
- `ensure_course_owner_or_admin()` --uses--> `User`  [INFERRED]
  backend/app/api/deps.py → backend/app/models/user.py

## Import Cycles
- None detected.

## Communities (102 total, 24 thin omitted)

### Community 0 - "quiz_service.py"
Cohesion: 0.04
Nodes (29): _build_module_detail_read(), QuizNotPassedError, calculate_practical_score_breakdown(), CourseCreate, CourseMediaUploadRead, CourseUpdate, GradingCriterionPreviewRead, GroupPracticalDeadlinesUpdateRequest (+21 more)

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "PracticalFormat"
Cohesion: 0.04
Nodes (26): GradingError, InvalidFileFormatError, BaseGrader, GraderFactory, _attribute_value_matches(), _find_tag_attr_key(), _get_tag_attribute_str(), has_meaningful_html_body() (+18 more)

### Community 4 - "practicals.py"
Cohesion: 0.07
Nodes (13): delete_practical_template(), download_practical_template(), _load_practical_with_course_or_404(), _resolve_existing_template_file(), _resolve_practical_upload_limit(), _sanitize_template_display_name(), _save_template_file(), submit_practical_work() (+5 more)

### Community 5 - "ci.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, name, runs-on, jobs, frontend, name (+4 more)

### Community 6 - "get_admin_audit_logs"
Cohesion: 0.16
Nodes (5): get_admin_audit_logs(), list_admin_groups(), list_admin_users(), serialize_user(), UserRead

### Community 7 - "deps.py"
Cohesion: 0.06
Nodes (19): _extract_client_ip(), login(), build_login_rate_limit_key(), AcademicGroupBase, AcademicGroupCreate, AcademicGroupUpdate, AdminResetPasswordRequest, AdminResetPasswordResponse (+11 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.08
Nodes (49): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getAlignmentClass(), getLineIndent(), hasUnsafeControlChars() (+41 more)

### Community 13 - "fixtures.ts"
Cohesion: 0.20
Nodes (23): ACCESS_TOKEN_STORAGE_KEY, apiGetMe(), apiLogin(), authHeaders(), E2E_CREDENTIALS, loginAs(), logout(), REFRESH_TOKEN_STORAGE_KEY (+15 more)

### Community 14 - "test_graders.py"
Cohesion: 0.03
Nodes (54): _canonicalize_xlsx_formula(), check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), compute_bytes_sha256(), compute_code_sha256(), compute_file_sha256(), compute_shingle_jaccard() (+46 more)

### Community 15 - "SqliteAsyncSessionAdapter"
Cohesion: 0.04
Nodes (51): User, make_auth_headers(), SqliteAsyncSessionAdapter, _get_user_by_email(), test_academic_group_course_year_restricted_to_1_through_4(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors() (+43 more)

### Community 16 - "CourseSlug"
Cohesion: 0.08
Nodes (23): build_sample_docx(), _replace_zip_member(), rewrite_openxml_core_metadata(), _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_antiplagiarism_api_html_structural_match_and_classroom_template_clean(), _make_template_docx() (+15 more)

### Community 17 - "export_service.py"
Cohesion: 0.13
Nodes (7): _build_graduating_journals_zip(), calculate_criterion_error_stats(), GroupJournalBundle, _normalize_utc_timestamp(), _RuleStatAccumulator, _sanitize_filename_token(), _transliterate_to_ascii()

### Community 23 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @playwright/test@^1.65.2, postcss@^8.4.49, tailwindcss@^3.4.15, @types/node@^20.19.43, @types/react@^18.3.12 (+14 more)

### Community 24 - "App.tsx"
Cohesion: 0.05
Nodes (58): dependencies, axios@^1.7.7, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, AdminAcademicYearPage (+50 more)

### Community 25 - "admin.py"
Cohesion: 0.08
Nodes (23): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), execute_academic_year_rollover() (+15 more)

### Community 26 - "adminUsersUtils.ts"
Cohesion: 0.09
Nodes (58): IsolatedStudentFixture, RoleGuardProps, AdminDeleteModal(), AdminDeleteModalProps, AdminUsersHeaderSection(), AdminUsersHeaderSectionProps, AdminTab, buildCredentialsReportText() (+50 more)

### Community 27 - "PracticalFormat"
Cohesion: 0.14
Nodes (35): DisciplineMeta, BinaryFormat, DEFAULT_DRY_RUN_HTML, DRY_RUN_FILE_ACCEPT, fetchPracticalTeacher(), fetchRuleBuilderCourses(), FORMAT_BADGE_CONFIG, formatFileSizeCompact() (+27 more)

### Community 28 - "lucide-react"
Cohesion: 0.10
Nodes (41): GroupJournalPage, PlagiarismBadge(), PlagiarismBadgeProps, GroupDeadlinesModal(), GroupDeadlinesModalProps, COURSE_SLUG_BADGES, dateTimeLocalToIsoUtc(), DeadlineDraftRow (+33 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.13
Nodes (26): API_BASE_URL, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken(), notifyAuthFailure(), refreshAccessToken() (+18 more)

### Community 30 - "reviewQueueUtils.ts"
Cohesion: 0.15
Nodes (29): getFormatIcon(), ReviewInspectionPanel(), ReviewInspectionPanelProps, ReviewQueueFilters(), ReviewQueueFiltersProps, ReviewQueueList(), ReviewQueueListProps, COMMENT_TEMPLATES (+21 more)

### Community 31 - "test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure"
Cohesion: 0.20
Nodes (3): test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure(), test_media_courses_responses_include_security_headers(), test_uploads_dir_relative_path_is_anchored_to_backend_directory()

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "DomainError"
Cohesion: 0.03
Nodes (37): ensure_student_course_assigned(), require_role(), role_checker(), _build_template_content_disposition(), dry_run_practical_work(), _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload (+29 more)

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.17
Nodes (16): buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps, MobileSandboxTab (+8 more)

### Community 35 - "render_group_journal_pdf"
Cohesion: 0.21
Nodes (8): _configure_pdf_font(), _fit_pdf_text(), _format_pdf_score(), _prepare_pdf_text(), render_group_journal_pdf(), _draw_page_header(), _draw_table_header(), test_pdf_compact_score_formatting_and_text_fitting()

### Community 37 - "export_group_journal"
Cohesion: 0.20
Nodes (3): export_group_journal(), get_group_journal(), list_academic_groups()

### Community 38 - "extractApiErrorMessage"
Cohesion: 0.08
Nodes (60): HtmlModule1Context, apiClient, extractApiErrorMessage(), CourseDeleteModal(), CourseDeleteModalProps, ALLOWED_MEDIA_IMAGE_EXTENSIONS, ALLOWED_TEMPLATE_FILE_ACCEPT, CourseDeleteTarget (+52 more)

### Community 39 - "xlsx_grader.py"
Cohesion: 0.06
Nodes (19): _apply_binary_operator(), _coerce_formula_bool(), _collect_logical_values(), _collect_numeric_values(), _eval_countif(), _eval_sumif(), _eval_vlookup(), _excel_compare() (+11 more)

### Community 40 - "gradebookUtils.ts"
Cohesion: 0.11
Nodes (33): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+25 more)

### Community 41 - "rewrite_openxml_core_metadata"
Cohesion: 0.13
Nodes (5): async_client(), _create_sqlite_test_engine(), _set_sqlite_pragma(), db_session(), _fast_seed_hash_password()

### Community 42 - "test_export_service.py"
Cohesion: 0.11
Nodes (17): CriterionErrorStat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, GroupJournalStudentCell, build_group_journal(), PracticalColumnInfo, render_group_journal_xlsx() (+9 more)

### Community 43 - "env"
Cohesion: 0.24
Nodes (13): env, env, APP_ENV, ENABLE_LOGIN_RATE_LIMIT, ENABLE_RETENTION_CLEANUP_TASK, NODE_OPTIONS, POSTGRES_DB, POSTGRES_HOST (+5 more)

### Community 44 - "moduleUtils.ts"
Cohesion: 0.07
Nodes (63): renderInlineMarkdown(), DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), AttemptMeta, PracticalModuleContext, ModuleHeaderCard(), ModuleHeaderCardProps (+55 more)

### Community 45 - "get_submissions_review_queue"
Cohesion: 0.16
Nodes (5): download_submission_file(), get_submissions_review_queue(), list_my_submissions(), list_submissions(), update_submission_grade()

### Community 48 - "cleanup_expired_submissions"
Cohesion: 0.28
Nodes (4): cleanup_expired_submissions(), _normalize_utc(), RetentionCleanupSummary, run_retention_cleanup_once()

### Community 49 - "build_accdb_bytes"
Cohesion: 0.25
Nodes (5): build_accdb_bytes(), _encode_data_page(), _encode_msys_catalog_record(), _encode_tdef_page(), _encode_text_record()

### Community 50 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 51 - "student_import_service.py"
Cohesion: 0.05
Nodes (28): format_size_limit_mb(), ImportedStudentItem, ImportSkippedItem, StudentImportResponse, calculate_variant_index(), build_credentials_report(), build_generated_email(), _classify_header_cell() (+20 more)

### Community 52 - "AdminAcademicYearPage.tsx"
Cohesion: 0.10
Nodes (29): AcademicYearPreviewSection(), AcademicYearPreviewSectionProps, AcademicYearResultCard(), AcademicYearResultCardProps, AcademicYearRolloverSection(), AcademicYearRolloverSectionProps, ACADEMIC_YEAR_CONFIRM_PHRASE, extractAcademicYearBlobError() (+21 more)

### Community 53 - "render_group_journal_xlsx"
Cohesion: 0.15
Nodes (4): _auto_adjust_worksheet_columns(), sanitize_spreadsheet_text(), _set_xlsx_text_cell(), test_sanitize_spreadsheet_text_escapes_all_formula_prefixes()

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "User"
Cohesion: 0.09
Nodes (19): Base, AuditLog, GroupCourseAssignment, GroupPracticalDeadline, Module, Practical, QuizQuestion, QuizAttempt (+11 more)

### Community 56 - "QuizQuestionUpdate"
Cohesion: 0.12
Nodes (6): _serialize_quiz_question_student(), coerce_quiz_question_type(), normalize_quiz_correct_options(), QuizQuestionCreate, QuizQuestionRead, QuizQuestionUpdate

### Community 57 - "DocxGrader"
Cohesion: 0.05
Nodes (4): DocxGrader, _format_number(), CriterionResult, test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults()

### Community 58 - "schemas/__init__.py"
Cohesion: 0.04
Nodes (29): downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade() (+21 more)

### Community 59 - "Course"
Cohesion: 0.07
Nodes (22): Course, build_seed_bundle(), _extract_needs_rules_review(), _load_course_from_json(), seed_database(), SeedBundle, SeedSummary, summarize_bundle() (+14 more)

### Community 60 - "test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation"
Cohesion: 0.11
Nodes (15): get_settings(), Settings, CourseSlug, _enum_values(), run_seed(), _build_answers_for_score(), _get_module_with_questions(), _get_user_by_email() (+7 more)

### Community 62 - "backend"
Cohesion: 0.22
Nodes (9): name, runs-on, services, services, backend, image, options, ports (+1 more)

### Community 63 - "create_application"
Cohesion: 0.25
Nodes (3): _check_uploads_dir_writable(), create_application(), readiness_check()

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.15
Nodes (11): build_sample_xlsx(), _count_quiz_attempts(), _count_submissions(), _create_other_teacher(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files(), test_dry_run_docx_xlsx_and_html_success_with_zero_side_effects() (+3 more)

### Community 65 - "with"
Cohesion: 0.25
Nodes (8): with, cache, cache-dependency-path, name, node-version, path, python-version, retention-days

### Community 66 - "hash_password"
Cohesion: 0.12
Nodes (11): hash_password(), _sha256_password_bytes(), verify_password(), verify_password_async(), test_hash_and_verify_password_async_offload_to_worker_thread(), _recording_hash(), _recording_verify(), test_login_rate_limiting_blocks_after_n_failures_and_resets_on_success() (+3 more)

### Community 67 - "asyncio"
Cohesion: 0.17
Nodes (5): do_run_migrations(), run_async_migrations(), run_migrations_online(), main(), main()

### Community 69 - "AdminAuditLogsPage.tsx"
Cohesion: 0.20
Nodes (16): AdminAuditLogsPage, AuditLogsFiltersBar(), AuditLogsFiltersBarProps, AuditLogsTable(), AuditLogsTableProps, ACTION_OPTIONS, ActionDisplayMeta, AUDIT_ACTION_META (+8 more)

### Community 70 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, typescript-eslint@^8.15.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 71 - "services/__init__.py"
Cohesion: 0.20
Nodes (9): cleanup_superseded_submission_files(), _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths(), delete_submission_files_for_paths_async(), _inspect_submission_file_paths(), resolve_submission_file_path() (+1 more)

### Community 73 - "ExportFormat"
Cohesion: 0.29
Nodes (3): _parse_export_format(), ExportFormat, ExportedDocument

### Community 74 - "_extract_css_property_blocks"
Cohesion: 0.17
Nodes (6): _extract_css_property_blocks(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure(), _walk()

### Community 76 - "steps"
Cohesion: 0.48
Nodes (7): steps, steps, steps, if, name, run, uses

### Community 77 - "accdb_grader.py"
Cohesion: 0.04
Nodes (24): AccdbColumnSchema, AccdbDatabaseSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, _dedupe_names_casefold(), _dedupe_relationships() (+16 more)

### Community 79 - "GradingRule"
Cohesion: 0.05
Nodes (14): _canonicalize_formula(), XlsxGrader, GradingRule, GradingRuleType, _SeedPracticalPayload, test_excel_course_formula_rules_have_valid_supported_expressions(), test_graders_validate_rule_definition_accepts_placeholders_and_rejects_invalid(), test_html_grader_attribute_filter_selector_and_compound_colspan() (+6 more)

### Community 81 - "docx_grader.py"
Cohesion: 0.09
Nodes (8): _parse_ddl_column_type(), _format_margin_measurement(), _format_margins_value(), format_student_criterion_description(), _replace(), _format_student_placeholder_value(), _format_uk_decimal(), test_word_formatting_rules_match_instructions_and_variants()

### Community 83 - "e2e"
Cohesion: 0.50
Nodes (4): name, needs, runs-on, e2e

### Community 84 - "deadline_service.py"
Cohesion: 0.27
Nodes (5): StudentDeadlineInfoRead, _ensure_utc(), evaluate_student_deadline_info(), fetch_student_deadline_info_map(), _format_utc_deadline()

### Community 87 - "test_read_upload_file_limited_stops_reading_chunks_early"
Cohesion: 0.50
Nodes (3): test_read_upload_file_limited_stops_reading_chunks_early(), __init__(), read()

### Community 88 - "change_password"
Cohesion: 0.12
Nodes (8): change_password(), read_current_user(), refresh_tokens(), create_access_token(), create_refresh_token(), create_token_pair(), decode_token(), _encode_jwt_token()

### Community 89 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): vite@^5.4.11, @vitejs/plugin-react@^4.3.3, vite, @vitejs/plugin-react

### Community 90 - "_FormulaParser"
Cohesion: 0.07
Nodes (21): _BinaryOpNode, _BoolNode, _CellRefNode, _coerce_formula_number(), _count_non_empty_values(), _EmptyArgNode, _excel_round(), _FormulaEvalError (+13 more)

### Community 91 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, preview, test:e2e, test:e2e:headed, test:e2e:ui (+1 more)

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.22
Nodes (3): _SeedCoursePayload, _SeedModulePayload, _SeedQuizQuestionPayload

### Community 101 - "lifespan"
Cohesion: 0.22
Nodes (3): lifespan(), run_periodic_retention_cleanup(), test_lifespan_starts_and_cancels_retention_background_task()

### Community 104 - "courses.py"
Cohesion: 0.06
Nodes (43): ensure_course_owner_or_admin(), get_current_user(), _build_course_group_deadlines_response(), _collect_practical_submission_file_paths(), create_course(), create_module(), create_quiz_question(), delete_module() (+35 more)

### Community 108 - "frontend"
Cohesion: 0.25
Nodes (8): condition, backend, container_name, depends_on, networks, ports, restart, frontend

### Community 110 - "backend"
Cohesion: 0.15
Nodes (14): VITE_API_BASE_URL, build, container_name, depends_on, networks, restart, volumes, args (+6 more)

### Community 141 - "healthcheck"
Cohesion: 0.48
Nodes (7): healthcheck, healthcheck, interval, retries, start_period, test, timeout

### Community 147 - "docker-compose.prod.yml"
Cohesion: 0.18
Nodes (10): driver, internal, name, networks, edge, internal, services, volumes (+2 more)

## Knowledge Gaps
- **1 isolated node(s):** `edu-auto-grader-backend`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1177 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GradingRule` connect `GradingRule` to `quiz_service.py`, `DomainError`, `PracticalFormat`, `xlsx_grader.py`, `courses.py`, `accdb_grader.py`, `test_graders.py`, `docx_grader.py`, `User`, `DocxGrader`, `schemas/__init__.py`, `Course`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Are the 93 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 93 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `quiz_service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.03787081843046497 - nodes in this community are weakly interconnected._
- **Why does `User` connect `SqliteAsyncSessionAdapter` to `quiz_service.py`, `get_admin_audit_logs`, `deps.py`, `CourseSlug`, `export_service.py`, `admin.py`, `DomainError`, `ExportService`, `test_export_service.py`, `student_import_service.py`, `User`, `schemas/__init__.py`, `Course`, `test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation`, `SqliteAsyncSessionAdapter`, `hash_password`, `deadline_service.py`, `change_password`, `courses.py`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Are the 50 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._