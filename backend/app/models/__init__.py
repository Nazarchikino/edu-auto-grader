from app.models.audit import AuditLog
from app.models.course import (
    Course,
    CourseSlug,
    GroupCourseAssignment,
    GroupPracticalDeadline,
    Module,
    Practical,
    PracticalFormat,
    QuizQuestion,
)
from app.models.progress import QuizAttempt, Submission
from app.models.user import AcademicGroup, User, UserRole

__all__ = [
    "AcademicGroup",
    "AuditLog",
    "Course",
    "CourseSlug",
    "GroupCourseAssignment",
    "GroupPracticalDeadline",
    "Module",
    "Practical",
    "PracticalFormat",
    "QuizAttempt",
    "QuizQuestion",
    "Submission",
    "User",
    "UserRole",
]
