const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toQuestionDTO, toUserDTO } = require("../utils/dto");
const adaptiveEngine = require("../services/adaptiveEngine");

const router = express.Router();

router.use(authenticate);

function resolveTargetStudentId(req) {
  if (req.user.role === "student") return req.user.id;
  return String(req.params.studentId || req.query.studentId || req.user.id);
}

// GET /api/adaptive/progress
router.get("/progress", async (req, res, next) => {
  try {
    const { studentId, subjectId } = req.query;
    const where = {};

    if (req.user.role === "student") {
      where.studentId = req.user.id;
    } else if (studentId) {
      where.studentId = String(studentId);
    }

    if (subjectId) where.subjectId = String(subjectId);

    const progresses = await prisma.studentProgress.findMany({
      where,
      include: {
        subject: { select: { id: true, code: true, name: true } },
        student: { include: { faculty: true, major: true, primaryClass: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    res.json({
      success: true,
      data: progresses.map((p) => ({
        ...p,
        student: p.student ? toUserDTO(p.student) : undefined,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/adaptive/profile/:studentId?
router.get("/profile/:studentId?", async (req, res, next) => {
  try {
    const targetStudentId = resolveTargetStudentId(req);

    const [results, progresses] = await Promise.all([
      prisma.result.findMany({
        where: { studentId: targetStudentId },
        include: { subject: { select: { id: true, code: true, name: true } } },
        orderBy: { submittedAt: "desc" },
      }),
      prisma.studentProgress.findMany({
        where: { studentId: targetStudentId },
        include: { subject: { select: { id: true, code: true, name: true } } },
      }),
    ]);

    const overallScore = adaptiveEngine.calculateAverageScore(results);
    const overallAccuracy = adaptiveEngine.calculateAverageAccuracy(results);
    const overallLevel = adaptiveEngine.getLevelByScore(overallScore);

    res.json({
      success: true,
      data: {
        studentId: targetStudentId,
        totalAttempts: results.length,
        averageScore: overallScore,
        accuracy: overallAccuracy,
        abilityLevel: overallLevel,
        levelText: adaptiveEngine.getLevelText(overallLevel),
        ability: adaptiveEngine.determineAbility(overallAccuracy),
        nextDifficulty: adaptiveEngine.getNextDifficulty(overallScore, overallAccuracy),
        subjects: progresses,
        recentResults: results.slice(0, 10),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/adaptive/learning-path
router.get("/learning-path", async (req, res, next) => {
  try {
    const targetStudentId = resolveTargetStudentId(req);
    const { subjectId } = req.query;

    if (subjectId) {
      const progress = await prisma.studentProgress.findUnique({
        where: {
          studentId_subjectId: {
            studentId: targetStudentId,
            subjectId: String(subjectId),
          },
        },
        include: { subject: { select: { id: true, code: true, name: true } } },
      });

      const learningPath =
        progress?.learningPath ||
        adaptiveEngine.createDefaultLearningPath({
          studentId: targetStudentId,
          subjectId: String(subjectId),
        });

      return res.json({
        success: true,
        data: {
          subject: progress?.subject || null,
          progress: progress || null,
          learningPath,
        },
      });
    }

    const progresses = await prisma.studentProgress.findMany({
      where: { studentId: targetStudentId },
      include: { subject: { select: { id: true, code: true, name: true } } },
      orderBy: { updatedAt: "desc" },
    });

    res.json({
      success: true,
      data: progresses.map((p) => ({
        subjectId: p.subjectId,
        subject: p.subject,
        abilityLevel: p.abilityLevel,
        recommendedDifficulty: p.recommendedDifficulty,
        averageScore: p.averageScore,
        learningPath:
          p.learningPath ||
          adaptiveEngine.createDefaultLearningPath({
            studentId: targetStudentId,
            subjectId: p.subjectId,
          }),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/adaptive/recommendations
router.get("/recommendations", async (req, res, next) => {
  try {
    const targetStudentId = resolveTargetStudentId(req);
    const { subjectId, limit } = req.query;
    const take = Math.max(1, Math.min(30, Number(limit || 5)));

    const progress = subjectId
      ? await prisma.studentProgress.findUnique({
          where: {
            studentId_subjectId: {
              studentId: targetStudentId,
              subjectId: String(subjectId),
            },
          },
        })
      : await prisma.studentProgress.findFirst({
          where: { studentId: targetStudentId },
          orderBy: { updatedAt: "desc" },
        });

    const score = progress ? progress.averageScore : 0;
    const accuracy = progress ? progress.accuracy : 0;
    const recommendation = adaptiveEngine.getRecommendation({ score, accuracy });

    const questionWhere = {
      status: "active",
      difficulty: recommendation.difficulty,
    };
    if (subjectId) questionWhere.subjectId = String(subjectId);

    const practicePool = await prisma.question.findMany({
      where: questionWhere,
      take,
    });

    const includeAnswer = req.user.role !== "student";

    res.json({
      success: true,
      data: {
        recommendation,
        suggestedQuestions: practicePool.map((q) =>
          toQuestionDTO(q, { includeAnswer })
        ),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/adaptive/effectiveness-metrics (Teacher / SuperAdmin)
router.get(
  "/effectiveness-metrics",
  requireRole("teacher", "superadmin"),
  async (req, res, next) => {
    try {
      const { subjectId, classId } = req.query;

      const resultWhere = {};
      const progressWhere = {};

      if (subjectId) {
        resultWhere.subjectId = String(subjectId);
        progressWhere.subjectId = String(subjectId);
      }

      if (classId) {
        const enrollments = await prisma.classStudent.findMany({
          where: { classId: String(classId) },
          select: { studentId: true },
        });
        const primaryStudents = await prisma.user.findMany({
          where: { classId: String(classId), role: "student" },
          select: { id: true },
        });
        const sIds = Array.from(
          new Set([
            ...enrollments.map((e) => e.studentId),
            ...primaryStudents.map((u) => u.id),
          ])
        );
        resultWhere.studentId = { in: sIds };
        progressWhere.studentId = { in: sIds };
      }

      const [results, progresses] = await Promise.all([
        prisma.result.findMany({
          where: resultWhere,
          orderBy: { submittedAt: "asc" },
        }),
        prisma.studentProgress.findMany({
          where: progressWhere,
        }),
      ]);

      const metrics = adaptiveEngine.computeEffectivenessMetrics(results, progresses);

      res.json({
        success: true,
        data: metrics,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
