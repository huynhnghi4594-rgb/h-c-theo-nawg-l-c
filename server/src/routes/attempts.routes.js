const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const { toExamDTO, toQuestionDTO } = require("../utils/dto");
const adaptiveEngine = require("../services/adaptiveEngine");

const router = express.Router();

router.use(authenticate);

// GET /api/attempts
router.get("/", async (req, res, next) => {
  try {
    const { examId, studentId, status } = req.query;
    const where = {};

    if (req.user.role === "student") {
      where.studentId = req.user.id;
    } else if (studentId) {
      where.studentId = String(studentId);
    }

    if (examId) where.examId = String(examId);
    if (status) where.status = String(status);

    const attempts = await prisma.examAttempt.findMany({
      where,
      include: {
        exam: { select: { id: true, examCode: true, title: true, duration: true, subjectId: true } },
        result: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: attempts,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/attempts/:id
router.get("/:id", async (req, res, next) => {
  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: req.params.id },
      include: {
        exam: {
          include: {
            subject: true,
            examQuestions: {
              include: { question: true },
              orderBy: { order: "asc" },
            },
          },
        },
        result: true,
      },
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lượt làm bài.",
      });
    }

    if (req.user.role === "student" && attempt.studentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền xem lượt làm bài này.",
      });
    }

    // Never expose correctAnswer to students while attempt is in_progress (or at all for students)
    const includeAnswer =
      req.user.role !== "student" && attempt.status !== "in_progress";

    const questions = (attempt.exam?.examQuestions || []).map((eq) =>
      toQuestionDTO(eq.question, { includeAnswer })
    );

    res.json({
      success: true,
      data: {
        ...attempt,
        exam: toExamDTO(attempt.exam, { includeQuestions: false }),
        questions,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/attempts/start - Start attempt (strips correctAnswer)
router.post("/start", async (req, res, next) => {
  try {
    const { examId, examCode, assignmentId } = req.body || {};
    if (!examId && !examCode) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp examId hoặc examCode.",
      });
    }

    const whereExam = examId
      ? { id: String(examId) }
      : { examCode: String(examCode).trim().toUpperCase().replace(/\s+/g, "") };

    const exam = await prisma.exam.findUnique({
      where: whereExam,
      include: {
        subject: true,
        teacher: true,
        examQuestions: {
          include: { question: true },
          orderBy: { order: "asc" },
        },
      },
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
          assignmentId: assignmentId ? String(assignmentId) : null,
          studentId: req.user.id,
          startedAt: now,
          expiresAt,
          answers: {},
          status: "in_progress",
        },
      });
    }

    const questions = (exam.examQuestions || []).map((eq) =>
      toQuestionDTO(eq.question, { includeAnswer: false })
    );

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

// PATCH /api/attempts/:id/answers - Save in-progress answers
router.patch("/:id/answers", async (req, res, next) => {
  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: req.params.id },
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lượt làm bài.",
      });
    }

    if (attempt.studentId !== req.user.id && req.user.role === "student") {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền cập nhật lượt làm bài này.",
      });
    }

    if (attempt.status !== "in_progress") {
      return res.status(400).json({
        success: false,
        message: "Bài thi đã được nộp trước đó.",
      });
    }

    const incoming =
      req.body?.answers && typeof req.body.answers === "object" ? req.body.answers : {};
    const merged = {
      ...(typeof attempt.answers === "object" && attempt.answers !== null ? attempt.answers : {}),
      ...incoming,
    };

    const updated = await prisma.examAttempt.update({
      where: { id: attempt.id },
      data: { answers: merged },
    });

    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/attempts/:id/submit - Server-side grading & transactional progress/notification update
