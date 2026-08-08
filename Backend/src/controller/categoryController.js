import TheLoai from "../Models/TheLoai.js";

export const getCategories = async (req, res) => {
  try {
    const categories = await TheLoai.find().sort({ Ten: 1 });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: "Không thể tải thể loại" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const Ten = req.body.Ten?.trim();
    if (!Ten) return res.status(400).json({ message: "Vui lòng nhập tên thể loại" });
    const category = await TheLoai.create({ Ten });
    res.status(201).json(category);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "Thể loại này đã tồn tại" });
    res.status(500).json({ message: "Không thể tạo thể loại" });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const Ten = req.body.Ten?.trim();
    if (!Ten) return res.status(400).json({ message: "Vui lòng nhập tên thể loại" });
    const category = await TheLoai.findByIdAndUpdate(req.params.id, { Ten }, { new: true, runValidators: true });
    if (!category) return res.status(404).json({ message: "Không tìm thấy thể loại" });
    res.status(200).json(category);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "Thể loại này đã tồn tại" });
    res.status(500).json({ message: "Không thể cập nhật thể loại" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await TheLoai.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Không tìm thấy thể loại" });
    res.status(200).json({ message: "Đã xóa thể loại" });
  } catch (error) {
    res.status(500).json({ message: "Không thể xóa thể loại" });
  }
};
