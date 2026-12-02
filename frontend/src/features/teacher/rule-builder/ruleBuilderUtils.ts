import apiClient from "../../../api/client";
import type {
  CourseRead,
  CourseSlug,
  PracticalTeacherRead,
} from "../../../types/course";
import type { GradingRuleType, PracticalFormat } from "../../../types/grading";

export interface RuleTypeSpec {
  type: GradingRuleType;
  format: PracticalFormat;
  label: string;
  targetHint: string;
  defaultTarget: string;
  expectedHint: string;
  defaultExpected: string;
  defaultPoints: number;
  defaultDescription: string;
}

export const RULE_TYPE_SPECS: Record<GradingRuleType, RuleTypeSpec> = {
  docx_page_margins: {
    type: "docx_page_margins",
    format: "docx",
    label: "Поля сторінки документа (Word)",
    targetHint: "Секція документа, напр. section_0 або document",
    defaultTarget: "section_0",
    expectedHint: "Поля в мм: left=30,right=15,top=20,bottom=20",
    defaultExpected: "left=30,right=15,top=20,bottom=20",
    defaultPoints: 2.0,
    defaultDescription:
      "Поля сторінки відповідають стандарту (30/15/20/20 мм)",
  },
  docx_font: {
    type: "docx_font",
    format: "docx",
    label: "Гарнітура та кегль шрифту (Word)",
    targetHint: "Цільовий блок: body, heading_1 або paragraph_0",
    defaultTarget: "body",
    expectedHint: "Формат Гарнітура:Кегль, напр. Times New Roman:14",
    defaultExpected: "Times New Roman:14",
    defaultPoints: 2.5,
    defaultDescription:
      "Основний текст набрано шрифтом Times New Roman, 14 пт",
  },
  docx_line_spacing: {
    type: "docx_line_spacing",
    format: "docx",
    label: "Міжрядковий інтервал (Word)",
    targetHint: "Цільовий блок: body або paragraph_0",
    defaultTarget: "body",
    expectedHint: "Множник інтервалу, напр. 1.5 або 1.15",
    defaultExpected: "1.5",
    defaultPoints: 1.5,
    defaultDescription: "Встановлено полуторний міжрядковий інтервал (1.5)",
  },
  docx_alignment: {
    type: "docx_alignment",
    format: "docx",
    label: "Вирівнювання абзаців (Word)",
    targetHint: "Цільовий блок: body, title або paragraph_0",
    defaultTarget: "body",
    expectedHint: "JUSTIFY, CENTER, LEFT або RIGHT",
    defaultExpected: "JUSTIFY",
    defaultPoints: 1.5,
    defaultDescription: "Абзаци основного тексту вирівняно за шириною",
  },
  docx_table_exists: {
    type: "docx_table_exists",
    format: "docx",
    label: "Наявність таблиці у документі (Word)",
    targetHint: "document або table_0",
    defaultTarget: "document",
    expectedHint: "true, 3x4 або rows>=4",
    defaultExpected: ">=1",
    defaultPoints: 1.5,
    defaultDescription: "Документ містить щонайменше одну зведену таблицю",
  },
  docx_list_exists: {
    type: "docx_list_exists",
    format: "docx",
    label: "Наявність списку (Word)",
    targetHint: "document",
    defaultTarget: "document",
    expectedHint: "true або >=1",
    defaultExpected: "true",
    defaultPoints: 1.0,
    defaultDescription:
      "Документ містить маркований або нумерований список",
  },
  xlsx_formula: {
    type: "xlsx_formula",
    format: "xlsx",
    label: "Формула у комірці (Excel data_only=False)",
    targetHint: "Адреса комірки: D12 або Sheet1!D12",
    defaultTarget: "D12",
    expectedHint: "Вираз формули без '=' або з '=', напр. SUM(D2:D11)",
    defaultExpected: "SUM(D2:D11)",
    defaultPoints: 3.5,
    defaultDescription:
      "Використано функцію SUM для підрахунку підсумку в комірці D12",
  },
  xlsx_value: {
    type: "xlsx_value",
    format: "xlsx",
    label: "Обчислене значення комірки (Excel data_only=True)",
    targetHint: "Адреса комірки: D12 або Sheet1!D13",
    defaultTarget: "D12",
    expectedHint: "Очікуване число, not_null або >0",
    defaultExpected: "not_null",
    defaultPoints: 2.0,
    defaultDescription:
      "У комірці D12 збережено обчислене числове значення",
  },
  xlsx_chart_exists: {
    type: "xlsx_chart_exists",
    format: "xlsx",
    label: "Наявність діаграми на аркуші (Excel _charts)",
    targetHint: "Назва аркуша: Sheet1 або workbook",
    defaultTarget: "Sheet1",
    expectedHint: "true або >=1",
    defaultExpected: "true",
    defaultPoints: 2.0,
    defaultDescription: "На аркуші Sheet1 побудовано діаграму",
  },
  accdb_table_exists: {
    type: "accdb_table_exists",
    format: "accdb",
    label: "Наявність таблиці у схемі БД (Access)",
    targetHint: "Назва таблиці, напр. Students або Grades",
    defaultTarget: "Students",
    expectedHint: "true",
    defaultExpected: "true",
    defaultPoints: 3.0,
    defaultDescription: "У базі даних присутня таблиця Students",
  },
  accdb_column_exists: {
    type: "accdb_column_exists",
    format: "accdb",
    label: "Наявність стовпця в таблиці (Access)",
    targetHint: "Формат Таблиця.Поле, напр. Students.FullName",
    defaultTarget: "Students.FullName",
    expectedHint: "true",
    defaultExpected: "true",
    defaultPoints: 2.0,
    defaultDescription: "Таблиця Students містить поле FullName",
  },
  accdb_column_type: {
    type: "accdb_column_type",
    format: "accdb",
    label: "Тип даних стовпця таблиці (Access)",
    targetHint: "Формат Таблиця.Поле, напр. Grades.Score",
    defaultTarget: "Grades.Score",
    expectedHint: "Канонічний тип: TEXT, LONG, DOUBLE, CURRENCY, DATETIME",
    defaultExpected: "DOUBLE",
    defaultPoints: 2.0,
    defaultDescription: "Поле Grades.Score має числовий тип даних",
  },
  accdb_query_exists: {
    type: "accdb_query_exists",
    format: "accdb",
    label: "Наявність запиту у БД (Access MSysObjects)",
    targetHint: "Назва запиту або * / any для перевірки кількості запитів",
    defaultTarget: "*",
    expectedHint: "true або умова кількості, напр. >=1 чи min>=1",
    defaultExpected: "true",
    defaultPoints: 2.0,
    defaultDescription:
      "У базі даних створено щонайменше один користувацький запит",
  },
  accdb_form_exists: {
    type: "accdb_form_exists",
    format: "accdb",
    label: "Наявність форми у БД (Access MSysObjects)",
    targetHint: "Назва форми або * / any для перевірки кількості форм",
    defaultTarget: "*",
    expectedHint: "true або умова кількості, напр. >=1 чи min>=1",
    defaultExpected: "true",
    defaultPoints: 2.0,
    defaultDescription: "У базі даних створено користувацьку форму",
  },
  accdb_report_exists: {
    type: "accdb_report_exists",
    format: "accdb",
    label: "Наявність звіту у БД (Access MSysObjects)",
    targetHint: "Назва звіту або * / any для перевірки кількості звітів",
    defaultTarget: "*",
    expectedHint: "true або умова кількості, напр. >=1 чи min>=1",
    defaultExpected: "true",
    defaultPoints: 2.0,
    defaultDescription: "У базі даних створено користувацький звіт",
  },
  accdb_relationship_exists: {
    type: "accdb_relationship_exists",
    format: "accdb",
    label: "Наявність зв'язку між таблицями (Access MSysRelationships)",
    targetHint:
      "Таблиця1->Таблиця2, Таблиця1,Таблиця2 або * для кількості зв'язків",
    defaultTarget: "Students->Grades",
    expectedHint: "true або умова кількості, напр. >=1",
    defaultExpected: "true",
    defaultPoints: 2.0,
    defaultDescription:
      "Між таблицями Students та Grades налаштовано зв'язок",
  },
  html_tag_exists: {
    type: "html_tag_exists",
    format: "html",
    label: "Наявність HTML-елемента за CSS-селектором",
    targetHint: "CSS-селектор або doctype: main > table, header > h1",
    defaultTarget: "main > table",
    expectedHint: "true",
    defaultExpected: "true",
    defaultPoints: 2.5,
    defaultDescription:
      "Основний блок <main> містить семантичну таблицю <table>",
  },
  html_tag_count: {
    type: "html_tag_count",
    format: "html",
    label: "Кількість HTML-елементів у DOM",
    targetHint: "CSS-селектор: table tr або ul > li",
    defaultTarget: "table tr",
    expectedHint: "Умова кількості: >=4, ==5 або >2",
    defaultExpected: ">=4",
    defaultPoints: 2.5,
    defaultDescription: "Таблиця містить щонайменше 4 рядки <tr>",
  },
  html_attribute_exists: {
    type: "html_attribute_exists",
    format: "html",
    label: "Перевірка атрибута HTML-елемента",
    targetHint: "Селектор і атрибут: html[lang] або img@alt",
    defaultTarget: "html[lang]",
    expectedHint: "Очікуване значення атрибута або true, напр. uk",
    defaultExpected: "uk",
    defaultPoints: 2.0,
    defaultDescription:
      'Кореневий тег <html> містить атрибут lang="uk"',
  },
};

