import mongoose from "mongoose";

const TinNhanSchema = new mongoose.Schema({
  MaYeuCau: { type: mongoose.Schema.Types.ObjectId, ref: 'Yeu_cau_trao_doi', required: true }, // Chat inside a specific Swap Request
  NguoiGui: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  NoiDung: { type: String, required: true },
  ThoiGianGui: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Tin_Nhan', TinNhanSchema);
