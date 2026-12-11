const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toUserDTO } = require("../utils/dto");
const adaptiveEngine = require("../services/adaptiveEngine");

const router = express.Router();

router.use(authenticate, requireRole("teacher", "superadmin"));

function summarizeResults(results = []) {
  const total = results.length;
  const counts = {
    excellent: 0,
    advanced: 0,
    intermediate: 0,
    basic: 0,
    beginner: 0,
  };

  if (total === 0) {
    return {
      totalResults: 0,
      ...counts,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0,
      failRate: 0,
    };
  }

  let highest = -Infinity;
  let lowest = Infinity;
  let passCount = 0;

  for (const r of results) {
    const score = Number(r.score || 0);
    if (score > highest) highest = score;
    if (score < lowest) lowest = score;
    if (score >= 5) passCount += 1;

    const lvl = adaptiveEngine.getLevelByScore(score).toLowerCase();
    if (counts[lvl] !== undefined) counts[lvl] += 1;
  }

  const passRate = Number(((passCount / total) * 100).toFixed(2));
  return {
    totalResults: total,
    ...counts,
    averageScore: adaptiveEngine.calculateAverageScore(results),
    highestScore: Number(highest.toFixed(2)),
    lowestScore: Number(lowest.toFixed(2)),
    passRate,
    failRate: Number((100 - passRate).toFixed(2)),
  };
}

