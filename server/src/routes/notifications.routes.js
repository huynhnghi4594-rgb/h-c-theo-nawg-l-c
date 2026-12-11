const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

function buildScopeWhere(user, query = {}) {
  const where = {};

  if (query.type) where.type = String(query.type);
  if (query.isRead !== undefined) {
    where.isRead = query.isRead === "true" || query.isRead === true;
  }
  if (query.search) {
    const q = String(query.search).trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
    ];
  }

  if (user.role === "superadmin") {
    if (query.receiver) where.receiver = String(query.receiver);
    if (query.receiverId) where.receiverId = String(query.receiverId);
    return where;
  }

  const audienceOr = [
    { receiver: "all" },
    { receiverId: user.id },
    { receiver: user.role, receiverId: null },
  ];

  if (where.OR) {
    return {
      AND: [{ OR: where.OR }, { OR: audienceOr }],
      ...(where.type ? { type: where.type } : {}),
      ...(where.isRead !== undefined ? { isRead: where.isRead } : {}),
    };
  }

  where.OR = audienceOr;
  return where;
}

router.get("/", async (req, res, next) => {
  try {
    const where = buildScopeWhere(req.user, req.query);
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return res.json({
      success: true,
      data: notifications,
      total: notifications.length,
      unreadCount,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/unread-count", async (req, res, next) => {
  try {
    const where = buildScopeWhere(req.user, { isRead: false });
    const count = await prisma.notification.count({ where });

    return res.json({
      success: true,
      count,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireRole("teacher", "superadmin"), async (req, res, next) => {
  try {
    const body = req.body || {};
    const title = String(body.title || "Thông báo").trim();
    const message = String(body.message || "").trim();

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Nội dung thông báo không được để trống.",
      });
    }

    const notification = await prisma.notification.create({
      data: {
        title,
        message,
        receiver: String(body.receiver || "all"),
        receiverId: body.receiverId ? String(body.receiverId) : null,
        type: String(body.type || "system"),
        isRead: false,
      },
    });

    return res.status(201).json({
      success: true,
      data: notification,
    });
  } catch (err) {
    return next(err);
  }
});

async function handleMarkAllRead(req, res, next) {
  try {
    const where = buildScopeWhere(req.user, { isRead: false });
    await prisma.notification.updateMany({
      where,
      data: { isRead: true },
    });

    return res.json({
      success: true,
      message: "Đã đánh dấu tất cả thông báo là đã đọc.",
    });
  } catch (err) {
    return next(err);
  }
}

router.patch("/read-all", handleMarkAllRead);
router.post("/read-all", handleMarkAllRead);

router.patch("/:id/read", async (req, res, next) => {
  try {
    const updated = await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });

    return res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id/unread", async (req, res, next) => {
  try {
    const updated = await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: false },
    });

    return res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const existing = await prisma.notification.findUnique({
      where: { id: req.params.id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy thông báo.",
      });
    }

    if (
      req.user.role !== "superadmin" &&
      req.user.role !== "teacher" &&
      existing.receiverId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền xóa thông báo này.",
      });
    }

    await prisma.notification.delete({
      where: { id: req.params.id },
    });

    return res.json({
      success: true,
      message: "Đã xóa thông báo.",
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
