import mongoose from "mongoose";

const YeuCauTraoDoiSchema = new mongoose.Schema({
  NguoiGui: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  NguoiNhan: { type: mongoose.Schema.Types.ObjectId, ref: 'Nguoi_dung', required: true },
  MaSachGui: { type: mongoose.Schema.Types.ObjectId, ref: 'Sach', required: true }, // The book offered by sender
  MaSachNhan: { type: mongoose.Schema.Types.ObjectId, ref: 'Sach', required: true }, // The book requested from receiver
  GhiChu: { type: String, default: "" }, // Custom swap message
  NgayNhan: { type: Date, default: Date.now },
  TrangThai: { type: String, default: 'Chờ duyệt' } // 'Chờ duyệt', 'Chấp nhận', 'Từ chối', 'Đã hủy'
}, { timestamps: true });

export default mongoose.model('Yeu_cau_trao_doi', YeuCauTraoDoiSchema);
