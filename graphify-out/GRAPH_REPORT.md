# Graph Report - edu-auto-grader  (2026-12-02)

## Corpus Check
- 136 files · ~356,301 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 2831 nodes · 8686 edges · 109 communities (78 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1100 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `67e1687f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- QuizService
- postgres
- compilerOptions
- GradingRule
- practicals.py
- env
- AcademicYearService
- deps.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- test_delete_admin_user_removes_student_submissions_and_disk_files
- XlsxGrader
- test_graders.py
- UserRole
- CourseSlug
- calculate_criterion_error_stats
- edu-auto-grader-backend
- package.json
- App.tsx
- admin.py
- AdminUsersPage.tsx
- course.ts
- GroupJournalPage.tsx
- AuthContext.tsx
- ReviewQueuePage.tsx
- test_postgresql_advisory_lock_skips_when_already_held
- environment
- submission_service.py
- HtmlSandbox.tsx
- test_course_content.py
- ExportService
- export_group_journal
- accdb_grader.py
- _FormulaEvalError
- gradebookUtils.ts
- rewrite_openxml_core_metadata
- export_service.py
- change_password
- moduleUtils.ts
- get_submissions_review_queue
- SlidingWindowRateLimiter
- 0002_restrict_course_year_to_4.py
- retention_service.py
- .import_students
- _collect_docx_body_fragments
- student_import_service.py
- math
- _set_xlsx_text_cell
- db
- User
- schemas/__init__.py
- DocxGrader
- 0001_initial_schema.py
- _question_signature
- test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation
- QuizQuestionUpdate
- _find_tag_attr_key
- SqliteAsyncSessionAdapter
- test_group_course_assignments_and_student_access_control
- test_auth_security.py
- env.py
- .__call__
- docx_grader.py
- test_cleanup_superseded_respects_24h_grace_window
- _canonicalize_formula
- CoursesPage.tsx
- _extract_css_property_blocks
- @tanstack/react-query
- upload_course_media
- AccdbGrader
- _find_named_entry
- GradingRule
- _resolve_backend_path
- _format_student_placeholder_value
- create_application
- test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin
- courses.py
- _enum_values
- get_module
- read_upload_file_limited
- rate_limit.py
- _sanitize_ascii_token
- _FormulaParser
- 0003_add_user_auth_security_fields.py
- 0004_add_indexes_constraints_and_quiz_order.py
- 0005_practical_rules_review.py
- _compile_jsonb_for_sqlite
- 0006_practical_template_file.py
- build_content_disposition
- _parse_text_match_expected
- _sanitize_filename_token
- _SeedCoursePayload
- xlsx_grader.py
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
7. `UserRole` - 72 edges
8. `Module` - 69 edges
9. `PracticalFormat` - 67 edges
10. `Practical` - 66 edges

## Surprising Connections (you probably didn't know these)
- `GradingReportCardProps` --references--> `SubmissionRead`  [EXTRACTED]
  frontend/src/components/grading/GradingReportCard.tsx → frontend/src/types/api.ts
- `_serialize_practical_teacher()` --uses--> `PracticalVariant`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/schemas/course.py
- `build_student_grading_criteria()` --uses--> `PracticalVariant`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/schemas/course.py
- `submit_module_quiz()` --uses--> `QuizSubmitRequest`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/schemas/course.py
- `QuizService` --uses--> `QuizSubmitRequest`  [INFERRED]
  backend/app/services/quiz_service.py → backend/app/schemas/course.py

## Import Cycles
- None detected.

## Communities (109 total, 31 thin omitted)

### Community 0 - "QuizService"
Cohesion: 0.08
Nodes (8): _build_module_detail_read(), get_practical_for_student(), submit_module_quiz(), QuizNotPassedError, _ensure_utc(), get_quiz_pass_threshold_percent(), QuizService, select_quiz_questions_for_attempt()

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "GradingRule"
Cohesion: 0.03
Nodes (27): GradingError, BaseGrader, _replace(), GraderFactory, HtmlGrader, _check_selector(), _is_doctype_target(), _normalize_selector() (+19 more)

### Community 4 - "practicals.py"
Cohesion: 0.06
Nodes (17): delete_practical_template(), download_practical_template(), dry_run_practical_work(), _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload, ExtractedSubmissionPayload, _load_practical_with_course_or_404() (+9 more)

### Community 5 - "env"
Cohesion: 0.06
Nodes (38): env, name, runs-on, services, steps, concurrency, cancel-in-progress, group (+30 more)

### Community 6 - "AcademicYearService"
Cohesion: 0.10
Nodes (12): AcademicYearExportRequest, AcademicYearPreviewRead, AcademicYearRolloverRequest, AcademicYearRolloverResult, AuditLogListResponse, AuditLogRead, GraduatingGroupPreviewRead, PromotingGroupPreviewRead (+4 more)

### Community 7 - "deps.py"
Cohesion: 0.06
Nodes (20): require_role(), role_checker(), decode_token(), AcademicGroupBase, AcademicGroupCreate, AcademicGroupRead, AcademicGroupUpdate, AdminResetPasswordRequest (+12 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.08
Nodes (50): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getAlignmentClass(), getLineIndent(), hasUnsafeControlChars() (+42 more)

### Community 11 - "test_delete_admin_user_removes_student_submissions_and_disk_files"
Cohesion: 0.11
Nodes (11): _build_college_import_docx(), _get_user_by_email(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors(), test_admin_bulk_import_returns_413_on_oversized_file_and_422_on_zip_bomb(), test_admin_bulk_import_txt_formats_continuing_list_number_and_duplicates(), test_admin_endpoints_enforce_admin_rbac() (+3 more)

### Community 14 - "test_graders.py"
Cohesion: 0.04
Nodes (47): InvalidFileFormatError, _canonicalize_xlsx_formula(), check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), compute_bytes_sha256(), compute_code_sha256(), compute_file_sha256() (+39 more)

### Community 15 - "UserRole"
Cohesion: 0.07
Nodes (24): _enum_values(), UserRole, test_academic_group_course_year_restricted_to_1_through_4(), test_seed_database_sync_courses_preserves_users_and_groups(), _create_other_teacher(), _get_course_by_slug(), _get_user_by_email(), test_patch_quiz_question_owner_validation_and_rbac() (+16 more)

### Community 16 - "CourseSlug"
Cohesion: 0.09
Nodes (29): CourseSlug, build_sample_accdb(), build_sample_docx(), build_sample_xlsx(), make_auth_headers(), _replace_zip_member(), rewrite_openxml_core_metadata(), _get_course_module_and_practical() (+21 more)

### Community 17 - "calculate_criterion_error_stats"
Cohesion: 0.29
Nodes (3): calculate_criterion_error_stats(), _normalize_utc_timestamp(), _RuleStatAccumulator

### Community 23 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, postcss@^8.4.49 (+31 more)

### Community 24 - "App.tsx"
Cohesion: 0.07
Nodes (40): AdminAcademicYearPage, AdminAuditLogsPage, AdminUsersPage, App(), CourseEditorPage, CoursesPage, GradebookPage, GroupJournalPage (+32 more)

### Community 25 - "admin.py"
Cohesion: 0.07
Nodes (28): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), execute_academic_year_rollover() (+20 more)

### Community 26 - "AdminUsersPage.tsx"
Cohesion: 0.08
Nodes (35): AdminTab, AdminUsersPage(), buildCredentialsReportText(), COURSE_SLUG_BADGES, CourseYearFilter, DeleteTarget, downloadCredentialsReportTxt(), FeedbackBanner (+27 more)

### Community 27 - "course.ts"
Cohesion: 0.05
Nodes (87): DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), ALLOWED_MEDIA_IMAGE_EXTENSIONS, CourseEditorPage(), deleteModuleById(), deletePracticalById(), DeleteTarget (+79 more)

### Community 28 - "GroupJournalPage.tsx"
Cohesion: 0.09
Nodes (34): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+26 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.09
Nodes (37): axios@^1.7.7, API_BASE_URL, apiClient, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken() (+29 more)

### Community 30 - "ReviewQueuePage.tsx"
Cohesion: 0.15
Nodes (20): COMMENT_TEMPLATES, extractBlobApiErrorMessage(), fetchCourses(), fetchGroups(), fetchReviewQueue(), FILTER_TABS, FilterTabMeta, FORMAT_LABELS (+12 more)

### Community 31 - "test_postgresql_advisory_lock_skips_when_already_held"
Cohesion: 0.14
Nodes (3): test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure(), test_postgresql_advisory_lock_skips_when_already_held(), test_uploads_dir_relative_path_is_anchored_to_backend_directory()

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "submission_service.py"
Cohesion: 0.04
Nodes (30): PlagiarismDetectedError, has_meaningful_html_body(), _node_has_visible_content(), PracticalFormat, calculate_practical_score_breakdown(), PracticalTeacherRead, PracticalVariant, QuizSubmitRequest (+22 more)

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.13
Nodes (18): @monaco-editor/react@4.6.0, buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps (+10 more)

### Community 35 - "test_course_content.py"
Cohesion: 0.08
Nodes (20): build_seed_bundle(), _extract_needs_rules_review(), _load_course_from_json(), run_seed(), seed_database(), SeedSummary, summarize_bundle(), _copy_course_content_dir() (+12 more)

### Community 36 - "ExportService"
Cohesion: 0.09
Nodes (5): _parse_export_format(), ExportFormat, ExportedDocument, ExportService, GroupJournalBundle

### Community 37 - "export_group_journal"
Cohesion: 0.20
Nodes (3): export_group_journal(), get_group_journal(), list_academic_groups()

### Community 38 - "accdb_grader.py"
Cohesion: 0.07
Nodes (18): AccdbRelationshipSchema, build_accdb_bytes(), _dedupe_names_casefold(), _encode_data_page(), _encode_msys_catalog_record(), _encode_tdef_page(), _encode_text_record(), _is_hidden_or_system_object() (+10 more)

### Community 39 - "_FormulaEvalError"
Cohesion: 0.11
Nodes (10): _apply_binary_operator(), _coerce_formula_number(), _eval_countif(), _excel_round(), _format_concat_operand(), _FormulaEvalError, _require_single_number(), _safe_power() (+2 more)

### Community 40 - "gradebookUtils.ts"
Cohesion: 0.17
Nodes (26): GradebookCurriculumSection(), GradebookCurriculumSectionProps, GradebookSummarySection(), GradebookSummarySectionProps, AttemptMeta, buildAttemptMetaMap(), buildPracticalContextMap(), computeGradebookStats() (+18 more)

### Community 41 - "rewrite_openxml_core_metadata"
Cohesion: 0.13
Nodes (5): async_client(), _create_sqlite_test_engine(), _set_sqlite_pragma(), db_session(), _fast_seed_hash_password()

### Community 42 - "export_service.py"
Cohesion: 0.07
Nodes (28): CriterionErrorStat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, GroupJournalStudentCell, _build_graduating_journals_zip(), build_group_journal(), _configure_pdf_font() (+20 more)

### Community 43 - "change_password"
Cohesion: 0.12
Nodes (9): change_password(), _extract_client_ip(), login(), read_current_user(), refresh_tokens(), create_access_token(), create_refresh_token(), create_token_pair() (+1 more)

### Community 44 - "moduleUtils.ts"
Cohesion: 0.08
Nodes (60): PageLoaderProps, extractApiErrorMessage(), ModuleHeaderCard(), ModuleHeaderCardProps, ModuleLectureSection(), ModuleLectureSectionProps, HtmlSandbox, ModulePracticalSection() (+52 more)

### Community 45 - "get_submissions_review_queue"
Cohesion: 0.16
Nodes (6): download_submission_file(), get_submission_detail(), get_submissions_review_queue(), list_my_submissions(), list_submissions(), update_submission_grade()

### Community 48 - "retention_service.py"
Cohesion: 0.08
Nodes (19): lifespan(), main(), cleanup_expired_submissions(), cleanup_superseded_submission_files(), _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths() (+11 more)

### Community 49 - ".import_students"
Cohesion: 0.12
Nodes (7): format_size_limit_mb(), ImportedStudentItem, ImportSkippedItem, StudentImportResponse, build_credentials_report(), StudentImportService, test_build_credentials_report_uses_list_number_and_dynamic_variant_note()

### Community 50 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 51 - "student_import_service.py"
Cohesion: 0.07
Nodes (22): calculate_variant_index(), format_cooldown_remaining(), build_generated_email(), _classify_header_cell(), _clean_whitespace(), _detect_docx_header_columns(), _DocxColumnMap, _encode_ukrainian_word() (+14 more)

### Community 52 - "math"
Cohesion: 0.12
Nodes (10): _coerce_formula_bool(), _collect_logical_values(), _collect_numeric_values(), _eval_sumif(), _eval_vlookup(), _excel_compare(), _excel_wildcard_to_regex(), _matches_exact_lookup() (+2 more)

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "User"
Cohesion: 0.08
Nodes (25): downgrade(), upgrade(), Base, AuditLog, Course, GroupCourseAssignment, Module, Practical (+17 more)

### Community 56 - "schemas/__init__.py"
Cohesion: 0.06
Nodes (18): CourseCreate, CourseMediaUploadRead, CourseUpdate, GradingCriterionPreviewRead, GroupPracticalDeadlinesUpdateRequest, GroupPracticalDeadlineUpsertItem, ModuleCreate, ModuleReorderRequest (+10 more)

### Community 57 - "DocxGrader"
Cohesion: 0.05
Nodes (3): DocxGrader, _format_number(), test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults()

### Community 58 - "0001_initial_schema.py"
Cohesion: 0.12
Nodes (6): downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade()

### Community 59 - "_question_signature"
Cohesion: 0.18
Nodes (4): _serialize_quiz_question_teacher(), QuizQuestionTeacherRead, _question_signature(), _is_quiz_answer_correct()

### Community 60 - "test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation"
Cohesion: 0.16
Nodes (10): _build_answers_for_score(), _get_module_with_questions(), _get_user_by_email(), test_excel_q42_imported_in_module_8_with_media_and_dry_run(), test_quiz_cooldown_zero_disables_wait_and_negative_config_rejected(), test_quiz_multiple_choice_scoring_and_student_schema_hides_answers(), test_quiz_pass_threshold_setting_controls_passed_flag(), test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation() (+2 more)

### Community 62 - "QuizQuestionUpdate"
Cohesion: 0.13
Nodes (5): _serialize_quiz_question_student(), coerce_quiz_question_type(), normalize_quiz_correct_options(), QuizQuestionCreate, QuizQuestionUpdate

### Community 63 - "_find_tag_attr_key"
Cohesion: 0.38
Nodes (3): _find_tag_attr_key(), _get_tag_attribute_str(), _tag_has_attribute()

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.15
Nodes (11): SqliteAsyncSessionAdapter, _count_quiz_attempts(), _count_submissions(), _create_other_teacher(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files(), test_dry_run_docx_xlsx_and_html_success_with_zero_side_effects() (+3 more)

### Community 65 - "test_group_course_assignments_and_student_access_control"
Cohesion: 0.18
Nodes (6): _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_group_course_assignments_and_student_access_control(), test_submission_deadline_lifecycle_windows_late_and_max_attempts(), test_teacher_grade_lock_blocks_resubmission_and_unlock_restores_access()

### Community 66 - "test_auth_security.py"
Cohesion: 0.09
Nodes (16): get_settings(), Settings, hash_password(), _sha256_password_bytes(), verify_password(), verify_password_async(), _get_user_by_email(), test_change_password_validation_and_imported_student_flag() (+8 more)

### Community 67 - "env.py"
Cohesion: 0.18
Nodes (4): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 69 - "docx_grader.py"
Cohesion: 0.15
Nodes (3): format_student_criterion_description(), build_student_grading_criteria(), test_word_formatting_rules_match_instructions_and_variants()

### Community 70 - "test_cleanup_superseded_respects_24h_grace_window"
Cohesion: 0.29
Nodes (3): test_cleanup_superseded_respects_24h_grace_window(), test_cleanup_superseded_submission_files_keeps_best_and_latest_only(), test_media_courses_responses_include_security_headers()

### Community 71 - "_canonicalize_formula"
Cohesion: 0.18
Nodes (5): _canonicalize_formula(), _is_wrapped_in_parens(), _normalize_bare_function_name(), _replace_localized_functions_in_segment(), test_excel_course_formula_rules_have_valid_supported_expressions()

### Community 72 - "CoursesPage.tsx"
Cohesion: 0.25
Nodes (9): COURSE_VISUAL_META, CoursesPage(), CourseVisualMeta, fetchCourses(), FilterOption, formatDeadlineDateTime(), ModuleRowCard(), PRACTICAL_FORMAT_LABELS (+1 more)

### Community 74 - "_extract_css_property_blocks"
Cohesion: 0.17
Nodes (6): _extract_css_property_blocks(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure(), _walk()

### Community 75 - "@tanstack/react-query"
Cohesion: 0.10
Nodes (20): dependencies, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, queryClient, rootElement (+12 more)

### Community 76 - "upload_course_media"
Cohesion: 0.22
Nodes (3): _matches_raster_image_magic_bytes(), _save_course_media_file(), upload_course_media()

### Community 77 - "AccdbGrader"
Cohesion: 0.08
Nodes (9): AccdbColumnSchema, AccdbGrader, AccdbObjectsCatalog, AccdbTableSchema, _dedupe_relationships(), _is_system_table_name(), test_all_course_rules_pass_validate_rule_definition_and_access_modules_separated(), test_accdb_grader_accepts_hyperlink_type_as_memo() (+1 more)

### Community 79 - "GradingRule"
Cohesion: 0.07
Nodes (8): AccdbDatabaseSchema, _is_numeric_condition(), _normalize_count_condition(), _parse_relationship_pair_target(), _strip_identifiers(), _attribute_value_matches(), _normalize_text(), CriterionResult

### Community 81 - "_format_student_placeholder_value"
Cohesion: 0.29
Nodes (4): _format_margin_measurement(), _format_margins_value(), _format_student_placeholder_value(), _format_uk_decimal()

### Community 82 - "create_application"
Cohesion: 0.25
Nodes (3): _check_uploads_dir_writable(), create_application(), readiness_check()

### Community 83 - "test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin"
Cohesion: 0.29
Nodes (3): _get_user_by_email(), test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin(), test_duplicate_root_auth_router_removed_returns_404()

### Community 84 - "courses.py"
Cohesion: 0.10
Nodes (16): ensure_student_course_assigned(), get_current_user(), _build_course_group_deadlines_response(), _fetch_user_progress_maps(), get_course(), list_course_modules(), list_courses(), _serialize_course() (+8 more)

### Community 87 - "read_upload_file_limited"
Cohesion: 0.18
Nodes (5): _build_too_large_exception(), read_upload_file_limited(), test_read_upload_file_limited_stops_reading_chunks_early(), __init__(), read()

### Community 89 - "_sanitize_ascii_token"
Cohesion: 0.33
Nodes (3): _sanitize_ascii_token(), _sanitize_utf8_token(), _strip_apostrophes()

### Community 90 - "_FormulaParser"
Cohesion: 0.36
Nodes (4): _BinaryOpNode, _FormulaParser, _Token, _UnaryOpNode

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.22
Nodes (3): _SeedCoursePayload, _SeedModulePayload, _SeedQuizQuestionPayload

### Community 100 - "xlsx_grader.py"
Cohesion: 0.10
Nodes (12): _BoolNode, _CellRefNode, _count_non_empty_values(), _EmptyArgNode, _FuncCallNode, _has_balanced_formula_delimiters(), _normalize_cell_coord(), _NumberNode (+4 more)

### Community 104 - "courses.py"
Cohesion: 0.10
Nodes (25): ensure_course_owner_or_admin(), _collect_practical_submission_file_paths(), create_course(), create_module(), create_quiz_question(), delete_module(), delete_practical(), delete_quiz_question() (+17 more)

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1185 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GradingRule` connect `GradingRule` to `submission_service.py`, `test_course_content.py`, `practicals.py`, `docx_grader.py`, `accdb_grader.py`, `xlsx_grader.py`, `courses.py`, `_canonicalize_formula`, `AccdbGrader`, `XlsxGrader`, `GradingRule`, `test_graders.py`, `courses.py`, `User`, `schemas/__init__.py`, `DocxGrader`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Are the 93 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 93 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `QuizService` be split into smaller, more focused modules?**
  _Cohesion score 0.07804878048780488 - nodes in this community are weakly interconnected._
- **Why does `User` connect `User` to `QuizService`, `AcademicYearService`, `deps.py`, `test_delete_admin_user_removes_student_submissions_and_disk_files`, `UserRole`, `CourseSlug`, `admin.py`, `submission_service.py`, `test_course_content.py`, `ExportService`, `export_service.py`, `change_password`, `.import_students`, `student_import_service.py`, `test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation`, `SqliteAsyncSessionAdapter`, `test_group_course_assignments_and_student_access_control`, `test_auth_security.py`, `test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin`, `courses.py`, `get_module`, `courses.py`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Are the 50 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._