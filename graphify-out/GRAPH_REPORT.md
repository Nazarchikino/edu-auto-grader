# Graph Report - edu-auto-grader  (2026-12-01)

## Corpus Check
- 121 files · ~352,916 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 2799 nodes · 8313 edges · 110 communities (80 shown, 30 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 922 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6720e5dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- courses.py
- postgres
- compilerOptions
- test_course_content.py
- practicals.py
- env
- AcademicYearService
- v1/auth.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- test_delete_admin_user_removes_student_submissions_and_disk_files
- XlsxGrader
- test_graders.py
- create_token_pair
- make_auth_headers
- GradingReport
- edu-auto-grader-backend
- DryRunGradingResponse
- package.json
- App.tsx
- admin.py
- AdminUsersPage.tsx
- course.ts
- GroupJournalPage.tsx
- AuthContext.tsx
- ReviewQueuePage.tsx
- Submission
- environment
- SubmissionService
- HtmlSandbox.tsx
- .execute
- ExportService
- xlsx_grader.py
- RuleBuilderPage.tsx
- test_postgresql_advisory_lock_skips_when_already_held
- GradingReportCard.tsx
- db_session
- export_service.py
- accdb_grader.py
- ModuleViewPage.tsx
- _FormulaEvalError
- SlidingWindowRateLimiter
- 0002_restrict_course_year_to_4.py
- retention_service.py
- InvalidFileFormatError
- _collect_docx_body_fragments
- student_import_service.py
- math
- db
- UserRole
- calculate_practical_score_breakdown
- DocxGrader
- 0001_initial_schema.py
- upload_course_media
- test_course_editor_features.py
- DomainError
- submission_service.py
- html_grader.py
- SqliteAsyncSessionAdapter
- get_db
- test_auth_security.py
- .__call__
- ._eval_function_call
- ensure_course_owner_or_admin
- AsyncSession
- UUID
- ExtractedMetadata
- _extract_css_property_blocks
- @tanstack/react-query
- submit_module_quiz
- AccdbGrader
- list_audit_logs
- GradingRule
- _resolve_backend_path
- test_antiplagiarism_accdb_fingerprint_corrupt_safety_and_backward_compat
- main.py
- do_run_migrations
- courses.py
- _enum_values
- get_current_user
- test_read_upload_file_limited_stops_reading_chunks_early
- async_client
- _raise_user_conflict_from_integrity_error
- _FormulaParser
- AcademicGroupBase
- _excel_wildcard_to_regex
- generate_temp_password
- _compile_jsonb_for_sqlite
- SqliteAsyncSessionAdapter
- normalize_quiz_correct_options
- metadata.py
- Depends
- frontend
- backend
- test_seed_sync_courses_protects_extra_modules_and_practicals_with_student_progress
- healthcheck
- docker-compose.prod.yml
- backup.sh
- restore.sh

## God Nodes (most connected - your core abstractions)
1. `SqliteAsyncSessionAdapter` - 119 edges
2. `User` - 111 edges
3. `GradingRule` - 100 edges
4. `CourseSlug` - 93 edges
5. `DomainError` - 90 edges
6. `make_auth_headers()` - 77 edges
7. `UserRole` - 72 edges
8. `Submission` - 65 edges
9. `get_db()` - 62 edges
10. `GradingError` - 61 edges

## Surprising Connections (you probably didn't know these)
- `_get_group_or_404()` --uses--> `AcademicGroup`  [INFERRED]
  backend/app/api/v1/admin.py → backend/app/models/user.py
- `_get_user_with_group_or_404()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/admin.py → backend/app/models/user.py
- `_ensure_group_code_unique()` --uses--> `AcademicGroup`  [INFERRED]
  backend/app/api/v1/admin.py → backend/app/models/user.py
- `_ensure_email_unique()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/admin.py → backend/app/models/user.py
- `_ensure_group_list_number_unique()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/admin.py → backend/app/models/user.py

## Import Cycles
- None detected.

## Communities (110 total, 30 thin omitted)

### Community 0 - "courses.py"
Cohesion: 0.05
Nodes (36): ensure_student_course_assigned(), _build_module_detail_read(), _serialize_quiz_question_student(), QuizNotPassedError, QuizQuestion, CourseCreate, CourseMediaUploadRead, CourseRead (+28 more)

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "test_course_content.py"
Cohesion: 0.04
Nodes (28): _format_margin_measurement(), _format_margins_value(), format_student_criterion_description(), _replace(), _format_student_placeholder_value(), _format_uk_decimal(), GraderFactory, PracticalFormat (+20 more)

### Community 4 - "practicals.py"
Cohesion: 0.05
Nodes (23): _build_template_content_disposition(), delete_practical_template(), download_practical_template(), dry_run_practical_work(), _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload, ExtractedSubmissionPayload (+15 more)

### Community 5 - "env"
Cohesion: 0.06
Nodes (38): env, name, runs-on, services, steps, concurrency, cancel-in-progress, group (+30 more)

### Community 6 - "AcademicYearService"
Cohesion: 0.07
Nodes (13): execute_academic_year_rollover(), get_admin_audit_logs(), list_admin_users(), preview_academic_year_rollover(), AcademicYearExportRequest, AcademicYearPreviewRead, AcademicYearRolloverRequest, AcademicYearRolloverResult (+5 more)

### Community 7 - "v1/auth.py"
Cohesion: 0.06
Nodes (22): change_password(), _extract_client_ip(), login(), read_current_user(), refresh_tokens(), serialize_user(), build_login_rate_limit_key(), verify_password_async() (+14 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.12
Nodes (31): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getAlignmentClass(), getLineIndent(), hasUnsafeControlChars() (+23 more)

### Community 11 - "test_delete_admin_user_removes_student_submissions_and_disk_files"
Cohesion: 0.11
Nodes (11): _build_college_import_docx(), _get_user_by_email(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors(), test_admin_bulk_import_returns_413_on_oversized_file_and_422_on_zip_bomb(), test_admin_bulk_import_txt_formats_continuing_list_number_and_duplicates(), test_admin_endpoints_enforce_admin_rbac() (+3 more)

### Community 13 - "XlsxGrader"
Cohesion: 0.06
Nodes (10): XlsxGrader, GradingRuleType, test_docx_grader_detects_formatting_violations_and_corrupt_files(), test_docx_grader_evaluates_valid_document(), test_docx_grader_resolves_placeholders_in_target_and_expected(), test_docx_grader_supports_uniform_single_number_margin(), test_xlsx_grader_evaluates_formulas_values_and_charts(), test_xlsx_grader_evaluates_uncached_complex_cross_sheet_and_localized_formulas() (+2 more)

### Community 14 - "test_graders.py"
Cohesion: 0.09
Nodes (14): compute_shingle_jaccard(), build_sample_xlsx(), _replace_zip_member(), rewrite_openxml_core_metadata(), DummySubmissionRecord, _strip_zip_member(), test_antiplagiarism_detects_html_copy_with_comment_and_renamed_css_classes(), test_antiplagiarism_detects_resaved_docx_without_core_xml_and_minor_edit() (+6 more)

### Community 15 - "create_token_pair"
Cohesion: 0.31
Nodes (4): create_access_token(), create_refresh_token(), create_token_pair(), _encode_jwt_token()

### Community 16 - "make_auth_headers"
Cohesion: 0.10
Nodes (25): CourseSlug, build_sample_docx(), make_auth_headers(), _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_antiplagiarism_api_html_structural_match_and_classroom_template_clean(), test_antiplagiarism_flags_sha256_and_core_xml_matches_across_students() (+17 more)

### Community 17 - "GradingReport"
Cohesion: 0.10
Nodes (3): GradingReport, _make_grading_report_dict(), test_docx_grader_table_exists_supports_rxc_and_rows_cols_conditions()

### Community 23 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, postcss@^8.4.49 (+31 more)

### Community 24 - "App.tsx"
Cohesion: 0.11
Nodes (38): App(), ProtectedAppLayout(), RoleHomeRedirect(), ChangePasswordModal(), ChangePasswordModalProps, Navbar(), NavbarProps, resolvePageTitle() (+30 more)

### Community 25 - "admin.py"
Cohesion: 0.09
Nodes (22): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), export_academic_year_archive() (+14 more)

### Community 26 - "AdminUsersPage.tsx"
Cohesion: 0.08
Nodes (35): AdminTab, AdminUsersPage(), buildCredentialsReportText(), COURSE_SLUG_BADGES, CourseYearFilter, DeleteTarget, downloadCredentialsReportTxt(), FeedbackBanner (+27 more)

### Community 27 - "course.ts"
Cohesion: 0.05
Nodes (71): ALLOWED_MEDIA_IMAGE_EXTENSIONS, CourseEditorPage(), deleteModuleById(), deletePracticalById(), DeleteTarget, DISCIPLINE_META, DisciplineMeta, EditorTab (+63 more)

### Community 28 - "GroupJournalPage.tsx"
Cohesion: 0.12
Nodes (23): PlagiarismBadge(), PlagiarismBadgeProps, COURSE_SLUG_BADGES, dateTimeLocalToIsoUtc(), DeadlineDraftRow, extractBlobApiErrorMessage(), fetchAcademicGroups(), fetchCourseGroupDeadlines() (+15 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.12
Nodes (29): axios@^1.7.7, API_BASE_URL, apiClient, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken() (+21 more)

### Community 30 - "ReviewQueuePage.tsx"
Cohesion: 0.10
Nodes (29): extractApiErrorMessage(), AdminAcademicYearPage(), extractBlobError(), fetchAcademicYearPreview(), hasStringDetail(), parseZipFilename(), COMMENT_TEMPLATES, extractBlobApiErrorMessage() (+21 more)

### Community 31 - "Submission"
Cohesion: 0.06
Nodes (23): Course, Practical, QuizAttempt, Submission, _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_group_course_assignments_and_student_access_control() (+15 more)

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "SubmissionService"
Cohesion: 0.08
Nodes (11): download_submission_file(), get_submission_detail(), get_submissions_review_queue(), list_my_submissions(), list_submissions(), update_submission_grade(), ManualGradeUpdateRequest, ReviewQueueResponse (+3 more)

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.13
Nodes (18): @monaco-editor/react@4.6.0, buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps (+10 more)

### Community 35 - ".execute"
Cohesion: 0.15
Nodes (11): _set_sqlite_pragma(), _build_answers_for_score(), _get_module_with_questions(), _get_user_by_email(), test_excel_q42_imported_in_module_8_with_media_and_dry_run(), test_quiz_cooldown_zero_disables_wait_and_negative_config_rejected(), test_quiz_multiple_choice_scoring_and_student_schema_hides_answers(), test_quiz_pass_threshold_setting_controls_passed_flag() (+3 more)

### Community 36 - "ExportService"
Cohesion: 0.08
Nodes (8): require_role(), export_group_journal(), get_group_journal(), list_academic_groups(), _parse_export_format(), ExportFormat, ExportedDocument, ExportService

### Community 37 - "xlsx_grader.py"
Cohesion: 0.10
Nodes (13): _BoolNode, _canonicalize_formula(), _CellRefNode, _EmptyArgNode, _FuncCallNode, _has_balanced_formula_delimiters(), _is_wrapped_in_parens(), _normalize_bare_function_name() (+5 more)

### Community 38 - "RuleBuilderPage.tsx"
Cohesion: 0.16
Nodes (18): DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), BinaryFormat, DRY_RUN_FILE_ACCEPT, fetchCourses(), fetchPracticalTeacher(), FORMAT_BADGE_CONFIG (+10 more)

### Community 40 - "GradingReportCard.tsx"
Cohesion: 0.10
Nodes (30): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+22 more)

### Community 41 - "db_session"
Cohesion: 0.25
Nodes (3): _create_sqlite_test_engine(), db_session(), _fast_seed_hash_password()

### Community 42 - "export_service.py"
Cohesion: 0.05
Nodes (35): CriterionErrorStat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, GroupJournalStudentCell, HtmlSubmissionRequest, ReviewQueueCountsRead, ReviewQueueItemRead (+27 more)

### Community 43 - "accdb_grader.py"
Cohesion: 0.09
Nodes (14): build_accdb_bytes(), _dedupe_names_casefold(), _encode_data_page(), _encode_msys_catalog_record(), _encode_tdef_page(), _encode_text_record(), _is_hidden_or_system_object(), _lookup_mapping_column() (+6 more)

### Community 44 - "ModuleViewPage.tsx"
Cohesion: 0.08
Nodes (46): AccessFieldDescriptor, AccessTableDescriptor, ALIGNMENT_DISPLAY_LABELS, BinaryPracticalFormat, DEADLINE_STATUS_META, dryRunFilePractical(), dryRunHtmlPractical(), extractBlobApiErrorMessage() (+38 more)

### Community 45 - "_FormulaEvalError"
Cohesion: 0.19
Nodes (4): _FormulaEvalError, _normalize_cell_coord(), _split_cell_coord(), _tokenize_formula()

### Community 48 - "retention_service.py"
Cohesion: 0.10
Nodes (18): main(), cleanup_expired_submissions(), cleanup_superseded_submission_files(), _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths(), delete_submission_files_for_paths_async() (+10 more)

### Community 49 - "InvalidFileFormatError"
Cohesion: 0.15
Nodes (10): InvalidFileFormatError, compute_code_sha256(), compute_file_sha256(), compute_submission_hash(), extract_core_xml_metadata(), normalize_code_for_hashing(), parse_core_xml_bytes(), validate_zip_archive_safety() (+2 more)

### Community 50 - "_collect_docx_body_fragments"
Cohesion: 0.31
Nodes (4): _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), _extract_docx_paragraph_xml_text(), _find_xml_text()

### Community 51 - "student_import_service.py"
Cohesion: 0.05
Nodes (29): format_size_limit_mb(), AcademicGroup, ImportedStudentItem, ImportSkippedItem, StudentImportResponse, build_credentials_report(), build_generated_email(), _classify_header_cell() (+21 more)

### Community 52 - "math"
Cohesion: 0.12
Nodes (12): _apply_binary_operator(), _coerce_formula_number(), _collect_numeric_values(), _eval_sumif(), _eval_vlookup(), _excel_compare(), _format_cell_value(), _format_concat_operand() (+4 more)

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "UserRole"
Cohesion: 0.05
Nodes (21): run_migrations_offline(), downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade(), downgrade() (+13 more)

### Community 56 - "calculate_practical_score_breakdown"
Cohesion: 0.13
Nodes (3): calculate_practical_score_breakdown(), GroupPracticalDeadlineUpsertItem, _normalize_optional_utc()

### Community 57 - "DocxGrader"
Cohesion: 0.06
Nodes (4): DocxGrader, _format_number(), CriterionResult, test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults()

### Community 58 - "0001_initial_schema.py"
Cohesion: 0.12
Nodes (6): downgrade(), upgrade(), downgrade(), upgrade(), downgrade(), upgrade()

### Community 59 - "upload_course_media"
Cohesion: 0.20
Nodes (3): _matches_raster_image_magic_bytes(), _save_course_media_file(), upload_course_media()

### Community 60 - "test_course_editor_features.py"
Cohesion: 0.18
Nodes (8): _create_other_teacher(), _get_course_by_slug(), _get_user_by_email(), test_patch_quiz_question_owner_validation_and_rbac(), test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup(), test_reorder_course_modules_two_step_no_unique_conflict_and_validation(), test_teacher_multiple_choice_quiz_crud_and_module_sample_size(), test_upload_course_media_raster_magic_bytes_security_and_limits()

### Community 61 - "DomainError"
Cohesion: 0.14
Nodes (7): role_checker(), create_module(), _ensure_module_order_index_unique(), get_module(), _load_module_or_404(), update_module(), DomainError

### Community 62 - "submission_service.py"
Cohesion: 0.05
Nodes (14): PlagiarismDetectedError, build_content_disposition(), _build_submission_download_names(), _check_files_exist_batch(), _evaluate_dry_run_binary_file(), _is_submission_file_available(), _resolve_existing_submission_file(), _sanitize_ascii_token() (+6 more)

### Community 63 - "html_grader.py"
Cohesion: 0.12
Nodes (10): _attribute_value_matches(), _find_tag_attr_key(), _get_tag_attribute_str(), has_meaningful_html_body(), _node_has_visible_content(), _normalize_text(), _parse_text_match_expected(), _strip_quotes() (+2 more)

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.16
Nodes (10): _count_quiz_attempts(), _count_submissions(), _create_other_teacher(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files(), test_dry_run_docx_xlsx_and_html_success_with_zero_side_effects(), test_dry_run_draft_rules_override_and_validation_without_persisting() (+2 more)

### Community 65 - "get_db"
Cohesion: 0.18
Nodes (5): get_practical_for_teacher(), _serialize_practical_teacher(), update_practical(), upsert_module_practical(), get_db()

### Community 66 - "test_auth_security.py"
Cohesion: 0.08
Nodes (14): get_settings(), Settings, hash_password(), verify_password(), _get_user_by_email(), test_change_password_validation_and_imported_student_flag(), test_hash_and_verify_password_async_offload_to_worker_thread(), _recording_hash() (+6 more)

### Community 69 - "._eval_function_call"
Cohesion: 0.14
Nodes (7): _coerce_formula_bool(), _collect_logical_values(), _count_non_empty_values(), _eval_countif(), _excel_round(), _require_single_number(), _eval()

### Community 70 - "ensure_course_owner_or_admin"
Cohesion: 0.22
Nodes (5): ensure_course_owner_or_admin(), create_quiz_question(), list_module_quiz_questions_teacher(), _serialize_quiz_question_teacher(), update_quiz_question()

### Community 71 - "AsyncSession"
Cohesion: 0.26
Nodes (4): _build_course_group_deadlines_response(), _ensure_group_exists_or_404(), get_course_group_deadlines(), upsert_course_group_deadlines()

### Community 72 - "UUID"
Cohesion: 0.29
Nodes (4): _collect_practical_submission_file_paths(), delete_module(), delete_practical(), delete_quiz_question()

### Community 73 - "ExtractedMetadata"
Cohesion: 0.10
Nodes (9): check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), evaluate_plagiarism(), _is_content_fingerprint_match_actionable(), _is_generic_creator(), SubmissionRecordProtocol, ExtractedMetadata (+1 more)

### Community 74 - "_extract_css_property_blocks"
Cohesion: 0.17
Nodes (6): _extract_css_property_blocks(), _extract_html_visible_text(), _walk(), _normalize_css_declarations(), _serialize_html_dom_structure(), _walk()

### Community 75 - "@tanstack/react-query"
Cohesion: 0.10
Nodes (20): dependencies, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, queryClient, rootElement (+12 more)

### Community 77 - "AccdbGrader"
Cohesion: 0.04
Nodes (20): AccdbColumnSchema, AccdbDatabaseSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, _dedupe_relationships(), _find_named_entry() (+12 more)

### Community 78 - "list_audit_logs"
Cohesion: 0.32
Nodes (3): _ensure_utc(), _is_postgresql_session(), list_audit_logs()

### Community 79 - "GradingRule"
Cohesion: 0.06
Nodes (14): GradingError, _parse_relationship_pair_target(), BaseGrader, HtmlGrader, _check_selector(), _is_doctype_target(), _normalize_selector(), parse_html_document() (+6 more)

### Community 81 - "test_antiplagiarism_accdb_fingerprint_corrupt_safety_and_backward_compat"
Cohesion: 0.25
Nodes (3): _fake_which(), test_antiplagiarism_accdb_fingerprint_corrupt_safety_and_backward_compat(), test_zip_bomb_protection_blocks_high_ratio_many_entries_and_oversized_uncompressed()

### Community 82 - "main.py"
Cohesion: 0.14
Nodes (4): _check_uploads_dir_writable(), create_application(), readiness_check(), lifespan()

### Community 83 - "do_run_migrations"
Cohesion: 0.29
Nodes (3): do_run_migrations(), run_async_migrations(), run_migrations_online()

### Community 84 - "courses.py"
Cohesion: 0.24
Nodes (6): GroupPracticalDeadline, StudentDeadlineInfoRead, _ensure_utc(), evaluate_student_deadline_info(), fetch_student_deadline_info_map(), _format_utc_deadline()

### Community 87 - "test_read_upload_file_limited_stops_reading_chunks_early"
Cohesion: 0.50
Nodes (3): test_read_upload_file_limited_stops_reading_chunks_early(), __init__(), read()

### Community 90 - "_FormulaParser"
Cohesion: 0.36
Nodes (4): _BinaryOpNode, _FormulaParser, _Token, _UnaryOpNode

### Community 97 - "SqliteAsyncSessionAdapter"
Cohesion: 0.10
Nodes (15): User, SqliteAsyncSessionAdapter, test_academic_group_course_year_restricted_to_1_through_4(), _get_user_by_email(), test_admin_duplicate_group_list_number_returns_409_and_allows_other_groups(), test_all_alembic_revisions_fit_varchar_32_and_form_single_linear_chain(), test_delete_module_renumbers_cleanly_under_unique_constraint_with_reverse_uuids(), test_quiz_questions_preserve_order_index_independently_of_uuids() (+7 more)

### Community 99 - "normalize_quiz_correct_options"
Cohesion: 0.09
Nodes (7): coerce_quiz_question_type(), normalize_quiz_correct_options(), QuizQuestionCreate, QuizQuestionUpdate, _SeedCoursePayload, _SeedModulePayload, _SeedQuizQuestionPayload

### Community 100 - "metadata.py"
Cohesion: 0.10
Nodes (15): _canonicalize_xlsx_formula(), compute_bytes_sha256(), compute_text_shingles(), _extract_accdb_fingerprint(), _extract_accdb_table_via_mdb_export(), _extract_accdb_tables_via_mdbtools(), extract_document_metadata(), _extract_docx_fingerprint() (+7 more)

### Community 104 - "Depends"
Cohesion: 0.14
Nodes (9): create_course(), _fetch_user_progress_maps(), get_course(), list_course_modules(), list_courses(), _load_course_or_404(), reorder_course_modules(), _serialize_course() (+1 more)

### Community 108 - "frontend"
Cohesion: 0.25
Nodes (8): condition, backend, container_name, depends_on, networks, ports, restart, frontend

### Community 110 - "backend"
Cohesion: 0.15
Nodes (14): VITE_API_BASE_URL, build, container_name, depends_on, networks, restart, volumes, args (+6 more)

### Community 113 - "test_seed_sync_courses_protects_extra_modules_and_practicals_with_student_progress"
Cohesion: 0.15
Nodes (11): Module, _copy_course_content_dir(), _get_user_by_email(), test_delete_module_and_practical_rbac_and_not_found(), test_delete_module_by_teacher_and_admin_cascades_cleans_files_and_renumbers(), test_delete_practical_preserves_module_lecture_quiz_and_cleans_files(), test_media_courses_static_serving(), test_seed_and_sync_courses_persist_needs_rules_review() (+3 more)

### Community 141 - "healthcheck"
Cohesion: 0.48
Nodes (7): healthcheck, healthcheck, interval, retries, start_period, test, timeout

### Community 147 - "docker-compose.prod.yml"
Cohesion: 0.18
Nodes (10): driver, internal, name, networks, edge, internal, services, volumes (+2 more)

## Knowledge Gaps
- **1 isolated node(s):** `edu-auto-grader-backend`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1210 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GradingRule` connect `GradingRule` to `courses.py`, `test_course_content.py`, `practicals.py`, `xlsx_grader.py`, `export_service.py`, `accdb_grader.py`, `AccdbGrader`, `XlsxGrader`, `test_graders.py`, `GradingReport`, `DocxGrader`, `submission_service.py`, `html_grader.py`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 83 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 83 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `courses.py` be split into smaller, more focused modules?**
  _Cohesion score 0.04554455445544554 - nodes in this community are weakly interconnected._
- **Why does `User` connect `SqliteAsyncSessionAdapter` to `courses.py`, `test_course_content.py`, `practicals.py`, `AcademicYearService`, `v1/auth.py`, `test_delete_admin_user_removes_student_submissions_and_disk_files`, `make_auth_headers`, `admin.py`, `Submission`, `SubmissionService`, `.execute`, `ExportService`, `export_service.py`, `student_import_service.py`, `UserRole`, `test_course_editor_features.py`, `DomainError`, `submission_service.py`, `SqliteAsyncSessionAdapter`, `test_auth_security.py`, `ensure_course_owner_or_admin`, `courses.py`, `get_current_user`, `Depends`, `test_seed_sync_courses_protects_extra_modules_and_practicals_with_student_progress`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 50 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._