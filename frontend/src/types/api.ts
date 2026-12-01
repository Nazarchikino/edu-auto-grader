import type { CourseSlug } from "./course";
import type {
  ExtractedMetadata,
  GradingReport,
  GradingRule,
  PracticalFormat,
} from "./grading";

export {
  PRACTICAL_DEADLINE_STATUSES,
  QUIZ_QUESTION_TYPES,
  type CourseMediaUploadRead,
  type GradingCriterionPreviewRead,
  type GroupPracticalDeadlineItemRead,
  type GroupPracticalDeadlinesUpdateRequest,
  type GroupPracticalDeadlineUpsertItem,
  type ModuleCreate,
  type ModuleDetailRead,
  type ModuleReorderRequest,
  type ModuleSummaryRead,
  type ModuleUpdate,
  type PracticalDeadlineStatus,
  type PracticalStudentRead,
  type PracticalSummaryRead,
  type PracticalTeacherRead,
  type PracticalUpdate,
  type QuizAnswerItem,
  type QuizAnswerSubmit,
  type QuizQuestionCreate,
  type QuizQuestionRead,
  type QuizQuestionStudentRead,
  type QuizQuestionTeacherRead,
  type QuizQuestionType,
  type QuizQuestionUpdate,
  type QuizSubmitRequest,
  type QuizSubmitResponse,
  type StudentDeadlineInfoRead,
} from "./course";
export {
  GRADING_RULE_TYPES,
  type GradingRulesUpdateRequest,
  type GradingRuleType,
} from "./grading";

