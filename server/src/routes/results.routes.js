const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toUserDTO } = require("../utils/dto");

const router = express.Router();

router.use(authenticate);

const resultInclude = {
  exam: { select: { id: true, examCode: true, title: true, duration: true } },
  subject: { select: { id: true, code: true, name: true } },
  student: {
    include: { faculty: true, major: true, primaryClass: true },
  },
};

function formatResult(r) {
  return {
    ...r,
    student: r.student ? toUserDTO(r.student) : undefined,
  };
}

// GET /api/results
router.get("/", async (req, res, next) => {
  try {
    const { studentId, subjectId, examId, classId, abilityLevel, status } = req.query;
    const where = {};

    if (req.user.role === "student") {
      where.studentId = req.user.id;
    } else if (studentId) {
      where.studentId = String(studentId);
    }

    if (subjectId) where.subjectId = String(subjectId);
    if (examId) where.examId = String(examId);
    if (abilityLevel) where.abilityLevel = String(abilityLevel);
    if (status) where.status = String(status);

    if (classId && req.user.role !== "student") {
      const enrollments = await prisma.classStudent.findMany({
        where: { classId: String(classId) },
        select: { studentId: true },
      });
      const primaryStudents = await prisma.user.findMany({
        where: { classId: String(classId), role: "student" },
        select: { id: true },
      });
      const sIds = Array.from(
        new Set([...enrollments.map((e) => e.studentId), ...primaryStudents.map((u) => u.id)])
      );
      where.studentId = { in: sIds };
    }

    const results = await prisma.result.findMany({
      where,
      include: resultInclude,
      orderBy: { submittedAt: "desc" },
    });

    res.json({
      success: true,
      data: results.map(formatResult),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/results/my
router.get("/my", async (req, res, next) => {
  try {
    const { subjectId } = req.query;
    const where = { studentId: req.user.id };
    if (subjectId) where.subjectId = String(subjectId);

    const results = await prisma.result.findMany({
      where,
      include: resultInclude,
      orderBy: { submittedAt: "desc" },
    });

    res.json({
      success: true,
      data: results.map(formatResult),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/results/:id
router.get("/:id", async (req, res, next) => {
  try {
    const result = await prisma.result.findUnique({
      where: { id: req.params.id },
      include: {
        ...resultInclude,
        attempt: true,
      },
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy kết quả.",
      });
    }

    if (req.user.role === "student" && result.studentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền xem kết quả này.",
      });
    }

    res.json({
      success: true,
      data: formatResult(result),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/results/:id
router.delete("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.result.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy kết quả.",
      });
    }

    await prisma.result.delete({ where: { id: req.params.id } });
    res.json({
      success: true,
      message: "Đã xóa kết quả.",
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
