import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type MutableRefObject,
} from "react";
import { useMutation } from "@tanstack/react-query";
import apiClient from "../../api/client";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type {
  DryRunGradingResponse,
  HtmlDryRunRequest,
  HtmlSubmissionRequest,
  SubmissionRead,
} from "../../types/api";
import {
  FILE_UPLOAD_FORMAT_META,
  dryRunFilePractical,
  dryRunHtmlPractical,
  extractBlobApiErrorMessage,
  parseFilenameFromContentDisposition,
  submitFilePractical,
  submitHtmlPractical,
  type BinaryPracticalFormat,
} from "./moduleUtils";

export interface UseModulePracticalParams {
  resolvedModuleId: string;
  practicalId: string | null;
  previewMode: boolean;
  resolvedVariantNumber: number;
  onInvalidateQueries: () => Promise<void>;
}

export interface ModulePracticalController {
  fileInputRef: MutableRefObject<HTMLInputElement | null>;
  selectedFile: File | null;
  isDragActive: boolean;
  submissionError: string | null;
  lastSubmissionResult: SubmissionRead | null;
  lastDryRunResult: DryRunGradingResponse | null;
  copiedRawText: boolean;
  isDownloadingTemplate: boolean;
  templateDownloadError: string | null;
  isSubmittingPractical: boolean;
  clearPreviewFeedback: () => void;
  clearDryRunResult: () => void;
  handleCopyRawText: (text: string) => void;
  handleFileInputChange: (
    event: ChangeEvent<HTMLInputElement>,
    expectedFormat: BinaryPracticalFormat
  ) => void;
  handleDragOver: (event: DragEvent<HTMLDivElement>) => void;
  handleDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  handleDrop: (
    event: DragEvent<HTMLDivElement>,
    expectedFormat: BinaryPracticalFormat
  ) => void;
  handleRemoveSelectedFile: () => void;
  handleDownloadPracticalTemplate: (
    targetPracticalId: string,
    fallbackName: string | null
  ) => Promise<void>;
  handleFileFormSubmit: (event: FormEvent<HTMLFormElement>) => void;
  handleHtmlSandboxSubmit: (rawCode: string) => void;
}

