# Graph Report - edu-auto-grader  (2026-12-02)

## Corpus Check
- 186 files · ~364,789 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 3053 nodes · 9565 edges · 132 communities (87 shown, 45 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 971 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `469c08af`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- QuizService
- postgres
- compilerOptions
- GradingError
- practicals.py
- ci.yml
- get_db
- schemas/__init__.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- academic_year_service.py
- fixtures.ts
- test_graders.py
- SqliteAsyncSessionAdapter
- CourseSlug
- export_service.py
- edu-auto-grader-backend
- submission.py
- package.json
- App.tsx
- admin.py
- adminUsersUtils.ts
- PracticalFormat
- lucide-react
- AuthContext.tsx
- reviewQueueUtils.ts
- test_academic_year_preview_export_archive_rollover_and_rbac
- environment
- SubmissionService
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
- courses.py
- services/__init__.py
- normalize_full_name
- _collect_docx_body_fragments
- student_import_service.py
- AdminAcademicYearPage.tsx
- render_group_journal_xlsx
- db
- User
- DocxGrader
- collections_abc
- Practical
- change_password
- _canonicalize_formula
- backend
- main.py
- SqliteAsyncSessionAdapter
- with
- hash_password
- create_quiz_question
- .__call__
- AdminAuditLogsPage.tsx
- eslint.config.js
- audit_service.py
- _FormulaParser
- test_deadlines_and_assignments.py
- _extract_css_property_blocks
- test_postgresql_advisory_lock_skips_when_already_held
- steps
- accdb_grader.py
- sqlalchemy_ext_asyncio
- GradingRule
- _resolve_backend_path
- format_student_criterion_description
- e2e
- @tanstack/react-query
- math
- _tokenize_formula
- test_read_upload_file_limited_stops_reading_chunks_early
- deadline_service.py
- vite.config.ts
- ._eval_ast_node
- scripts
- monacoSetup.ts
- _compile_jsonb_for_sqlite
- ensure_student_course_assigned
- test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure
- RouteErrorBoundary
- ukrainian_sort_key
- _SeedCoursePayload
- _sanitize_ascii_token
- 0008_group_courses_deadlines.py
- _sanitize_filename_token
- schemas/course.py
- AsyncClient
- _build_college_import_docx
- test_all_alembic_revisions_fit_varchar_32_and_form_single_linear_chain
- frontend
- backend
- healthcheck
- docker-compose.prod.yml
- backup.sh
- restore.sh

## God Nodes (most connected - your core abstractions)
1. `SqliteAsyncSessionAdapter` - 119 edges
2. `User` - 110 edges
3. `GradingRule` - 109 edges
4. `CourseSlug` - 98 edges
5. `DomainError` - 95 edges
6. `make_auth_headers()` - 77 edges
7. `react` - 75 edges
8. `PracticalFormat` - 67 edges
9. `UserRole` - 65 edges
10. `extractApiErrorMessage()` - 65 edges

## Surprising Connections (you probably didn't know these)
- `QuizService` --uses--> `DomainError`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/core/exceptions.py
- `QuizService` --uses--> `Module`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/models/course.py
- `QuizService` --uses--> `Practical`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/models/course.py
- `QuizService` --uses--> `QuizQuestion`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/models/course.py
- `QuizService` --uses--> `QuizAttempt`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/models/progress.py

## Import Cycles
- None detected.

## Communities (132 total, 45 thin omitted)

### Community 0 - "QuizService"
Cohesion: 0.07
Nodes (16): _build_module_detail_read(), QuizNotPassedError, GradingCriterionPreviewRead, PracticalStudentRead, PracticalVariant, QuizSubmitRequest, QuizSubmitResponse, build_student_grading_criteria() (+8 more)

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "GradingError"
Cohesion: 0.04
Nodes (19): GradingError, _attribute_value_matches(), _find_tag_attr_key(), _get_tag_attribute_str(), has_meaningful_html_body(), HtmlGrader, _check_selector(), _is_doctype_target() (+11 more)

### Community 4 - "practicals.py"
Cohesion: 0.06
Nodes (22): _build_template_content_disposition(), delete_practical_template(), download_practical_template(), dry_run_practical_work(), _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload, ExtractedSubmissionPayload (+14 more)

### Community 5 - "ci.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, name, runs-on, jobs, frontend, name (+4 more)

### Community 6 - "get_db"
Cohesion: 0.08
Nodes (18): _build_course_group_deadlines_response(), create_course(), create_module(), _ensure_group_exists_or_404(), _ensure_module_order_index_unique(), _fetch_user_progress_maps(), get_course(), get_course_group_deadlines() (+10 more)

### Community 7 - "schemas/__init__.py"
Cohesion: 0.09
Nodes (19): AcademicGroupBase, AcademicGroupCreate, AcademicGroupRead, AcademicGroupUpdate, AdminResetPasswordRequest, AdminResetPasswordResponse, ChangePasswordRequest, ChangePasswordResponse (+11 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.08
Nodes (48): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getAlignmentClass(), getLineIndent(), hasUnsafeControlChars() (+40 more)

### Community 11 - "academic_year_service.py"
Cohesion: 0.13
Nodes (9): AcademicYearExportRequest, AcademicYearPreviewRead, AcademicYearRolloverRequest, AcademicYearRolloverResult, AuditLogRead, GraduatingGroupPreviewRead, PromotingGroupPreviewRead, AcademicYearService (+1 more)

### Community 13 - "fixtures.ts"
Cohesion: 0.18
Nodes (26): ACCESS_TOKEN_STORAGE_KEY, apiGetMe(), apiLogin(), authHeaders(), E2E_CREDENTIALS, loginAs(), logout(), REFRESH_TOKEN_STORAGE_KEY (+18 more)

### Community 14 - "test_graders.py"
Cohesion: 0.03
Nodes (52): InvalidFileFormatError, BaseGrader, GraderFactory, _canonicalize_xlsx_formula(), check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), compute_bytes_sha256() (+44 more)

### Community 15 - "SqliteAsyncSessionAdapter"
Cohesion: 0.04
Nodes (46): make_auth_headers(), SqliteAsyncSessionAdapter, _get_user_by_email(), test_academic_group_course_year_restricted_to_1_through_4(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors(), test_admin_bulk_import_returns_413_on_oversized_file_and_422_on_zip_bomb() (+38 more)

### Community 16 - "CourseSlug"
Cohesion: 0.09
Nodes (27): CourseSlug, _enum_values(), build_sample_docx(), _replace_zip_member(), rewrite_openxml_core_metadata(), _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass() (+19 more)

### Community 17 - "export_service.py"
Cohesion: 0.14
Nodes (9): CriterionErrorStat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, build_group_journal(), calculate_criterion_error_stats(), _normalize_utc_timestamp(), _RuleStatAccumulator (+1 more)

### Community 22 - "submission.py"
Cohesion: 0.10
Nodes (7): DryRunGradingResponse, HtmlDryRunRequest, HtmlSubmissionRequest, ManualGradeUpdateRequest, ReviewQueueCountsRead, ReviewQueueItemRead, ReviewQueueResponse

### Community 23 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @playwright/test@^1.65.2, postcss@^8.4.49, tailwindcss@^3.4.15, @types/node@^20.19.43, @types/react@^18.3.12 (+14 more)

### Community 24 - "App.tsx"
Cohesion: 0.08
Nodes (44): AdminAcademicYearPage, AdminAuditLogsPage, AdminUsersPage, App(), CourseEditorPage, CoursesPage, GradebookPage, GroupJournalPage (+36 more)

### Community 25 - "admin.py"
Cohesion: 0.08
Nodes (25): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), execute_academic_year_rollover() (+17 more)

### Community 26 - "adminUsersUtils.ts"
Cohesion: 0.09
Nodes (56): RoleGuardProps, AdminDeleteModal(), AdminDeleteModalProps, AdminUsersHeaderSection(), AdminUsersHeaderSectionProps, AdminTab, buildCredentialsReportText(), COURSE_SLUG_BADGES (+48 more)

### Community 27 - "PracticalFormat"
Cohesion: 0.14
Nodes (30): apiClient, BinaryFormat, DEFAULT_DRY_RUN_HTML, DRY_RUN_FILE_ACCEPT, fetchPracticalTeacher(), fetchRuleBuilderCourses(), FORMAT_BADGE_CONFIG, formatFileSizeCompact() (+22 more)

### Community 28 - "lucide-react"
Cohesion: 0.11
Nodes (40): PlagiarismBadge(), PlagiarismBadgeProps, GroupDeadlinesModal(), GroupDeadlinesModalProps, COURSE_SLUG_BADGES, dateTimeLocalToIsoUtc(), DeadlineDraftRow, extractBlobApiErrorMessage() (+32 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.12
Nodes (28): axios@^1.7.7, API_BASE_URL, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken(), notifyAuthFailure() (+20 more)

### Community 30 - "reviewQueueUtils.ts"
Cohesion: 0.14
Nodes (30): GroupCourseAssignmentModalProps, getFormatIcon(), ReviewInspectionPanel(), ReviewInspectionPanelProps, ReviewQueueFilters(), ReviewQueueFiltersProps, ReviewQueueList(), ReviewQueueListProps (+22 more)

### Community 31 - "test_academic_year_preview_export_archive_rollover_and_rbac"
Cohesion: 0.29
Nodes (6): _get_course_with_practical(), _get_user_by_email(), _make_grading_report_payload(), test_academic_year_preview_export_archive_rollover_and_rbac(), test_audit_log_recording_retention_after_user_deletion_and_rbac(), test_review_queue_counts_bola_deduplication_and_reviewed_at()

### Community 32 - "environment"
Cohesion: 0.12
Nodes (19): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+11 more)

### Community 33 - "SubmissionService"
Cohesion: 0.07
Nodes (14): PlagiarismDetectedError, calculate_practical_score_breakdown(), PracticalTeacherRead, GradingRulesUpdateRequest, SubmissionRead, _check_files_exist_batch(), _is_submission_file_available(), _resolve_existing_submission_file() (+6 more)

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.17
Nodes (16): buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps, MobileSandboxTab (+8 more)

### Community 35 - "render_group_journal_pdf"
Cohesion: 0.21
Nodes (8): _configure_pdf_font(), _fit_pdf_text(), _format_pdf_score(), _prepare_pdf_text(), render_group_journal_pdf(), _draw_page_header(), _draw_table_header(), test_pdf_compact_score_formatting_and_text_fitting()

### Community 37 - "export_group_journal"
Cohesion: 0.16
Nodes (5): export_group_journal(), get_group_journal(), list_academic_groups(), _parse_export_format(), ExportFormat

### Community 38 - "extractApiErrorMessage"
Cohesion: 0.08
Nodes (62): HtmlModule1Context, extractApiErrorMessage(), CourseDeleteModal(), CourseDeleteModalProps, ALLOWED_MEDIA_IMAGE_EXTENSIONS, ALLOWED_TEMPLATE_FILE_ACCEPT, CourseDeleteTarget, deleteModuleById() (+54 more)

### Community 39 - "xlsx_grader.py"
Cohesion: 0.12
Nodes (10): _apply_binary_operator(), _coerce_formula_number(), _count_non_empty_values(), _eval_countif(), _excel_round(), _format_concat_operand(), _FormulaEvalError, _require_single_number() (+2 more)

### Community 40 - "gradebookUtils.ts"
Cohesion: 0.11
Nodes (36): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+28 more)

