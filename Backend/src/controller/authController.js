import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import NguoiDung from "../Models/NguoiDung.js";

const JWT_SECRET = process.env.JWT_SECRET || "default_super_secret_key_123456";

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { HoTen, Email, MatKhau, SDT, Diachi } = req.body;

    if (!HoTen || !Email || !MatKhau) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin bắt buộc" });
    }

    // Check if user already exists
    const userExists = await NguoiDung.findOne({ Email });
    if (userExists) {
      return res.status(400).json({ message: "Email này đã được sử dụng" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(MatKhau, salt);

    // Create user
    const user = await NguoiDung.create({
      HoTen,
      Email,
      MatKhau: hashedPassword,
      SDT: SDT || "",
      Diachi: Diachi || "",
      TrangThai: "Hoạt động",
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        HoTen: user.HoTen,
        Email: user.Email,
        SDT: user.SDT,
        Diachi: user.Diachi,
        VaiTro: user.VaiTro,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "Dữ liệu người dùng không hợp lệ" });
    }
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi đăng ký tài khoản" });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { Email, MatKhau } = req.body;

    if (!Email || !MatKhau) {
      return res.status(400).json({ message: "Vui lòng điền Email và Mật khẩu" });
    }

    // Check for user email
    const user = await NguoiDung.findOne({ Email });

    if (user && (await bcrypt.compare(MatKhau, user.MatKhau))) {
      if (user.TrangThai === "Khóa") {
        return res.status(403).json({ message: "Tài khoản của bạn đã bị khóa" });
      }

      res.status(200).json({
        _id: user._id,
        HoTen: user.HoTen,
        Email: user.Email,
        SDT: user.SDT,
        Diachi: user.Diachi,
        VaiTro: user.VaiTro,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Email hoặc mật khẩu không chính xác" });
    }
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi đăng nhập" });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    console.error("Error getting profile:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi lấy thông tin cá nhân" });
  }
};
