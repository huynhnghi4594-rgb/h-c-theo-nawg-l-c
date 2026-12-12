const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { isTeacher, assertTeacherMajor } = require("../utils/teacherScope");

const router = express.Router();

router.use(authenticate);

async function getStudentClassIds(user) {
  const enrollments = await prisma.classStudent.findMany({
    where: { studentId: user.id },
    select: { classId: true },
  });
  const ids = new Set(enrollments.map((e) => e.classId));
  if (user.classId) ids.add(user.classId);
  return Array.from(ids);
}

const assignmentInclude = {
  exam: {
    select: {
      id: true,
      examCode: true,
      title: true,
      duration: true,
      totalQuestion: true,
      isOpen: true,
      status: true,
    },
  },
  subject: { select: { id: true, code: true, name: true } },
  class: { select: { id: true, classCode: true, className: true } },
  teacher: { select: { id: true, code: true, fullName: true } },
};

// GET /api/assignments
router.get("/", async (req, res, next) => {
  try {
    const { examId, subjectId, classId, teacherId, status } = req.query;
    const where = {};

    if (examId) where.examId = String(examId);
    if (subjectId) where.subjectId = String(subjectId);
    if (classId) where.classId = String(classId);
    if (teacherId) where.teacherId = String(teacherId);
    if (status) where.status = String(status);

    if (req.user.role === "student") {
      const classIds = await getStudentClassIds(req.user);
      where.status = "active";
      where.OR = [{ classId: { in: classIds } }, { classId: null }];
    }

    const assignments = await prisma.assignment.findMany({
      where,
      include: assignmentInclude,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: assignments,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/assignments/my - Student's assigned exams with attempt status
router.get("/my", async (req, res, next) => {
  try {
    const classIds = await getStudentClassIds(req.user);
    const { subjectId } = req.query;

    const where = {
      status: "active",
      OR: [{ classId: { in: classIds } }, { classId: null }],
    };
    if (subjectId) where.subjectId = String(subjectId);

    const assignments = await prisma.assignment.findMany({
      where,
      include: assignmentInclude,
      orderBy: { createdAt: "desc" },
    });

    const examIds = assignments.map((a) => a.examId);
    const attempts =
      examIds.length > 0
        ? await prisma.examAttempt.findMany({
            where: {
              studentId: req.user.id,
              examId: { in: examIds },
            },
            include: { result: true },
            orderBy: { createdAt: "desc" },
          })
        : [];

    const attemptByExam = new Map();
    for (const att of attempts) {
      if (!attemptByExam.has(att.examId)) {
        attemptByExam.set(att.examId, att);
      }
    }

    const enriched = assignments.map((a) => {
      const att = attemptByExam.get(a.examId) || null;
      return {
        ...a,
        attemptStatus: att ? att.status : "not_started",
        latestAttemptId: att ? att.id : null,
        latestResult: att?.result || null,
      };
    });

    res.json({
      success: true,
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/assignments/:id
router.get("/:id", async (req, res, next) => {
  try {
    const assignment = await prisma.assignment.findUnique({
      where: { id: req.params.id },
      include: assignmentInclude,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài được giao.",
      });
    }

    res.json({
      success: true,
      data: assignment,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/assignments
router.post("/", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const { examId, subjectId, classId, title, startTime, endTime, duration, status } =
      req.body || {};

    if (!examId) {
      return res.status(400).json({
        success: false,
        message: "Chưa chọn đề kiểm tra.",
      });
    }

    const exam = await prisma.exam.findUnique({
      where: { id: String(examId) },
      include: { subject: { select: { majorId: true } } },
    });
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Đề kiểm tra không tồn tại.",
      });
    }

    const examMajorId = exam.majorId || exam.subject?.majorId;
    if (!assertTeacherMajor(res, req.user, examMajorId, "giao đề thi")) {
      return;
    }

    const targetSubjectId = String(subjectId || exam.subjectId);
    const targetClassId = classId ? String(classId) : null;

    if (isTeacher(req.user) && targetClassId) {
      const targetClass = await prisma.class.findUnique({ where: { id: targetClassId } });
      if (!targetClass) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy lớp.",
        });
      }
      if (!assertTeacherMajor(res, req.user, targetClass.majorId, "giao đề cho lớp")) {
        return;
      }
    }

    if (targetClassId) {
      const duplicate = await prisma.assignment.findFirst({
        where: {
          examId: exam.id,
          classId: targetClassId,
          status: "active",
        },
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Đề này đã được giao cho lớp đã chọn.",
        });
      }
    }

    const created = await prisma.assignment.create({
      data: {
        examId: exam.id,
        subjectId: targetSubjectId,
        classId: targetClassId,
        teacherId: req.user.id,
        title: title ? String(title).trim() : exam.title,
        startTime: startTime ? new Date(startTime) : exam.startTime,
        endTime: endTime ? new Date(endTime) : exam.endTime,
        duration: duration ? Number(duration) : exam.duration,
        status: status ? String(status) : "active",
      },
      include: assignmentInclude,
    });

    // Notify students in the assigned class
    if (targetClassId) {
      const enrollments = await prisma.classStudent.findMany({
        where: { classId: targetClassId },
        select: { studentId: true },
      });
      const primaryUsers = await prisma.user.findMany({
        where: { classId: targetClassId, role: "student" },
        select: { id: true },
      });
      const studentIds = Array.from(
        new Set([
          ...enrollments.map((e) => e.studentId),
          ...primaryUsers.map((u) => u.id),
        ])
      );

      if (studentIds.length > 0) {
        await prisma.notification.createMany({
          data: studentIds.map((sid) => ({
            title: "Bài kiểm tra mới được giao",
            message: `Bạn có bài kiểm tra mới: ${created.title || exam.title} (Mã đề: ${exam.examCode}).`,
            receiver: "student",
            receiverId: sid,
            type: "assignment",
          })),
        });
      }
    }

    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/assignments/:id
router.put("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.assignment.findUnique({
      where: { id: req.params.id },
      include: {
        exam: { include: { subject: { select: { majorId: true } } } },
        subject: { select: { majorId: true } },
        class: { select: { majorId: true } },
      },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài được giao.",
      });
    }

    const currentMajorId =
      existing.class?.majorId ||
      existing.exam?.majorId ||
      existing.exam?.subject?.majorId ||
      existing.subject?.majorId;
    if (!assertTeacherMajor(res, req.user, currentMajorId, "sửa bài giao")) {
      return;
    }

    const { title, startTime, endTime, duration, status, classId } = req.body || {};

    if (isTeacher(req.user) && classId !== undefined && classId) {
      const targetClass = await prisma.class.findUnique({ where: { id: String(classId) } });
      if (!targetClass) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy lớp.",
        });
      }
      if (!assertTeacherMajor(res, req.user, targetClass.majorId, "giao đề cho lớp")) {
        return;
      }
    }

    const updated = await prisma.assignment.update({
      where: { id: existing.id },
      data: {
        title: title !== undefined ? String(title).trim() : existing.title,
        classId: classId !== undefined ? (classId ? String(classId) : null) : existing.classId,
        startTime: startTime !== undefined ? (startTime ? new Date(startTime) : null) : existing.startTime,
        endTime: endTime !== undefined ? (endTime ? new Date(endTime) : null) : existing.endTime,
        duration: duration !== undefined ? Number(duration) : existing.duration,
        status: status !== undefined ? String(status) : existing.status,
      },
      include: assignmentInclude,
    });

    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/assignments/:id
router.delete("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.assignment.findUnique({
      where: { id: req.params.id },
      include: {
        exam: { include: { subject: { select: { majorId: true } } } },
        subject: { select: { majorId: true } },
        class: { select: { majorId: true } },
      },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài được giao.",
      });
    }

    const currentMajorId =
      existing.class?.majorId ||
      existing.exam?.majorId ||
      existing.exam?.subject?.majorId ||
      existing.subject?.majorId;
    if (!assertTeacherMajor(res, req.user, currentMajorId, "xóa bài giao")) {
      return;
    }

    await prisma.assignment.delete({ where: { id: existing.id } });
    res.json({
      success: true,
      message: "Đã xóa bài giao.",
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
