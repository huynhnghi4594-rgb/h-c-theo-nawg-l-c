const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const { authenticate, signToken } = require("../middleware/auth");
const { toUserDTO } = require("../utils/dto");

const router = express.Router();

const userInclude = {
  faculty: true,
  major: true,
  primaryClass: true,
};

router.post("/login", async (req, res, next) => {
  try {
    const rawCode = String(req.body?.code || req.body?.username || "").trim();
    const password = String(req.body?.password || "");
    const role = req.body?.role ? String(req.body.role).trim() : null;

    if (!rawCode || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ mã tài khoản và mật khẩu.",
      });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { code: { equals: rawCode, mode: "insensitive" } },
          { username: { equals: rawCode, mode: "insensitive" } },
        ],
      },
      include: userInclude,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Sai mã tài khoản, mật khẩu hoặc loại tài khoản.",
      });
    }

    if (role && user.role !== role) {
      return res.status(401).json({
        success: false,
        message: "Sai mã tài khoản, mật khẩu hoặc loại tài khoản.",
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Sai mã tài khoản, mật khẩu hoặc loại tài khoản.",
      });
    }

    if (user.status === "locked") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản của bạn đang bị khóa.",
      });
    }

    const token = signToken(user);
    return res.json({
      success: true,
      token,
      user: toUserDTO(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/register", async (req, res, next) => {
  try {
    const body = req.body || {};
    const role = String(body.role || "student").trim();

    if (role !== "teacher" && role !== "student") {
      return res.status(400).json({
        success: false,
        message: "Loại tài khoản không được phép đăng ký.",
      });
    }

    const code = String(
      body.code || body.studentCode || body.teacherCode || body.username || ""
    ).trim();
    const username = String(body.username || code).trim();
    const password = String(body.password || "");
    const fullName = String(body.fullName || body.fullname || body.name || "").trim();

    if (!code || !password || !fullName) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu phải có ít nhất 6 ký tự.",
      });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { code: { equals: code, mode: "insensitive" } },
          { username: { equals: username, mode: "insensitive" } },
        ],
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Mã tài khoản đã tồn tại.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let resolvedFacultyId = body.facultyId ? String(body.facultyId).trim() : null;
    if (resolvedFacultyId) {
      const fac = await prisma.faculty.findUnique({ where: { id: resolvedFacultyId } });
      if (!fac) resolvedFacultyId = null;
    }

    let resolvedMajorId = body.majorId ? String(body.majorId).trim() : null;
    if (resolvedMajorId) {
      const maj = await prisma.major.findUnique({ where: { id: resolvedMajorId } });
      if (!maj) resolvedMajorId = null;
    }

    let resolvedClassId = body.classId ? String(body.classId).trim() : null;
    if (resolvedClassId) {
      const cls = await prisma.class.findUnique({ where: { id: resolvedClassId } });
      if (!cls) resolvedClassId = null;
    }

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          code,
          username,
          passwordHash,
          fullName,
          email: body.email ? String(body.email).trim() : null,
          phone: body.phone ? String(body.phone).trim() : null,
          role,
          status: "active",
          facultyId: resolvedFacultyId,
          majorId: resolvedMajorId,
          classId: resolvedClassId,
        },
        include: userInclude,
      });

      if (role === "student" && resolvedClassId) {
        await tx.classStudent.upsert({
          where: {
            classId_studentId: {
              classId: resolvedClassId,
              studentId: user.id,
            },
          },
          update: {},
          create: {
            classId: resolvedClassId,
            studentId: user.id,
          },
        });
      }

      return user;
    });

    const token = signToken(createdUser);
    return res.status(201).json({
      success: true,
      token,
      user: toUserDTO(createdUser),
      message: "Tạo tài khoản thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/me", authenticate, (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
});

router.post("/change-password", authenticate, async (req, res, next) => {
  try {
    const oldPassword = String(req.body?.oldPassword || "");
    const newPassword = String(req.body?.newPassword || "");

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Tài khoản không tồn tại.",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu cũ không đúng.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return res.json({
      success: true,
      message: "Đổi mật khẩu thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
