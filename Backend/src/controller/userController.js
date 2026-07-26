import Nguoi_dung from '../Models/NguoiDung.js';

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

export async function updateProfile(req, res) {
    try {
        const { HoTen, SDT, Diachi } = req.body;

        if (!HoTen?.trim()) {
            return res.status(400).json({ message: "Vui lòng nhập họ tên" });
        }

        const user = await Nguoi_dung.findByIdAndUpdate(
            req.user._id,
            {
                HoTen: HoTen.trim(),
                SDT: SDT || "",
                Diachi: Diachi || "",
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
