import mongoose from "mongoose";

const TinNhanSchema = new mongoose.Schema({
  MaYeuCau: { type: mongoose.Schema.Types.ObjectId, ref: 'Yeu_cau_trao_doi', default: null }, // Chat inside a specific Swap Request
  NguoiGui: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  NguoiNhan: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', default: null },
  NoiDung: { type: String, required: true },
  DaDoc: { type: Boolean, default: false },
  ThoiGianGui: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Tin_Nhan', TinNhanSchema);
