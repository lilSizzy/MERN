import mongoose from "mongoose";

const TheLoaiSchema = new mongoose.Schema({
  Ten: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
}, { timestamps: true });

export default mongoose.model("The_loai", TheLoaiSchema);
