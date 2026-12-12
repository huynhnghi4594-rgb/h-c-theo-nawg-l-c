function isTeacher(user) {
  return String(user?.role || "").trim().toLowerCase() === "teacher";
}

function getTeacherMajorError(user, targetMajorId, actionLabel = "thực hiện thao tác này") {
  if (!isTeacher(user)) {
    return null;
  }

  if (!user?.majorId) {
    return "Tài khoản giảng viên chưa được phân công ngành. Vui lòng liên hệ quản trị viên.";
  }

  if (!targetMajorId) {
    return "Vui lòng chọn ngành thuộc phạm vi phụ trách của bạn.";
  }

  if (String(targetMajorId) !== String(user.majorId)) {
    return `Giảng viên không được phép ${actionLabel} bên ngành khác.`;
  }

  return null;
}

function assertTeacherMajor(res, user, targetMajorId, actionLabel) {
  const message = getTeacherMajorError(user, targetMajorId, actionLabel);
  if (message) {
    res.status(403).json({
      success: false,
      message,
    });
    return false;
  }
  return true;
}

module.exports = {
  isTeacher,
  getTeacherMajorError,
  assertTeacherMajor,
};
