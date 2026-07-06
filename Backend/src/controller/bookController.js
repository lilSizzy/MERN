import Sach from "../Models/Sach.js";

// @desc    Get all books (with search & filter, only available ones)
// @route   GET /api/books
// @access  Public
export const getAllBooks = async (req, res) => {
  try {
    const { category, condition, search } = req.query;
    let query = { TrangThai: "Sẵn sàng" };

    if (category) {
      query.TheLoai = category;
    }

    if (condition) {
      query.TinhTrang = condition;
    }

    if (search) {
      query.$or = [
        { Tensach: { $regex: search, $options: "i" } },
        { TacGia: { $regex: search, $options: "i" } },
      ];
    }

    const books = await Sach.find(query)
      .populate("MaND", "HoTen Email SDT Diachi")
      .sort({ createdAt: -1 });

    res.status(200).json(books);
  } catch (error) {
    console.error("Error fetching books:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải danh sách sách" });
  }
};

// @desc    Get books uploaded by current user
// @route   GET /api/books/my-books
// @access  Private
export const getMyBooks = async (req, res) => {
  try {
    const books = await Sach.find({ MaND: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    console.error("Error fetching my books:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải sách cá nhân" });
  }
};

// @desc    Get single book details
// @route   GET /api/books/:id
// @access  Public
export const getBookById = async (req, res) => {
  try {
    const book = await Sach.findById(req.params.id).populate("MaND", "HoTen Email SDT Diachi");
    if (!book) {
      return res.status(404).json({ message: "Không tìm thấy cuốn sách này" });
    }
    res.status(200).json(book);
  } catch (error) {
    console.error("Error fetching book details:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải chi tiết sách" });
  }
};

// @desc    Create a new book listing
// @route   POST /api/books
// @access  Private
export const createBook = async (req, res) => {
  try {
    const { Tensach, TacGia, NhaXB, NamXB, MoTa, TinhTrang, TheLoai, HinhAnh } = req.body;

    if (!Tensach || !TacGia || !TinhTrang || !TheLoai) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin bắt buộc" });
    }

    const book = await Sach.create({
      MaND: req.user._id,
      Tensach,
      TacGia,
      NhaXB: NhaXB || "",
      NamXB: NamXB || null,
      MoTa: MoTa || "",
      TinhTrang,
      TheLoai,
      HinhAnh: HinhAnh || "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400", // Fallback cover
      TrangThai: "Sẵn sàng"
    });

    res.status(201).json(book);
  } catch (error) {
    console.error("Error creating book:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi thêm sách mới" });
  }
};

// @desc    Update a book listing
// @route   PUT /api/books/:id
// @access  Private
export const updateBook = async (req, res) => {
  try {
    const book = await Sach.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Không tìm thấy cuốn sách này" });
    }

    // Check ownership
    if (book.MaND.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền chỉnh sửa cuốn sách này" });
    }

    const updatedBook = await Sach.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );

    res.status(200).json(updatedBook);
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi cập nhật sách" });
  }
};

// @desc    Delete a book listing
// @route   DELETE /api/books/:id
// @access  Private
export const deleteBook = async (req, res) => {
  try {
    const book = await Sach.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Không tìm thấy cuốn sách này" });
    }

    // Check ownership
    if (book.MaND.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền xóa cuốn sách này" });
    }

    // Check if book has active/pending swap requests before deleting
    // It's safer to delete but if there are completed swaps, maybe we just hide/delete. Let's delete it directly:
    await book.deleteOne();

    res.status(200).json({ message: "Đã xóa sách thành công" });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi xóa sách" });
  }
};