### Community 41 - "rewrite_openxml_core_metadata"
Cohesion: 0.13
Nodes (5): async_client(), _create_sqlite_test_engine(), _set_sqlite_pragma(), db_session(), _fast_seed_hash_password()

### Community 42 - "test_export_service.py"
Cohesion: 0.13
Nodes (11): GroupJournalStudentCell, _build_graduating_journals_zip(), PracticalColumnInfo, render_group_journal_xlsx(), _resolve_practical_columns(), _count_pdf_pages(), _make_submission(), test_build_group_journal_deduplicates_error_stats_to_one_active_submission_per_pair() (+3 more)

### Community 43 - "env"
Cohesion: 0.24
Nodes (13): env, env, APP_ENV, ENABLE_LOGIN_RATE_LIMIT, ENABLE_RETENTION_CLEANUP_TASK, NODE_OPTIONS, POSTGRES_DB, POSTGRES_HOST (+5 more)

### Community 44 - "moduleUtils.ts"
Cohesion: 0.07
Nodes (64): MarkdownRenderer(), renderInlineMarkdown(), DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), ModuleHeaderCard(), ModuleHeaderCardProps, ModuleLectureSection() (+56 more)

### Community 45 - "get_submissions_review_queue"
Cohesion: 0.14
Nodes (6): download_submission_file(), get_submission_detail(), get_submissions_review_queue(), list_my_submissions(), list_submissions(), update_submission_grade()

