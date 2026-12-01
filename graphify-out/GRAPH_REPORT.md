# Graph Report - edu-auto-grader  (2026-12-02)

## Corpus Check
- 178 files · ~360,241 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 2953 nodes · 9390 edges · 106 communities (82 shown, 24 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 1100 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `991d00b6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- QuizService
- postgres
- compilerOptions
- PracticalFormat
- practicals.py
- env
- AcademicYearService
- deps.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- test_delete_admin_user_removes_student_submissions_and_disk_files
- GradingError
- test_graders.py
- SqliteAsyncSessionAdapter
- CourseSlug
- export_service.py
- edu-auto-grader-backend
- package.json
- App.tsx
- admin.py
- adminUsersUtils.ts
- api.ts
- lucide-react
- AuthContext.tsx
- reviewQueueUtils.ts
- test_postgresql_advisory_lock_skips_when_already_held
- environment
- User
- HtmlSandbox.tsx
- .execute
- ExportService
- export_group_journal
- extractApiErrorMessage
- xlsx_grader.py
- gradebookUtils.ts
- rewrite_openxml_core_metadata
- test_export_service.py
- change_password
- moduleUtils.ts
- get_submissions_review_queue
- SlidingWindowRateLimiter
- 0002_restrict_course_year_to_4.py
- cleanup_expired_submissions
- .import_students
- _collect_docx_body_fragments
- student_import_service.py
- AdminAcademicYearPage.tsx
- render_group_journal_xlsx
- db
- User
- calculate_practical_score_breakdown
- DocxGrader
- collections_abc
- Module
- test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation
- Settings
- test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup
- html_grader.py
- SqliteAsyncSessionAdapter
- test_group_course_assignments_and_student_access_control
- test_change_password_validation_and_imported_student_flag
- main.py
- .__call__
- AdminAuditLogsPage.tsx
- eslint.config.js
- Path
- run_retention_cleanup_once
- _extract_css_property_blocks
- dependencies
- upload_course_media
- accdb_grader.py
- list_audit_logs
- GradingRule
- _resolve_backend_path
- _format_student_placeholder_value
- list_admin_users
- test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin
- courses.py
- _enum_values
- get_db
- DomainError
- UserRole
- vite.config.ts
- _FormulaParser
- scripts
- monacoSetup.ts
- _compile_jsonb_for_sqlite
- AsyncClient
- test_all_alembic_revisions_fit_varchar_32_and_form_single_linear_chain
- _SeedCoursePayload
- test_lifespan_starts_and_cancels_retention_background_task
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
- `get_practical_for_student()` --uses--> `QuizService`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/services/quiz_service.py
- `submit_module_quiz()` --uses--> `QuizService`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/services/quiz_service.py
- `QuizService` --uses--> `DomainError`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/core/exceptions.py
- `QuizService` --uses--> `Module`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/models/course.py
- `QuizService` --uses--> `Practical`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/models/course.py

## Import Cycles
- None detected.

## Communities (106 total, 24 thin omitted)

### Community 0 - "QuizService"
Cohesion: 0.08
Nodes (12): _build_module_detail_read(), QuizNotPassedError, PracticalStudentRead, QuizSubmitRequest, QuizSubmitResponse, build_student_grading_criteria(), _ensure_utc(), format_cooldown_remaining() (+4 more)

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "PracticalFormat"
Cohesion: 0.05
Nodes (14): BaseGrader, format_student_criterion_description(), _replace(), GraderFactory, PracticalFormat, GradingReport, _evaluate_dry_run_binary_file(), test_all_course_variants_resolve_rule_placeholders_without_leftovers() (+6 more)

### Community 4 - "practicals.py"
Cohesion: 0.09
Nodes (12): delete_practical_template(), download_practical_template(), dry_run_practical_work(), _load_practical_with_course_or_404(), _resolve_existing_template_file(), _resolve_practical_upload_limit(), _sanitize_template_display_name(), _save_template_file() (+4 more)

### Community 5 - "env"
Cohesion: 0.06
Nodes (38): env, name, runs-on, services, steps, concurrency, cancel-in-progress, group (+30 more)

### Community 6 - "AcademicYearService"
Cohesion: 0.09
Nodes (12): execute_academic_year_rollover(), get_admin_audit_logs(), preview_academic_year_rollover(), AcademicYearExportRequest, AcademicYearPreviewRead, AcademicYearRolloverRequest, AcademicYearRolloverResult, AuditLogListResponse (+4 more)

### Community 7 - "deps.py"
Cohesion: 0.08
Nodes (21): AcademicGroupBase, AcademicGroupCreate, AcademicGroupRead, AcademicGroupUpdate, AdminResetPasswordRequest, AdminResetPasswordResponse, ChangePasswordRequest, ChangePasswordResponse (+13 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.13
Nodes (28): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getLineIndent(), hasUnsafeControlChars(), InlineMarkdownOptions (+20 more)

### Community 11 - "test_delete_admin_user_removes_student_submissions_and_disk_files"
Cohesion: 0.10
Nodes (12): calculate_variant_index(), _build_college_import_docx(), _get_user_by_email(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors(), test_admin_bulk_import_returns_413_on_oversized_file_and_422_on_zip_bomb(), test_admin_bulk_import_txt_formats_continuing_list_number_and_duplicates() (+4 more)

### Community 13 - "GradingError"
Cohesion: 0.07
Nodes (4): GradingError, _parse_relationship_pair_target(), _check_selector(), _has_balanced_formula_delimiters()

### Community 14 - "test_graders.py"
Cohesion: 0.04
Nodes (50): InvalidFileFormatError, _canonicalize_xlsx_formula(), check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), compute_bytes_sha256(), compute_code_sha256(), compute_file_sha256() (+42 more)

### Community 15 - "SqliteAsyncSessionAdapter"
Cohesion: 0.13
Nodes (12): SqliteAsyncSessionAdapter, test_academic_group_course_year_restricted_to_1_through_4(), _get_user_by_email(), test_admin_duplicate_group_list_number_returns_409_and_allows_other_groups(), test_delete_module_renumbers_cleanly_under_unique_constraint_with_reverse_uuids(), test_quiz_questions_preserve_order_index_independently_of_uuids(), _get_course_with_practical(), _get_user_by_email() (+4 more)

### Community 16 - "CourseSlug"
Cohesion: 0.12
Nodes (23): CourseSlug, make_auth_headers(), _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_antiplagiarism_api_html_structural_match_and_classroom_template_clean(), test_antiplagiarism_flags_sha256_and_core_xml_matches_across_students(), test_best_score_unified_across_student_progress_and_group_journal_export() (+15 more)

### Community 17 - "export_service.py"
Cohesion: 0.10
Nodes (14): _configure_pdf_font(), _fit_pdf_text(), _format_pdf_score(), GroupJournalBundle, _normalize_utc_timestamp(), _prepare_pdf_text(), render_group_journal_pdf(), _draw_page_header() (+6 more)

### Community 23 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, postcss@^8.4.49, tailwindcss@^3.4.15, @types/react@^18.3.12, @types/react-dom@^18.3.1, typescript@~5.6.3 (+11 more)

### Community 24 - "App.tsx"
Cohesion: 0.06
Nodes (52): AdminAcademicYearPage, AdminAuditLogsPage, AdminUsersPage, App(), CourseEditorPage, CoursesPage, GradebookPage, GroupJournalPage (+44 more)

### Community 25 - "admin.py"
Cohesion: 0.10
Nodes (20): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), export_academic_year_archive() (+12 more)

### Community 26 - "adminUsersUtils.ts"
Cohesion: 0.09
Nodes (56): RoleGuardProps, AdminDeleteModal(), AdminDeleteModalProps, AdminUsersHeaderSection(), AdminUsersHeaderSectionProps, AdminTab, buildCredentialsReportText(), COURSE_SLUG_BADGES (+48 more)

### Community 27 - "api.ts"
Cohesion: 0.10
Nodes (30): ModuleQuizBankEditorProps, AcademicYearExportRequest, AdminResetPasswordRequest, AdminResetPasswordResponse, EXPORT_FORMATS, GraduatingGroupPreviewRead, GroupJournalStudentCell, ImportedStudentItem (+22 more)

### Community 28 - "lucide-react"
Cohesion: 0.10
Nodes (39): PlagiarismBadge(), PlagiarismBadgeProps, GroupDeadlinesModal(), GroupDeadlinesModalProps, COURSE_SLUG_BADGES, dateTimeLocalToIsoUtc(), DeadlineDraftRow, extractBlobApiErrorMessage() (+31 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.12
Nodes (27): API_BASE_URL, apiClient, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken(), notifyAuthFailure() (+19 more)

### Community 30 - "reviewQueueUtils.ts"
Cohesion: 0.14
Nodes (30): getFormatIcon(), ReviewInspectionPanel(), ReviewInspectionPanelProps, ReviewQueueFilters(), ReviewQueueFiltersProps, ReviewQueueList(), ReviewQueueListProps, COMMENT_TEMPLATES (+22 more)

### Community 31 - "test_postgresql_advisory_lock_skips_when_already_held"
Cohesion: 0.14
Nodes (3): test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure(), test_postgresql_advisory_lock_skips_when_already_held(), test_uploads_dir_relative_path_is_anchored_to_backend_directory()

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "User"
Cohesion: 0.08
Nodes (11): User, GradingRulesUpdateRequest, _build_submission_download_names(), _is_submission_file_available(), _sanitize_ascii_token(), _sanitize_utf8_token(), serialize_submission(), _strip_apostrophes() (+3 more)

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.17
Nodes (16): buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps, MobileSandboxTab (+8 more)

### Community 35 - ".execute"
Cohesion: 0.09
Nodes (16): _copy_course_content_dir(), _get_user_by_email(), test_delete_module_and_practical_rbac_and_not_found(), test_delete_module_by_teacher_and_admin_cascades_cleans_files_and_renumbers(), test_delete_practical_preserves_module_lecture_quiz_and_cleans_files(), test_media_courses_static_serving(), test_seed_and_sync_courses_persist_needs_rules_review(), test_seed_sync_courses_protects_extra_modules_and_practicals_with_student_progress() (+8 more)

### Community 36 - "ExportService"
Cohesion: 0.10
Nodes (4): _parse_export_format(), ExportFormat, ExportedDocument, ExportService

### Community 37 - "export_group_journal"
Cohesion: 0.20
Nodes (3): export_group_journal(), get_group_journal(), list_academic_groups()

### Community 38 - "extractApiErrorMessage"
Cohesion: 0.07
Nodes (74): extractApiErrorMessage(), CourseDeleteModal(), CourseDeleteModalProps, ALLOWED_MEDIA_IMAGE_EXTENSIONS, ALLOWED_TEMPLATE_FILE_ACCEPT, CourseDeleteTarget, deleteModuleById(), deletePracticalById() (+66 more)

### Community 39 - "xlsx_grader.py"
Cohesion: 0.04
Nodes (28): _apply_binary_operator(), _canonicalize_formula(), _coerce_formula_bool(), _coerce_formula_number(), _collect_logical_values(), _collect_numeric_values(), _count_non_empty_values(), _eval_countif() (+20 more)

### Community 40 - "gradebookUtils.ts"
Cohesion: 0.10
Nodes (38): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+30 more)

### Community 41 - "rewrite_openxml_core_metadata"
Cohesion: 0.15
Nodes (4): async_client(), _create_sqlite_test_engine(), _set_sqlite_pragma(), db_session()

### Community 42 - "test_export_service.py"
Cohesion: 0.07
Nodes (21): CriterionErrorStat, DryRunGradingResponse, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, GroupJournalStudentCell, HtmlDryRunRequest, HtmlSubmissionRequest (+13 more)

### Community 43 - "change_password"
Cohesion: 0.16
Nodes (6): change_password(), _extract_client_ip(), login(), read_current_user(), refresh_tokens(), serialize_user()

### Community 44 - "moduleUtils.ts"
Cohesion: 0.05
Nodes (83): getAlignmentClass(), MarkdownRenderer(), renderInlineMarkdown(), DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), ModuleHeaderCard(), ModuleHeaderCardProps (+75 more)

### Community 45 - "get_submissions_review_queue"
Cohesion: 0.12
Nodes (7): download_submission_file(), get_submission_detail(), get_submissions_review_queue(), list_my_submissions(), list_submissions(), update_submission_grade(), SubmissionRead

### Community 48 - "cleanup_expired_submissions"
Cohesion: 0.24
Nodes (5): cleanup_expired_submissions(), cleanup_superseded_submission_files(), _inspect_submission_file_paths(), _normalize_utc(), SupersededCleanupSummary

### Community 49 - ".import_students"
Cohesion: 0.11
Nodes (5): import_admin_students(), _build_too_large_exception(), format_size_limit_mb(), ImportedStudentItem, StudentImportService

### Community 50 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 51 - "student_import_service.py"
Cohesion: 0.07
Nodes (21): build_credentials_report(), build_generated_email(), _classify_header_cell(), _clean_whitespace(), _detect_docx_header_columns(), _DocxColumnMap, _encode_ukrainian_word(), generate_temp_password() (+13 more)

### Community 52 - "AdminAcademicYearPage.tsx"
Cohesion: 0.21
Nodes (15): AcademicYearPreviewSection(), AcademicYearPreviewSectionProps, AcademicYearResultCard(), AcademicYearResultCardProps, AcademicYearRolloverSection(), AcademicYearRolloverSectionProps, ACADEMIC_YEAR_CONFIRM_PHRASE, extractAcademicYearBlobError() (+7 more)

### Community 53 - "render_group_journal_xlsx"
Cohesion: 0.12
Nodes (7): _build_graduating_journals_zip(), _auto_adjust_worksheet_columns(), render_group_journal_xlsx(), sanitize_spreadsheet_text(), _set_xlsx_text_cell(), test_export_group_journal_xlsx_and_pdf_support_12_point_scale(), test_sanitize_spreadsheet_text_escapes_all_formula_prefixes()

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "User"
Cohesion: 0.09
Nodes (20): downgrade(), upgrade(), Base, hash_password(), AuditLog, GroupCourseAssignment, GroupPracticalDeadline, Practical (+12 more)

### Community 56 - "calculate_practical_score_breakdown"
Cohesion: 0.07
Nodes (7): calculate_practical_score_breakdown(), GroupPracticalDeadlinesUpdateRequest, GroupPracticalDeadlineUpsertItem, _normalize_optional_utc(), QuizAnswerItem, QuizQuestionCreate, QuizQuestionUpdate

### Community 57 - "DocxGrader"
Cohesion: 0.06
Nodes (5): DocxGrader, _format_number(), test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults(), test_docx_grader_resolves_placeholders_in_target_and_expected(), test_docx_grader_table_exists_supports_rxc_and_rows_cols_conditions()

### Community 58 - "collections_abc"
Cohesion: 0.06
Nodes (14): downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade() (+6 more)

### Community 59 - "Module"
Cohesion: 0.08
Nodes (20): Course, Module, QuizQuestion, build_seed_bundle(), _extract_needs_rules_review(), _load_course_from_json(), main(), _question_signature() (+12 more)

### Community 60 - "test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation"
Cohesion: 0.16
Nodes (10): _build_answers_for_score(), _get_module_with_questions(), _get_user_by_email(), test_excel_q42_imported_in_module_8_with_media_and_dry_run(), test_quiz_cooldown_zero_disables_wait_and_negative_config_rejected(), test_quiz_multiple_choice_scoring_and_student_schema_hides_answers(), test_quiz_pass_threshold_setting_controls_passed_flag(), test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation() (+2 more)

### Community 61 - "Settings"
Cohesion: 0.17
Nodes (3): get_settings(), Settings, test_settings_production_rejects_default_or_short_jwt_secret()

### Community 62 - "test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup"
Cohesion: 0.16
Nodes (8): _create_other_teacher(), _get_course_by_slug(), _get_user_by_email(), test_patch_quiz_question_owner_validation_and_rbac(), test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup(), test_reorder_course_modules_two_step_no_unique_conflict_and_validation(), test_teacher_multiple_choice_quiz_crud_and_module_sample_size(), test_upload_course_media_raster_magic_bytes_security_and_limits()

### Community 63 - "html_grader.py"
Cohesion: 0.10
Nodes (11): _attribute_value_matches(), _find_tag_attr_key(), _get_tag_attribute_str(), has_meaningful_html_body(), _is_doctype_target(), _node_has_visible_content(), _normalize_text(), parse_html_document() (+3 more)

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.11
Nodes (12): build_sample_docx(), build_sample_xlsx(), _replace_zip_member(), rewrite_openxml_core_metadata(), _count_submissions(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files() (+4 more)

### Community 65 - "test_group_course_assignments_and_student_access_control"
Cohesion: 0.17
Nodes (7): _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_group_course_assignments_and_student_access_control(), test_group_practical_deadlines_crud_rbac_and_validation(), test_submission_deadline_lifecycle_windows_late_and_max_attempts(), test_teacher_grade_lock_blocks_resubmission_and_unlock_restores_access()

### Community 66 - "test_change_password_validation_and_imported_student_flag"
Cohesion: 0.22
Nodes (5): _get_user_by_email(), test_change_password_validation_and_imported_student_flag(), test_login_rate_limiting_blocks_after_n_failures_and_resets_on_success(), test_long_cyrillic_password_create_login_and_change_without_500(), test_token_version_revokes_tokens_on_admin_reset_and_self_change()

### Community 67 - "main.py"
Cohesion: 0.08
Nodes (10): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online(), _check_uploads_dir_writable(), create_application(), readiness_check(), lifespan() (+2 more)

### Community 69 - "AdminAuditLogsPage.tsx"
Cohesion: 0.22
Nodes (15): AuditLogsFiltersBar(), AuditLogsFiltersBarProps, AuditLogsTable(), AuditLogsTableProps, ACTION_OPTIONS, ActionDisplayMeta, AUDIT_ACTION_META, AUDIT_PAGE_LIMIT (+7 more)

### Community 70 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, typescript-eslint@^8.15.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 71 - "Path"
Cohesion: 0.31
Nodes (4): _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths()

### Community 72 - "run_retention_cleanup_once"
Cohesion: 0.25
Nodes (4): _is_postgresql_session(), _postgresql_retention_advisory_lock(), RetentionCleanupSummary, run_retention_cleanup_once()

### Community 74 - "_extract_css_property_blocks"
Cohesion: 0.17
Nodes (6): _extract_css_property_blocks(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure(), _walk()

### Community 75 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, axios@^1.7.7, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, react-dom

### Community 76 - "upload_course_media"
Cohesion: 0.22
Nodes (3): _matches_raster_image_magic_bytes(), _save_course_media_file(), upload_course_media()

### Community 77 - "accdb_grader.py"
Cohesion: 0.04
Nodes (32): AccdbColumnSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, build_accdb_bytes(), _dedupe_names_casefold(), _dedupe_relationships() (+24 more)

### Community 78 - "list_audit_logs"
Cohesion: 0.32
Nodes (3): _ensure_utc(), _is_postgresql_session(), list_audit_logs()

### Community 79 - "GradingRule"
Cohesion: 0.05
Nodes (15): AccdbDatabaseSchema, _find_named_entry(), _is_numeric_condition(), _normalize_count_condition(), _strip_identifiers(), HtmlGrader, _normalize_selector(), _format_cell_value() (+7 more)

### Community 81 - "_format_student_placeholder_value"
Cohesion: 0.28
Nodes (4): _format_margin_measurement(), _format_margins_value(), _format_student_placeholder_value(), _format_uk_decimal()

### Community 84 - "courses.py"
Cohesion: 0.04
Nodes (39): ensure_student_course_assigned(), get_current_user(), require_role(), _fetch_user_progress_maps(), get_course(), list_course_modules(), list_courses(), _serialize_course() (+31 more)

### Community 86 - "get_db"
Cohesion: 0.14
Nodes (6): get_module(), get_practical_for_student(), get_practical_for_teacher(), submit_module_quiz(), get_db(), ModuleDetailRead

### Community 87 - "DomainError"
Cohesion: 0.10
Nodes (11): role_checker(), _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload, ExtractedSubmissionPayload, _parse_rules_json_field(), DomainError, read_upload_file_limited() (+3 more)

### Community 88 - "UserRole"
Cohesion: 0.09
Nodes (14): build_login_rate_limit_key(), create_access_token(), create_refresh_token(), create_token_pair(), decode_token(), _encode_jwt_token(), _sha256_password_bytes(), verify_password() (+6 more)

### Community 89 - "vite.config.ts"
Cohesion: 0.33
Nodes (4): vite@^5.4.11, @vitejs/plugin-react@^4.3.3, vite, @vitejs/plugin-react

### Community 90 - "_FormulaParser"
Cohesion: 0.14
Nodes (14): _BinaryOpNode, _BoolNode, _CellRefNode, _EmptyArgNode, _FormulaEvalError, _FormulaParser, _FuncCallNode, _normalize_cell_coord() (+6 more)

### Community 91 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, preview, typecheck

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.18
Nodes (4): _SeedCoursePayload, _SeedModulePayload, _SeedPracticalPayload, _SeedQuizQuestionPayload

### Community 104 - "courses.py"
Cohesion: 0.09
Nodes (25): ensure_course_owner_or_admin(), _build_course_group_deadlines_response(), _collect_practical_submission_file_paths(), create_course(), create_module(), create_quiz_question(), delete_module(), delete_practical() (+17 more)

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1163 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GradingRule` connect `GradingRule` to `QuizService`, `User`, `PracticalFormat`, `_SeedCoursePayload`, `xlsx_grader.py`, `deps.py`, `test_export_service.py`, `GradingError`, `accdb_grader.py`, `test_graders.py`, `courses.py`, `User`, `DomainError`, `DocxGrader`, `Module`, `html_grader.py`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Are the 93 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 93 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `QuizService` be split into smaller, more focused modules?**
  _Cohesion score 0.08484848484848485 - nodes in this community are weakly interconnected._
- **Why does `User` connect `User` to `QuizService`, `AcademicYearService`, `test_delete_admin_user_removes_student_submissions_and_disk_files`, `GradingError`, `SqliteAsyncSessionAdapter`, `CourseSlug`, `export_service.py`, `admin.py`, `.execute`, `ExportService`, `test_export_service.py`, `change_password`, `get_submissions_review_queue`, `.import_students`, `student_import_service.py`, `render_group_journal_xlsx`, `User`, `Module`, `test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation`, `test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup`, `SqliteAsyncSessionAdapter`, `test_group_course_assignments_and_student_access_control`, `test_change_password_validation_and_imported_student_flag`, `list_admin_users`, `test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin`, `courses.py`, `get_db`, `UserRole`, `courses.py`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Are the 50 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._