export const FORMAT_BADGE_CONFIG: Record<
  PracticalFormat,
  { label: string; badgeClass: string }
> = {
  docx: {
    label: "Microsoft Word (.docx)",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
  },
  xlsx: {
    label: "Microsoft Excel (.xlsx)",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  accdb: {
    label: "Microsoft Access (.accdb)",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  html: {
    label: "HTML5 & DOM",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
  },
};

export interface PracticalCatalogEntry {
  practicalId: string;
  practicalFormat: PracticalFormat;
  needsRulesReview: boolean;
  moduleId: string;
  moduleOrderIndex: number;
  moduleTitle: string;
  courseId: string;
  courseTitle: string;
  courseSlug: CourseSlug;
}

export type BinaryFormat = Exclude<PracticalFormat, "html">;

export const DRY_RUN_FILE_ACCEPT: Record<BinaryFormat, string> = {
  docx: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  accdb: ".accdb,application/msaccess,application/x-msaccess",
};

export const DEFAULT_DRY_RUN_HTML = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <title>Тестова перевірка HTML</title>
</head>
<body>
  <h1>Заголовок сторінки</h1>
  <p>Тестовий абзац для перевірки правил автооцінювання.</p>
</body>
</html>`;

export async function fetchRuleBuilderCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

export async function fetchPracticalTeacher(
  practicalId: string
): Promise<PracticalTeacherRead> {
  const response = await apiClient.get<PracticalTeacherRead>(
    `/practicals/${practicalId}/teacher`
  );
  return response.data;
}

export function formatPointsCompact(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "");
}

export function formatFileSizeCompact(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} Б`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} КБ`;
  }
  return `${(kb / 1024).toFixed(2)} МБ`;
}