### Community 47 - "courses.py"
Cohesion: 0.07
Nodes (17): ensure_course_owner_or_admin(), require_role(), role_checker(), _collect_practical_submission_file_paths(), delete_module(), delete_practical(), delete_quiz_question(), get_practical_for_teacher() (+9 more)

### Community 48 - "services/__init__.py"
Cohesion: 0.10
Nodes (18): main(), cleanup_expired_submissions(), cleanup_superseded_submission_files(), _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths(), delete_submission_files_for_paths_async() (+10 more)

### Community 49 - "normalize_full_name"
Cohesion: 0.08
Nodes (21): _format_margin_measurement(), _format_margins_value(), _replace(), _format_student_placeholder_value(), _format_uk_decimal(), build_generated_email(), _classify_header_cell(), _clean_whitespace() (+13 more)

### Community 50 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 51 - "student_import_service.py"
Cohesion: 0.10
Nodes (7): import_admin_students(), ImportSkippedItem, StudentImportResponse, build_credentials_report(), generate_temp_password(), StudentImportService, test_build_credentials_report_uses_list_number_and_dynamic_variant_note()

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
Cohesion: 0.10
Nodes (19): Base, AuditLog, Course, GroupCourseAssignment, GroupPracticalDeadline, Module, QuizQuestion, QuizAttempt (+11 more)

