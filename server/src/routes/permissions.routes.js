const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

const DEFAULT_PERMISSIONS = {
  superadmin: {
    managePermissions: true,
    viewPermissions: true,
  },
  teacher: {
    viewDashboard: true,
    viewStudents: true,
    manageStudents: true,
    manageStudentCode: true,
    manageStudentFaculty: true,
    manageStudentMajor: true,
    manageStudentClass: true,
    manageSubjects: true,
    viewQuestions: true,
    createQuestion: true,
    editQuestion: true,
    deleteQuestion: true,
    viewExams: true,
    createExam: true,
    editExam: true,
    deleteExam: true,
    assignExam: true,
    viewResults: true,
    viewStatistics: true,
    viewProgress: true,
  },
  student: {
    viewDashboard: true,
    viewSubjects: true,
    viewExams: true,
    enterExamCode: true,
    takeExam: true,
    viewScore: true,
    viewResult: true,
    viewLearningPath: true,
    viewProgress: true,
    viewProfile: true,
    viewStudentCode: true,
    viewStudentFaculty: true,
    viewStudentMajor: true,
    viewStudentClass: true,
    viewStudents: false,
    manageStudents: false,
    manageStudentCode: false,
    manageStudentFaculty: false,
    manageStudentMajor: false,
    manageStudentClass: false,
    viewQuestions: false,
    createQuestion: false,
    editQuestion: false,
    deleteQuestion: false,
    createExam: false,
    editExam: false,
    deleteExam: false,
    assignExam: false,
    viewResults: false,
    viewStatistics: false,
  },
};

router.use(authenticate);

router.get("/", async (_req, res, next) => {
  try {
    const records = await prisma.rolePermission.findMany();
    const map = {
      superadmin: { ...DEFAULT_PERMISSIONS.superadmin },
      teacher: { ...DEFAULT_PERMISSIONS.teacher },
      student: { ...DEFAULT_PERMISSIONS.student },
    };

    for (const rec of records) {
      if (rec.permissions && typeof rec.permissions === "object") {
        map[rec.role] = {
          ...(DEFAULT_PERMISSIONS[rec.role] || {}),
          ...rec.permissions,
        };
      }
    }

    return res.json({
      success: true,
      data: map,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:role", async (req, res, next) => {
  try {
    const { role } = req.params;
    const rec = await prisma.rolePermission.findUnique({
      where: { role },
    });

    const data = {
      ...(DEFAULT_PERMISSIONS[role] || {}),
      ...(rec && typeof rec.permissions === "object" ? rec.permissions : {}),
    };

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
});

router.put("/", requireRole("superadmin"), async (req, res, next) => {
  try {
    const payload = req.body || {};
    const roles = ["superadmin", "teacher", "student"];

    await prisma.$transaction(
      roles
        .filter((r) => payload[r] && typeof payload[r] === "object")
        .map((role) =>
          prisma.rolePermission.upsert({
            where: { role },
            update: { permissions: payload[role] },
            create: { role, permissions: payload[role] },
          })
        )
    );

    const records = await prisma.rolePermission.findMany();
    const data = { ...DEFAULT_PERMISSIONS };
    for (const rec of records) {
      data[rec.role] = {
        ...(DEFAULT_PERMISSIONS[rec.role] || {}),
        ...(rec.permissions || {}),
      };
    }

    return res.json({
      success: true,
      data,
      message: "Cập nhật phân quyền thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.put("/:role", requireRole("superadmin"), async (req, res, next) => {
  try {
    const { role } = req.params;
    if (!["superadmin", "teacher", "student"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Vai trò không hợp lệ.",
      });
    }

    const permissions =
      req.body?.permissions && typeof req.body.permissions === "object"
        ? req.body.permissions
        : req.body;

    const record = await prisma.rolePermission.upsert({
      where: { role },
      update: { permissions },
      create: { role, permissions },
    });

    return res.json({
      success: true,
      data: record.permissions,
      message: "Cập nhật quyền cho vai trò thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/reset", requireRole("superadmin"), async (_req, res, next) => {
  try {
    await prisma.$transaction(
      Object.entries(DEFAULT_PERMISSIONS).map(([role, permissions]) =>
        prisma.rolePermission.upsert({
          where: { role },
          update: { permissions },
          create: { role, permissions },
        })
      )
    );

    return res.json({
      success: true,
      data: DEFAULT_PERMISSIONS,
      message: "Đã khôi phục quyền mặc định.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
