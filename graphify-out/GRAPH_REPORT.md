# Graph Report - edu-auto-grader  (2026-12-01)

## Corpus Check
- 109 files · ~329,154 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 2545 nodes · 7443 edges · 118 communities (76 shown, 42 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 835 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `65e20f10`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- courses.py
- postgres
- compilerOptions
- seed.py
- practicals.py
- env
- QuizService
- schemas/auth.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- test_delete_admin_user_removes_student_submissions_and_disk_files
- Path
- ExportService
- v1/auth.py
- make_auth_headers
- test_graders.py
- edu-auto-grader-backend
- package.json
- App.tsx
- admin.py
- AdminUsersPage.tsx
- course.ts
- GroupJournalPage.tsx
- AuthContext.tsx
- XlsxGrader
- _get_module_with_questions
- environment
- list_my_submissions
- HtmlSandbox.tsx
- test_auth_security.py
- Course
- xlsx_grader.py
- RuleBuilderPage.tsx
- extract_document_metadata
- GradingReportCard.tsx
- db_session
- export_service.py
- metadata.py
- ModuleViewPage.tsx
- _collect_docx_body_fragments
- SlidingWindowRateLimiter
- 0002_restrict_course_year_to_4.py
- retention_service.py
- SqliteAsyncSessionAdapter
- student_import_service.py
- _FormulaEvalError
- test_cleanup_superseded_respects_24h_grace_window
- db
- env.py
- _format_student_placeholder_value
- DocxGrader
- collections_abc
- _extract_html_fingerprint
- compute_file_sha256
- normalize_full_name
- User
- _find_tag_attr_key
- SqliteAsyncSessionAdapter
- get_current_user
- test_change_password_validation_and_imported_student_flag
- test_reorder_course_modules_two_step_no_unique_conflict_and_validation
- .__call__
- _excel_wildcard_to_regex
- delete_module
- _serialize_quiz_question_teacher
- QuizQuestionUpdate
- ._evaluate_file_submission
- test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin
- @tanstack/react-query
- _apply_binary_operator
- AccdbGrader
- GradingRule
- _is_doctype_target
- config.py
- _parse_text_match_expected
- UserRole
- test_lifespan_starts_and_cancels_retention_background_task
- _save_course_media_file
- _enum_values
- _matches_raster_image_magic_bytes
- import_admin_students
- _FormulaParser
- Decimal
- _compile_jsonb_for_sqlite
- test_course_content.py
- _SeedCoursePayload
- ExtractedMetadata
- DomainError
- frontend
- backend
- healthcheck
- docker-compose.prod.yml
- backup.sh
- restore.sh

## God Nodes (most connected - your core abstractions)
1. `SqliteAsyncSessionAdapter` - 105 edges
2. `GradingRule` - 95 edges
3. `CourseSlug` - 93 edges
4. `User` - 87 edges
5. `DomainError` - 84 edges
6. `make_auth_headers()` - 68 edges
7. `Module` - 65 edges
8. `Practical` - 63 edges
9. `GradingError` - 62 edges
10. `PracticalFormat` - 61 edges

## Surprising Connections (you probably didn't know these)
- `_serialize_course()` --uses--> `Course`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/models/course.py
- `_load_course_or_404()` --uses--> `Course`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/models/course.py
- `_load_course_or_404()` --uses--> `Module`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/models/course.py
- `_load_module_or_404()` --uses--> `Module`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/models/course.py
- `_ensure_module_order_index_unique()` --uses--> `Module`  [INFERRED]
  backend/app/api/v1/courses.py → backend/app/models/course.py

## Import Cycles
- None detected.

## Communities (118 total, 42 thin omitted)

### Community 0 - "courses.py"
Cohesion: 0.10
Nodes (20): _serialize_course(), CourseCreate, CourseMediaUploadRead, CourseRead, CourseUpdate, GradingCriterionPreviewRead, ModuleCreate, ModuleDetailRead (+12 more)

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "seed.py"
Cohesion: 0.07
Nodes (17): build_seed_bundle(), _extract_needs_rules_review(), _load_course_from_json(), main(), _question_signature(), run_seed(), seed_database(), SeedBundle (+9 more)

### Community 4 - "practicals.py"
Cohesion: 0.06
Nodes (16): delete_practical_template(), download_practical_template(), _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload, ExtractedSubmissionPayload, _load_practical_with_course_or_404(), _parse_rules_json_field() (+8 more)

### Community 5 - "env"
Cohesion: 0.06
Nodes (38): env, name, runs-on, services, steps, concurrency, cancel-in-progress, group (+30 more)

### Community 6 - "QuizService"
Cohesion: 0.09
Nodes (9): _build_module_detail_read(), get_practical_for_student(), submit_module_quiz(), QuizSubmitRequest, QuizSubmitResponse, build_student_grading_criteria(), get_quiz_pass_threshold_percent(), QuizService (+1 more)

### Community 7 - "schemas/auth.py"
Cohesion: 0.09
Nodes (13): AcademicGroupBase, AcademicGroupCreate, AcademicGroupRead, AcademicGroupUpdate, AdminResetPasswordResponse, ChangePasswordRequest, ChangePasswordResponse, ErrorResponse (+5 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.12
Nodes (31): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getAlignmentClass(), getLineIndent(), hasUnsafeControlChars() (+23 more)

### Community 11 - "test_delete_admin_user_removes_student_submissions_and_disk_files"
Cohesion: 0.11
Nodes (11): _build_college_import_docx(), _get_user_by_email(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors(), test_admin_bulk_import_returns_413_on_oversized_file_and_422_on_zip_bomb(), test_admin_bulk_import_txt_formats_continuing_list_number_and_duplicates(), test_admin_endpoints_enforce_admin_rbac() (+3 more)

### Community 13 - "Path"
Cohesion: 0.09
Nodes (9): test_accdb_grader_detects_missing_schema_elements_and_invalid_header(), test_accdb_grader_evaluates_tables_columns_and_types(), test_docx_grader_detects_formatting_violations_and_corrupt_files(), test_docx_grader_evaluates_valid_document(), test_docx_grader_resolves_placeholders_in_target_and_expected(), test_docx_grader_supports_uniform_single_number_margin(), test_docx_grader_table_exists_supports_rxc_and_rows_cols_conditions(), test_xlsx_grader_supports_dollar_reference_and_any_formula_expressions() (+1 more)

### Community 14 - "ExportService"
Cohesion: 0.09
Nodes (5): export_group_journal(), get_group_journal(), list_academic_groups(), _parse_export_format(), ExportService

### Community 15 - "v1/auth.py"
Cohesion: 0.12
Nodes (9): change_password(), _extract_client_ip(), login(), read_current_user(), refresh_tokens(), create_access_token(), create_refresh_token(), create_token_pair() (+1 more)

### Community 16 - "make_auth_headers"
Cohesion: 0.08
Nodes (30): CourseSlug, HtmlSubmissionRequest, _check_files_exist_batch(), build_sample_accdb(), build_sample_docx(), make_auth_headers(), _replace_zip_member(), rewrite_openxml_core_metadata() (+22 more)

### Community 17 - "test_graders.py"
Cohesion: 0.04
Nodes (25): InvalidFileFormatError, BaseGrader, format_student_criterion_description(), GraderFactory, has_meaningful_html_body(), HtmlGrader, _node_has_visible_content(), parse_html_document() (+17 more)

### Community 23 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, postcss@^8.4.49 (+31 more)

### Community 24 - "App.tsx"
Cohesion: 0.11
Nodes (35): App(), ProtectedAppLayout(), RoleHomeRedirect(), ChangePasswordModal(), ChangePasswordModalProps, Navbar(), NavbarProps, resolvePageTitle() (+27 more)

### Community 25 - "admin.py"
Cohesion: 0.08
Nodes (22): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), _get_group_or_404() (+14 more)

### Community 26 - "AdminUsersPage.tsx"
Cohesion: 0.08
Nodes (32): AdminTab, AdminUsersPage(), buildCredentialsReportText(), CourseYearFilter, DeleteTarget, downloadCredentialsReportTxt(), FeedbackBanner, fetchAdminGroups() (+24 more)

### Community 27 - "course.ts"
Cohesion: 0.06
Nodes (60): ALLOWED_MEDIA_IMAGE_EXTENSIONS, CourseEditorPage(), deleteModuleById(), deletePracticalById(), DeleteTarget, DISCIPLINE_META, DisciplineMeta, EditorTab (+52 more)

### Community 28 - "GroupJournalPage.tsx"
Cohesion: 0.20
Nodes (17): PlagiarismBadge(), PlagiarismBadgeProps, extractApiErrorMessage(), COURSE_SLUG_BADGES, extractBlobApiErrorMessage(), fetchAcademicGroups(), fetchCourses(), fetchGroupJournal() (+9 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.13
Nodes (26): API_BASE_URL, apiClient, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken(), notifyAuthFailure() (+18 more)

### Community 30 - "XlsxGrader"
Cohesion: 0.13
Nodes (7): _excel_round(), _FormulaEvalError, _normalize_cell_coord(), _RangeValue, _split_cell_coord(), _tokenize_formula(), _eval()

### Community 31 - "_get_module_with_questions"
Cohesion: 0.16
Nodes (10): _build_answers_for_score(), _get_module_with_questions(), _get_user_by_email(), test_excel_q42_imported_in_module_8_with_media_and_dry_run(), test_quiz_cooldown_zero_disables_wait_and_negative_config_rejected(), test_quiz_multiple_choice_scoring_and_student_schema_hides_answers(), test_quiz_pass_threshold_setting_controls_passed_flag(), test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation() (+2 more)

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "list_my_submissions"
Cohesion: 0.19
Nodes (5): download_submission_file(), get_submission_detail(), list_my_submissions(), list_submissions(), update_submission_grade()

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.13
Nodes (18): @monaco-editor/react@4.6.0, buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps (+10 more)

### Community 35 - "test_auth_security.py"
Cohesion: 0.10
Nodes (12): build_login_rate_limit_key(), decode_token(), hash_password(), _sha256_password_bytes(), verify_password(), verify_password_async(), TokenPayload, _fast_seed_hash_password() (+4 more)

### Community 36 - "Course"
Cohesion: 0.09
Nodes (19): Course, QuizAttempt, _copy_course_content_dir(), _get_user_by_email(), test_delete_module_and_practical_rbac_and_not_found(), test_delete_module_by_teacher_and_admin_cascades_cleans_files_and_renumbers(), test_delete_practical_preserves_module_lecture_quiz_and_cleans_files(), test_media_courses_static_serving() (+11 more)

### Community 37 - "xlsx_grader.py"
Cohesion: 0.12
Nodes (12): _BoolNode, _CellRefNode, _count_non_empty_values(), _EmptyArgNode, _FuncCallNode, _has_balanced_formula_delimiters(), _is_wrapped_in_parens(), _normalize_bare_function_name() (+4 more)

### Community 38 - "RuleBuilderPage.tsx"
Cohesion: 0.15
Nodes (18): DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), BinaryFormat, DRY_RUN_FILE_ACCEPT, fetchCourses(), fetchPracticalTeacher(), FORMAT_BADGE_CONFIG (+10 more)

### Community 39 - "extract_document_metadata"
Cohesion: 0.12
Nodes (11): extract_document_metadata(), DummySubmissionRecord, _strip_zip_member(), _fake_which(), test_antiplagiarism_accdb_fingerprint_corrupt_safety_and_backward_compat(), test_antiplagiarism_detects_html_copy_with_comment_and_renamed_css_classes(), test_antiplagiarism_detects_resaved_docx_without_core_xml_and_minor_edit(), test_antiplagiarism_detects_resaved_xlsx_without_core_xml_and_respects_single_variant() (+3 more)

### Community 40 - "GradingReportCard.tsx"
Cohesion: 0.09
Nodes (33): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+25 more)

### Community 41 - "db_session"
Cohesion: 0.15
Nodes (4): async_client(), _create_sqlite_test_engine(), _set_sqlite_pragma(), db_session()

### Community 42 - "export_service.py"
Cohesion: 0.05
Nodes (38): AcademicGroup, CriterionErrorStat, ExportFormat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, GroupJournalStudentCell, HtmlDryRunRequest (+30 more)

### Community 43 - "metadata.py"
Cohesion: 0.12
Nodes (7): _canonicalize_xlsx_formula(), compute_bytes_sha256(), compute_code_sha256(), _extract_xlsx_fingerprint(), _extract_xlsx_formula_text(), normalize_code_for_hashing(), _normalize_xlsx_value()

### Community 44 - "ModuleViewPage.tsx"
Cohesion: 0.07
Nodes (48): AccessFieldDescriptor, AccessTableDescriptor, ALIGNMENT_DISPLAY_LABELS, BinaryPracticalFormat, dryRunFilePractical(), dryRunHtmlPractical(), extractBlobApiErrorMessage(), extractRetryAfterSeconds() (+40 more)

### Community 45 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 48 - "retention_service.py"
Cohesion: 0.12
Nodes (16): format_cooldown_remaining(), cleanup_expired_submissions(), cleanup_superseded_submission_files(), _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths(), _inspect_submission_file_paths() (+8 more)

### Community 49 - "SqliteAsyncSessionAdapter"
Cohesion: 0.16
Nodes (7): SqliteAsyncSessionAdapter, test_academic_group_course_year_restricted_to_1_through_4(), test_seed_database_sync_courses_preserves_users_and_groups(), _get_user_by_email(), test_admin_duplicate_group_list_number_returns_409_and_allows_other_groups(), test_delete_module_renumbers_cleanly_under_unique_constraint_with_reverse_uuids(), test_quiz_questions_preserve_order_index_independently_of_uuids()

### Community 51 - "student_import_service.py"
Cohesion: 0.06
Nodes (21): ImportedStudentItem, ImportSkippedItem, StudentImportResponse, calculate_variant_index(), build_credentials_report(), _classify_header_cell(), _clean_whitespace(), _detect_docx_header_columns() (+13 more)

### Community 52 - "_FormulaEvalError"
Cohesion: 0.12
Nodes (12): _coerce_formula_bool(), _coerce_formula_number(), _collect_logical_values(), _collect_numeric_values(), _eval_countif(), _eval_sumif(), _eval_vlookup(), _excel_compare() (+4 more)

### Community 53 - "test_cleanup_superseded_respects_24h_grace_window"
Cohesion: 0.29
Nodes (3): test_cleanup_superseded_respects_24h_grace_window(), test_cleanup_superseded_submission_files_keeps_best_and_latest_only(), test_media_courses_responses_include_security_headers()

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "env.py"
Cohesion: 0.18
Nodes (4): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 56 - "_format_student_placeholder_value"
Cohesion: 0.15
Nodes (6): _format_margin_measurement(), _format_margins_value(), _replace(), _format_student_placeholder_value(), _format_uk_decimal(), test_all_course_variants_resolve_rule_placeholders_without_leftovers()

### Community 57 - "DocxGrader"
Cohesion: 0.04
Nodes (6): DocxGrader, _format_number(), _attribute_value_matches(), _normalize_text(), CriterionResult, test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults()

### Community 58 - "collections_abc"
Cohesion: 0.06
Nodes (12): downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade() (+4 more)

### Community 59 - "_extract_html_fingerprint"
Cohesion: 0.12
Nodes (10): compute_text_shingles(), _extract_css_property_blocks(), _extract_docx_fingerprint(), _extract_html_fingerprint(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure() (+2 more)

### Community 60 - "compute_file_sha256"
Cohesion: 0.19
Nodes (7): compute_file_sha256(), compute_submission_hash(), _extract_accdb_fingerprint(), _extract_accdb_table_via_mdb_export(), _extract_accdb_tables_via_mdbtools(), _is_accdb_system_table(), _normalize_accdb_value()

### Community 61 - "normalize_full_name"
Cohesion: 0.16
Nodes (6): build_generated_email(), _encode_ukrainian_word(), normalize_full_name(), transliterate_ukrainian_slug(), ukrainian_sort_key(), test_ukrainian_alphabetical_sorting_and_apostrophe_normalization()

### Community 62 - "User"
Cohesion: 0.06
Nodes (21): _build_template_content_disposition(), dry_run_practical_work(), PlagiarismDetectedError, Practical, User, GradingRulesUpdateRequest, PlagiarismCheckResult, DryRunGradingResponse (+13 more)

### Community 63 - "_find_tag_attr_key"
Cohesion: 0.38
Nodes (3): _find_tag_attr_key(), _get_tag_attribute_str(), _tag_has_attribute()

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.13
Nodes (11): build_sample_xlsx(), _count_quiz_attempts(), _count_submissions(), _create_other_teacher(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files(), test_dry_run_docx_xlsx_and_html_success_with_zero_side_effects() (+3 more)

### Community 65 - "get_current_user"
Cohesion: 0.17
Nodes (3): get_current_user(), get_module(), list_courses()

### Community 66 - "test_change_password_validation_and_imported_student_flag"
Cohesion: 0.22
Nodes (5): _get_user_by_email(), test_change_password_validation_and_imported_student_flag(), test_login_rate_limiting_blocks_after_n_failures_and_resets_on_success(), test_long_cyrillic_password_create_login_and_change_without_500(), test_token_version_revokes_tokens_on_admin_reset_and_self_change()

### Community 67 - "test_reorder_course_modules_two_step_no_unique_conflict_and_validation"
Cohesion: 0.20
Nodes (5): _get_course_by_slug(), _get_user_by_email(), test_reorder_course_modules_two_step_no_unique_conflict_and_validation(), test_teacher_multiple_choice_quiz_crud_and_module_sample_size(), test_upload_course_media_raster_magic_bytes_security_and_limits()

### Community 70 - "delete_module"
Cohesion: 0.27
Nodes (4): _collect_practical_submission_file_paths(), delete_module(), delete_practical(), delete_submission_files_for_paths_async()

### Community 71 - "_serialize_quiz_question_teacher"
Cohesion: 0.20
Nodes (4): _serialize_quiz_question_student(), _serialize_quiz_question_teacher(), coerce_quiz_question_type(), normalize_quiz_correct_options()

### Community 74 - "test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin"
Cohesion: 0.29
Nodes (3): _get_user_by_email(), test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin(), test_duplicate_root_auth_router_removed_returns_404()

### Community 75 - "@tanstack/react-query"
Cohesion: 0.17
Nodes (11): dependencies, axios@^1.7.7, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, queryClient (+3 more)

### Community 76 - "_apply_binary_operator"
Cohesion: 0.33
Nodes (3): _apply_binary_operator(), _format_concat_operand(), _safe_power()

### Community 77 - "AccdbGrader"
Cohesion: 0.03
Nodes (32): AccdbColumnSchema, AccdbDatabaseSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, build_accdb_bytes(), _dedupe_names_casefold() (+24 more)

### Community 78 - "GradingRule"
Cohesion: 0.05
Nodes (9): GradingError, _check_selector(), _canonicalize_formula(), _format_cell_value(), XlsxGrader, GradingRule, test_xlsx_grader_evaluates_formulas_values_and_charts(), test_xlsx_grader_evaluates_uncached_complex_cross_sheet_and_localized_formulas() (+1 more)

### Community 80 - "config.py"
Cohesion: 0.07
Nodes (7): get_settings(), _resolve_backend_path(), Settings, test_settings_production_rejects_default_or_short_jwt_secret(), test_health_ready_returns_200_when_healthy_and_503_on_uploads_or_db_failure(), test_postgresql_advisory_lock_skips_when_already_held(), test_uploads_dir_relative_path_is_anchored_to_backend_directory()

### Community 82 - "UserRole"
Cohesion: 0.11
Nodes (7): require_role(), QuizNotPassedError, _check_uploads_dir_writable(), create_application(), readiness_check(), lifespan(), run_periodic_retention_cleanup()

### Community 87 - "import_admin_students"
Cohesion: 0.12
Nodes (7): import_admin_students(), _build_too_large_exception(), format_size_limit_mb(), read_upload_file_limited(), test_read_upload_file_limited_stops_reading_chunks_early(), __init__(), read()

### Community 90 - "_FormulaParser"
Cohesion: 0.36
Nodes (4): _BinaryOpNode, _FormulaParser, _Token, _UnaryOpNode

### Community 97 - "test_course_content.py"
Cohesion: 0.11
Nodes (11): Base, Module, QuizQuestion, Submission, _enum_values(), UserRole, _ensure_utc(), select_quiz_questions_for_attempt() (+3 more)

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.18
Nodes (4): _SeedCoursePayload, _SeedModulePayload, _SeedPracticalPayload, _SeedQuizQuestionPayload

### Community 100 - "ExtractedMetadata"
Cohesion: 0.10
Nodes (9): check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), evaluate_plagiarism(), _is_content_fingerprint_match_actionable(), _is_generic_creator(), SubmissionRecordProtocol, ExtractedMetadata (+1 more)

### Community 104 - "DomainError"
Cohesion: 0.08
Nodes (23): ensure_course_owner_or_admin(), role_checker(), create_course(), create_module(), create_quiz_question(), delete_quiz_question(), _ensure_module_order_index_unique(), _fetch_user_progress_maps() (+15 more)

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1115 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `courses.py`, `seed.py`, `QuizService`, `test_delete_admin_user_removes_student_submissions_and_disk_files`, `ExportService`, `v1/auth.py`, `make_auth_headers`, `admin.py`, `_get_module_with_questions`, `test_auth_security.py`, `Course`, `export_service.py`, `SqliteAsyncSessionAdapter`, `student_import_service.py`, `SqliteAsyncSessionAdapter`, `get_current_user`, `test_change_password_validation_and_imported_student_flag`, `test_reorder_course_modules_two_step_no_unique_conflict_and_validation`, `test_course_teacher_reassignment_forbidden_for_owner_and_allowed_for_admin`, `UserRole`, `test_course_content.py`, `DomainError`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 51 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 51 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `courses.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09898989898989899 - nodes in this community are weakly interconnected._
- **Why does `GradingRule` connect `GradingRule` to `courses.py`, `test_course_content.py`, `seed.py`, `practicals.py`, `xlsx_grader.py`, `._evaluate_file_submission`, `export_service.py`, `AccdbGrader`, `Path`, `test_graders.py`, `DocxGrader`, `User`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `GradingRule` (e.g. with `_extract_dry_run_payload()` and `ExtractedDryRunPayload`) actually correct?**
  _`GradingRule` has 15 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._