### Community 57 - "DocxGrader"
Cohesion: 0.05
Nodes (9): DocxGrader, GradingRuleType, test_word_formatting_rules_match_instructions_and_variants(), test_docx_grader_detects_formatting_violations_and_corrupt_files(), test_docx_grader_evaluates_valid_document(), test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults(), test_docx_grader_resolves_placeholders_in_target_and_expected(), test_docx_grader_supports_uniform_single_number_margin() (+1 more)

### Community 58 - "collections_abc"
Cohesion: 0.04
Nodes (17): downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade() (+9 more)

### Community 59 - "Practical"
Cohesion: 0.06
Nodes (25): Practical, build_seed_bundle(), _extract_needs_rules_review(), _load_course_from_json(), _question_signature(), run_seed(), seed_database(), SeedSummary (+17 more)

### Community 60 - "change_password"
Cohesion: 0.11
Nodes (10): change_password(), _extract_client_ip(), login(), read_current_user(), refresh_tokens(), create_access_token(), create_refresh_token(), create_token_pair() (+2 more)

### Community 61 - "_canonicalize_formula"
Cohesion: 0.25
Nodes (4): _canonicalize_formula(), _is_wrapped_in_parens(), _replace_localized_functions_in_segment(), test_xlsx_grader_evaluates_uncached_complex_cross_sheet_and_localized_formulas()

### Community 62 - "backend"
Cohesion: 0.22
Nodes (9): name, runs-on, services, services, backend, image, options, ports (+1 more)

