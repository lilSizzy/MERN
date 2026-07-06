import mongoose from "mongoose";

const DanhGiaSchema = new mongoose.Schema({
  MaYeuCau: { type: mongoose.Schema.Types.ObjectId, ref: 'Yeu_cau_trao_doi', required: true },
  MaNguoiDanhGia: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  Diem: { type: Number, required: true, min: 1, max: 5 },
  NhanXet: { type: String }
}, { timestamps: true });

export default mongoose.model('Danh_Gia', DanhGiaSchema);
