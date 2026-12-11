const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const where = {};
    if (status) where.status = String(status);
    if (search) {
      where.name = { contains: String(search).trim(), mode: "insensitive" };
    }

    const faculties = await prisma.faculty.findMany({
      where,
      include: {
        majors: {
          orderBy: { name: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });

    return res.json({
      success: true,
      data: faculties,
      total: faculties.length,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const faculty = await prisma.faculty.findUnique({
      where: { id: req.params.id },
      include: {
        majors: {
          orderBy: { name: "asc" },
        },
      },
    });

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khoa.",
      });
    }

    return res.json({
      success: true,
      data: faculty,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/", authenticate, requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Tên khoa không được để trống.",
      });
    }

    const existing = await prisma.faculty.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Tên khoa đã tồn tại.",
      });
    }

    const id = String(req.body?.id || `FAC_${Date.now()}`).trim();
    const code = req.body?.code ? String(req.body.code).trim() : id;

    const faculty = await prisma.faculty.create({
      data: {
        id,
        code,
        name,
        description: req.body?.description ? String(req.body.description).trim() : null,
        status: req.body?.status || "active",
      },
      include: { majors: true },
    });

    return res.status(201).json({
      success: true,
      data: faculty,
      message: "Thêm khoa thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", authenticate, requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const name = String(req.body?.name || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Tên khoa không được để trống.",
      });
    }

    const duplicate = await prisma.faculty.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        NOT: { id },
      },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Tên khoa đã tồn tại.",
      });
    }

    const updateData = { name };
    if (req.body?.code !== undefined) updateData.code = req.body.code ? String(req.body.code).trim() : null;
    if (req.body?.description !== undefined) updateData.description = req.body.description ? String(req.body.description).trim() : null;
    if (req.body?.status !== undefined) updateData.status = String(req.body.status);

    const faculty = await prisma.faculty.update({
      where: { id },
      data: updateData,
      include: { majors: true },
    });

    return res.json({
      success: true,
      data: faculty,
      message: "Cập nhật khoa thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", authenticate, requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    await prisma.faculty.delete({
      where: { id: req.params.id },
    });

    return res.json({
      success: true,
      message: "Xóa khoa thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id/majors", async (req, res, next) => {
  try {
    const majors = await prisma.major.findMany({
      where: { facultyId: req.params.id },
      orderBy: { name: "asc" },
    });

    return res.json({
      success: true,
      data: majors,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/:id/majors", authenticate, requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const facultyId = req.params.id;
    const name = String(req.body?.name || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Tên ngành không được để trống.",
      });
    }

    const faculty = await prisma.faculty.findUnique({ where: { id: facultyId } });
    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khoa.",
      });
    }

    const duplicate = await prisma.major.findFirst({
      where: {
        facultyId,
        name: { equals: name, mode: "insensitive" },
      },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Tên ngành đã tồn tại trong khoa này.",
      });
    }

    const id = String(req.body?.id || `MAJOR_${Date.now()}`).trim();
    const major = await prisma.major.create({
      data: {
        id,
        code: req.body?.code ? String(req.body.code).trim() : id,
        name,
        facultyId,
        description: req.body?.description ? String(req.body.description).trim() : null,
        status: req.body?.status || "active",
      },
    });

    return res.status(201).json({
      success: true,
      data: major,
      message: "Thêm ngành thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.put("/:id/majors/:majorId", authenticate, requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    const { id: facultyId, majorId } = req.params;
    const name = String(req.body?.name || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Tên ngành không được để trống.",
      });
    }

    const duplicate = await prisma.major.findFirst({
      where: {
        facultyId,
        name: { equals: name, mode: "insensitive" },
        NOT: { id: majorId },
      },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Tên ngành đã tồn tại.",
      });
    }

    const updateData = { name };
    if (req.body?.code !== undefined) updateData.code = req.body.code ? String(req.body.code).trim() : null;
    if (req.body?.description !== undefined) updateData.description = req.body.description ? String(req.body.description).trim() : null;
    if (req.body?.status !== undefined) updateData.status = String(req.body.status);

    const major = await prisma.major.update({
      where: { id: majorId },
      data: updateData,
    });

    return res.json({
      success: true,
      data: major,
      message: "Cập nhật ngành thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id/majors/:majorId", authenticate, requireRole("superadmin", "teacher"), async (req, res, next) => {
  try {
    await prisma.major.delete({
      where: { id: req.params.majorId },
    });

    return res.json({
      success: true,
      message: "Xóa ngành thành công.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