### Community 63 - "main.py"
Cohesion: 0.10
Nodes (7): _check_uploads_dir_writable(), create_application(), readiness_check(), serve_uploaded_course_media(), lifespan(), _resolve_uploaded_course_media_file(), test_lifespan_starts_and_cancels_retention_background_task()

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.13
Nodes (12): build_sample_xlsx(), test_all_course_criterion_descriptions_plain_ukrainian_and_readable(), _count_quiz_attempts(), _count_submissions(), _create_other_teacher(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files() (+4 more)

### Community 65 - "with"
Cohesion: 0.25
Nodes (8): with, cache, cache-dependency-path, name, node-version, path, python-version, retention-days

### Community 66 - "hash_password"
Cohesion: 0.10
Nodes (12): get_settings(), Settings, hash_password(), _sha256_password_bytes(), verify_password(), verify_password_async(), test_hash_and_verify_password_async_offload_to_worker_thread(), _recording_hash() (+4 more)

### Community 67 - "create_quiz_question"
Cohesion: 0.12
Nodes (7): create_quiz_question(), list_module_quiz_questions_teacher(), _serialize_quiz_question_student(), _serialize_quiz_question_teacher(), update_quiz_question(), coerce_quiz_question_type(), normalize_quiz_correct_options()

### Community 69 - "AdminAuditLogsPage.tsx"
Cohesion: 0.22
Nodes (15): AuditLogsFiltersBar(), AuditLogsFiltersBarProps, AuditLogsTable(), AuditLogsTableProps, ACTION_OPTIONS, ActionDisplayMeta, AUDIT_ACTION_META, AUDIT_PAGE_LIMIT (+7 more)

### Community 70 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, typescript-eslint@^8.15.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 71 - "audit_service.py"
Cohesion: 0.16
Nodes (5): get_admin_audit_logs(), AuditLogListResponse, _ensure_utc(), _is_postgresql_session(), list_audit_logs()

### Community 72 - "_FormulaParser"
Cohesion: 0.21
Nodes (11): _BinaryOpNode, _BoolNode, _CellRefNode, _EmptyArgNode, _FormulaParser, _FuncCallNode, _NumberNode, _RangeRefNode (+3 more)

### Community 73 - "test_deadlines_and_assignments.py"
Cohesion: 0.18
Nodes (6): _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_group_course_assignments_and_student_access_control(), test_submission_deadline_lifecycle_windows_late_and_max_attempts(), test_teacher_grade_lock_blocks_resubmission_and_unlock_restores_access()

### Community 74 - "_extract_css_property_blocks"
Cohesion: 0.17
Nodes (6): _extract_css_property_blocks(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure(), _walk()

### Community 76 - "steps"
Cohesion: 0.48
Nodes (7): steps, steps, steps, if, name, run, uses

### Community 77 - "accdb_grader.py"
Cohesion: 0.04
Nodes (30): AccdbColumnSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, build_accdb_bytes(), _dedupe_names_casefold(), _dedupe_relationships() (+22 more)

### Community 78 - "sqlalchemy_ext_asyncio"
Cohesion: 0.16
Nodes (4): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 79 - "GradingRule"
Cohesion: 0.04
Nodes (17): AccdbDatabaseSchema, _find_named_entry(), _is_numeric_condition(), _normalize_count_condition(), _parse_relationship_pair_target(), _strip_identifiers(), _format_number(), _format_cell_value() (+9 more)

### Community 81 - "format_student_criterion_description"
Cohesion: 0.08
Nodes (5): format_student_criterion_description(), test_all_course_variants_resolve_rule_placeholders_without_leftovers(), test_minimal_html_starter_template_scores_zero_across_all_html_course_modules(), test_html_grader_attribute_filter_selector_and_compound_colspan(), test_html_grader_evaluates_semantic_dom_structure_and_attributes()

### Community 83 - "e2e"
Cohesion: 0.50
Nodes (4): name, needs, runs-on, e2e

### Community 84 - "@tanstack/react-query"
Cohesion: 0.18
Nodes (10): dependencies, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, queryClient, rootElement (+2 more)

### Community 85 - "math"
Cohesion: 0.12
Nodes (10): _coerce_formula_bool(), _collect_logical_values(), _collect_numeric_values(), _eval_sumif(), _eval_vlookup(), _excel_compare(), _excel_wildcard_to_regex(), _matches_exact_lookup() (+2 more)

### Community 87 - "test_read_upload_file_limited_stops_reading_chunks_early"
Cohesion: 0.50
Nodes (3): test_read_upload_file_limited_stops_reading_chunks_early(), __init__(), read()

### Community 88 - "deadline_service.py"
Cohesion: 0.27
Nodes (5): StudentDeadlineInfoRead, _ensure_utc(), evaluate_student_deadline_info(), fetch_student_deadline_info_map(), _format_utc_deadline()

### Community 89 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): vite@^5.4.11, @vitejs/plugin-react@^4.3.3, vite, @vitejs/plugin-react

### Community 91 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, preview, test:e2e, test:e2e:headed, test:e2e:ui (+1 more)

### Community 95 - "ensure_student_course_assigned"
Cohesion: 0.17
Nodes (3): ensure_student_course_assigned(), get_current_user(), get_module()

### Community 96 - "test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure"
Cohesion: 0.20
Nodes (3): test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure(), test_media_courses_responses_include_security_headers(), test_uploads_dir_relative_path_is_anchored_to_backend_directory()

### Community 97 - "RouteErrorBoundary"
Cohesion: 0.20
Nodes (4): detectChunkLoadError(), RouteErrorBoundary, RouteErrorBoundaryProps, RouteErrorBoundaryState

### Community 98 - "ukrainian_sort_key"
Cohesion: 0.25
Nodes (3): _encode_ukrainian_word(), ukrainian_sort_key(), test_ukrainian_alphabetical_sorting_and_apostrophe_normalization()

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.22
Nodes (3): _SeedCoursePayload, _SeedModulePayload, _SeedQuizQuestionPayload

### Community 100 - "_sanitize_ascii_token"
Cohesion: 0.33
Nodes (3): _sanitize_ascii_token(), _sanitize_utf8_token(), _strip_apostrophes()

### Community 104 - "schemas/course.py"
Cohesion: 0.05
Nodes (21): CourseCreate, CourseMediaUploadRead, CourseRead, CourseUpdate, GroupPracticalDeadlineItemRead, GroupPracticalDeadlinesUpdateRequest, GroupPracticalDeadlineUpsertItem, ModuleCreate (+13 more)

### Community 108 - "frontend"
Cohesion: 0.25
Nodes (8): condition, backend, container_name, depends_on, networks, ports, restart, frontend

### Community 110 - "backend"
Cohesion: 0.15
Nodes (14): VITE_API_BASE_URL, build, container_name, depends_on, networks, restart, volumes, args (+6 more)

### Community 141 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, healthcheck, healthcheck, interval, retries, start_period, test, timeout

### Community 147 - "docker-compose.prod.yml"
Cohesion: 0.18
Nodes (10): driver, internal, name, networks, edge, internal, services, volumes (+2 more)

## Knowledge Gaps
- **1 isolated node(s):** `edu-auto-grader-backend`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1214 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GradingRule` connect `GradingRule` to `QuizService`, `SubmissionService`, `SqliteAsyncSessionAdapter`, `GradingError`, `practicals.py`, `schemas/__init__.py`, `schemas/course.py`, `accdb_grader.py`, `test_graders.py`, `courses.py`, `format_student_criterion_description`, `submission.py`, `User`, `DocxGrader`, `Practical`, `_canonicalize_formula`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Are the 85 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 85 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `QuizService` be split into smaller, more focused modules?**
  _Cohesion score 0.06918238993710692 - nodes in this community are weakly interconnected._
- **Why does `CourseSlug` connect `CourseSlug` to `SqliteAsyncSessionAdapter`, `SubmissionService`, `_SeedCoursePayload`, `schemas/course.py`, `test_deadlines_and_assignments.py`, `test_export_service.py`, `accdb_grader.py`, `test_graders.py`, `SqliteAsyncSessionAdapter`, `GradingRule`, `export_service.py`, `format_student_criterion_description`, `submission.py`, `User`, `DocxGrader`, `Practical`, `test_academic_year_preview_export_archive_rollover_and_rbac`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Are the 43 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 43 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._