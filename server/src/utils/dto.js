function toUserDTO(user) {
  if (!user) return null;
  const { passwordHash, faculty, major, primaryClass, ...rest } = user;
  return {
    ...rest,
    name: user.fullName || user.username,
    fullName: user.fullName || user.username,
    code: user.code || user.username,
    facultyName: faculty?.name || user.facultyName || null,
    majorName: major?.name || user.majorName || null,
    className: primaryClass?.className || user.className || null,
    classCode: primaryClass?.classCode || user.classCode || null,
  };
}

function toClassDTO(cls) {
  if (!cls) return null;
  const studentIds = Array.isArray(cls.students)
    ? cls.students.map((cs) => cs.studentId)
    : Array.isArray(cls.studentIds)
      ? cls.studentIds
      : [];

  return {
    id: cls.id,
    classCode: cls.classCode,
    className: cls.className,
    facultyId: cls.facultyId || "",
    faculty: cls.faculty?.name || cls.facultyName || "",
    facultyName: cls.faculty?.name || cls.facultyName || "",
    majorId: cls.majorId || "",
    major: cls.major?.name || cls.majorName || "",
    majorName: cls.major?.name || cls.majorName || "",
    teacherId: cls.teacherId || "",
    teacherCode: cls.teacher?.code || cls.teacherCode || "",
    teacherName: cls.teacher?.fullName || cls.teacherName || "",
    description: cls.description || "",
    studentIds,
    totalStudent: studentIds.length,
    status: cls.status || "active",
    createdAt: cls.createdAt,
    updatedAt: cls.updatedAt,
  };
}

function toQuestionDTO(q, { includeAnswer = false } = {}) {
  if (!q) return null;
  const dto = {
    id: q.id,
    subjectId: q.subjectId,
    teacherId: q.teacherId || null,
    chapter: q.chapter || null,
    difficulty: q.difficulty || "medium",
    questionText: q.questionText,
    question: q.questionText,
    options: Array.isArray(q.options) ? q.options : [],
    status: q.status || "active",
    createdAt: q.createdAt,
    updatedAt: q.updatedAt,
  };
  if (includeAnswer) {
    dto.correctAnswer = q.correctAnswer;
    dto.answer = q.correctAnswer;
    dto.explanation = q.explanation || null;
  }
  return dto;
}

function toExamDTO(exam, { includeQuestions = false, includeAnswer = false } = {}) {
  if (!exam) return null;
  const dto = {
    id: exam.id,
    examCode: exam.examCode,
    code: exam.examCode,
    title: exam.title,
    name: exam.title,
    description: exam.description || "",
    subjectId: exam.subjectId,
    subjectName: exam.subject?.name || undefined,
    teacherId: exam.teacherId || null,
    teacherName: exam.teacher?.fullName || undefined,
    facultyId: exam.facultyId || null,
    majorId: exam.majorId || null,
    classId: exam.classId || null,
    duration: exam.duration,
    totalQuestion: exam.totalQuestion,
    questionCount: exam.totalQuestion,
    startTime: exam.startTime,
    endTime: exam.endTime,
    isOpen: exam.isOpen,
    status: exam.status,
    createdAt: exam.createdAt,
    updatedAt: exam.updatedAt,
  };

  if (includeQuestions && Array.isArray(exam.examQuestions)) {
    dto.questions = exam.examQuestions
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((eq) => toQuestionDTO(eq.question, { includeAnswer }));
  }

  return dto;
}

module.exports = {
  toUserDTO,
  toClassDTO,
  toQuestionDTO,
  toExamDTO,
};
