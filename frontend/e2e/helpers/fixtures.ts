import type { APIRequestContext } from "@playwright/test";
import type {
  AcademicGroupRead,
  AuditLogListResponse,
  ManualGradeUpdateRequest,
  SubmissionRead,
  UserRead,
} from "../../src/types/api";
import type {
  CourseRead,
  CourseSlug,
  CourseUpdate,
  ModuleDetailRead,
  ModuleSummaryRead,
  QuizAnswerItem,
  QuizQuestionTeacherRead,
  QuizSubmitResponse,
} from "../../src/types/course";
import {
  E2E_CREDENTIALS,
  apiLogin,
  authHeaders,
  resolveApiUrl,
} from "./auth";

export interface IsolatedStudentFixture {
  readonly group: AcademicGroupRead;
  readonly student: UserRead;
  readonly email: string;
  readonly password: string;
  readonly runTag: string;
  readonly cleanup: () => Promise<void>;
}

export interface HtmlModule1Context {
  readonly course: CourseRead;
  readonly teacherId: string;
  readonly module: ModuleSummaryRead;
  readonly practicalId: string;
  readonly teacherQuestions: readonly QuizQuestionTeacherRead[];
}

export interface CreateIsolatedStudentOptions {
  readonly prefix?: string;
  readonly courseSlugs?: readonly CourseSlug[];
}

let uniqueCounter = 0;

export function createUniqueRunTag(prefix = "e2e"): string {
  uniqueCounter += 1;
  const timeToken = Date.now().toString(36).slice(-6);
  const randToken = Math.floor(Math.random() * 1296)
    .toString(36)
    .padStart(2, "0");
  return `${prefix}-${timeToken}-${uniqueCounter}${randToken}`;
}

