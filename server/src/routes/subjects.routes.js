const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { isTeacher, assertTeacherMajor } = require("../utils/teacherScope");

const router = express.Router();

const subjectInclude = {
  faculty: true,
  major: true,
  teacher: {
    select: {
      id: true,
      code: true,
      username: true,
      fullName: true,
    },
  },
  subjectAssignments: {
    include: {
      class: {
        select: {
          id: true,
          classCode: true,
          className: true,
        },
      },
    },
  },
};

function toSubjectDTO(subject) {
  if (!subject) return null;
  return {
    id: subject.id,
    code: subject.code || "",
    subjectCode: subject.code || "",
    name: subject.name,
    subjectName: subject.name,
    description: subject.description || "",
    image: subject.image || null,
    credits: subject.credits,
    facultyId: subject.facultyId || "",
    facultyName: subject.faculty?.name || "",
    majorId: subject.majorId || "",
    majorName: subject.major?.name || "",
    teacherId: subject.teacherId || "",
    teacherName: subject.teacher?.fullName || "",
    status: subject.status || "active",
    assignments: Array.isArray(subject.subjectAssignments)
      ? subject.subjectAssignments.map((sa) => ({
          id: sa.id,
          subjectId: sa.subjectId,
          classId: sa.classId,
          classCode: sa.class?.classCode || "",
          className: sa.class?.className || "",
          teacherId: sa.teacherId || "",
          createdAt: sa.createdAt,
        }))
      : [],
    createdAt: subject.createdAt,
    updatedAt: subject.updatedAt,
  };
}

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const { facultyId, majorId, teacherId, status, search } = req.query;
    const where = {};

    if (facultyId) where.facultyId = String(facultyId);
    if (majorId) where.majorId = String(majorId);
    if (teacherId) where.teacherId = String(teacherId);
    if (status) where.status = String(status);
    if (search) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { code: { contains: q, mode: "insensitive" } },
      ];
    }

    const subjects = await prisma.subject.findMany({
      where,
      include: subjectInclude,
      orderBy: { createdAt: "desc" },
    });

    const data = subjects.map(toSubjectDTO);
    return res.json({
      success: true,
      data,
      total: data.length,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/assignments", async (req, res, next) => {
  try {
    const { subjectId, classId, teacherId } = req.query;
    const where = {};
    if (subjectId) where.subjectId = String(subjectId);
    if (classId) where.classId = String(classId);
    if (teacherId) where.teacherId = String(teacherId);

    const assignments = await prisma.subjectAssignment.findMany({
      where,
      include: {
        subject: { select: { id: true, code: true, name: true } },
        class: { select: { id: true, classCode: true, className: true } },
        teacher: { select: { id: true, code: true, fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = assignments.map((a) => ({
      id: a.id,
      subjectId: a.subjectId,
      subjectCode: a.subject?.code || "",
      subjectName: a.subject?.name || "",
      classId: a.classId,
      classCode: a.class?.classCode || "",
      className: a.class?.className || "",
      teacherId: a.teacherId || "",
      teacherName: a.teacher?.fullName || "",
      createdAt: a.createdAt,
    }));

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/assignments", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const subjectId = String(req.body?.subjectId || "").trim();
    const classId = String(req.body?.classId || "").trim();
    const teacherId = req.body?.teacherId
      ? String(req.body.teacherId).trim()
      : req.user.role === "teacher"
        ? req.user.id
        : null;

    if (!subjectId || !classId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu môn học hoặc lớp để phân công.",
      });
    }

    if (isTeacher(req.user)) {
      const [subject, cls] = await Promise.all([
        prisma.subject.findUnique({ where: { id: subjectId } }),
        prisma.class.findUnique({ where: { id: classId } }),
      ]);
      if (!subject || !cls) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy môn học hoặc lớp.",
        });
      }
      if (!assertTeacherMajor(res, req.user, subject.majorId, "phân công môn học")) {
        return;
      }
      if (!assertTeacherMajor(res, req.user, cls.majorId, "phân công cho lớp")) {
        return;
      }
    }

    const assignment = await prisma.subjectAssignment.upsert({
      where: {
        subjectId_classId: { subjectId, classId },
      },
      update: { teacherId },
      create: { subjectId, classId, teacherId },
      include: {
        subject: { select: { id: true, code: true, name: true } },
        class: { select: { id: true, classCode: true, className: true } },
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        id: assignment.id,
        subjectId: assignment.subjectId,
        classId: assignment.classId,
        classCode: assignment.class?.classCode || "",
        className: assignment.class?.className || "",
        teacherId: assignment.teacherId || "",
        createdAt: assignment.createdAt,
      },
      message: "Đã phân công môn học cho lớp.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/assignments/:subjectId/:classId", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const { subjectId, classId } = req.params;
    if (isTeacher(req.user)) {
      const [subject, cls] = await Promise.all([
        prisma.subject.findUnique({ where: { id: subjectId } }),
        prisma.class.findUnique({ where: { id: classId } }),
      ]);
      if (subject && !assertTeacherMajor(res, req.user, subject.majorId, "hủy phân công môn học")) {
        return;
      }
      if (cls && !assertTeacherMajor(res, req.user, cls.majorId, "hủy phân công cho lớp")) {
        return;
      }
    }

    await prisma.subjectAssignment.deleteMany({
      where: { subjectId, classId },
    });

    return res.json({
      success: true,
      message: "Đã hủy phân công môn học cho lớp.",
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const subject = await prisma.subject.findUnique({
      where: { id: req.params.id },
      include: subjectInclude,
    });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học.",
      });
    }

    return res.json({
      success: true,
      data: toSubjectDTO(subject),
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const body = req.body || {};
    const name = String(body.subjectName || body.name || "").trim();
    const code = String(body.subjectCode || body.code || "").trim().toUpperCase();

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ mã môn học và tên môn học.",
      });
    }

    const dupCode = await prisma.subject.findFirst({
      where: { code: { equals: code, mode: "insensitive" } },
    });
    if (dupCode) {
      return res.status(409).json({
        success: false,
        message: "Mã môn học đã tồn tại.",
      });
    }

    const dupName = await prisma.subject.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (dupName) {
      return res.status(409).json({
        success: false,
        message: "Tên môn học đã tồn tại.",
      });
    }

    const targetMajorId = isTeacher(req.user)
      ? body.majorId || req.user.majorId
      : body.majorId || null;
    if (!assertTeacherMajor(res, req.user, targetMajorId, "tạo môn học")) {
      return;
    }

    const created = await prisma.subject.create({
      data: {
        code,
        name,
        description: body.description ? String(body.description).trim() : "",
        image: body.image || null,
        credits: body.credits !== undefined ? Number(body.credits) : 3,
        facultyId: body.facultyId || (isTeacher(req.user) ? req.user.facultyId || null : null),
        majorId: isTeacher(req.user) ? req.user.majorId : targetMajorId,
        teacherId: body.teacherId || (req.user.role === "teacher" ? req.user.id : null),
        status: body.status || "active",
      },
      include: subjectInclude,
    });

    return res.status(201).json({
      success: true,
      data: toSubjectDTO(created),
      message: "Thêm môn học thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const existing = await prisma.subject.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.majorId, "sửa môn học")) {
      return;
    }
    if (body.majorId !== undefined) {
      if (!assertTeacherMajor(res, req.user, body.majorId, "chuyển môn học")) {
        return;
      }
    }

    const updateData = {};
    if (body.subjectName !== undefined || body.name !== undefined) {
      updateData.name = String(body.subjectName || body.name || "").trim();
    }
    if (body.subjectCode !== undefined || body.code !== undefined) {
      updateData.code = String(body.subjectCode || body.code || "").trim().toUpperCase();
    }
    if (body.description !== undefined) updateData.description = String(body.description || "").trim();
    if (body.image !== undefined) updateData.image = body.image || null;
    if (body.credits !== undefined) updateData.credits = Number(body.credits);
    if (body.facultyId !== undefined) updateData.facultyId = body.facultyId || null;
    if (body.majorId !== undefined) updateData.majorId = body.majorId || null;
    if (body.teacherId !== undefined) updateData.teacherId = body.teacherId || null;
    if (body.status !== undefined) updateData.status = String(body.status);

    const updated = await prisma.subject.update({
      where: { id },
      data: updateData,
      include: subjectInclude,
    });

    return res.json({
      success: true,
      data: toSubjectDTO(updated),
      message: "Cập nhật môn học thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.subject.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học.",
      });
    }
    if (!assertTeacherMajor(res, req.user, existing.majorId, "xóa môn học")) {
      return;
    }

    await prisma.subject.delete({
      where: { id: req.params.id },
    });

    return res.json({
      success: true,
      message: "Xóa môn học thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
