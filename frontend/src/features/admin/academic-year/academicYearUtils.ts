import axios from "axios";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type { AcademicYearPreviewRead } from "../../../types/api";

export const ACADEMIC_YEAR_CONFIRM_PHRASE = "ЗАВЕРШИТИ НАВЧАЛЬНИЙ РІК";

export function parseZipFilename(headerValue: unknown): string {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fallback = `academic_year_graduating_journals_${dateStamp}.zip`;
  if (typeof headerValue !== "string" || headerValue.trim().length === 0) {
    return fallback;
  }
  const match = /filename\s*=\s*(?:"([^"]+)"|([^;\r\n]+))/i.exec(headerValue);
  const raw = match?.[1] ?? match?.[2];
  if (raw !== undefined && raw.trim().length > 0) {
    return raw.trim();
  }
  return fallback;
}

function hasStringDetail(value: unknown): value is { detail: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "detail" in value &&
    typeof (value as Record<string, unknown>).detail === "string"
  );
}

export async function extractAcademicYearBlobError(
  error: unknown,
  fallback: string
): Promise<string> {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        const parsed: unknown = JSON.parse(text);
        if (hasStringDetail(parsed) && parsed.detail.trim().length > 0) {
          return parsed.detail.trim();
        }
      } catch {
        // Резервне повідомлення
      }
    }
  }
  return extractApiErrorMessage(error, fallback);
}

export async function fetchAcademicYearPreview(): Promise<AcademicYearPreviewRead> {
  const response = await apiClient.get<AcademicYearPreviewRead>(
    "/admin/academic-year/preview"
  );
  return response.data;
}
