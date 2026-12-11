const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");
const { toUserDTO } = require("../utils/dto");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return secret;
};

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      username: user.username,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Thiếu token xác thực.",
      });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        faculty: true,
        major: true,
        primaryClass: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Tài khoản không tồn tại.",
      });
    }

    if (user.status === "locked") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản đã bị khóa.",
      });
    }

    req.user = toUserDTO(user);
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Token không hợp lệ hoặc đã hết hạn.",
      });
    }
    return next(err);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Chưa xác thực người dùng.",
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền thực hiện thao tác này.",
      });
    }
    return next();
  };
}

function requirePermission(permissionKey) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Chưa xác thực người dùng.",
        });
      }

      const rolePerm = await prisma.rolePermission.findUnique({
        where: { role: req.user.role },
      });

      const perms =
        rolePerm && typeof rolePerm.permissions === "object" && rolePerm.permissions !== null
          ? rolePerm.permissions
          : {};

      if (!perms[permissionKey]) {
        return res.status(403).json({
          success: false,
          message: `Không có quyền: ${permissionKey}.`,
        });
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  authenticate,
  requireRole,
  requirePermission,
  signToken,
};
