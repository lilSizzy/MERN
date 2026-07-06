import mongoose from "mongoose";

const SachSchema = new mongoose.Schema({
  MaND: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  Tensach: { type: String, required: true },
  TacGia: { type: String, required: true },
  NhaXB: { type: String },
  NamXB: { type: Number },
  MoTa: { type: String },
  TinhTrang: { type: String, required: true }, // e.g., "Mới 99%", "Hơi cũ", "Cũ"
  TheLoai: { type: String, required: true }, // e.g., "Văn học", "Kinh tế", "Khoa học - Công nghệ", "Kỹ năng sống", "Khác"
  HinhAnh: { type: String, default: "" }, // Book cover image URL
  TrangThai: { type: String, default: "Sẵn sàng" }, // "Sẵn sàng", "Đã trao đổi"
  NgayDang: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Sach', SachSchema);
