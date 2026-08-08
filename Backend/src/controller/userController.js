import Nguoi_dung from '../Models/NguoiDung.js';
import bcrypt from "bcryptjs";

export async function getAllUser (req,res){
    try {
        const query = req.user ? { _id: { $ne: req.user._id } } : {};
        const user = await Nguoi_dung.find(query).select("-MatKhau").sort({createdAt: -1});
        res.status(200).json(user)
    } catch (error) {
        console.error("Error in getAllUser controller", error);
        res.status(500).json({message:"Internal server error"});
    }
}

export async function getUserDirectory(req, res) {
    try {
        const users = await Nguoi_dung.find({
            _id: { $ne: req.user._id },
            TrangThai: "Hoạt động",
        })
            .select("HoTen Email SDT Diachi")
            .sort({ HoTen: 1 });
        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching user directory", error);
        res.status(500).json({ message: "Không thể tải danh sách người dùng" });
    }
}

export async function updateProfile(req, res) {
    try {
        const { HoTen, SDT, Diachi, Email, MatKhauHienTai, MatKhauMoi } = req.body;

        if (!HoTen?.trim()) {
            return res.status(400).json({ message: "Vui lòng nhập họ tên" });
        }

        const currentUser = await Nguoi_dung.findById(req.user._id);
        if (!currentUser) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        const normalizedEmail = Email?.trim().toLowerCase() || currentUser.Email;
        const isChangingEmail = normalizedEmail !== currentUser.Email.toLowerCase();
        const isChangingPassword = Boolean(MatKhauMoi);

        if (isChangingEmail || isChangingPassword) {
            if (!MatKhauHienTai || !(await bcrypt.compare(MatKhauHienTai, currentUser.MatKhau))) {
                return res.status(400).json({ message: "Mật khẩu hiện tại không chính xác" });
            }
            if (isChangingPassword && MatKhauMoi.length < 8) {
                return res.status(400).json({ message: "Mật khẩu mới phải có ít nhất 8 ký tự" });
            }
            if (isChangingEmail) {
                const emailExists = await Nguoi_dung.findOne({ Email: normalizedEmail, _id: { $ne: req.user._id } });
                if (emailExists) return res.status(400).json({ message: "Email này đã được sử dụng" });
            }
        }

        const user = await Nguoi_dung.findByIdAndUpdate(
            req.user._id,
            {
                HoTen: HoTen.trim(),
                SDT: SDT || "",
                Diachi: Diachi || "",
                Email: normalizedEmail,
                ...(isChangingPassword && { MatKhau: await bcrypt.hash(MatKhauMoi, 10) }),
            },
            { new: true }
        ).select("-MatKhau");

        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        res.status(200).json(user);
    } catch (error) {
        console.error("Error updating profile", error);
        res.status(500).json({ message: "Lỗi hệ thống khi cập nhật hồ sơ" });
    }
}

export async function updateUserByAdmin(req, res) {
    try {
        const { TrangThai, VaiTro } = req.body;
        const allowedStatuses = ["Hoạt động", "Khóa"];
        const allowedRoles = ["Người dùng", "Admin"];

        if (TrangThai && !allowedStatuses.includes(TrangThai)) {
            return res.status(400).json({ message: "Trạng thái không hợp lệ" });
        }
        if (VaiTro && !allowedRoles.includes(VaiTro)) {
            return res.status(400).json({ message: "Vai trò không hợp lệ" });
        }
        if (!TrangThai && !VaiTro) {
            return res.status(400).json({ message: "Không có dữ liệu cần cập nhật" });
        }
        if (req.params.id === req.user._id.toString() && TrangThai === "Khóa") {
            return res.status(400).json({ message: "Không thể khóa tài khoản của chính bạn" });
        }

        const user = await Nguoi_dung.findByIdAndUpdate(
            req.params.id,
            { ...(TrangThai && { TrangThai }), ...(VaiTro && { VaiTro }) },
            { new: true, runValidators: true }
        ).select("-MatKhau");

        if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
        res.status(200).json(user);
    } catch (error) {
        console.error("Error updating user by admin", error);
        res.status(500).json({ message: "Lỗi hệ thống khi cập nhật người dùng" });
    }
}
