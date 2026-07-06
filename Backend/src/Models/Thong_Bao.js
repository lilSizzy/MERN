import mongoose from "mongoose";

const ThongBaoSchema = new mongoose.Schema({
  MaTinNhan: { type: mongoose.Schema.Types.ObjectId, ref: 'Tin_Nhan' },
  MaND: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  NoiDung: { type: String, required: true },
  NgayGui: { type: Date, default: Date.now },
  DaDoc: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('ThongBao', ThongBaoSchema);
