# Graph Report - edu-auto-grader  (2026-12-01)

## Corpus Check
- 112 files · ~338,326 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 2649 nodes · 7811 edges · 116 communities (67 shown, 49 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 864 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `47c9537c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- schemas/course.py
- postgres
- compilerOptions
- test_course_content.py
- practicals.py
- env
- quiz_service.py
- schemas/auth.py
- MarkdownRenderer.tsx
- vite-env.d.ts
- test_delete_admin_user_removes_student_submissions_and_disk_files
- test_graders.py
- export_group_journal
- v1/auth.py
- make_auth_headers
- submission_service.py
- edu-auto-grader-backend
- ._serialize_scores
- package.json
- App.tsx
- admin.py
- AdminUsersPage.tsx
- course.ts
- GroupJournalPage.tsx
- AuthContext.tsx
- XlsxGrader
- SqliteAsyncSessionAdapter
- environment
- list_my_submissions
- HtmlSandbox.tsx
- rate_limit.py
- ExportService
- xlsx_grader.py
- RuleBuilderPage.tsx
- CourseEditorPage.tsx
- GradingReportCard.tsx
- db_session
- test_export_service.py
- accdb_grader.py
- ModuleViewPage.tsx
- ._evaluate_value
- SlidingWindowRateLimiter
- 0002_restrict_course_year_to_4.py
- retention_service.py
- export_service.py
- render_group_journal_pdf
- student_import_service.py
- _FormulaEvalError
- _set_xlsx_text_cell
- db
- env.py
- DocxGrader
- 0001_initial_schema.py
- upload_utils.py
- 0003_add_user_auth_security_fields.py
- 0004_add_indexes_constraints_and_quiz_order.py
- .submit_practical
- _find_tag_attr_key
- SqliteAsyncSessionAdapter
- ensure_student_course_assigned
- test_auth_security.py
- 0005_practical_rules_review.py
- .__call__
- 0006_practical_template_file.py
- _serialize_quiz_question_teacher
- QuizQuestionUpdate
- SubmissionService
- ManualGradeUpdateRequest
- @tanstack/react-query
- AccdbGrader
- .validate_rule_definition
- GradingRule
- _resolve_backend_path
- UserRole
- test_lifespan_starts_and_cancels_retention_background_task
- courses.py
- _enum_values
- read_upload_file_limited
- _FormulaParser
- _compile_jsonb_for_sqlite
- test_course_content.py
- _SeedCoursePayload
- metadata.py
- get_db
- frontend
- backend
- healthcheck
- docker-compose.prod.yml
- backup.sh
- restore.sh

## God Nodes (most connected - your core abstractions)
1. `SqliteAsyncSessionAdapter` - 113 edges
2. `User` - 100 edges
3. `CourseSlug` - 99 edges
4. `DomainError` - 84 edges
5. `GradingRule` - 83 edges
6. `make_auth_headers()` - 73 edges
7. `Module` - 67 edges
8. `Practical` - 64 edges
9. `PracticalFormat` - 61 edges
10. `UserRole` - 61 edges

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

## Communities (116 total, 49 thin omitted)

### Community 0 - "schemas/course.py"
Cohesion: 0.06
Nodes (17): calculate_practical_score_breakdown(), CourseCreate, CourseMediaUploadRead, CourseUpdate, GradingCriterionPreviewRead, GroupPracticalDeadlinesUpdateRequest, GroupPracticalDeadlineUpsertItem, ModuleCreate (+9 more)

### Community 1 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 2 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 3 - "test_course_content.py"
Cohesion: 0.06
Nodes (31): Practical, AcademicGroup, build_seed_bundle(), _extract_needs_rules_review(), _load_course_from_json(), main(), _question_signature(), run_seed() (+23 more)

### Community 4 - "practicals.py"
Cohesion: 0.08
Nodes (14): _build_template_content_disposition(), delete_practical_template(), download_practical_template(), dry_run_practical_work(), _load_practical_with_course_or_404(), _resolve_existing_template_file(), _resolve_practical_upload_limit(), _sanitize_template_display_name() (+6 more)

### Community 5 - "env"
Cohesion: 0.06
Nodes (38): env, name, runs-on, services, steps, concurrency, cancel-in-progress, group (+30 more)

### Community 6 - "quiz_service.py"
Cohesion: 0.07
Nodes (17): _build_module_detail_read(), get_practical_for_student(), submit_module_quiz(), QuizNotPassedError, PracticalStudentRead, PracticalVariant, QuizSubmitRequest, QuizSubmitResponse (+9 more)

### Community 7 - "schemas/auth.py"
Cohesion: 0.10
Nodes (16): AcademicGroupBase, AcademicGroupCreate, AcademicGroupRead, AcademicGroupUpdate, AdminResetPasswordRequest, AdminResetPasswordResponse, ChangePasswordRequest, ErrorResponse (+8 more)

### Community 8 - "MarkdownRenderer.tsx"
Cohesion: 0.12
Nodes (31): dedentBlockLines(), findClosingDoubleStar(), findClosingParen(), findClosingSingleStar(), findMatchingBracket(), getAlignmentClass(), getLineIndent(), hasUnsafeControlChars() (+23 more)

### Community 11 - "test_delete_admin_user_removes_student_submissions_and_disk_files"
Cohesion: 0.10
Nodes (12): _build_college_import_docx(), _get_user_by_email(), test_academic_group_course_year_restricted_to_1_through_4(), test_admin_academic_groups_crud_and_detachment(), test_admin_bulk_import_docx_sorts_ukrainian_alphabet_and_assigns_variants(), test_admin_bulk_import_rbac_and_validation_errors(), test_admin_bulk_import_returns_413_on_oversized_file_and_422_on_zip_bomb(), test_admin_bulk_import_txt_formats_continuing_list_number_and_duplicates() (+4 more)

### Community 13 - "test_graders.py"
Cohesion: 0.05
Nodes (27): extract_core_xml_metadata(), parse_core_xml_bytes(), validate_zip_archive_safety(), _canonicalize_formula(), ExtractedMetadata, GradingRuleType, DummySubmissionRecord, _strip_zip_member() (+19 more)

### Community 14 - "export_group_journal"
Cohesion: 0.19
Nodes (3): export_group_journal(), get_group_journal(), list_academic_groups()

### Community 15 - "v1/auth.py"
Cohesion: 0.09
Nodes (15): change_password(), _extract_client_ip(), login(), create_access_token(), create_refresh_token(), create_token_pair(), _encode_jwt_token(), _sha256_password_bytes() (+7 more)

### Community 16 - "make_auth_headers"
Cohesion: 0.09
Nodes (26): build_sample_docx(), make_auth_headers(), _replace_zip_member(), rewrite_openxml_core_metadata(), _get_course_module_and_practical(), _get_user_by_email(), _grant_quiz_pass(), test_antiplagiarism_api_html_structural_match_and_classroom_template_clean() (+18 more)

### Community 17 - "submission_service.py"
Cohesion: 0.05
Nodes (21): GradingError, InvalidFileFormatError, _parse_ddl_column_type(), BaseGrader, _format_margin_measurement(), _format_margins_value(), format_student_criterion_description(), _replace() (+13 more)

### Community 23 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, autoprefixer@^10.4.20, eslint@^9.15.0, @eslint/js@^9.15.0, eslint-plugin-react-hooks@^5.0.0, eslint-plugin-react-refresh@^0.4.14, globals@^15.12.0, postcss@^8.4.49 (+31 more)

### Community 24 - "App.tsx"
Cohesion: 0.11
Nodes (37): App(), ProtectedAppLayout(), RoleHomeRedirect(), ChangePasswordModal(), ChangePasswordModalProps, Navbar(), NavbarProps, resolvePageTitle() (+29 more)

### Community 25 - "admin.py"
Cohesion: 0.08
Nodes (22): create_admin_group(), create_admin_user(), delete_admin_group(), delete_admin_user(), _ensure_email_unique(), _ensure_group_code_unique(), _ensure_group_list_number_unique(), _get_group_or_404() (+14 more)

### Community 26 - "AdminUsersPage.tsx"
Cohesion: 0.08
Nodes (35): AdminTab, AdminUsersPage(), buildCredentialsReportText(), COURSE_SLUG_BADGES, CourseYearFilter, DeleteTarget, downloadCredentialsReportTxt(), FeedbackBanner (+27 more)

### Community 27 - "course.ts"
Cohesion: 0.09
Nodes (41): AdminResetPasswordRequest, AdminResetPasswordResponse, CriterionErrorStat, EXPORT_FORMATS, GroupJournalStudentCell, HtmlDryRunRequest, ImportedStudentItem, ImportSkippedItem (+33 more)

### Community 28 - "GroupJournalPage.tsx"
Cohesion: 0.13
Nodes (24): PlagiarismBadge(), PlagiarismBadgeProps, COURSE_SLUG_BADGES, dateTimeLocalToIsoUtc(), DeadlineDraftRow, extractBlobApiErrorMessage(), fetchAcademicGroups(), fetchCourseGroupDeadlines() (+16 more)

### Community 29 - "AuthContext.tsx"
Cohesion: 0.13
Nodes (27): API_BASE_URL, apiClient, AuthFailureListener, authFailureListeners, clearAuthTokens(), getAccessToken(), getRefreshToken(), notifyAuthFailure() (+19 more)

### Community 30 - "XlsxGrader"
Cohesion: 0.12
Nodes (9): _apply_binary_operator(), _coerce_formula_number(), _excel_round(), _FormulaEvalError, _require_single_number(), _safe_power(), _split_cell_coord(), XlsxGrader (+1 more)

### Community 31 - "SqliteAsyncSessionAdapter"
Cohesion: 0.05
Nodes (35): CourseSlug, SqliteAsyncSessionAdapter, _create_other_teacher(), _get_course_by_slug(), _get_user_by_email(), test_patch_quiz_question_owner_validation_and_rbac(), test_practical_template_lifecycle_student_download_unmodified_reject_and_cleanup(), test_reorder_course_modules_two_step_no_unique_conflict_and_validation() (+27 more)

### Community 32 - "environment"
Cohesion: 0.12
Nodes (18): environment, environment, APP_ENV, CORS_ORIGINS, COURSE_MEDIA_DIR, ENABLE_RETENTION_CLEANUP_TASK, FORWARDED_ALLOW_IPS, JWT_SECRET_KEY (+10 more)

### Community 33 - "list_my_submissions"
Cohesion: 0.18
Nodes (6): download_submission_file(), get_submission_detail(), list_my_submissions(), list_submissions(), update_submission_grade(), SubmissionRead

### Community 34 - "HtmlSandbox.tsx"
Cohesion: 0.13
Nodes (17): @monaco-editor/react@4.6.0, buildDraftStorageKey(), buildStarterHtmlTemplate(), DraftSaveState, EditorColorTheme, formatDraftSavedTime(), HtmlSandbox(), HtmlSandboxProps (+9 more)

### Community 36 - "ExportService"
Cohesion: 0.13
Nodes (3): ExportFormat, ExportedDocument, ExportService

### Community 37 - "xlsx_grader.py"
Cohesion: 0.09
Nodes (14): _BoolNode, _CellRefNode, _count_non_empty_values(), _EmptyArgNode, _FuncCallNode, _has_balanced_formula_delimiters(), _is_wrapped_in_parens(), _normalize_cell_coord() (+6 more)

### Community 38 - "RuleBuilderPage.tsx"
Cohesion: 0.12
Nodes (23): DryRunResultPanel(), DryRunResultPanelProps, formatPoints(), BinaryFormat, DRY_RUN_FILE_ACCEPT, fetchCourses(), fetchPracticalTeacher(), FORMAT_BADGE_CONFIG (+15 more)

### Community 39 - "CourseEditorPage.tsx"
Cohesion: 0.14
Nodes (21): extractApiErrorMessage(), ALLOWED_MEDIA_IMAGE_EXTENSIONS, CourseEditorPage(), deleteModuleById(), deletePracticalById(), DeleteTarget, DISCIPLINE_META, DisciplineMeta (+13 more)

### Community 40 - "GradingReportCard.tsx"
Cohesion: 0.09
Nodes (31): COURSE_SLUG_LABELS, CriterionBreakdownItem(), CriterionFilterMode, extractFileNameFromPath(), FORMAT_META, formatDateTime(), GradingReportCard(), GradingReportCardProps (+23 more)

### Community 41 - "db_session"
Cohesion: 0.13
Nodes (5): async_client(), _create_sqlite_test_engine(), _set_sqlite_pragma(), db_session(), _fast_seed_hash_password()

### Community 42 - "test_export_service.py"
Cohesion: 0.12
Nodes (16): CriterionErrorStat, GroupJournalPracticalRead, GroupJournalRead, GroupJournalRow, GroupJournalStudentCell, build_group_journal(), PracticalColumnInfo, render_group_journal_xlsx() (+8 more)

### Community 43 - "accdb_grader.py"
Cohesion: 0.09
Nodes (12): build_accdb_bytes(), _dedupe_names_casefold(), _encode_data_page(), _encode_msys_catalog_record(), _encode_tdef_page(), _encode_text_record(), _is_hidden_or_system_object(), _lookup_mapping_column() (+4 more)

### Community 44 - "ModuleViewPage.tsx"
Cohesion: 0.07
Nodes (48): AccessFieldDescriptor, AccessTableDescriptor, ALIGNMENT_DISPLAY_LABELS, BinaryPracticalFormat, DEADLINE_STATUS_META, dryRunFilePractical(), dryRunHtmlPractical(), extractBlobApiErrorMessage() (+40 more)

### Community 48 - "retention_service.py"
Cohesion: 0.07
Nodes (21): cleanup_expired_submissions(), cleanup_superseded_submission_files(), _delete_submission_file_paths_with_stats(), delete_submission_file_safely(), delete_submission_file_safely_async(), delete_submission_files_for_paths(), delete_submission_files_for_paths_async(), _inspect_submission_file_paths() (+13 more)

### Community 49 - "export_service.py"
Cohesion: 0.13
Nodes (7): calculate_criterion_error_stats(), GroupJournalBundle, _normalize_utc_timestamp(), _resolve_practical_columns(), _RuleStatAccumulator, _sanitize_filename_token(), _transliterate_to_ascii()

### Community 50 - "render_group_journal_pdf"
Cohesion: 0.21
Nodes (8): _configure_pdf_font(), _fit_pdf_text(), _format_pdf_score(), _prepare_pdf_text(), render_group_journal_pdf(), _draw_page_header(), _draw_table_header(), test_pdf_compact_score_formatting_and_text_fitting()

### Community 51 - "student_import_service.py"
Cohesion: 0.05
Nodes (26): ImportedStudentItem, ImportSkippedItem, StudentImportResponse, build_credentials_report(), build_generated_email(), _classify_header_cell(), _clean_whitespace(), _detect_docx_header_columns() (+18 more)

### Community 52 - "_FormulaEvalError"
Cohesion: 0.10
Nodes (12): _coerce_formula_bool(), _collect_logical_values(), _collect_numeric_values(), _eval_countif(), _eval_sumif(), _eval_vlookup(), _excel_compare(), _excel_wildcard_to_regex() (+4 more)

### Community 53 - "_set_xlsx_text_cell"
Cohesion: 0.15
Nodes (4): _auto_adjust_worksheet_columns(), sanitize_spreadsheet_text(), _set_xlsx_text_cell(), test_sanitize_spreadsheet_text_escapes_all_formula_prefixes()

### Community 54 - "db"
Cohesion: 0.33
Nodes (6): container_name, image, networks, restart, volumes, db

### Community 55 - "env.py"
Cohesion: 0.18
Nodes (4): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 57 - "DocxGrader"
Cohesion: 0.06
Nodes (3): DocxGrader, _format_number(), test_docx_grader_inherits_font_from_base_style_chain_and_doc_defaults()

### Community 58 - "0001_initial_schema.py"
Cohesion: 0.18
Nodes (4): downgrade(), upgrade(), downgrade(), upgrade()

### Community 62 - ".submit_practical"
Cohesion: 0.10
Nodes (6): _check_files_exist_batch(), _is_submission_file_available(), _resolve_existing_submission_file(), _save_uploaded_file(), serialize_submission(), _unlink_file_quietly()

### Community 63 - "_find_tag_attr_key"
Cohesion: 0.38
Nodes (3): _find_tag_attr_key(), _get_tag_attribute_str(), _tag_has_attribute()

### Community 64 - "SqliteAsyncSessionAdapter"
Cohesion: 0.15
Nodes (11): build_sample_xlsx(), _count_quiz_attempts(), _count_submissions(), _create_other_teacher(), _get_module_and_practical_by_order(), _get_user_by_email(), _list_uploaded_files(), test_dry_run_docx_xlsx_and_html_success_with_zero_side_effects() (+3 more)

### Community 66 - "test_auth_security.py"
Cohesion: 0.10
Nodes (10): get_settings(), Settings, hash_password(), _get_user_by_email(), test_change_password_validation_and_imported_student_flag(), test_login_rate_limiting_blocks_after_n_failures_and_resets_on_success(), test_long_cyrillic_password_create_login_and_change_without_500(), test_password_hashing_supports_long_cyrillic_and_legacy_bcrypt_hashes() (+2 more)

### Community 71 - "_serialize_quiz_question_teacher"
Cohesion: 0.13
Nodes (6): _serialize_quiz_question_student(), _serialize_quiz_question_teacher(), coerce_quiz_question_type(), normalize_quiz_correct_options(), QuizQuestionRead, QuizQuestionTeacherRead

### Community 73 - "SubmissionService"
Cohesion: 0.14
Nodes (3): PracticalTeacherRead, serialize_practical_teacher(), SubmissionService

### Community 75 - "@tanstack/react-query"
Cohesion: 0.17
Nodes (11): dependencies, axios@^1.7.7, lucide-react@^0.460.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, @tanstack/react-query@^5.60.0, queryClient (+3 more)

### Community 77 - "AccdbGrader"
Cohesion: 0.04
Nodes (19): AccdbColumnSchema, AccdbDatabaseSchema, AccdbGrader, AccdbObjectsCatalog, AccdbRelationshipSchema, AccdbTableSchema, _dedupe_relationships(), _find_named_entry() (+11 more)

### Community 79 - "GradingRule"
Cohesion: 0.06
Nodes (19): _normalize_count_condition(), _attribute_value_matches(), has_meaningful_html_body(), HtmlGrader, _check_selector(), _is_doctype_target(), _node_has_visible_content(), _normalize_selector() (+11 more)

### Community 82 - "UserRole"
Cohesion: 0.07
Nodes (13): get_current_user(), require_role(), role_checker(), _parse_export_format(), read_current_user(), refresh_tokens(), DomainError, PlagiarismDetectedError (+5 more)

### Community 84 - "courses.py"
Cohesion: 0.14
Nodes (10): _build_course_group_deadlines_response(), _matches_raster_image_magic_bytes(), _save_course_media_file(), GroupPracticalDeadline, GroupPracticalDeadlineItemRead, StudentDeadlineInfoRead, _ensure_utc(), evaluate_student_deadline_info() (+2 more)

### Community 87 - "read_upload_file_limited"
Cohesion: 0.09
Nodes (11): _extract_dry_run_payload(), _extract_submission_payload(), ExtractedDryRunPayload, ExtractedSubmissionPayload, _parse_rules_json_field(), read_upload_file_limited(), HtmlDryRunRequest, HtmlSubmissionRequest (+3 more)

### Community 90 - "_FormulaParser"
Cohesion: 0.36
Nodes (4): _BinaryOpNode, _FormulaParser, _Token, _UnaryOpNode

### Community 97 - "test_course_content.py"
Cohesion: 0.08
Nodes (21): downgrade(), upgrade(), Base, Course, GroupCourseAssignment, Module, QuizQuestion, QuizAttempt (+13 more)

### Community 99 - "_SeedCoursePayload"
Cohesion: 0.18
Nodes (4): _SeedCoursePayload, _SeedModulePayload, _SeedPracticalPayload, _SeedQuizQuestionPayload

### Community 100 - "metadata.py"
Cohesion: 0.04
Nodes (40): _canonicalize_xlsx_formula(), check_submission_plagiarism(), _clean_optional_str(), _coerce_metadata(), _collect_docx_body_fragments(), _collect_docx_xml_table_texts(), compute_bytes_sha256(), compute_code_sha256() (+32 more)

### Community 104 - "get_db"
Cohesion: 0.08
Nodes (31): ensure_course_owner_or_admin(), _collect_practical_submission_file_paths(), create_course(), create_module(), create_quiz_question(), delete_module(), delete_practical(), delete_quiz_question() (+23 more)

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1154 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GradingRule` connect `GradingRule` to `schemas/course.py`, `test_course_content.py`, `practicals.py`, `xlsx_grader.py`, `quiz_service.py`, `schemas/auth.py`, `test_export_service.py`, `accdb_grader.py`, `AccdbGrader`, `.validate_rule_definition`, `test_graders.py`, `._evaluate_value`, `submission_service.py`, `courses.py`, `._evaluate_chart_exists`, `DocxGrader`, `XlsxGrader`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 32 inferred relationships involving `SqliteAsyncSessionAdapter` (e.g. with `_get_user_by_email()` and `test_academic_group_course_year_restricted_to_1_through_4()`) actually correct?**
  _`SqliteAsyncSessionAdapter` has 32 INFERRED edges - model-reasoned connections that need verification._
- **What connects `edu-auto-grader-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `schemas/course.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0611764705882353 - nodes in this community are weakly interconnected._
- **Why does `User` connect `test_course_content.py` to `test_course_content.py`, `practicals.py`, `quiz_service.py`, `test_delete_admin_user_removes_student_submissions_and_disk_files`, `v1/auth.py`, `make_auth_headers`, `submission_service.py`, `admin.py`, `SqliteAsyncSessionAdapter`, `list_my_submissions`, `ExportService`, `test_export_service.py`, `export_service.py`, `student_import_service.py`, `.submit_practical`, `SqliteAsyncSessionAdapter`, `ensure_student_course_assigned`, `test_auth_security.py`, `SubmissionService`, `UserRole`, `courses.py`, `get_db`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Are the 42 inferred relationships involving `User` (e.g. with `ensure_course_owner_or_admin()` and `ensure_student_course_assigned()`) actually correct?**
  _`User` has 42 INFERRED edges - model-reasoned connections that need verification._
- **Should `postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._