const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toClassDTO, toUserDTO } = require("../utils/dto");
const { isTeacher, assertTeacherMajor } = require("../utils/teacherScope");

const router = express.Router();

const classInclude = {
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
  students: {
    select: {
      studentId: true,
    },
  },
};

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
        { classCode: { contains: q, mode: "insensitive" } },
        { className: { contains: q, mode: "insensitive" } },
      ];
    }

    const classes = await prisma.class.findMany({
      where,
      include: classInclude,
      orderBy: { className: "asc" },
    });

    const data = classes.map(toClassDTO);
    return res.json({
      success: true,
      data,
      total: data.length,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/available", async (req, res, next) => {
  try {
    const { facultyId, majorId } = req.query;
    const where = { status: { not: "inactive" } };
    if (facultyId) where.facultyId = String(facultyId);
    if (majorId) where.majorId = String(majorId);

    const classes = await prisma.class.findMany({
      where,
      include: classInclude,
      orderBy: { className: "asc" },
    });

    return res.json({
      success: true,
      data: classes.map(toClassDTO),
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const cls = await prisma.class.findUnique({
      where: { id: req.params.id },
      include: {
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
        students: {
          include: {
            student: {
              include: {
                faculty: true,
                major: true,
                primaryClass: true,
              },
            },
          },
        },
      },
    });

    if (!cls) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lớp.",
      });
    }

    const dto = toClassDTO(cls);
    dto.students = cls.students.map((cs) => toUserDTO(cs.student));

    return res.json({
      success: true,
      data: dto,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/", authenticate, requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const body = req.body || {};
    const classCode = String(body.classCode || "").trim();
    const className = String(body.className || "").trim();

    if (!classCode || !className) {
      return res.status(400).json({
        success: false,
        message: "Mã lớp và tên lớp không được để trống.",
      });
    }

    const existing = await prisma.class.findFirst({
      where: { classCode: { equals: classCode, mode: "insensitive" } },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Mã lớp đã tồn tại.",
      });
    }

    const targetMajorId = isTeacher(req.user)
      ? body.majorId || req.user.majorId
      : body.majorId || null;
    if (!assertTeacherMajor(res, req.user, targetMajorId, "tạo lớp")) {
      return;
    }

    const created = await prisma.class.create({
      data: {
        classCode,
        className,
        facultyId: body.facultyId || (isTeacher(req.user) ? req.user.facultyId || null : null),
        majorId: isTeacher(req.user) ? req.user.majorId : targetMajorId,
        teacherId: body.teacherId || (req.user.role === "teacher" ? req.user.id : null),
        description: body.description ? String(body.description).trim() : "",
        status: body.status || "active",
      },
      include: classInclude,
    });

    return res.status(201).json({
      success: true,
      data: toClassDTO(created),
      message: "Tạo lớp thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", authenticate, requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const existing = await prisma.class.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lớp.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.majorId, "sửa thông tin lớp")) {
      return;
    }
    if (body.majorId !== undefined) {
      if (!assertTeacherMajor(res, req.user, body.majorId, "chuyển lớp")) {
        return;
      }
    }

    const updateData = {};
    if (body.classCode !== undefined) updateData.classCode = String(body.classCode).trim();
    if (body.className !== undefined) updateData.className = String(body.className).trim();
    if (body.facultyId !== undefined) updateData.facultyId = body.facultyId || null;
    if (body.majorId !== undefined) updateData.majorId = body.majorId || null;
    if (body.teacherId !== undefined) updateData.teacherId = body.teacherId || null;
    if (body.description !== undefined) updateData.description = String(body.description || "").trim();
    if (body.status !== undefined) updateData.status = String(body.status);

    const updated = await prisma.class.update({
      where: { id },
      data: updateData,
      include: classInclude,
    });

    return res.json({
      success: true,
      data: toClassDTO(updated),
      message: "Cập nhật lớp thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", authenticate, requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const existing = await prisma.class.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lớp.",
      });
    }
    if (!assertTeacherMajor(res, req.user, existing.majorId, "xóa lớp")) {
      return;
    }

    await prisma.class.delete({
      where: { id: req.params.id },
    });

    return res.json({
      success: true,
      message: "Xóa lớp thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/:id/students", authenticate, requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const classId = req.params.id;
    const studentId = String(req.body?.studentId || "").trim();

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu studentId.",
      });
    }

    const cls = await prisma.class.findUnique({ where: { id: classId } });
    if (!cls) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lớp.",
      });
    }

    if (!assertTeacherMajor(res, req.user, cls.majorId, "thêm sinh viên vào lớp")) {
      return;
    }
    if (isTeacher(req.user)) {
      const targetStudent = await prisma.user.findUnique({ where: { id: studentId } });
      if (!targetStudent) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy sinh viên.",
        });
      }
      if (
        targetStudent.majorId &&
        !assertTeacherMajor(res, req.user, targetStudent.majorId, "thêm sinh viên")
      ) {
        return;
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.classStudent.upsert({
        where: {
          classId_studentId: { classId, studentId },
        },
        update: {},
        create: { classId, studentId },
      });

      const student = await tx.user.findUnique({ where: { id: studentId } });
      if (student && !student.classId) {
        await tx.user.update({
          where: { id: studentId },
          data: { classId },
        });
      }
    });

    const updated = await prisma.class.findUnique({
      where: { id: classId },
      include: classInclude,
    });

    return res.json({
      success: true,
      data: toClassDTO(updated),
      message: "Đã thêm sinh viên vào lớp.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id/students/:studentId", authenticate, requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const { id: classId, studentId } = req.params;

    const cls = await prisma.class.findUnique({ where: { id: classId } });
    if (!cls) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lớp.",
      });
    }
    if (!assertTeacherMajor(res, req.user, cls.majorId, "xóa sinh viên khỏi lớp")) {
      return;
    }

    await prisma.classStudent.deleteMany({
      where: { classId, studentId },
    });

    const updated = await prisma.class.findUnique({
      where: { id: classId },
      include: classInclude,
    });

    return res.json({
      success: true,
      data: updated ? toClassDTO(updated) : null,
      message: "Đã xóa sinh viên khỏi lớp.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
