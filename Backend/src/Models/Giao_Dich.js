import mongoose from "mongoose";

const GiaoDichSchema = new mongoose.Schema({
  MaYeuCau: { type: mongoose.Schema.Types.ObjectId, ref: 'Yeu_cau_trao_doi', required: true },
  NgayTao: { type: Date, default: Date.now },
  TrangThai: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Giao_Dich', GiaoDichSchema);