router.post("/:id/submit", async (req, res, next) => {
  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: req.params.id },
      include: {
        exam: {
          include: {
            subject: true,
            examQuestions: {
              include: { question: true },
              orderBy: { order: "asc" },
            },
          },
        },
        result: true,
      },
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lượt làm bài.",
      });
    }

    if (req.user.role === "student" && attempt.studentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền nộp lượt làm bài này.",
      });
    }

    if (attempt.status !== "in_progress" && attempt.result) {
      return res.json({
        success: true,
        message: "Bài thi đã được chấm điểm trước đó.",
        data: {
          attempt,
          result: attempt.result,
        },
      });
    }

    const now = new Date();
    const isExpired = Boolean(attempt.expiresAt && now > new Date(attempt.expiresAt));
    const submissionStatus = isExpired ? "auto_submitted" : "submitted";

    const rawElapsedSec = Math.max(
      0,
      Math.round((now.getTime() - new Date(attempt.startedAt).getTime()) / 1000)
    );
    const maxDurationSec = Math.max(60, Number(attempt.exam.duration || 30) * 60);
    const timeSpentSec = isExpired ? Math.min(rawElapsedSec, maxDurationSec) : rawElapsedSec;

    const existingAnswers =
      typeof attempt.answers === "object" && attempt.answers !== null ? attempt.answers : {};
    const incomingAnswers =
      req.body?.answers && typeof req.body.answers === "object" ? req.body.answers : {};
    const finalAnswers = { ...existingAnswers, ...incomingAnswers };

    const questions = (attempt.exam.examQuestions || []).map((eq) => eq.question);
    const graded = adaptiveEngine.gradeQuestions(questions, finalAnswers);
    const learningPath = adaptiveEngine.createLearningPath({
      studentId: attempt.studentId,
      subjectId: attempt.exam.subjectId,
      score: graded.score,
      correctCount: graded.correctCount,
      totalQuestion: graded.totalQuestion,
      difficultyStats: graded.difficultyBreakdown,
      timeSpentSec,
      durationMinutes: attempt.exam.duration,
    });

    const txResult = await prisma.$transaction(async (tx) => {
      const updatedAttempt = await tx.examAttempt.update({
        where: { id: attempt.id },
        data: {
          answers: finalAnswers,
          submittedAt: now,
          timeSpentSec,
          status: submissionStatus,
        },
      });

      const createdResult = await tx.result.create({
        data: {
          attemptId: attempt.id,
          examId: attempt.examId,
          subjectId: attempt.exam.subjectId,
          studentId: attempt.studentId,
          score: graded.score,
          correctCount: graded.correctCount,
          totalQuestion: graded.totalQuestion,
          accuracy: graded.accuracy,
          abilityLevel: graded.abilityLevel,
          level: graded.level,
          difficultyBreakdown: graded.difficultyBreakdown,
          timeSpentSec,
          status: submissionStatus,
          submittedAt: now,
        },
      });

      const allSubjectResults = await tx.result.findMany({
        where: {
          studentId: attempt.studentId,
          subjectId: attempt.exam.subjectId,
        },
        select: { score: true, accuracy: true },
      });

      const totalAttempts = allSubjectResults.length;
      const averageScore = adaptiveEngine.calculateAverageScore(allSubjectResults);
      const averageAccuracy = adaptiveEngine.calculateAverageAccuracy(allSubjectResults);
      const bestScore = allSubjectResults.reduce(
        (max, r) => Math.max(max, Number(r.score || 0)),
        0
      );
      const progressAbilityLevel = adaptiveEngine.getLevelByScore(averageScore);
      const recommendedDifficulty = adaptiveEngine.getNextDifficulty(
        graded.score,
        graded.accuracy
      );

      const progress = await tx.studentProgress.upsert({
        where: {
          studentId_subjectId: {
            studentId: attempt.studentId,
            subjectId: attempt.exam.subjectId,
          },
        },
        update: {
          averageScore,
          bestScore,
          totalAttempts,
          accuracy: averageAccuracy,
          abilityLevel: progressAbilityLevel,
          recommendedDifficulty,
          learningPath,
          lastExamAt: now,
        },
        create: {
          studentId: attempt.studentId,
          subjectId: attempt.exam.subjectId,
          averageScore,
          bestScore,
          totalAttempts,
          accuracy: averageAccuracy,
          abilityLevel: progressAbilityLevel,
          recommendedDifficulty,
          learningPath,
          lastExamAt: now,
        },
      });

      const notification = await tx.notification.create({
        data: {
          title:
            submissionStatus === "auto_submitted"
              ? "Bài thi đã được tự động nộp"
              : "Hoàn thành bài kiểm tra",
          message: `Bạn đạt ${graded.score}/10 điểm (${graded.abilityLevel} - ${graded.level}) cho bài "${attempt.exam.title}".`,
          receiver: "student",
          receiverId: attempt.studentId,
          type: "result",
        },
      });

      return {
        attempt: updatedAttempt,
        result: createdResult,
        progress,
        notification,
      };
    });

    res.json({
      success: true,
      data: {
        ...txResult,
        learningPath,
        recommendation: adaptiveEngine.getRecommendation({
          score: graded.score,
          accuracy: graded.accuracy,
          difficultyBreakdown: graded.difficultyBreakdown,
          timeSpentSec,
          durationMinutes: attempt.exam.duration,
          totalQuestion: graded.totalQuestion,
        }),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
