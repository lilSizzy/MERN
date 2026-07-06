import mongoose from "mongoose";

const BaoCaoViPhamSchema = new mongoose.Schema({
  MNguoiBaoCao: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  MNguoiBiBaoCao: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  LyDo: { type: String, required: true },
  NgayBaoCao: { type: Date, default: Date.now },
  TrangThai: { type: String, default: "Đang xem xét" }
}, { timestamps: true });

export default mongoose.model('Bao_Cao_Vi_Pham', BaoCaoViPhamSchema);
