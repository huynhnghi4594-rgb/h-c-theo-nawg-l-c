/**
 * ============================================================
 * users.js
 * ------------------------------------------------------------
 * Tài khoản mặc định của hệ thống.
 *
 * Chỉ chứa Super Admin.
 *
 * Sinh viên và Giảng viên:
 * - Đăng ký trong ứng dụng
 * - Lưu bằng AsyncStorage
 * ============================================================
 */

const users = [
  {
    id: "SA001",
    code: "ADMIN001",
    username: "ADMIN001",
    password: "123456",
    role: "superadmin",
    status: "active",
  },
];

export default users;

