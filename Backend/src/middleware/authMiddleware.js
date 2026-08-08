import jwt from "jsonwebtoken";
import NguoiDung from "../Models/NguoiDung.js";

const JWT_SECRET = process.env.JWT_SECRET || "default_super_secret_key_123456";

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Get user from the token, omit password field
      req.user = await NguoiDung.findById(decoded.id).select("-MatKhau");

      if (!req.user) {
        return res.status(401).json({ message: "Không tìm thấy người dùng này" });
      }

      next();
    } catch (error) {
      console.error("Auth middleware error:", error);
      return res.status(401).json({ message: "Không được phép truy cập, token không hợp lệ" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Không được phép truy cập, thiếu token" });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user?.VaiTro !== "Admin") {
    return res.status(403).json({ message: "Bạn không có quyền quản trị" });
  }
  next();
};