export function useModulePractical({
  resolvedModuleId,
  practicalId,
  previewMode,
  resolvedVariantNumber,
  onInvalidateQueries,
}: UseModulePracticalParams): ModulePracticalController {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyResetTimerRef = useRef<number | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [lastSubmissionResult, setLastSubmissionResult] =
    useState<SubmissionRead | null>(null);
  const [lastDryRunResult, setLastDryRunResult] =
    useState<DryRunGradingResponse | null>(null);
  const [copiedRawText, setCopiedRawText] = useState<boolean>(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] =
    useState<boolean>(false);
  const [templateDownloadError, setTemplateDownloadError] = useState<
    string | null
  >(null);

  useEffect(() => {
    setSelectedFile(null);
    setIsDragActive(false);
    setSubmissionError(null);
    setLastSubmissionResult(null);
    setLastDryRunResult(null);
    setCopiedRawText(false);
    setTemplateDownloadError(null);
  }, [resolvedModuleId]);

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  const submitHtmlMutation = useMutation<
    SubmissionRead,
    unknown,
    HtmlSubmissionRequest
  >({
    mutationFn: (payload) => submitHtmlPractical(practicalId ?? "", payload),
    onSuccess: async (result) => {
      setLastSubmissionResult(result);
      setSubmissionError(null);
      await onInvalidateQueries();
    },
    onError: (err) => {
      setSubmissionError(
        extractApiErrorMessage(
          err,
          "Не вдалося виконати перевірку HTML-коду. Спробуйте ще раз."
        )
      );
    },
  });

  const submitFileMutation = useMutation<SubmissionRead, unknown, File>({
    mutationFn: (file) => submitFilePractical(practicalId ?? "", file),
    onSuccess: async (result) => {
      setLastSubmissionResult(result);
      setSubmissionError(null);
      await onInvalidateQueries();
    },
    onError: (err) => {
      setSubmissionError(
        extractApiErrorMessage(
          err,
          "Помилка завантаження або автоперевірки файлу практичної роботи."
        )
      );
    },
  });

  const dryRunHtmlMutation = useMutation<
    DryRunGradingResponse,
    unknown,
    HtmlDryRunRequest
  >({
    mutationFn: (payload) => dryRunHtmlPractical(practicalId ?? "", payload),
    onSuccess: (result) => {
      setLastDryRunResult(result);
      setSubmissionError(null);
    },
    onError: (err) => {
      setLastDryRunResult(null);
      setSubmissionError(
        extractApiErrorMessage(
          err,
          "Не вдалося виконати тестову перевірку HTML-коду (Dry-Run)."
        )
      );
    },
  });

  const dryRunFileMutation = useMutation<
    DryRunGradingResponse,
    unknown,
    { file: File; variantNumber: number }
  >({
    mutationFn: ({ file, variantNumber }) =>
      dryRunFilePractical(practicalId ?? "", file, variantNumber),
    onSuccess: (result) => {
      setLastDryRunResult(result);
      setSubmissionError(null);
    },
    onError: (err) => {
      setLastDryRunResult(null);
      setSubmissionError(
        extractApiErrorMessage(
          err,
          "Помилка тестової перевірки файлу практичної роботи (Dry-Run)."
        )
      );
    },
  });

  const isSubmittingPractical =
    submitHtmlMutation.isPending ||
    submitFileMutation.isPending ||
    dryRunHtmlMutation.isPending ||
    dryRunFileMutation.isPending;

  const clearPreviewFeedback = (): void => {
    setLastDryRunResult(null);
    setSubmissionError(null);
  };

  const clearDryRunResult = (): void => {
    setLastDryRunResult(null);
  };

  const handleCopyRawText = (text: string): void => {
    const triggerConfirmation = (): void => {
      setCopiedRawText(true);
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = window.setTimeout(() => {
        setCopiedRawText(false);
        copyResetTimerRef.current = null;
      }, 2500);
    };

    const copyWithFallback = (): void => {
      const fallbackTextarea = document.createElement("textarea");
      fallbackTextarea.value = text;
      fallbackTextarea.setAttribute("readonly", "true");
      fallbackTextarea.style.position = "fixed";
      fallbackTextarea.style.opacity = "0";
      document.body.appendChild(fallbackTextarea);
      fallbackTextarea.select();
      document.execCommand("copy");
      document.body.removeChild(fallbackTextarea);
      triggerConfirmation();
    };

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard !== undefined &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      void navigator.clipboard
        .writeText(text)
        .then(() => {
          triggerConfirmation();
        })
        .catch(() => {
          copyWithFallback();
        });
      return;
    }

    copyWithFallback();
  };

  const validateAndSelectFile = (
    candidate: File,
    expectedFormat: BinaryPracticalFormat
  ): void => {
    const formatMeta = FILE_UPLOAD_FORMAT_META[expectedFormat];
    const lowerName = candidate.name.toLowerCase();

    if (!lowerName.endsWith(formatMeta.extension)) {
      setSelectedFile(null);
      setSubmissionError(
        `Невірний формат файлу "${candidate.name}". Для цієї практичної роботи очікується файл із розширенням ${formatMeta.extension}.`
      );
      return;
    }

    if (candidate.size === 0) {
      setSelectedFile(null);
      setSubmissionError(
        `Обраний файл "${candidate.name}" порожній (0 байтів). Оберіть збережений документ.`
      );
      return;
    }

    setSelectedFile(candidate);
    setSubmissionError(null);
  };

  const handleFileInputChange = (
    event: ChangeEvent<HTMLInputElement>,
    expectedFormat: BinaryPracticalFormat
  ): void => {
    const pickedFile = event.target.files?.[0];
    if (!pickedFile) {
      return;
    }
    validateAndSelectFile(pickedFile, expectedFormat);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragActive) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>,
    expectedFormat: BinaryPracticalFormat
  ): void => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);

    const droppedFile = event.dataTransfer.files?.[0];
    if (!droppedFile) {
      return;
    }
    validateAndSelectFile(droppedFile, expectedFormat);
  };

  const handleRemoveSelectedFile = (): void => {
    setSelectedFile(null);
    setSubmissionError(null);
    if (fileInputRef.current !== null) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownloadPracticalTemplate = async (
    targetPracticalId: string,
    fallbackName: string | null
  ): Promise<void> => {
    setIsDownloadingTemplate(true);
    setTemplateDownloadError(null);
    try {
      const response = await apiClient.get<Blob>(
        `/practicals/${targetPracticalId}/template`,
        {
          responseType: "blob",
        }
      );
      const filename = parseFilenameFromContentDisposition(
        response.headers["content-disposition"],
        fallbackName ?? "template.bin"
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
        "Не вдалося завантажити файл-заготовку практичної роботи."
      );
      setTemplateDownloadError(errorMessage);
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleFileFormSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (practicalId === null) {
      return;
    }
    if (selectedFile === null) {
      setSubmissionError(
        "Будь ласка, оберіть або перетягніть виконаний файл практичної роботи перед відправкою."
      );
      return;
    }
    setSubmissionError(null);
    if (previewMode) {
      dryRunFileMutation.mutate({
        file: selectedFile,
        variantNumber: resolvedVariantNumber,
      });
      return;
    }
    submitFileMutation.mutate(selectedFile);
  };

  const handleHtmlSandboxSubmit = (rawCode: string): void => {
    if (practicalId === null) {
      return;
    }
    if (rawCode.trim().length === 0) {
      setSubmissionError("HTML-код не може бути порожнім.");
      return;
    }
    setSubmissionError(null);
    if (previewMode) {
      dryRunHtmlMutation.mutate({
        raw_code: rawCode,
        variant_number: resolvedVariantNumber,
      });
      return;
    }
    submitHtmlMutation.mutate({ raw_code: rawCode });
  };

  return {
    fileInputRef,
    selectedFile,
    isDragActive,
    submissionError,
    lastSubmissionResult,
    lastDryRunResult,
    copiedRawText,
    isDownloadingTemplate,
    templateDownloadError,
    isSubmittingPractical,
    clearPreviewFeedback,
    clearDryRunResult,
    handleCopyRawText,
    handleFileInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemoveSelectedFile,
    handleDownloadPracticalTemplate,
    handleFileFormSubmit,
    handleHtmlSandboxSubmit,
  };
}
