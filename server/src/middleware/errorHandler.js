const { ZodError } = require("zod");

function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Dữ liệu đầu vào không hợp lệ.",
      errors: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      })),
    });
  }

  if (err && err.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "Dữ liệu đã tồn tại (trùng khóa duy nhất).",
      meta: err.meta,
    });
  }

  if (err && err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Không tìm thấy bản ghi.",
    });
  }

  const status = err.statusCode || err.status || 500;
  const message = err.message || "Lỗi máy chủ nội bộ.";

  if (status >= 500) {
    console.error("[ERROR]", err);
  }

  return res.status(status).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
