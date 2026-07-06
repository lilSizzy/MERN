import mongoose from "mongoose";

const NguoiDungSchema = new mongoose.Schema({
  HoTen: { type: String, required: true },
  Email: { type: String, required: true, unique: true },
  MatKhau: { type: String, required: true },
  SDT: { type: String },
  Diachi: { type: String },
  NgayDangKy: { type: Date, default: Date.now },
  TrangThai: { type: String, default: "Hoạt động" }
}, { timestamps: true });

export default mongoose.model('Nguoi_dung', NguoiDungSchema);