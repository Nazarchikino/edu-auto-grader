import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  Clock,
  Download,
  Edit3,
  FileWarning,
  Loader2,
  Lock,
  MessageSquareQuote,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import apiClient from "../../../api/client";
import { GradingReportCard } from "../../../components/grading/GradingReportCard";
import { PlagiarismBadge } from "../../../components/grading/PlagiarismBadge";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  ManualGradeUpdateRequest,
  SubmissionRead,
} from "../../../types/api";
import type { PracticalFormat } from "../../../types/course";
import {
  extractBlobApiErrorMessage,
  fetchSubmissionDetail,
  formatCompactPoints,
  formatExpiryDate,
  parseFilenameFromContentDisposition,
  type PracticalColumnMeta,
} from "./groupJournalUtils";

export interface SubmissionInspectionModalProps {
  submissionId: string;
  selectedGroupId: string | null;
  practicalMetaMap: Record<string, PracticalColumnMeta>;
  onClose: () => void;
  onFeedback: (banner: { type: "success" | "error"; text: string }) => void;
}

export function SubmissionInspectionModal({
  submissionId,
  selectedGroupId,
  practicalMetaMap,
  onClose,
  onFeedback,
}: SubmissionInspectionModalProps): ReactElement {
  const queryClient = useQueryClient();

  const [manualScoreInput, setManualScoreInput] = useState<string>("");
  const [pendingScoreAdjustment, setPendingScoreAdjustment] = useState<
    number | null
  >(null);
  const [teacherCommentInput, setTeacherCommentInput] = useState<string>("");
  const [lockResubmissionInput, setLockResubmissionInput] =
    useState<boolean>(true);
  const teacherCommentInputRef = useRef<HTMLInputElement | null>(null);

  const [isDownloadingSubmission, setIsDownloadingSubmission] =
    useState<boolean>(false);
  const [submissionDownloadError, setSubmissionDownloadError] = useState<
    string | null
  >(null);

  const { data: activeSubmission, isLoading: isLoadingSubmissionDetail } =
    useQuery<SubmissionRead>({
      queryKey: ["submission-detail", submissionId],
      queryFn: () => fetchSubmissionDetail(submissionId),
    });

  useEffect(() => {
    if (activeSubmission === undefined) {
      setManualScoreInput("");
      setPendingScoreAdjustment(null);
      setTeacherCommentInput("");
      setLockResubmissionInput(true);
      return;
    }
    setManualScoreInput(activeSubmission.final_score.toFixed(1));
    setPendingScoreAdjustment(null);
    setTeacherCommentInput(activeSubmission.teacher_comment ?? "");
    setLockResubmissionInput(true);
  }, [activeSubmission]);

  useEffect(() => {
    setSubmissionDownloadError(null);
  }, [submissionId]);

  const updateGradeMutation = useMutation<
    SubmissionRead,
    unknown,
    { submissionId: string; payload: ManualGradeUpdateRequest }
  >({
    mutationFn: async ({ submissionId: id, payload }) => {
      const response = await apiClient.patch<SubmissionRead>(
        `/submissions/${id}/grade`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: ["group-journal", selectedGroupId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["submission-detail", updated.id],
      });
      onFeedback({
        type: "success",
        text: `Оцінку студента «${updated.student_full_name ?? ""}» оновлено до ${updated.final_score.toFixed(1)} б.`,
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося зберегти скориговану оцінку."
        ),
      });
    },
  });

  const handleApplyCreativeBonus = (bonusPoints: number): void => {
    if (activeSubmission === undefined) {
      return;
    }
    const clampedScore = Math.min(
      activeSubmission.max_score,
      Number((activeSubmission.auto_score + bonusPoints).toFixed(2))
    );
    const effectiveAdjustment = Number(
      (clampedScore - activeSubmission.auto_score).toFixed(2)
    );
    setManualScoreInput(clampedScore.toFixed(1));
    setPendingScoreAdjustment(effectiveAdjustment);
    teacherCommentInputRef.current?.focus();
  };

  const handleSaveManualGrade = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (activeSubmission === undefined) {
      return;
    }
    const parsedScore = Number(manualScoreInput);
    if (
      Number.isNaN(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > activeSubmission.max_score
    ) {
      onFeedback({
        type: "error",
        text: `Підсумковий бал має бути в межах від 0.0 до ${activeSubmission.max_score.toFixed(1)}.`,
      });
      return;
    }

    const normalizedComment =
      teacherCommentInput.trim().length > 0
        ? teacherCommentInput.trim()
        : null;

    const useRelativeAdjustment =
      pendingScoreAdjustment !== null &&
      Math.abs(
        activeSubmission.auto_score + pendingScoreAdjustment - parsedScore
      ) < 0.01;

    updateGradeMutation.mutate({
      submissionId: activeSubmission.id,
      payload: useRelativeAdjustment
        ? {
            teacher_score_adjustment: pendingScoreAdjustment,
            teacher_comment: normalizedComment,
            lock_resubmission: lockResubmissionInput,
          }
        : {
            final_score: parsedScore,
            teacher_comment: normalizedComment,
            lock_resubmission: lockResubmissionInput,
          },
    });
  };

  const handleDownloadSubmission = async (
    submission: SubmissionRead
  ): Promise<void> => {
    const formatExt: PracticalFormat = submission.grading_report.format_type;
    setIsDownloadingSubmission(true);
    setSubmissionDownloadError(null);

    try {
      const response = await apiClient.get<Blob>(
        `/submissions/${submission.id}/download`,
        {
          responseType: "blob",
        }
      );

      const fallbackFilename = `submission_${submission.id.slice(0, 8)}.${formatExt}`;
      const filename = parseFilenameFromContentDisposition(
        response.headers["content-disposition"],
        fallbackFilename
      );

      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: unknown) {
      const errorMessage = await extractBlobApiErrorMessage(
        err,
        "Не вдалося завантажити файл роботи студента."
      );
      setSubmissionDownloadError(errorMessage);
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        void queryClient.invalidateQueries({
          queryKey: ["submission-detail", submission.id],
        });
      }
    } finally {
      setIsDownloadingSubmission(false);
    }
  };

  return (
    <section
      data-testid="journal-submission-inspection"
      className="space-y-5 rounded-2xl border-2 border-blue-600 bg-white p-5 shadow-md sm:p-6"
      aria-label="Панель перевірки здачі та ручного коригування оцінки"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
              <Edit3 className="h-3.5 w-3.5" />
              Інспекція роботи та ручне коригування оцінки
            </span>
            {activeSubmission?.is_late && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                <span>Здано із запізненням</span>
              </span>
            )}
            {activeSubmission !== undefined &&
              (activeSubmission.is_resubmission_locked ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  <Lock className="h-3.5 w-3.5 text-slate-600" />
                  <span>Перездачу заблоковано</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <Unlock className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Перездача дозволена</span>
                </span>
              ))}
            {activeSubmission !== undefined &&
              practicalMetaMap[activeSubmission.practical_id]
                ?.needsRulesReview && (
                <span
                  title="Стартові правила цієї практичної потребують перевірки викладачем або додаткової ручної оцінки"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>Потребує перевірки правил / ручного дооцінювання</span>
                </span>
              )}
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-slate-900">
            {activeSubmission?.student_full_name ?? "Студент"} —{" "}
            {activeSubmission?.practical_title ?? "Практична робота"}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
          <span>Закрити інспектор</span>
        </button>
      </div>

      {isLoadingSubmissionDetail || activeSubmission === undefined ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Блок завантаження файлу зданої роботи та інформації про термін зберігання */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900">
                  Файл зданої роботи (
                  <span className="font-mono lowercase">
                    .{activeSubmission.grading_report.format_type}
                  </span>
                  )
                </p>
                {activeSubmission.is_file_available ? (
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {formatExpiryDate(activeSubmission.file_expires_at) !==
                      null
                        ? `Зберігається на сервері до ${formatExpiryDate(activeSubmission.file_expires_at)}`
                        : "Файл доступний для завантаження"}
                    </span>
                  </p>
                ) : (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    <FileWarning className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      Файл роботи видалено за терміном зберігання (90 днів) або
                      недоступний
                    </span>
                  </div>
                )}
              </div>

              {activeSubmission.is_file_available && (
                <button
                  type="button"
                  data-testid="journal-download-submission-button"
                  disabled={isDownloadingSubmission}
                  onClick={() =>
                    void handleDownloadSubmission(activeSubmission)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:opacity-60"
                >
                  {isDownloadingSubmission ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>
                    {isDownloadingSubmission
                      ? "Завантаження..."
                      : `Завантажити роботу (.${activeSubmission.grading_report.format_type})`}
                  </span>
                </button>
              )}
            </div>

            {submissionDownloadError !== null && (
              <div
                className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                role="alert"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span className="font-semibold">
                    {submissionDownloadError}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmissionDownloadError(null)}
                  className="shrink-0 font-bold underline"
                >
                  Закрити
                </button>
              </div>
            )}
          </div>

          {/* Банер антиплагіату PlagiarismBadge */}
          <PlagiarismBadge
            isFlagged={activeSubmission.is_plagiarism_flagged}
            reason={activeSubmission.plagiarism_reason}
            fileHash={activeSubmission.file_hash}
            variant="banner"
          />

          {/* Форма ручного коригування оцінки та коментаря викладача */}
          <form
            onSubmit={handleSaveManualGrade}
            className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900">
                  Ручне коригування бала та рецензія викладача
                </h4>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span>
                    Автооцінка:{" "}
                    <span className="font-mono font-bold text-slate-900">
                      {activeSubmission.auto_score.toFixed(1)} /{" "}
                      {activeSubmission.auto_max_score.toFixed(1)} б.
                    </span>
                  </span>
                  <span>
                    Підсумковий бал:{" "}
                    <span className="font-mono font-bold text-blue-700">
                      {activeSubmission.final_score.toFixed(1)} /{" "}
                      {activeSubmission.max_score.toFixed(1)} б.
                    </span>
                  </span>
                  {activeSubmission.manual_bonus_max > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                      <Sparkles className="h-3 w-3" />
                      Творче завдання: до +
                      {formatCompactPoints(activeSubmission.manual_bonus_max)}{" "}
                      б.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeSubmission.max_score > activeSubmission.auto_score && (
                  <>
                    <button
                      type="button"
                      data-testid="journal-bonus-1-button"
                      onClick={() => handleApplyCreativeBonus(1)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                        pendingScoreAdjustment !== null &&
                        Math.abs(
                          activeSubmission.auto_score +
                            pendingScoreAdjustment -
                            Math.min(
                              activeSubmission.max_score,
                              activeSubmission.auto_score + 1
                            )
                        ) < 0.01
                          ? "border-indigo-500 bg-indigo-600 text-white"
                          : "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                      }`}
                      title="Додати +1 б. за творче завдання (не вище максимального бала)"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>+1 б. за творче</span>
                    </button>

                    <button
                      type="button"
                      data-testid="journal-bonus-2-button"
                      onClick={() => handleApplyCreativeBonus(2)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                        pendingScoreAdjustment !== null &&
                        Math.abs(
                          activeSubmission.auto_score +
                            pendingScoreAdjustment -
                            Math.min(
                              activeSubmission.max_score,
                              activeSubmission.auto_score + 2
                            )
                        ) < 0.01
                          ? "border-indigo-500 bg-indigo-600 text-white"
                          : "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                      }`}
                      title="Додати +2 б. за творче завдання (не вище максимального бала)"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>+2 б. за творче</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setManualScoreInput(activeSubmission.auto_score.toFixed(1));
                    setPendingScoreAdjustment(0);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Повернути автобал</span>
                </button>

                {activeSubmission.is_plagiarism_flagged && (
                  <button
                    type="button"
                    onClick={() => {
                      setManualScoreInput("0.0");
                      setPendingScoreAdjustment(null);
                      if (teacherCommentInput.trim().length === 0) {
                        setTeacherCommentInput(
                          "Роботу анульовано (0 балів) через виявлений збіг SHA-256 / метаданих docProps/core.xml."
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800 hover:bg-rose-100"
                  >
                    <ShieldAlert className="h-3 w-3" />
                    <span>Анулювати (0.0 б. за плагіат)</span>
                  </button>
                )}
              </div>
            </div>

            {pendingScoreAdjustment !== null && pendingScoreAdjustment > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <span>
                  Підставлено коригування{" "}
                  <strong className="font-mono">
                    +{formatCompactPoints(pendingScoreAdjustment)} б.
                  </strong>{" "}
                  до автооцінки (підсумковий бал:{" "}
                  <strong className="font-mono">
                    {manualScoreInput} / {activeSubmission.max_score.toFixed(1)}{" "}
                    б.
                  </strong>
                  ). Додайте коментар і натисніть «Зберегти скориговану оцінку».
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="manual-score-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Підсумковий бал (макс. {activeSubmission.max_score.toFixed(1)}
                  )
                </label>
                <input
                  id="manual-score-input"
                  data-testid="journal-manual-score-input"
                  type="number"
                  step="0.5"
                  min={0}
                  max={activeSubmission.max_score}
                  required
                  value={manualScoreInput}
                  onChange={(e) => {
                    setManualScoreInput(e.target.value);
                    setPendingScoreAdjustment(null);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="teacher-comment-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  <span className="inline-flex items-center gap-1">
                    <MessageSquareQuote className="h-3.5 w-3.5 text-blue-600" />
                    <span>
                      Коментар викладача (відображається у заліковці студента)
                    </span>
                  </span>
                </label>
                <input
                  ref={teacherCommentInputRef}
                  id="teacher-comment-input"
                  type="text"
                  value={teacherCommentInput}
                  onChange={(e) => setTeacherCommentInput(e.target.value)}
                  placeholder="Напр.: Додано +2 б. за творче оформлення та акуратну структуру..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-slate-200/80 pt-3.5 sm:flex-row sm:items-center">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs">
                <input
                  type="checkbox"
                  data-testid="journal-lock-resubmission-checkbox"
                  checked={lockResubmissionInput}
                  onChange={(e) => setLockResubmissionInput(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-blue-600"
                />
                <span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                    Заблокувати повторну здачу після затвердження оцінки
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    Зніміть галочку, якщо повертаєте роботу студенту на
                    доопрацювання (розблокує повторну здачу).
                  </span>
                </span>
              </label>

              <button
                type="submit"
                data-testid="journal-save-manual-grade-button"
                disabled={updateGradeMutation.isPending}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>
                  {updateGradeMutation.isPending
                    ? "Збереження..."
                    : "Зберегти скориговану оцінку"}
                </span>
              </button>
            </div>
          </form>

          {/* Повний протокол автоперевірки GradingReportCard */}
          <GradingReportCard submission={activeSubmission} />
        </div>
      )}
    </section>
  );
}
