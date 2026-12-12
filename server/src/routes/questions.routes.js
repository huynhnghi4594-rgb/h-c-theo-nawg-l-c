const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toQuestionDTO } = require("../utils/dto");
const { normalizeDifficulty } = require("../services/adaptiveEngine");
const { isTeacher, assertTeacherMajor } = require("../utils/teacherScope");

const router = express.Router();

router.use(authenticate);

// GET /api/questions
router.get("/", async (req, res, next) => {
  try {
    const { subjectId, teacherId, chapter, difficulty, status, search } = req.query;
    const includeAnswer = req.user.role !== "student";

    const where = {};
    if (subjectId) where.subjectId = String(subjectId);
    if (teacherId) where.teacherId = String(teacherId);
    if (chapter) where.chapter = { contains: String(chapter), mode: "insensitive" };
    if (difficulty) where.difficulty = normalizeDifficulty(difficulty);
    if (status) where.status = String(status);
    else if (req.user.role === "student") where.status = "active";

    if (search) {
      where.OR = [
        { questionText: { contains: String(search), mode: "insensitive" } },
        { chapter: { contains: String(search), mode: "insensitive" } },
      ];
    }

    const questions = await prisma.question.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: questions.map((q) => toQuestionDTO(q, { includeAnswer })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/questions/stats
router.get("/stats", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const { subjectId } = req.query;
    const where = subjectId ? { subjectId: String(subjectId) } : {};

    const questions = await prisma.question.findMany({
      where,
      select: { id: true, subjectId: true, difficulty: true, status: true },
    });

    const byDifficulty = { easy: 0, medium: 0, hard: 0 };
    const byStatus = { active: 0, inactive: 0 };
    const bySubject = {};

    for (const q of questions) {
      const diff = normalizeDifficulty(q.difficulty);
      byDifficulty[diff] = (byDifficulty[diff] || 0) + 1;
      const st = q.status === "inactive" ? "inactive" : "active";
      byStatus[st] += 1;
      bySubject[q.subjectId] = (bySubject[q.subjectId] || 0) + 1;
    }

    res.json({
      success: true,
      data: {
        total: questions.length,
        byDifficulty,
        byStatus,
        bySubject,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/questions/random
router.get("/random", async (req, res, next) => {
  try {
    const { subjectId, difficulty, chapter, count, limit } = req.query;
    const take = Math.max(1, Math.min(100, Number(count || limit || 10)));
    const includeAnswer = req.user.role !== "student";

    const where = { status: "active" };
    if (subjectId) where.subjectId = String(subjectId);
    if (difficulty) where.difficulty = normalizeDifficulty(difficulty);
    if (chapter) where.chapter = { contains: String(chapter), mode: "insensitive" };

    const pool = await prisma.question.findMany({ where });
    const shuffled = pool.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    res.json({
      success: true,
      data: shuffled.slice(0, take).map((q) => toQuestionDTO(q, { includeAnswer })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/questions/:id
router.get("/:id", async (req, res, next) => {
  try {
    const includeAnswer = req.user.role !== "student";
    const question = await prisma.question.findUnique({
      where: { id: req.params.id },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy câu hỏi.",
      });
    }

    res.json({
      success: true,
      data: toQuestionDTO(question, { includeAnswer }),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/questions
router.post("/", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const {
      subjectId,
      chapter,
      difficulty,
      questionText,
      question,
      options,
      correctAnswer,
      answer,
      explanation,
      status,
    } = req.body || {};

    const text = String(questionText || question || "").trim();
    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập nội dung câu hỏi.",
      });
    }

    if (!subjectId) {
      return res.status(400).json({
        success: false,
        message: "Chưa chọn môn học.",
      });
    }

    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Câu hỏi phải có ít nhất 2 đáp án.",
      });
    }

    const ansIdx = Number(correctAnswer ?? answer);
    if (!Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx >= options.length) {
      return res.status(400).json({
        success: false,
        message: "Chỉ số đáp án đúng không hợp lệ.",
      });
    }

    const subject = await prisma.subject.findUnique({ where: { id: String(subjectId) } });
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học.",
      });
    }
    if (!assertTeacherMajor(res, req.user, subject.majorId, "tạo câu hỏi")) {
      return;
    }

    const created = await prisma.question.create({
      data: {
        subjectId: String(subjectId),
        teacherId: req.user.id,
        chapter: chapter ? String(chapter).trim() : null,
        difficulty: normalizeDifficulty(difficulty),
        questionText: text,
        options,
        correctAnswer: ansIdx,
        explanation: explanation ? String(explanation).trim() : null,
        status: status === "inactive" ? "inactive" : "active",
      },
    });

    res.status(201).json({
      success: true,
      data: toQuestionDTO(created, { includeAnswer: true }),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/questions/bulk
router.post("/bulk", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const items = Array.isArray(req.body?.questions) ? req.body.questions : [];
    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Danh sách câu hỏi trống.",
      });
    }

    const data = [];
    for (const item of items) {
      const text = String(item.questionText || item.question || "").trim();
      const opts = Array.isArray(item.options) ? item.options : [];
      const ansIdx = Number(item.correctAnswer ?? item.answer);
      if (!text || !item.subjectId || opts.length < 2 || !Number.isInteger(ansIdx)) {
        continue;
      }
      data.push({
        subjectId: String(item.subjectId),
        teacherId: req.user.id,
        chapter: item.chapter ? String(item.chapter).trim() : null,
        difficulty: normalizeDifficulty(item.difficulty),
        questionText: text,
        options: opts,
        correctAnswer: ansIdx,
        explanation: item.explanation ? String(item.explanation).trim() : null,
        status: item.status === "inactive" ? "inactive" : "active",
      });
    }

    if (data.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Không có câu hỏi hợp lệ để tạo.",
      });
    }

    if (isTeacher(req.user)) {
      const subjectIds = [...new Set(data.map((d) => d.subjectId))];
      const subjects = await prisma.subject.findMany({
        where: { id: { in: subjectIds } },
        select: { id: true, majorId: true },
      });
      if (subjects.length !== subjectIds.length) {
        return res.status(404).json({
          success: false,
          message: "Có môn học không tồn tại trong danh sách câu hỏi.",
        });
      }
      const invalidSubject = subjects.find(
        (s) => String(s.majorId || "") !== String(req.user.majorId)
      );
      if (invalidSubject) {
        return res.status(403).json({
          success: false,
          message: "Giảng viên không được phép tạo câu hỏi bên ngành khác.",
        });
      }
    }

    const result = await prisma.question.createMany({ data });
    res.status(201).json({
      success: true,
      data: { count: result.count },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/questions/:id/duplicate
router.post("/:id/duplicate", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.question.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy câu hỏi.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.subject?.majorId, "nhân bản câu hỏi")) {
      return;
    }

    const cloned = await prisma.question.create({
      data: {
        subjectId: existing.subjectId,
        teacherId: req.user.id,
        chapter: existing.chapter,
        difficulty: existing.difficulty,
        questionText: `${existing.questionText} (Bản sao)`,
        options: existing.options,
        correctAnswer: existing.correctAnswer,
        explanation: existing.explanation,
        status: existing.status,
      },
    });

    res.status(201).json({
      success: true,
      data: toQuestionDTO(cloned, { includeAnswer: true }),
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/questions/:id
router.put("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.question.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy câu hỏi.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.subject?.majorId, "sửa câu hỏi")) {
      return;
    }

    const {
      subjectId,
      chapter,
      difficulty,
      questionText,
      question,
      options,
      correctAnswer,
      answer,
      explanation,
      status,
    } = req.body || {};

    if (subjectId !== undefined && String(subjectId) !== String(existing.subjectId)) {
      const newSubject = await prisma.subject.findUnique({ where: { id: String(subjectId) } });
      if (!newSubject) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy môn học.",
        });
      }
      if (!assertTeacherMajor(res, req.user, newSubject.majorId, "chuyển câu hỏi sang môn")) {
        return;
      }
    }

    const nextOptions = Array.isArray(options) ? options : existing.options;
    const nextAnswer =
      correctAnswer !== undefined || answer !== undefined
        ? Number(correctAnswer ?? answer)
        : existing.correctAnswer;

    if (
      !Array.isArray(nextOptions) ||
      nextOptions.length < 2 ||
      !Number.isInteger(nextAnswer) ||
      nextAnswer < 0 ||
      nextAnswer >= nextOptions.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Đáp án hoặc lựa chọn không hợp lệ.",
      });
    }

    const updated = await prisma.question.update({
      where: { id: req.params.id },
      data: {
        subjectId: subjectId !== undefined ? String(subjectId) : existing.subjectId,
        chapter: chapter !== undefined ? (chapter ? String(chapter).trim() : null) : existing.chapter,
        difficulty: difficulty !== undefined ? normalizeDifficulty(difficulty) : existing.difficulty,
        questionText:
          questionText !== undefined || question !== undefined
            ? String(questionText || question).trim()
            : existing.questionText,
        options: nextOptions,
        correctAnswer: nextAnswer,
        explanation:
          explanation !== undefined
            ? explanation
              ? String(explanation).trim()
              : null
            : existing.explanation,
        status: status !== undefined ? String(status) : existing.status,
      },
    });

    res.json({
      success: true,
      data: toQuestionDTO(updated, { includeAnswer: true }),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/questions/:id
router.delete("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.question.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { majorId: true } } },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy câu hỏi.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.subject?.majorId, "xóa câu hỏi")) {
      return;
    }

    await prisma.question.delete({ where: { id: req.params.id } });
    res.json({
      success: true,
      message: "Đã xóa câu hỏi.",
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