// GET /api/reports/dashboard
router.get("/dashboard", async (_req, res, next) => {
  try {
    const [
      totalExams,
      totalQuestions,
      totalStudents,
      totalTeachers,
      totalSubjects,
      totalClasses,
      results,
    ] = await Promise.all([
      prisma.exam.count(),
      prisma.question.count(),
      prisma.user.count({ where: { role: "student" } }),
      prisma.user.count({ where: { role: "teacher" } }),
      prisma.subject.count(),
      prisma.class.count(),
      prisma.result.findMany({
        select: { score: true, accuracy: true, abilityLevel: true },
      }),
    ]);

    const summary = summarizeResults(results);

    res.json({
      success: true,
      data: {
        totalExams,
        totalQuestions,
        totalStudents,
        totalTeachers,
        totalSubjects,
        totalClasses,
        ...summary,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/by-subject
router.get("/by-subject", async (req, res, next) => {
  try {
    const { subjectId } = req.query;

    if (subjectId) {
      const [subject, results] = await Promise.all([
        prisma.subject.findUnique({ where: { id: String(subjectId) } }),
        prisma.result.findMany({ where: { subjectId: String(subjectId) } }),
      ]);
      return res.json({
        success: true,
        data: {
          subjectId: String(subjectId),
          subjectName: subject?.name || null,
          ...summarizeResults(results),
        },
      });
    }

    const [subjects, results] = await Promise.all([
      prisma.subject.findMany({ orderBy: { name: "asc" } }),
      prisma.result.findMany(),
    ]);

    const grouped = new Map();
    for (const r of results) {
      if (!grouped.has(r.subjectId)) grouped.set(r.subjectId, []);
      grouped.get(r.subjectId).push(r);
    }

    const report = subjects.map((s) => ({
      subjectId: s.id,
      subjectCode: s.code,
      subjectName: s.name,
      ...summarizeResults(grouped.get(s.id) || []),
    }));

    res.json({
      success: true,
      data: report,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/by-student
router.get("/by-student", async (req, res, next) => {
  try {
    const { studentId } = req.query;

    if (studentId) {
      const [student, results, progresses] = await Promise.all([
        prisma.user.findUnique({
          where: { id: String(studentId) },
          include: { faculty: true, major: true, primaryClass: true },
        }),
        prisma.result.findMany({
          where: { studentId: String(studentId) },
          include: {
            exam: { select: { id: true, examCode: true, title: true } },
            subject: { select: { id: true, code: true, name: true } },
          },
          orderBy: { submittedAt: "desc" },
        }),
        prisma.studentProgress.findMany({
          where: { studentId: String(studentId) },
          include: { subject: { select: { id: true, code: true, name: true } } },
        }),
      ]);

      return res.json({
        success: true,
        data: {
          student: student ? toUserDTO(student) : null,
          summary: summarizeResults(results),
          progresses,
          results,
        },
      });
    }

    const [students, results] = await Promise.all([
      prisma.user.findMany({
        where: { role: "student" },
        include: { faculty: true, major: true, primaryClass: true },
        orderBy: { fullName: "asc" },
      }),
      prisma.result.findMany(),
    ]);

    const grouped = new Map();
    for (const r of results) {
      if (!grouped.has(r.studentId)) grouped.set(r.studentId, []);
      grouped.get(r.studentId).push(r);
    }

    const report = students.map((st) => ({
      student: toUserDTO(st),
      ...summarizeResults(grouped.get(st.id) || []),
    }));

    res.json({
      success: true,
      data: report,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/by-class
router.get("/by-class", async (req, res, next) => {
  try {
    const { classId } = req.query;

    const classes = await prisma.class.findMany({
      where: classId ? { id: String(classId) } : {},
      include: {
        students: { select: { studentId: true } },
        primaryUsers: { where: { role: "student" }, select: { id: true } },
      },
      orderBy: { className: "asc" },
    });

    const allResults = await prisma.result.findMany();
    const resultsByStudent = new Map();
    for (const r of allResults) {
      if (!resultsByStudent.has(r.studentId)) resultsByStudent.set(r.studentId, []);
      resultsByStudent.get(r.studentId).push(r);
    }

    const report = classes.map((cls) => {
      const sIds = Array.from(
        new Set([
          ...cls.students.map((s) => s.studentId),
          ...cls.primaryUsers.map((u) => u.id),
        ])
      );
      const classResults = sIds.flatMap((id) => resultsByStudent.get(id) || []);
      return {
        classId: cls.id,
        classCode: cls.classCode,
        className: cls.className,
        totalStudents: sIds.length,
        ...summarizeResults(classResults),
      };
    });

    res.json({
      success: true,
      data: classId ? report[0] || null : report,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/ranking
router.get("/ranking", async (req, res, next) => {
  try {
    const { subjectId, classId, limit } = req.query;
    const take = Math.max(1, Math.min(100, Number(limit || 20)));

    const where = {};
    if (subjectId) where.subjectId = String(subjectId);

    if (classId) {
      const enrollments = await prisma.classStudent.findMany({
        where: { classId: String(classId) },
        select: { studentId: true },
      });
      const primaryUsers = await prisma.user.findMany({
        where: { classId: String(classId), role: "student" },
        select: { id: true },
      });
      const sIds = Array.from(
        new Set([
          ...enrollments.map((e) => e.studentId),
          ...primaryUsers.map((u) => u.id),
        ])
      );
      where.studentId = { in: sIds };
    }

    const results = await prisma.result.findMany({
      where,
      include: {
        student: { include: { faculty: true, major: true, primaryClass: true } },
      },
    });

    const byStudent = new Map();
    for (const r of results) {
      if (!byStudent.has(r.studentId)) {
        byStudent.set(r.studentId, { student: r.student, scores: [], accuracies: [] });
      }
      const entry = byStudent.get(r.studentId);
      entry.scores.push(Number(r.score || 0));
      entry.accuracies.push(Number(r.accuracy || 0));
    }

    const ranking = Array.from(byStudent.values())
      .map((entry) => {
        const avgScore = Number(
          (entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length).toFixed(2)
        );
        const avgAcc = Number(
          (entry.accuracies.reduce((a, b) => a + b, 0) / entry.accuracies.length).toFixed(2)
        );
        const level = adaptiveEngine.getLevelByScore(avgScore);
        return {
          student: toUserDTO(entry.student),
          totalAttempts: entry.scores.length,
          averageScore: avgScore,
          bestScore: Math.max(...entry.scores),
          averageAccuracy: avgAcc,
          abilityLevel: level,
          levelText: adaptiveEngine.getLevelText(level),
        };
      })
      .sort((a, b) => b.averageScore - a.averageScore || b.averageAccuracy - a.averageAccuracy)
      .slice(0, take)
      .map((item, idx) => ({ rank: idx + 1, ...item }));

    res.json({
      success: true,
      data: ranking,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/score-distribution
router.get("/score-distribution", async (req, res, next) => {
  try {
    const { subjectId, examId, classId } = req.query;
    const where = {};
    if (subjectId) where.subjectId = String(subjectId);
    if (examId) where.examId = String(examId);

    if (classId) {
      const enrollments = await prisma.classStudent.findMany({
        where: { classId: String(classId) },
        select: { studentId: true },
      });
      const primaryUsers = await prisma.user.findMany({
        where: { classId: String(classId), role: "student" },
        select: { id: true },
      });
      const sIds = Array.from(
        new Set([
          ...enrollments.map((e) => e.studentId),
          ...primaryUsers.map((u) => u.id),
        ])
      );
      where.studentId = { in: sIds };
    }

    const results = await prisma.result.findMany({
      where,
      select: { score: true, abilityLevel: true },
    });

    const buckets = [
      { label: "0 - 4.99", level: "Beginner", min: 0, max: 5, count: 0 },
      { label: "5.0 - 6.49", level: "Basic", min: 5, max: 6.5, count: 0 },
      { label: "6.5 - 7.99", level: "Intermediate", min: 6.5, max: 8, count: 0 },
      { label: "8.0 - 8.99", level: "Advanced", min: 8, max: 9, count: 0 },
      { label: "9.0 - 10.0", level: "Excellent", min: 9, max: 10.01, count: 0 },
    ];

    for (const r of results) {
      const s = Number(r.score || 0);
      const bucket = buckets.find((b) => s >= b.min && s < b.max) || buckets[0];
      bucket.count += 1;
    }

    res.json({
      success: true,
      data: {
        total: results.length,
        buckets: buckets.map(({ label, level, count }) => ({
          label,
          level,
          count,
          percentage:
            results.length > 0 ? Number(((count / results.length) * 100).toFixed(2)) : 0,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
