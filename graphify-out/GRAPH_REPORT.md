# Graph Report - edu-auto-grader  (2026-12-02)

## Corpus Check
- 186 files · ~364,332 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 3007 nodes · 9594 edges · 105 communities (81 shown, 24 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1100 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `155a27b7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- QuizService
- postgres
- compilerOptions
- PracticalFormat
- practicals.py
- ci.yml
- api.ts
- DomainError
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
- .commit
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
- 0002_restrict_course_year_to_4.py
- cleanup_expired_submissions
- normalize_full_name
- _collect_docx_body_fragments
- student_import_service.py
- AdminAcademicYearPage.tsx
- render_group_journal_xlsx
- db
- test_course_content.py
- calculate_practical_score_breakdown
- DocxGrader
- User
- seed.py
- test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation
- xlsx_grader.py
- backend
- _check_uploads_dir_writable
- SqliteAsyncSessionAdapter
- with
- hash_password
- html_grader.py
- .__call__
- AdminAuditLogsPage.tsx
- eslint.config.js
- services/__init__.py
- _FormulaParser
- test_deadlines_and_assignments.py
- _extract_css_property_blocks
- test_postgresql_advisory_lock_skips_when_already_held
- steps
- accdb_grader.py
- upload_practical_template
- GradingRuleType
- _resolve_backend_path
- docx_grader.py
- test_reorder_course_modules_two_step_no_unique_conflict_and_validation
- e2e
- @tanstack/react-query
- _matches_exact_lookup
- _tokenize_formula
- test_read_upload_file_limited_stops_reading_chunks_early
- _enum_values
- vite.config.ts
- ._eval_ast_node
- scripts
- monacoSetup.ts
- _compile_jsonb_for_sqlite
- _SeedPracticalPayload
- _SeedCoursePayload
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
- `CreateIsolatedStudentOptions` --references--> `CourseSlug`  [EXTRACTED]
  frontend/e2e/helpers/fixtures.ts → frontend/src/types/course.ts
- `CourseCreate` --uses--> `CourseSlug`  [INFERRED]
  backend/app/schemas/course.py → backend/app/models/course.py
- `PracticalCreate` --uses--> `PracticalFormat`  [INFERRED]
  backend/app/schemas/course.py → backend/app/models/course.py
- `PracticalCreate` --uses--> `GradingRule`  [INFERRED]
  backend/app/schemas/course.py → backend/app/schemas/grading.py
- `PracticalStudentRead` --uses--> `PracticalFormat`  [INFERRED]
  backend/app/schemas/course.py → backend/app/models/course.py

## Import Cycles
- None detected.

## Communities (105 total, 24 thin omitted)

### Community 0 - "QuizService"
Cohesion: 0.08
Nodes (6): QuizNotPassedError, _ensure_utc(), get_quiz_pass_threshold_percent(), _is_quiz_answer_correct(), QuizService, select_quiz_questions_for_attempt()

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "PracticalFormat"
Cohesion: 0.04
Nodes (19): GradingError, _normalize_count_condition(), _parse_relationship_pair_target(), BaseGrader, has_meaningful_html_body(), HtmlGrader, _check_selector(), _is_doctype_target() (+11 more)

### Community 4 - "practicals.py"
Cohesion: 0.12
Nodes (8): _build_template_content_disposition(), delete_practical_template(), download_practical_template(), dry_run_practical_work(), _load_practical_with_course_or_404(), _resolve_practical_upload_limit(), submit_practical_work(), update_practical_grading_rules()

### Community 5 - "ci.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, name, runs-on, jobs, frontend, name (+4 more)

### Community 6 - "api.ts"
Cohesion: 0.08
Nodes (39): HtmlModule1Context, ModuleQuizBankEditorProps, AcademicCourseYear, AcademicYearExportRequest, AdminResetPasswordRequest, AdminResetPasswordResponse, EXPORT_FORMATS, GraduatingGroupPreviewRead (+31 more)

### Community 7 - "DomainError"
Cohesion: 0.03
Nodes (41): ensure_student_course_assigned(), get_current_user(), require_role(), role_checker(), change_password(), _extract_client_ip(), login(), read_current_user() (+33 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.08
Nodes (47): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getLineIndent(), hasUnsafeControlChars(), InlineMarkdownOptions (+39 more)

### Community 11 - "academic_year_service.py"
Cohesion: 0.11
Nodes (13): execute_academic_year_rollover(), AcademicYearExportRequest, AcademicYearPreviewRead, AcademicYearRolloverRequest, AcademicYearRolloverResult, AuditLogListResponse, AuditLogRead, GraduatingGroupPreviewRead (+5 more)

### Community 13 - "fixtures.ts"
Cohesion: 0.18
Nodes (26): ACCESS_TOKEN_STORAGE_KEY, apiGetMe(), apiLogin(), authHeaders(), E2E_CREDENTIALS, loginAs(), logout(), REFRESH_TOKEN_STORAGE_KEY (+18 more)

### Community 14 - "test_graders.py"
Cohesion: 0.03
Nodes (48): InvalidFileFormatError, GraderFactory, _canonicalize_xlsx_formula(), check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), compute_bytes_sha256(), compute_code_sha256() (+40 more)

### Community 15 - "SqliteAsyncSessionAdapter"
Cohesion: 0.07
Nodes (23): AcademicGroup, _set_sqlite_pragma(), SqliteAsyncSessionAdapter, _build_college_import_docx(), _get_user_by_email(), test_academic_group_course_year_restricted_to_1_through_4(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants() (+15 more)

### Community 16 - "CourseSlug"
Cohesion: 0.08
Nodes (30): CourseSlug, HtmlSubmissionRequest, _check_files_exist_batch(), build_sample_docx(), make_auth_headers(), _replace_zip_member(), rewrite_openxml_core_metadata(), _get_course_module_and_practical() (+22 more)

### Community 17 - "export_service.py"
Cohesion: 0.15
Nodes (6): calculate_criterion_error_stats(), GroupJournalBundle, _normalize_utc_timestamp(), _RuleStatAccumulator, _sanitize_filename_token(), _transliterate_to_ascii()

### Community 22 - "submission.py"
Cohesion: 0.11
Nodes (9): CriterionErrorStat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, HtmlDryRunRequest, ManualGradeUpdateRequest, ReviewQueueCountsRead, ReviewQueueResponse (+1 more)

### Community 23 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @playwright/test@^1.65.2, postcss@^8.4.49, tailwindcss@^3.4.15, @types/node@^20.19.43, @types/react@^18.3.12 (+14 more)

### Community 24 - "App.tsx"
Cohesion: 0.06
Nodes (48): AdminAcademicYearPage, AdminAuditLogsPage, AdminUsersPage, App(), CourseEditorPage, CoursesPage, GradebookPage, GroupJournalPage (+40 more)

### Community 25 - "admin.py"
Cohesion: 0.07
Nodes (28): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), export_academic_year_archive() (+20 more)

### Community 26 - "adminUsersUtils.ts"
Cohesion: 0.09
Nodes (55): RoleGuardProps, AdminDeleteModal(), AdminDeleteModalProps, AdminUsersHeaderSection(), AdminUsersHeaderSectionProps, AdminTab, buildCredentialsReportText(), COURSE_SLUG_BADGES (+47 more)

### Community 27 - "PracticalFormat"
Cohesion: 0.17
Nodes (30): BinaryFormat, DEFAULT_DRY_RUN_HTML, DRY_RUN_FILE_ACCEPT, fetchPracticalTeacher(), fetchRuleBuilderCourses(), FORMAT_BADGE_CONFIG, formatFileSizeCompact(), formatPointsCompact() (+22 more)

### Community 28 - "lucide-react"
Cohesion: 0.11
Nodes (38): PlagiarismBadge(), PlagiarismBadgeProps, GroupDeadlinesModal(), GroupDeadlinesModalProps, COURSE_SLUG_BADGES, dateTimeLocalToIsoUtc(), DeadlineDraftRow, extractBlobApiErrorMessage() (+30 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.13
Nodes (26): API_BASE_URL, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken(), notifyAuthFailure(), refreshAccessToken() (+18 more)

### Community 30 - "reviewQueueUtils.ts"
Cohesion: 0.15
Nodes (30): getFormatIcon(), ReviewInspectionPanel(), ReviewInspectionPanelProps, ReviewQueueFilters(), ReviewQueueFiltersProps, ReviewQueueList(), ReviewQueueListProps, COMMENT_TEMPLATES (+22 more)

### Community 31 - ".commit"
Cohesion: 0.08
Nodes (19): hash_password(), test_seed_database_sync_courses_preserves_users_and_groups(), _create_other_teacher(), test_patch_quiz_question_owner_validation_and_rbac(), test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup(), _create_other_teacher(), _get_student_and_word_practical(), test_cleanup_superseded_respects_24h_grace_window() (+11 more)

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "SubmissionService"
Cohesion: 0.07
Nodes (10): GradingReport, GradingRulesUpdateRequest, DryRunGradingResponse, ReviewQueueItemRead, SubmissionRead, _is_submission_file_available(), _save_uploaded_file(), serialize_submission() (+2 more)

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.17
Nodes (16): buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps, MobileSandboxTab (+8 more)

### Community 35 - "render_group_journal_pdf"
Cohesion: 0.21
Nodes (8): _configure_pdf_font(), _fit_pdf_text(), _format_pdf_score(), _prepare_pdf_text(), render_group_journal_pdf(), _draw_page_header(), _draw_table_header(), test_pdf_compact_score_formatting_and_text_fitting()

### Community 37 - "export_group_journal"
Cohesion: 0.13
Nodes (6): export_group_journal(), get_group_journal(), list_academic_groups(), _parse_export_format(), ExportFormat, ExportedDocument

### Community 38 - "extractApiErrorMessage"
Cohesion: 0.11
Nodes (42): apiClient, extractApiErrorMessage(), CourseDeleteModal(), CourseDeleteModalProps, ALLOWED_MEDIA_IMAGE_EXTENSIONS, ALLOWED_TEMPLATE_FILE_ACCEPT, CourseDeleteTarget, deleteModuleById() (+34 more)

### Community 39 - "xlsx_grader.py"
Cohesion: 0.10
Nodes (16): _apply_binary_operator(), _coerce_formula_bool(), _coerce_formula_number(), _collect_logical_values(), _collect_numeric_values(), _eval_countif(), _eval_sumif(), _eval_vlookup() (+8 more)

### Community 40 - "gradebookUtils.ts"
Cohesion: 0.10
Nodes (37): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+29 more)

### Community 41 - "rewrite_openxml_core_metadata"
Cohesion: 0.15
Nodes (4): async_client(), _create_sqlite_test_engine(), db_session(), _fast_seed_hash_password()

### Community 42 - "test_export_service.py"
Cohesion: 0.12
Nodes (13): GroupJournalStudentCell, _build_graduating_journals_zip(), build_group_journal(), PracticalColumnInfo, render_group_journal_xlsx(), _resolve_practical_columns(), _count_pdf_pages(), _make_grading_report_dict() (+5 more)

### Community 43 - "env"
Cohesion: 0.24
Nodes (13): env, env, APP_ENV, ENABLE_LOGIN_RATE_LIMIT, ENABLE_RETENTION_CLEANUP_TASK, NODE_OPTIONS, POSTGRES_DB, POSTGRES_HOST (+5 more)

### Community 44 - "moduleUtils.ts"
Cohesion: 0.07
Nodes (62): getAlignmentClass(), MarkdownRenderer(), renderInlineMarkdown(), DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), ModuleHeaderCard(), ModuleHeaderCardProps (+54 more)

### Community 45 - "get_submissions_review_queue"
Cohesion: 0.16
Nodes (6): download_submission_file(), get_submission_detail(), get_submissions_review_queue(), list_my_submissions(), list_submissions(), update_submission_grade()

### Community 48 - "cleanup_expired_submissions"
Cohesion: 0.18
Nodes (7): cleanup_expired_submissions(), cleanup_superseded_submission_files(), _is_postgresql_session(), _normalize_utc(), _postgresql_retention_advisory_lock(), RetentionCleanupSummary, run_retention_cleanup_once()

### Community 49 - "normalize_full_name"
Cohesion: 0.07
Nodes (15): build_generated_email(), _classify_header_cell(), _clean_whitespace(), _detect_docx_header_columns(), _DocxColumnMap, _encode_ukrainian_word(), _infer_default_docx_columns(), _is_txt_header_line() (+7 more)

### Community 50 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 51 - "student_import_service.py"
Cohesion: 0.08
Nodes (12): _build_too_large_exception(), format_size_limit_mb(), read_upload_file_limited(), ImportedStudentItem, ImportSkippedItem, StudentImportResponse, build_credentials_report(), generate_temp_password() (+4 more)

### Community 52 - "AdminAcademicYearPage.tsx"
Cohesion: 0.21
Nodes (16): AcademicYearPreviewSection(), AcademicYearPreviewSectionProps, AcademicYearResultCard(), AcademicYearResultCardProps, AcademicYearRolloverSection(), AcademicYearRolloverSectionProps, ACADEMIC_YEAR_CONFIRM_PHRASE, extractAcademicYearBlobError() (+8 more)

### Community 53 - "render_group_journal_xlsx"
Cohesion: 0.15
Nodes (4): _auto_adjust_worksheet_columns(), sanitize_spreadsheet_text(), _set_xlsx_text_cell(), test_sanitize_spreadsheet_text_escapes_all_formula_prefixes()

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "test_course_content.py"
Cohesion: 0.09
Nodes (22): Course, Module, Practical, QuizAttempt, Submission, _copy_course_content_dir(), _get_user_by_email(), test_delete_module_and_practical_rbac_and_not_found() (+14 more)

### Community 56 - "calculate_practical_score_breakdown"
Cohesion: 0.07
Nodes (6): calculate_practical_score_breakdown(), GroupPracticalDeadlineUpsertItem, _normalize_optional_utc(), QuizAnswerItem, QuizQuestionCreate, QuizQuestionUpdate

### Community 57 - "DocxGrader"
Cohesion: 0.06
Nodes (3): DocxGrader, _format_number(), test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults()

### Community 58 - "User"
Cohesion: 0.03
Nodes (41): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online(), downgrade(), upgrade(), downgrade(), upgrade() (+33 more)

### Community 59 - "seed.py"
Cohesion: 0.08
Nodes (17): lifespan(), _extract_needs_rules_review(), _load_course_from_json(), main(), _question_signature(), run_seed(), seed_database(), SeedBundle (+9 more)

### Community 60 - "test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation"
Cohesion: 0.16
Nodes (10): _build_answers_for_score(), _get_module_with_questions(), _get_user_by_email(), test_excel_q42_imported_in_module_8_with_media_and_dry_run(), test_quiz_cooldown_zero_disables_wait_and_negative_config_rejected(), test_quiz_multiple_choice_scoring_and_student_schema_hides_answers(), test_quiz_pass_threshold_setting_controls_passed_flag(), test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation() (+2 more)

### Community 61 - "xlsx_grader.py"
Cohesion: 0.09
Nodes (13): _BoolNode, _CellRefNode, _count_non_empty_values(), _EmptyArgNode, _format_cell_value(), _FuncCallNode, _has_balanced_formula_delimiters(), _is_wrapped_in_parens() (+5 more)

### Community 62 - "backend"
Cohesion: 0.22
Nodes (9): name, runs-on, services, services, backend, image, options, ports (+1 more)

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.16
Nodes (10): build_sample_xlsx(), _count_quiz_attempts(), _count_submissions(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files(), test_dry_run_docx_xlsx_and_html_success_with_zero_side_effects(), test_dry_run_draft_rules_override_and_validation_without_persisting() (+2 more)

### Community 65 - "with"
Cohesion: 0.25
Nodes (8): with, cache, cache-dependency-path, name, node-version, path, python-version, retention-days

### Community 66 - "hash_password"
Cohesion: 0.08
Nodes (10): get_settings(), Settings, _sha256_password_bytes(), verify_password(), test_hash_and_verify_password_async_offload_to_worker_thread(), _recording_hash(), _recording_verify(), test_login_rate_limiting_blocks_after_n_failures_and_resets_on_success() (+2 more)

### Community 67 - "html_grader.py"
Cohesion: 0.13
Nodes (8): _attribute_value_matches(), _find_tag_attr_key(), _get_tag_attribute_str(), _node_has_visible_content(), _normalize_text(), _parse_text_match_expected(), _strip_quotes(), _tag_has_attribute()

### Community 69 - "AdminAuditLogsPage.tsx"
Cohesion: 0.22
Nodes (15): AuditLogsFiltersBar(), AuditLogsFiltersBarProps, AuditLogsTable(), AuditLogsTableProps, ACTION_OPTIONS, ActionDisplayMeta, AUDIT_ACTION_META, AUDIT_PAGE_LIMIT (+7 more)

### Community 70 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, typescript-eslint@^8.15.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 71 - "services/__init__.py"
Cohesion: 0.18
Nodes (7): _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths(), _inspect_submission_file_paths(), resolve_submission_file_path(), _resolve_existing_submission_file()

### Community 72 - "_FormulaParser"
Cohesion: 0.36
Nodes (4): _BinaryOpNode, _FormulaParser, _Token, _UnaryOpNode

### Community 73 - "test_deadlines_and_assignments.py"
Cohesion: 0.20
Nodes (7): _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_group_course_assignments_and_student_access_control(), test_group_practical_deadlines_crud_rbac_and_validation(), test_submission_deadline_lifecycle_windows_late_and_max_attempts(), test_teacher_grade_lock_blocks_resubmission_and_unlock_restores_access()

### Community 74 - "_extract_css_property_blocks"
Cohesion: 0.17
Nodes (6): _extract_css_property_blocks(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure(), _walk()

### Community 76 - "steps"
Cohesion: 0.48
Nodes (7): steps, steps, steps, if, name, run, uses

### Community 77 - "accdb_grader.py"
Cohesion: 0.03
Nodes (34): AccdbColumnSchema, AccdbDatabaseSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, build_accdb_bytes(), _dedupe_names_casefold() (+26 more)

### Community 78 - "upload_practical_template"
Cohesion: 0.17
Nodes (5): _resolve_existing_template_file(), _sanitize_template_display_name(), _save_template_file(), _unlink_template_quietly(), upload_practical_template()

### Community 79 - "GradingRuleType"
Cohesion: 0.07
Nodes (13): GradingRuleType, _strip_zip_member(), _build_calc_xlsx(), test_docx_grader_detects_formatting_violations_and_corrupt_files(), test_docx_grader_evaluates_valid_document(), test_docx_grader_resolves_placeholders_in_target_and_expected(), test_docx_grader_supports_uniform_single_number_margin(), test_docx_grader_table_exists_supports_rxc_and_rows_cols_conditions() (+5 more)

### Community 81 - "docx_grader.py"
Cohesion: 0.06
Nodes (17): _format_margin_measurement(), _format_margins_value(), format_student_criterion_description(), _replace(), _format_student_placeholder_value(), _format_uk_decimal(), _canonicalize_formula(), build_seed_bundle() (+9 more)

### Community 82 - "test_reorder_course_modules_two_step_no_unique_conflict_and_validation"
Cohesion: 0.21
Nodes (5): _get_course_by_slug(), _get_user_by_email(), test_reorder_course_modules_two_step_no_unique_conflict_and_validation(), test_teacher_multiple_choice_quiz_crud_and_module_sample_size(), test_upload_course_media_raster_magic_bytes_security_and_limits()

### Community 83 - "e2e"
Cohesion: 0.50
Nodes (4): name, needs, runs-on, e2e

### Community 84 - "@tanstack/react-query"
Cohesion: 0.17
Nodes (11): dependencies, axios@^1.7.7, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, queryClient (+3 more)

### Community 87 - "test_read_upload_file_limited_stops_reading_chunks_early"
Cohesion: 0.50
Nodes (3): test_read_upload_file_limited_stops_reading_chunks_early(), __init__(), read()

### Community 89 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): vite@^5.4.11, @vitejs/plugin-react@^4.3.3, vite, @vitejs/plugin-react

### Community 90 - "._eval_ast_node"
Cohesion: 0.17
Nodes (3): _RangeValue, _split_cell_coord(), _eval()

### Community 91 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, preview, test:e2e, test:e2e:headed, test:e2e:ui (+1 more)

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.22
Nodes (3): _SeedCoursePayload, _SeedModulePayload, _SeedQuizQuestionPayload

### Community 104 - "courses.py"
Cohesion: 0.04
Nodes (63): ensure_course_owner_or_admin(), _build_course_group_deadlines_response(), _build_module_detail_read(), _collect_practical_submission_file_paths(), create_course(), create_module(), create_quiz_question(), delete_module() (+55 more)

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

- **Why does `GradingRule` connect `PracticalFormat` to `_SeedPracticalPayload`, `SubmissionService`, `html_grader.py`, `DomainError`, `courses.py`, `accdb_grader.py`, `test_graders.py`, `GradingRuleType`, `docx_grader.py`, `submission.py`, `test_course_content.py`, `DocxGrader`, `User`, `seed.py`, `xlsx_grader.py`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Are the 93 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 93 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `QuizService` be split into smaller, more focused modules?**
  _Cohesion score 0.07936507936507936 - nodes in this community are weakly interconnected._
- **Why does `DomainError` connect `DomainError` to `QuizService`, `SubmissionService`, `PracticalFormat`, `practicals.py`, `export_group_journal`, `ExportService`, `courses.py`, `academic_year_service.py`, `upload_practical_template`, `test_graders.py`, `export_service.py`, `student_import_service.py`, `admin.py`, `User`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 50 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._