export const USER_ROLES = ["student", "teacher", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type TokenType = "access" | "refresh";

export const EXPORT_FORMATS = ["xlsx", "pdf"] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export interface ErrorResponse {
  detail: string;
  code: string;
  context: Record<string, unknown>;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
}

export interface TokenPayload {
  sub: string;
  role: UserRole;
  token_type: TokenType;
  tv: number;
  exp: number;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface ChangePasswordResponse extends TokenResponse {
  user: UserRead;
}

export interface AdminResetPasswordRequest {
  new_password?: string | null;
}

export interface AdminResetPasswordResponse {
  user: UserRead;
  temp_password: string;
}

export const ACADEMIC_COURSE_YEARS = [1, 2, 3, 4] as const;

export type AcademicCourseYear = (typeof ACADEMIC_COURSE_YEARS)[number];

export interface AcademicGroupBase {
  code: string;
  specialty: string;
  course_year: AcademicCourseYear;
}

export interface AcademicGroupCreate extends AcademicGroupBase {
  course_ids?: string[] | null;
}

export interface AcademicGroupUpdate {
  code?: string | null;
  specialty?: string | null;
  course_year?: AcademicCourseYear | null;
}

export interface GroupCourseAssignmentUpdate {
  course_ids: string[];
}

export interface AcademicGroupRead extends AcademicGroupBase {
  id: string;
  is_archived: boolean;
  archived_at: string | null;
  assigned_course_ids: string[];
}

export interface UserBase {
  email: string;
  full_name: string;
  role: UserRole;
  group_id: string | null;
  list_number: number | null;
}

export interface UserCreate {
  email: string;
  full_name: string;
  role: UserRole;
  group_id?: string | null;
  list_number?: number | null;
  password: string;
}

export interface UserUpdate {
  email?: string | null;
  full_name?: string | null;
  role?: UserRole | null;
  group_id?: string | null;
  list_number?: number | null;
  password?: string | null;
}

export interface UserRead extends UserBase {
  id: string;
  group_code: string | null;
  must_change_password: boolean;
  created_at: string;
}

export interface ImportedStudentItem {
  user_id: string;
  list_number: number;
  variant_number: number;
  full_name: string;
  email: string;
  temp_password: string;
}

export interface ImportSkippedItem {
  row_number: number;
  full_name: string | null;
  email: string | null;
  reason: string;
}

export interface StudentImportResponse {
  group_id: string;
  group_code: string;
  total_variants: number;
  created_count: number;
  skipped_count: number;
  created: ImportedStudentItem[];
  skipped: ImportSkippedItem[];
}

export interface HtmlSubmissionRequest {
  raw_code: string;
}

export interface HtmlDryRunRequest {
  raw_code: string;
  variant_number?: number;
  rules_override?: GradingRule[] | null;
}

export interface DryRunGradingResponse {
  practical_id: string;
  format_type: PracticalFormat;
  variant_number: number;
  auto_score: number;
  auto_max_score: number;
  max_score: number;
  manual_bonus_max: number;
  grading_report: GradingReport;
  extracted_metadata: ExtractedMetadata;
}

export interface ManualGradeUpdateRequest {
  final_score?: number | null;
  teacher_score_adjustment?: number | null;
  teacher_comment?: string | null;
  lock_resubmission?: boolean;
}

export interface SubmissionRead {
  id: string;
  practical_id: string;
  practical_title: string | null;
  course_slug: CourseSlug | null;
  student_id: string;
  student_full_name: string | null;
  variant_index: number;
  variant_number: number;
  file_path: string | null;
  raw_code: string | null;
  file_hash: string | null;
  extracted_metadata: ExtractedMetadata;
  is_plagiarism_flagged: boolean;
  plagiarism_reason: string | null;
  auto_score: number;
  final_score: number;
  max_score: number;
  auto_max_score: number;
  manual_bonus_max: number;
  grading_report: GradingReport;
  teacher_comment: string | null;
  is_late: boolean;
  is_resubmission_locked: boolean;
  reviewed_at: string | null;
  submitted_at: string;
  is_file_available: boolean;
  file_expires_at: string | null;
}

export const REVIEW_QUEUE_FILTER_MODES = [
  "unreviewed",
  "plagiarism",
  "needs_manual_review",
  "late",
  "all",
] as const;

export type ReviewQueueFilterMode =
  (typeof REVIEW_QUEUE_FILTER_MODES)[number];

export interface ReviewQueueCountsRead {
  unreviewed: number;
  plagiarism: number;
  needs_manual_review: number;
  late: number;
  all: number;
}

export interface ReviewQueueItemRead {
  submission_id: string;
  student_id: string;
  student_name: string;
  group_id: string | null;
  group_name: string | null;
  course_id: string;
  course_title: string;
  module_order_index: number;
  practical_id: string;
  practical_title: string;
  format_type: PracticalFormat;
  auto_score: number;
  auto_max_score: number;
  final_score: number;
  max_score: number;
  manual_bonus_max: number;
  teacher_score_adjustment: number | null;
  teacher_comment: string | null;
  is_plagiarism_flagged: boolean;
  plagiarism_reason: string | null;
  is_late: boolean;
  is_resubmission_locked: boolean;
  needs_rules_review: boolean;
  reviewed_at: string | null;
  submitted_at: string;
  is_file_available: boolean;
  file_expires_at: string | null;
  grading_report: GradingReport;
  raw_code: string | null;
}

export interface ReviewQueueResponse {
  counts: ReviewQueueCountsRead;
  items: ReviewQueueItemRead[];
  total: number;
}

export interface AuditLogRead {
  id: string;
  actor_id: string | null;
  actor_email: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AuditLogListResponse {
  items: AuditLogRead[];
  total: number;
  limit: number;
  offset: number;
}

export interface GraduatingGroupPreviewRead {
  id: string;
  name: string;
  specialty: string;
  course_year: number;
  student_count: number;
  submissions_count: number;
  files_count: number;
}

export interface PromotingGroupPreviewRead {
  id: string;
  name: string;
  specialty: string;
  current_course_year: number;
  next_course_year: number;
  student_count: number;
}

export interface AcademicYearPreviewRead {
  graduating_groups: GraduatingGroupPreviewRead[];
  promoting_groups: PromotingGroupPreviewRead[];
  archived_groups_count: number;
}

export interface AcademicYearExportRequest {
  group_ids?: string[] | null;
}

export interface AcademicYearRolloverRequest {
  confirm_phrase: string;
  cleanup_graduating_files: boolean;
}

export interface AcademicYearRolloverResult {
  archived_groups_count: number;
  promoted_groups_count: number;
  cleaned_files_count: number;
  archived_group_names: string[];
  promoted_group_names: string[];
}

export interface CriterionErrorStat {
  rule_id: string;
  description: string;
  total_attempts: number;
  failure_count: number;
  failure_rate_percent: number;
}

export interface GroupJournalStudentCell {
  practical_id: string;
  submission_id: string | null;
  auto_score: number | null;
  final_score: number | null;
  is_plagiarism_flagged: boolean;
  plagiarism_reason: string | null;
  is_late: boolean;
  is_resubmission_locked: boolean;
  submitted_at: string | null;
}

export interface GroupJournalRow {
  student_id: string;
  student_full_name: string;
  list_number: number | null;
  cells: GroupJournalStudentCell[];
  total_score: number;
}

export interface GroupJournalPracticalRead {
  practical_id: string;
  title: string;
  course_slug: CourseSlug;
  module_order_index: number;
  max_score: number;
  needs_rules_review: boolean;
}

export interface GroupJournalRead {
  group_id: string;
  group_code: string;
  specialty: string;
  practicals: GroupJournalPracticalRead[];
  rows: GroupJournalRow[];
  error_stats: CriterionErrorStat[];
}
