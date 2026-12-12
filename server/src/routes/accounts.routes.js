const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");
const { toUserDTO } = require("../utils/dto");
const { isTeacher, assertTeacherMajor } = require("../utils/teacherScope");

const router = express.Router();

const userInclude = {
  faculty: true,
  major: true,
  primaryClass: true,
};

router.use(authenticate);

router.get("/", requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const { role, status, facultyId, majorId, classId, search, keyword } = req.query;
    const q = String(search || keyword || "").trim();

    const where = {};
    if (role) where.role = String(role);
    if (status) where.status = String(status);
    if (facultyId) where.facultyId = String(facultyId);
    if (majorId) where.majorId = String(majorId);
    if (classId) where.classId = String(classId);

    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { username: { contains: q, mode: "insensitive" } },
        { code: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: userInclude,
      orderBy: { createdAt: "desc" },
    });

    const data = users.map(toUserDTO);
    return res.json({
      success: true,
      data,
      total: data.length,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (
      req.user.role !== "superadmin" &&
      req.user.role !== "teacher" &&
      req.user.id !== id
    ) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền xem tài khoản này.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: userInclude,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    return res.json({
      success: true,
      data: toUserDTO(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireRole("superadmin"), async (req, res, next) => {
  try {
    const body = req.body || {};
    const role = String(body.role || "student").trim();

    if (role === "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Không thể tạo tài khoản Super Admin.",
      });
    }

    if (role !== "teacher" && role !== "student") {
      return res.status(400).json({
        success: false,
        message: "Vai trò tài khoản không hợp lệ.",
      });
    }

    if (req.user.role === "teacher" && role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Giảng viên chỉ được phép tạo tài khoản sinh viên.",
      });
    }

    const code = String(
      body.code || body.studentCode || body.teacherCode || body.username || ""
    ).trim();
    const username = String(body.username || code).trim();
    const fullName = String(body.fullName || body.fullname || body.name || "").trim();
    const password = String(body.password || "123456");

    if (!username || !fullName) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ tên đăng nhập và họ tên.",
      });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: username, mode: "insensitive" } },
          ...(code ? [{ code: { equals: code, mode: "insensitive" } }] : []),
        ],
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Mã tài khoản hoặc tên đăng nhập đã tồn tại.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const classId = body.classId ? String(body.classId).trim() : null;

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          code: code || username,
          username,
          passwordHash,
          fullName,
          email: body.email ? String(body.email).trim() : null,
          phone: body.phone ? String(body.phone).trim() : null,
          avatar: body.avatar || null,
          role,
          status: body.status === "locked" ? "locked" : "active",
          facultyId: body.facultyId || null,
          majorId: body.majorId || null,
          classId,
        },
        include: userInclude,
      });

      if (role === "student" && classId) {
        await tx.classStudent.upsert({
          where: {
            classId_studentId: {
              classId,
              studentId: user.id,
            },
          },
          update: {},
          create: {
            classId,
            studentId: user.id,
          },
        });
      }

      return user;
    });

    return res.status(201).json({
      success: true,
      data: toUserDTO(created),
      message: "Tạo tài khoản thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

async function handleUpdateAccount(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    if (existing.role === "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Không thể chỉnh sửa tài khoản Super Admin.",
      });
    }

    if (req.user.role === "teacher" && existing.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Giảng viên chỉ được phép cập nhật tài khoản sinh viên.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.majorId, "sửa thông tin sinh viên")) {
      return;
    }
    if (body.majorId !== undefined) {
      if (!assertTeacherMajor(res, req.user, body.majorId, "chuyển ngành sinh viên")) {
        return;
      }
    }
    if (isTeacher(req.user) && body.classId !== undefined && body.classId) {
      const targetClass = await prisma.class.findUnique({ where: { id: String(body.classId) } });
      if (!targetClass) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy lớp.",
        });
      }
      if (!assertTeacherMajor(res, req.user, targetClass.majorId, "chuyển sinh viên sang lớp")) {
        return;
      }
    }

    if (body.role === "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Không thể nâng quyền lên Super Admin.",
      });
    }

    const updateData = {};
    if (body.fullName !== undefined || body.fullname !== undefined || body.name !== undefined) {
      updateData.fullName = String(body.fullName || body.fullname || body.name || "").trim();
    }
    if (body.code !== undefined) updateData.code = body.code ? String(body.code).trim() : null;
    if (body.username !== undefined) updateData.username = String(body.username).trim();
    if (body.email !== undefined) updateData.email = body.email ? String(body.email).trim() : null;
    if (body.phone !== undefined) updateData.phone = body.phone ? String(body.phone).trim() : null;
    if (body.avatar !== undefined) updateData.avatar = body.avatar || null;
    if (body.status !== undefined) updateData.status = body.status === "locked" ? "locked" : "active";
    if (body.facultyId !== undefined) updateData.facultyId = body.facultyId || null;
    if (body.majorId !== undefined) updateData.majorId = body.majorId || null;
    if (body.classId !== undefined) updateData.classId = body.classId || null;
    if (body.role !== undefined && req.user.role === "superadmin") {
      if (body.role === "teacher" || body.role === "student") {
        updateData.role = body.role;
      }
    }
    if (body.password) {
      updateData.passwordHash = await bcrypt.hash(String(body.password), 10);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: updateData,
        include: userInclude,
      });

      if (body.classId && user.role === "student") {
        await tx.classStudent.upsert({
          where: {
            classId_studentId: {
              classId: String(body.classId),
              studentId: user.id,
            },
          },
          update: {},
          create: {
            classId: String(body.classId),
            studentId: user.id,
          },
        });
      }

      return user;
    });

    return res.json({
      success: true,
      data: toUserDTO(updated),
      message: "Cập nhật tài khoản thành công.",
    });
  } catch (err) {
    return next(err);
  }
}

router.put("/:id", requireRole("superadmin", "teacher"), handleUpdateAccount);
router.patch("/:id", requireRole("superadmin", "teacher"), handleUpdateAccount);

router.patch("/:id/status", requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.user.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    if (existing.role === "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Không thể khóa tài khoản Super Admin.",
      });
    }

    if (req.user.role === "teacher" && existing.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Giảng viên chỉ được phép khóa/mở khóa tài khoản sinh viên.",
      });
    }

    if (!assertTeacherMajor(res, req.user, existing.majorId, "cập nhật trạng thái sinh viên")) {
      return;
    }

    const nextStatus =
      req.body?.status === "locked" || req.body?.status === "active"
        ? req.body.status
        : existing.status === "locked"
          ? "active"
          : "locked";

    const updated = await prisma.user.update({
      where: { id },
      data: { status: nextStatus },
      include: userInclude,
    });

    return res.json({
      success: true,
      data: toUserDTO(updated),
      message: nextStatus === "locked" ? "Đã khóa tài khoản." : "Đã mở khóa tài khoản.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.user.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    if (existing.role === "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Không thể xóa tài khoản Super Admin.",
      });
    }

    if (req.user.role === "teacher" && existing.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Giảng viên chỉ được phép xóa tài khoản sinh viên.",
      });
    }

    await prisma.user.delete({ where: { id } });

    return res.json({
      success: true,
      message: "Xóa tài khoản thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