export async function fetchCoursesViaApi(
  request: APIRequestContext,
  accessToken: string
): Promise<CourseRead[]> {
  const response = await request.get(resolveApiUrl("/courses"), {
    headers: authHeaders(accessToken),
  });
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `GET /courses failed (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as CourseRead[];
}

export async function fetchCourseModulesViaApi(
  request: APIRequestContext,
  accessToken: string,
  courseId: string
): Promise<ModuleSummaryRead[]> {
  const response = await request.get(
    resolveApiUrl(`/courses/${courseId}/modules`),
    {
      headers: authHeaders(accessToken),
    }
  );
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `GET /courses/${courseId}/modules failed (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as ModuleSummaryRead[];
}

export async function updateCourseTeacherViaApi(
  request: APIRequestContext,
  adminAccessToken: string,
  courseId: string,
  teacherId: string
): Promise<CourseRead> {
  const payload: CourseUpdate = { teacher_id: teacherId };
  const response = await request.patch(resolveApiUrl(`/courses/${courseId}`), {
    headers: authHeaders(adminAccessToken),
    data: payload,
  });
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `PATCH /courses/${courseId} failed (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as CourseRead;
}

export async function getHtmlModule1Context(
  request: APIRequestContext,
  adminAccessToken?: string
): Promise<HtmlModule1Context> {
  const resolvedAdminToken =
    adminAccessToken ??
    (
      await apiLogin(
        request,
        E2E_CREDENTIALS.admin.email,
        E2E_CREDENTIALS.admin.password
      )
    ).access_token;

  const courses = await fetchCoursesViaApi(request, resolvedAdminToken);
  const htmlCourse = courses.find((course) => course.slug === "html");
  if (htmlCourse === undefined) {
    throw new Error(
      "Курс 'html' не знайдено в БД. Виконайте 'python -m app.seed --sync-courses'."
    );
  }

  const courseModules = await fetchCourseModulesViaApi(
    request,
    resolvedAdminToken,
    htmlCourse.id
  );
  const module1 =
    courseModules.find(
      (mod) => mod.order_index === 1 && mod.practical_id !== null
    ) ?? courseModules.find((mod) => mod.practical_id !== null);

  if (module1 === undefined || module1.practical_id === null) {
    throw new Error(
      "У курсі 'html' не знайдено Модуль 1 із прив'язаною практичною роботою."
    );
  }

  const questionsResp = await request.get(
    resolveApiUrl(`/modules/${module1.id}/quiz/questions`),
    {
      headers: authHeaders(resolvedAdminToken),
    }
  );
  if (!questionsResp.ok()) {
    const bodyText = await questionsResp.text();
    throw new Error(
      `GET /modules/${module1.id}/quiz/questions failed (${questionsResp.status()}): ${bodyText}`
    );
  }
  const teacherQuestions =
    (await questionsResp.json()) as QuizQuestionTeacherRead[];

  return {
    course: htmlCourse,
    teacherId: htmlCourse.teacher_id,
    module: module1,
    practicalId: module1.practical_id,
    teacherQuestions,
  };
}

export async function createIsolatedE2EStudent(
  request: APIRequestContext,
  options: CreateIsolatedStudentOptions = {}
): Promise<IsolatedStudentFixture> {
  const runTag = createUniqueRunTag(options.prefix ?? "e2e");
  const adminTokens = await apiLogin(
    request,
    E2E_CREDENTIALS.admin.email,
    E2E_CREDENTIALS.admin.password
  );
  const adminHeaders = authHeaders(adminTokens.access_token);

  const courses = await fetchCoursesViaApi(request, adminTokens.access_token);
  const selectedCourseIds =
    options.courseSlugs !== undefined && options.courseSlugs.length > 0
      ? courses
          .filter((course) => options.courseSlugs?.includes(course.slug))
          .map((course) => course.id)
      : courses.map((course) => course.id);

  const groupCode = `E2E-${runTag}`.slice(0, 30).toUpperCase();
  const groupResp = await request.post(resolveApiUrl("/admin/groups"), {
    headers: adminHeaders,
    data: {
      code: groupCode,
      specialty: "122 Комп'ютерні науки",
      course_year: 3,
      course_ids: selectedCourseIds,
    },
  });
  if (!groupResp.ok()) {
    const bodyText = await groupResp.text();
    throw new Error(
      `POST /admin/groups failed (${groupResp.status()}): ${bodyText}`
    );
  }
  const group = (await groupResp.json()) as AcademicGroupRead;

  const email = `e2e.${runTag}@kpefk.lcloud.in.ua`.toLowerCase();
  const password = "E2eStudent123!";
  const userResp = await request.post(resolveApiUrl("/admin/users"), {
    headers: adminHeaders,
    data: {
      email,
      full_name: `Тестовий Студент ${runTag}`,
      role: "student",
      group_id: group.id,
      list_number: 1,
      password,
    },
  });
  if (!userResp.ok()) {
    await request.delete(resolveApiUrl(`/admin/groups/${group.id}`), {
      headers: adminHeaders,
    });
    const bodyText = await userResp.text();
    throw new Error(
      `POST /admin/users failed (${userResp.status()}): ${bodyText}`
    );
  }
  const student = (await userResp.json()) as UserRead;

  let cleanedUp = false;
  const cleanup = async (): Promise<void> => {
    if (cleanedUp) {
      return;
    }
    cleanedUp = true;

    const freshAdminTokens = await apiLogin(
      request,
      E2E_CREDENTIALS.admin.email,
      E2E_CREDENTIALS.admin.password
    );
    const freshHeaders = authHeaders(freshAdminTokens.access_token);

    const deleteUserResp = await request.delete(
      resolveApiUrl(`/admin/users/${student.id}`),
      { headers: freshHeaders }
    );
    if (!deleteUserResp.ok() && deleteUserResp.status() !== 404) {
      throw new Error(
        `Cleanup DELETE /admin/users/${student.id} failed (${deleteUserResp.status()})`
      );
    }

    const deleteGroupResp = await request.delete(
      resolveApiUrl(`/admin/groups/${group.id}`),
      { headers: freshHeaders }
    );
    if (!deleteGroupResp.ok() && deleteGroupResp.status() !== 404) {
      throw new Error(
        `Cleanup DELETE /admin/groups/${group.id} failed (${deleteGroupResp.status()})`
      );
    }
  };

  return {
    group,
    student,
    email,
    password,
    runTag,
    cleanup,
  };
}

/**
 * Генерує валідний однорядковий HTML5-документ для Модуля 1 курсу HTML
 * (усі 9 критеріїв автоперевірки = 10.0/10.0 б., унікальний текст без колізій антиплагіату).
 */
export function buildValidHtmlModule1(uniqueTag: string): string {
  const safeTag = uniqueTag.replace(/[^a-zA-Z0-9_-]/g, "");
  return [
    "<!DOCTYPE html>",
    '<html lang="uk">',
    "<head>",
    '<meta charset="UTF-8">',
    `<title>ІТ-відділення фахового коледжу ${safeTag}</title>`,
    "</head>",
    "<body>",
    `<h1>ІТ-відділення фахового коледжу (${safeTag})</h1>`,
    "<h2>Освітні програми</h2>",
    `<p>Навчальна спеціальність <strong>Інженерія програмного забезпечення</strong> готує фахівців нового покоління (${safeTag}).</p>`,
    "<h2>Навчальні лабораторії</h2>",
    `<p>Сучасна база <em>практичної підготовки</em> охоплює стенди для веброзробки та тестування (${safeTag}).</p>`,
    `<p>Кожен студент опановує семантичну верстку HTML5 і перевіряє DOM-дерево в пісочниці (${safeTag}).</p>`,
    `<blockquote><p>Сучасна освіта починається з першого рядка чистого коду (${safeTag}).</p></blockquote>`,
    "</body>",
    "</html>",
  ].join("");
}

export async function passModuleQuizViaApi(
  request: APIRequestContext,
  studentAccessToken: string,
  moduleId: string,
  teacherQuestions: readonly QuizQuestionTeacherRead[]
): Promise<QuizSubmitResponse> {
  const headers = authHeaders(studentAccessToken);
  const moduleResp = await request.get(resolveApiUrl(`/modules/${moduleId}`), {
    headers,
  });
  if (!moduleResp.ok()) {
    const bodyText = await moduleResp.text();
    throw new Error(
      `GET /modules/${moduleId} failed (${moduleResp.status()}): ${bodyText}`
    );
  }
  const moduleDetail = (await moduleResp.json()) as ModuleDetailRead;

  const teacherMap = new Map<string, QuizQuestionTeacherRead>(
    teacherQuestions.map((question) => [question.id, question])
  );

  const answers: QuizAnswerItem[] = moduleDetail.quiz_questions.map(
    (studentQuestion) => {
      const key = teacherMap.get(studentQuestion.id);
      if (key === undefined) {
        throw new Error(
          `Не знайдено правильну відповідь для питання '${studentQuestion.id}'.`
        );
      }
      if (key.question_type === "multiple") {
        const indices =
          key.correct_option_indices.length > 0
            ? [...key.correct_option_indices]
            : [key.correct_option_index];
        return {
          question_id: studentQuestion.id,
          selected_option_indices: indices,
        };
      }
      return {
        question_id: studentQuestion.id,
        selected_option_index: key.correct_option_index,
      };
    }
  );

  const submitResp = await request.post(
    resolveApiUrl(`/modules/${moduleId}/quiz/submit`),
    {
      headers,
      data: { answers },
    }
  );
  if (!submitResp.ok()) {
    const bodyText = await submitResp.text();
    throw new Error(
      `POST /modules/${moduleId}/quiz/submit failed (${submitResp.status()}): ${bodyText}`
    );
  }
  const result = (await submitResp.json()) as QuizSubmitResponse;
  if (!result.passed) {
    throw new Error(
      `Очікувалося проходження тесту-допуску, отримано ${result.score_percent}%.`
    );
  }
  return result;
}

export async function submitHtmlPracticalViaApi(
  request: APIRequestContext,
  studentAccessToken: string,
  practicalId: string,
  rawCode: string
): Promise<SubmissionRead> {
  const response = await request.post(
    resolveApiUrl(`/practicals/${practicalId}/submit`),
    {
      headers: authHeaders(studentAccessToken),
      data: { raw_code: rawCode },
    }
  );
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `POST /practicals/${practicalId}/submit failed (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as SubmissionRead;
}

export async function manualGradeSubmissionViaApi(
  request: APIRequestContext,
  teacherAccessToken: string,
  submissionId: string,
  payload: ManualGradeUpdateRequest
): Promise<SubmissionRead> {
  const response = await request.patch(
    resolveApiUrl(`/submissions/${submissionId}/grade`),
    {
      headers: authHeaders(teacherAccessToken),
      data: payload,
    }
  );
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `PATCH /submissions/${submissionId}/grade failed (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as SubmissionRead;
}

export async function ensureManualGradeAuditLogExists(
  request: APIRequestContext
): Promise<void> {
  const adminTokens = await apiLogin(
    request,
    E2E_CREDENTIALS.admin.email,
    E2E_CREDENTIALS.admin.password
  );
  const auditResp = await request.get(
    resolveApiUrl("/admin/audit-logs?action=submission.manual_grade&limit=1"),
    {
      headers: authHeaders(adminTokens.access_token),
    }
  );
  if (!auditResp.ok()) {
    const bodyText = await auditResp.text();
    throw new Error(
      `GET /admin/audit-logs failed (${auditResp.status()}): ${bodyText}`
    );
  }
  const existing = (await auditResp.json()) as AuditLogListResponse;
  if (existing.total > 0) {
    return;
  }

  const htmlModule1 = await getHtmlModule1Context(
    request,
    adminTokens.access_token
  );
  const tempStudent = await createIsolatedE2EStudent(request, {
    prefix: "audit",
    courseSlugs: ["html"],
  });

  try {
    const studentTokens = await apiLogin(
      request,
      tempStudent.email,
      tempStudent.password
    );
    await passModuleQuizViaApi(
      request,
      studentTokens.access_token,
      htmlModule1.module.id,
      htmlModule1.teacherQuestions
    );
    const submission = await submitHtmlPracticalViaApi(
      request,
      studentTokens.access_token,
      htmlModule1.practicalId,
      buildValidHtmlModule1(tempStudent.runTag)
    );
    await manualGradeSubmissionViaApi(
      request,
      adminTokens.access_token,
      submission.id,
      {
        teacher_score_adjustment: 2,
        teacher_comment: `Автоматична перевірка аудиту (${tempStudent.runTag})`,
        lock_resubmission: true,
      }
    );
  } finally {
    await tempStudent.cleanup();
  }
}
