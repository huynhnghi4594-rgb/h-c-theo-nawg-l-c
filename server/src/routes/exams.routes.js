const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toExamDTO, toQuestionDTO } = require("../utils/dto");
const { isTeacher, assertTeacherMajor } = require("../utils/teacherScope");

const router = express.Router();

router.use(authenticate);

function normalizeExamCode(code) {
  return String(code || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

function generateExamCode() {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `EX_${rand}`;
}

const examInclude = {
  subject: true,
  teacher: true,
  examQuestions: {
    include: { question: true },
    orderBy: { order: "asc" },
  },
};

// GET /api/exams
router.get("/", async (req, res, next) => {
  try {
    const { subjectId, teacherId, facultyId, majorId, classId, status, isOpen, search } =
      req.query;
    const isStudent = req.user.role === "student";

    const where = {};
    if (subjectId) where.subjectId = String(subjectId);
    if (teacherId) where.teacherId = String(teacherId);
    if (facultyId) where.facultyId = String(facultyId);
    if (majorId) where.majorId = String(majorId);
    if (classId) where.classId = String(classId);
    if (status) where.status = String(status);
    else if (isStudent) where.status = "active";

    if (isOpen !== undefined) where.isOpen = String(isOpen) === "true";

    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: "insensitive" } },
        { examCode: { contains: String(search), mode: "insensitive" } },
      ];
    }

    const exams = await prisma.exam.findMany({
      where,
      include: { subject: true, teacher: true },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: exams.map((e) => toExamDTO(e, { includeQuestions: false })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/exams/code/:examCode
router.get("/code/:examCode", async (req, res, next) => {
  try {
    const code = normalizeExamCode(req.params.examCode);
    const includeAnswer = req.user.role !== "student";

    const exam = await prisma.exam.findUnique({
      where: { examCode: code },
      include: examInclude,
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đề thi với mã này.",
      });
    }

    res.json({
      success: true,
      data: toExamDTO(exam, { includeQuestions: true, includeAnswer }),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/exams/:id
router.get("/:id", async (req, res, next) => {
  try {
    const includeAnswer = req.user.role !== "student";
    const exam = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: examInclude,
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đề thi.",
      });
    }

    res.json({
      success: true,
      data: toExamDTO(exam, { includeQuestions: true, includeAnswer }),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/exams
router.post("/", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const {
      examCode,
      code,
      title,
      name,
      description,
      subjectId,
      facultyId,
      majorId,
      classId,
      duration,
      startTime,
      endTime,
      isOpen,
      status,
      questionIds,
    } = req.body || {};

    const finalTitle = String(title || name || "").trim();
    if (!finalTitle) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên bài kiểm tra.",
      });
    }
    if (!subjectId) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng chọn môn học.",
      });
    }

    const finalCode = normalizeExamCode(examCode || code) || generateExamCode();
    const qIds = Array.isArray(questionIds) ? [...new Set(questionIds.map(String))] : [];

    const subject = await prisma.subject.findUnique({
      where: { id: String(subjectId) },
    });
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học.",
      });
    }

    if (!assertTeacherMajor(res, req.user, subject.majorId, "tạo đề thi")) {
      return;
    }
    if (majorId !== undefined && majorId !== null && majorId !== "") {
      if (!assertTeacherMajor(res, req.user, majorId, "tạo đề thi")) {
        return;
      }
    }
    if (classId) {
      const targetClass = await prisma.class.findUnique({ where: { id: String(classId) } });
      if (!targetClass) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy lớp.",
        });
      }
      if (!assertTeacherMajor(res, req.user, targetClass.majorId, "tạo đề thi")) {
        return;
      }
    }
    if (isTeacher(req.user) && qIds.length > 0) {
      const selectedQuestions = await prisma.question.findMany({
        where: { id: { in: qIds } },
        include: { subject: { select: { majorId: true } } },
      });
      const invalidQuestion = selectedQuestions.find(
        (q) => String(q.subject?.majorId || "") !== String(req.user.majorId)
      );
      if (invalidQuestion) {
        return res.status(403).json({
          success: false,
          message: "Giảng viên không được phép sử dụng câu hỏi thuộc ngành khác.",
        });
      }
    }

    const finalFacultyId = facultyId
      ? String(facultyId)
      : subject.facultyId || (isTeacher(req.user) ? req.user.facultyId : null);
    const finalMajorId = isTeacher(req.user)
      ? req.user.majorId
      : majorId
        ? String(majorId)
        : subject.majorId || null;

    const created = await prisma.$transaction(async (tx) => {
      const exam = await tx.exam.create({
        data: {
          examCode: finalCode,
          title: finalTitle,
          description: description ? String(description).trim() : null,
          subjectId: String(subjectId),
          teacherId: req.user.id,
          facultyId: finalFacultyId,
          majorId: finalMajorId,
          classId: classId ? String(classId) : null,
          duration: Math.max(1, Number(duration || 30)),
          totalQuestion: qIds.length,
          startTime: startTime ? new Date(startTime) : null,
          endTime: endTime ? new Date(endTime) : null,
          isOpen: isOpen !== undefined ? Boolean(isOpen) : true,
          status: status ? String(status) : "active",
        },
      });

      if (qIds.length > 0) {
        await tx.examQuestion.createMany({
          data: qIds.map((qId, idx) => ({
            examId: exam.id,
            questionId: qId,
            order: idx,
          })),
          skipDuplicates: true,
        });
      }

      return tx.exam.findUnique({
        where: { id: exam.id },
        include: examInclude,
      });
    });

    res.status(201).json({
      success: true,
      data: toExamDTO(created, { includeQuestions: true, includeAnswer: true }),
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/exams/:id
router.put("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đề thi.",
      });
    }

    const currentExamMajorId = existing.majorId || existing.subject?.majorId;
    if (!assertTeacherMajor(res, req.user, currentExamMajorId, "sửa đề thi")) {
      return;
    }

    const {
      examCode,
      code,
      title,
      name,
      description,
      subjectId,
      facultyId,
      majorId,
      classId,
      duration,
      startTime,
      endTime,
      isOpen,
      status,
      questionIds,
    } = req.body || {};

    if (subjectId !== undefined && String(subjectId) !== String(existing.subjectId)) {
      const newSubject = await prisma.subject.findUnique({ where: { id: String(subjectId) } });
      if (!newSubject) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy môn học.",
        });
      }
      if (!assertTeacherMajor(res, req.user, newSubject.majorId, "chuyển đề thi sang môn")) {
        return;
      }
    }

    if (majorId !== undefined) {
      if (!assertTeacherMajor(res, req.user, majorId, "chuyển đề thi")) {
        return;
      }
    }

    if (classId !== undefined && classId) {
      const targetClass = await prisma.class.findUnique({ where: { id: String(classId) } });
      if (!targetClass) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy lớp.",
        });
      }
      if (!assertTeacherMajor(res, req.user, targetClass.majorId, "gán đề thi vào lớp")) {
        return;
      }
    }

    const hasQIds = Array.isArray(questionIds);
    const qIds = hasQIds ? [...new Set(questionIds.map(String))] : null;
    if (isTeacher(req.user) && hasQIds && qIds.length > 0) {
      const selectedQuestions = await prisma.question.findMany({
        where: { id: { in: qIds } },
        include: { subject: { select: { majorId: true } } },
      });
      const invalidQuestion = selectedQuestions.find(
        (q) => String(q.subject?.majorId || "") !== String(req.user.majorId)
      );
      if (invalidQuestion) {
        return res.status(403).json({
          success: false,
          message: "Giảng viên không được phép sử dụng câu hỏi thuộc ngành khác.",
        });
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (hasQIds) {
        await tx.examQuestion.deleteMany({ where: { examId: existing.id } });
        if (qIds.length > 0) {
          await tx.examQuestion.createMany({
            data: qIds.map((qId, idx) => ({
              examId: existing.id,
              questionId: qId,
              order: idx,
            })),
            skipDuplicates: true,
          });
        }
      }

      await tx.exam.update({
        where: { id: existing.id },
        data: {
          examCode:
            examCode !== undefined || code !== undefined
              ? normalizeExamCode(examCode || code)
              : existing.examCode,
          title:
            title !== undefined || name !== undefined
              ? String(title || name).trim()
              : existing.title,
          description:
            description !== undefined
              ? description
                ? String(description).trim()
                : null
              : existing.description,
          subjectId: subjectId !== undefined ? String(subjectId) : existing.subjectId,
          facultyId: facultyId !== undefined ? (facultyId ? String(facultyId) : null) : existing.facultyId,
          majorId: majorId !== undefined ? (majorId ? String(majorId) : null) : existing.majorId,
          classId: classId !== undefined ? (classId ? String(classId) : null) : existing.classId,
          duration: duration !== undefined ? Math.max(1, Number(duration)) : existing.duration,
          totalQuestion: hasQIds ? qIds.length : existing.totalQuestion,
          startTime: startTime !== undefined ? (startTime ? new Date(startTime) : null) : existing.startTime,
          endTime: endTime !== undefined ? (endTime ? new Date(endTime) : null) : existing.endTime,
          isOpen: isOpen !== undefined ? Boolean(isOpen) : existing.isOpen,
          status: status !== undefined ? String(status) : existing.status,
        },
      });

      return tx.exam.findUnique({
        where: { id: existing.id },
        include: examInclude,
      });
    });

    res.json({
      success: true,
      data: toExamDTO(updated, { includeQuestions: true, includeAnswer: true }),
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/exams/:id/toggle-open
router.patch("/:id/toggle-open", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đề thi.",
      });
    }

    if (
      !assertTeacherMajor(
        res,
        req.user,
        existing.majorId || existing.subject?.majorId,
        "cập nhật trạng thái đề thi"
      )
    ) {
      return;
    }

    const nextOpen =
      req.body?.isOpen !== undefined ? Boolean(req.body.isOpen) : !existing.isOpen;

    const updated = await prisma.exam.update({
      where: { id: existing.id },
      data: { isOpen: nextOpen },
      include: { subject: true, teacher: true },
    });

    res.json({
      success: true,
      data: toExamDTO(updated, { includeQuestions: false }),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/exams/:id/questions
router.post("/:id/questions", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đề thi.",
      });
    }

    if (
      !assertTeacherMajor(
        res,
        req.user,
        existing.majorId || existing.subject?.majorId,
        "cập nhật câu hỏi đề thi"
      )
    ) {
      return;
    }

    const qIds = Array.isArray(req.body?.questionIds)
      ? [...new Set(req.body.questionIds.map(String))]
      : [];

    if (isTeacher(req.user) && qIds.length > 0) {
      const selectedQuestions = await prisma.question.findMany({
        where: { id: { in: qIds } },
        include: { subject: { select: { majorId: true } } },
      });
      const invalidQuestion = selectedQuestions.find(
        (q) => String(q.subject?.majorId || "") !== String(req.user.majorId)
      );
      if (invalidQuestion) {
        return res.status(403).json({
          success: false,
          message: "Giảng viên không được phép thêm câu hỏi thuộc ngành khác.",
        });
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.examQuestion.deleteMany({ where: { examId: existing.id } });
      if (qIds.length > 0) {
        await tx.examQuestion.createMany({
          data: qIds.map((qId, idx) => ({
            examId: existing.id,
            questionId: qId,
            order: idx,
          })),
          skipDuplicates: true,
        });
      }
      await tx.exam.update({
        where: { id: existing.id },
        data: { totalQuestion: qIds.length },
      });
      return tx.exam.findUnique({
        where: { id: existing.id },
        include: examInclude,
      });
    });

    res.json({
      success: true,
      data: toExamDTO(updated, { includeQuestions: true, includeAnswer: true }),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/exams/:id/questions/:questionId
router.delete(
  "/:id/questions/:questionId",
  requireRole("teacher", "superadmin"),
  async (req, res, next) => {
    try {
      const { id, questionId } = req.params;
      const existing = await prisma.exam.findUnique({
        where: { id },
        include: { subject: { select: { majorId: true } } },
      });
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy đề thi.",
        });
      }
      if (
        !assertTeacherMajor(
          res,
          req.user,
          existing.majorId || existing.subject?.majorId,
          "gỡ câu hỏi khỏi đề thi"
        )
      ) {
        return;
      }

      await prisma.$transaction(async (tx) => {
        await tx.examQuestion.deleteMany({
          where: { examId: id, questionId },
        });
        const count = await tx.examQuestion.count({ where: { examId: id } });
        await tx.exam.update({
          where: { id },
          data: { totalQuestion: count },
        });
      });

      res.json({
        success: true,
        message: "Đã gỡ câu hỏi khỏi đề thi.",
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/exams/:id/start - Start exam attempt (strips correctAnswer)
router.post("/:id/start", async (req, res, next) => {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: examInclude,
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài kiểm tra.",
      });
    }

    if (!exam.isOpen || exam.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Bài kiểm tra hiện đang đóng.",
      });
    }

    const now = new Date();
    if (exam.startTime && now < new Date(exam.startTime)) {
      return res.status(403).json({
        success: false,
        message: "Chưa đến thời gian làm bài.",
      });
    }
    if (exam.endTime && now > new Date(exam.endTime)) {
      return res.status(403).json({
        success: false,
        message: "Đã hết thời gian làm bài.",
      });
    }

    const assignmentId = req.body?.assignmentId ? String(req.body.assignmentId) : null;

    let attempt = await prisma.examAttempt.findFirst({
      where: {
        examId: exam.id,
        studentId: req.user.id,
        status: "in_progress",
      },
      orderBy: { startedAt: "desc" },
    });

    if (attempt && attempt.expiresAt && now > new Date(attempt.expiresAt)) {
      attempt = null;
    }

    if (!attempt) {
      const durationMs = Math.max(1, Number(exam.duration || 30)) * 60 * 1000;
      const expiresAt = new Date(now.getTime() + durationMs);
      attempt = await prisma.examAttempt.create({
        data: {
          examId: exam.id,
          assignmentId,
          studentId: req.user.id,
          startedAt: now,
          expiresAt,
          answers: {},
          status: "in_progress",
        },
      });
    }

    const questions = (exam.examQuestions || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((eq) => toQuestionDTO(eq.question, { includeAnswer: false }));

    res.status(201).json({
      success: true,
      data: {
        attempt,
        exam: toExamDTO(exam, { includeQuestions: false }),
        questions,
      },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/exams/:id
router.delete("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đề thi.",
      });
    }

    if (
      !assertTeacherMajor(
        res,
        req.user,
        existing.majorId || existing.subject?.majorId,
        "xóa đề thi"
      )
    ) {
      return;
    }

    await prisma.exam.delete({ where: { id: req.params.id } });
    res.json({
      success: true,
      message: "Đã xóa đề thi.",
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
