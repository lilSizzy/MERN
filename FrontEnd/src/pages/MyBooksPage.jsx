import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { Plus, Edit3, Trash2, BookOpen, X, Check, Eye, ImagePlus } from "lucide-react";
import { Link } from "react-router";

const MyBooksPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(() => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get("add") === "true";
  });
  const [editingBook, setEditingBook] = useState(null);

  // Form Fields
  const [Tensach, setTensach] = useState("");
  const [TacGia, setTacGia] = useState("");
  const [TheLoai, setTheLoai] = useState("Văn học");
  const [TinhTrang, setTinhTrang] = useState("Mới 95%");
  const [NhaXB, setNhaXB] = useState("");
  const [NamXB, setNamXB] = useState("");
  const [MoTa, setMoTa] = useState("");
  const [HinhAnh, setHinhAnh] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const categories = ["Văn học", "Kinh tế", "Khoa học - Công nghệ", "Kỹ năng sống", "Khác"];
  const conditions = ["Mới 99%", "Mới 95%", "Mới 90%", "Hơi cũ", "Cũ"];

  const fetchCategories = async () => {
    try {
      const { data } = await api.get("/categories");
      const names = data.map((category) => category.Ten);
      setCategoryOptions(names);
      setTheLoai((current) => names.includes(current) ? current : (names[0] || ""));
    } catch (error) {
      console.error("Error loading categories:", error);
      toast.error("Không thể tải thể loại sách");
    }
  };

  // Fetch my books
  const fetchMyBooks = async () => {
    try {
      const res = await api.get("/books/my-books");
      setBooks(res.data);
    } catch (error) {
      console.error("Error loading my books:", error);
      toast.error("Không thể tải danh sách sách cá nhân");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Vui lòng đăng nhập để quản lý sách của bạn");
      navigate("/login");
      return;
    }

    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchMyBooks();
      fetchCategories();
    }
  }, [user, authLoading, navigate]);

  
  const resetForm = () => {
    setEditingBook(null);
    setTensach("");
    setTacGia("");
    setTheLoai("Văn học");
    setTinhTrang("Mới 95%");
    setNhaXB("");
    setNamXB("");
    setMoTa("");
    setHinhAnh("");
  };
  
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      e.target.value = "";
      return toast.error("Vui lòng chọn tệp hình ảnh hợp lệ");
    }
    
    if (file.size > 2 * 1024 * 1024) {
      e.target.value = "";
      return toast.error("Dung lượng ảnh tối đa là 2MB");
    }
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setHinhAnh(reader.result);
    };
    reader.readAsDataURL(file);
  };
  
  // Handle URL query ?add=true
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get("add") === "true") {
      resetForm();
      setIsFormOpen(true);
      // Clean query params so it doesn't reopen on reload
      navigate("/my-books", { replace: true });
    }
  }, [location.search, navigate]);
  const handleOpenEdit = (book) => {
    setEditingBook(book);
    setTensach(book.Tensach);
    setTacGia(book.TacGia);
    setTheLoai(book.TheLoai);
    setTinhTrang(book.TinhTrang);
    setNhaXB(book.NhaXB || "");
    setNamXB(book.NamXB || "");
    setMoTa(book.MoTa || "");
    setHinhAnh(book.HinhAnh || "");
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!Tensach || !TacGia || !TinhTrang || !TheLoai) {
      return toast.error("Vui lòng điền các thông tin bắt buộc");
    }

    setSubmitting(true);
    const bookData = {
      Tensach,
      TacGia,
      TheLoai,
      TinhTrang,
      NhaXB,
      NamXB: NamXB ? parseInt(NamXB) : null,
      MoTa,
      HinhAnh: HinhAnh || undefined, // use default placeholder in backend if empty
    };

    try {
      if (editingBook) {
        // Edit Mode
        await api.put(`/books/${editingBook._id}`, bookData);
        toast.success("Cập nhật sách thành công!");
      } else {
        // Create Mode
        await api.post("/books", bookData);
        toast.success("Đăng sách mới thành công!");
      }
      resetForm();
      setIsFormOpen(false);
      fetchMyBooks();
    } catch (error) {
      console.error("Error submitting book:", error);
      toast.error(error.response?.data?.message || "Lỗi khi lưu thông tin sách");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (bookId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa cuốn sách này không? Yêu cầu trao đổi liên quan sẽ bị ảnh hưởng.")) {
      try {
        await api.delete(`/books/${bookId}`);
        toast.success("Đã xóa sách thành công!");
        fetchMyBooks();
      } catch (error) {
        console.error("Error deleting book:", error);
        toast.error("Không thể xóa cuốn sách này");
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral text-neutral-content flex flex-col pb-16">
      <Navbar />

      <div className="max-w-6xl mx-auto w-full px-4 md:px-8 mt-8 flex-1">
        {/* Header section */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-neutral-content">Tủ sách của tôi</h1>
            <p className="text-sm text-neutral-content/60">Quản lý các đầu sách bạn đang sở hữu và muốn trao đổi.</p>
          </div>
          {!isFormOpen && (
            <button
              onClick={() => {
                resetForm();
                setIsFormOpen(true);
              }}
              className="btn btn-emerald bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-semibold shadow-md hover:scale-105 transition-transform flex items-center gap-1.5"
            >
              <Plus className="w-5 h-5" />
              Đăng sách mới
            </button>
          )}
        </div>

        {/* Create/Edit Form Panel */}
        {isFormOpen && (
          <div className="mb-8 p-6 md:p-8 bg-neutral-focus/30 border border-neutral-content/10 rounded-3xl shadow-xl backdrop-blur-md relative">
            <button
              onClick={() => {
                resetForm();
                setIsFormOpen(false);
              }}
              className="absolute top-4 right-4 btn btn-ghost btn-circle btn-sm text-neutral-content/40 hover:text-neutral-content"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl md:text-2xl font-black text-emerald-400 mb-6">
              {editingBook ? "Chỉnh sửa thông tin sách" : "Đăng sách muốn trao đổi"}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="form-control">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Tên sách *
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập tên sách..."
                    className="input input-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={Tensach}
                    onChange={(e) => setTensach(e.target.value)}
                    required
                  />
                </div>

                {/* Author */}
                <div className="form-control">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Tác giả *
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập tên tác giả..."
                    className="input input-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={TacGia}
                    onChange={(e) => setTacGia(e.target.value)}
                    required
                  />
                </div>

                {/* Category */}
                <div className="form-control">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Thể loại *
                  </label>
                  <select
                    className="select select-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={TheLoai}
                    onChange={(e) => setTheLoai(e.target.value)}
                    required
                  >
                    {(categoryOptions.includes(TheLoai) || !categoryOptions.length ? categoryOptions : [TheLoai, ...categoryOptions]).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Condition */}
                <div className="form-control">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Tình trạng sách *
                  </label>
                  <select
                    className="select select-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={TinhTrang}
                    onChange={(e) => setTinhTrang(e.target.value)}
                    required
                  >
                    {conditions.map((cond) => (
                      <option key={cond} value={cond}>
                        {cond}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Publisher */}
                <div className="form-control">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Nhà xuất bản
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập nhà xuất bản (ví dụ: NXB Trẻ)..."
                    className="input input-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={NhaXB}
                    onChange={(e) => setNhaXB(e.target.value)}
                  />
                </div>

                {/* Publish Year */}
                <div className="form-control">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Năm xuất bản
                  </label>
                  <input
                    type="number"
                    placeholder="Nhập năm xuất bản..."
                    className="input input-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={NamXB}
                    onChange={(e) => setNamXB(e.target.value)}
                  />
                </div>

                {/* Cover image */}
                <div className="form-control md:col-span-2">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Ảnh bìa sách
                  </label>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="w-28 h-36 rounded-xl overflow-hidden border border-neutral-content/10 bg-neutral/50 flex items-center justify-center shrink-0">
                      {HinhAnh ? (
                        <img
                          src={HinhAnh}
                          alt="Xem trước ảnh bìa"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImagePlus className="w-9 h-9 text-neutral-content/30" />
                      )}
                    </div>
                    <div className="flex-1 space-y-3">
                      <input
                        type="file"
                        accept="image/*"
                        className="file-input file-input-bordered w-full bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                        onChange={handleImageUpload}
                      />
                      {HinhAnh && (
                        <button
                          type="button"
                          onClick={() => setHinhAnh("")}
                          className="btn btn-ghost btn-sm rounded-lg text-neutral-content/60 hover:text-error"
                        >
                          Xóa ảnh đã chọn
                        </button>
                      )}
                    </div>
                  </div>
                  <span className="label-text-alt text-neutral-content/40 mt-1 pl-1">
                    Chọn ảnh từ máy của bạn. Hệ thống hỗ trợ ảnh tối đa 2MB.
                  </span>
                </div>

                {/* Description */}
                <div className="form-control md:col-span-2">
                  <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                    Mô tả / Ghi chú thêm
                  </label>
                  <textarea
                    placeholder="Giới thiệu đôi nét về nội dung sách, tình trạng trang sách (có bị nhăn, viết vẽ gì không)..."
                    className="textarea textarea-bordered h-28 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl resize-none p-3"
                    value={MoTa}
                    onChange={(e) => setMoTa(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-neutral-content/10 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setIsFormOpen(false);
                  }}
                  className="btn btn-ghost rounded-xl text-neutral-content"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-emerald bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-bold rounded-xl flex items-center gap-1"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-sm"></span>
                  ) : editingBook ? (
                    <>
                      <Check className="w-5 h-5" /> Lưu thay đổi
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" /> Đăng sách
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Books List Section */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <span className="loading loading-spinner loading-lg text-emerald-400"></span>
            <p className="text-neutral-content/50">Đang tải tủ sách cá nhân...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-neutral-content/10 rounded-3xl bg-neutral-focus/10">
            <BookOpen className="w-16 h-16 mx-auto text-neutral-content/30 mb-4" />
            <h3 className="text-xl font-bold text-neutral-content/75 mb-1">Tủ sách trống</h3>
            <p className="text-neutral-content/50 max-w-sm mx-auto text-sm mb-6">
              Bạn chưa đăng cuốn sách nào lên hệ thống để trao đổi. Hãy bắt đầu bằng cách đăng một cuốn sách ngay!
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="btn btn-emerald btn-sm bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white rounded-lg"
            >
              Đăng cuốn sách đầu tiên
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {books.map((book) => (
              <div
                key={book._id}
                className="flex gap-4 p-4 bg-neutral-focus/20 border border-neutral-content/5 rounded-2xl shadow hover:shadow-emerald-500/5 hover:border-neutral-content/10 transition duration-300"
              >
                {/* Cover thumbnail */}
                <figure className="w-24 h-32 rounded-xl overflow-hidden flex-shrink-0 border border-neutral-content/10 bg-neutral-focus">
                  <img
                    src={book.HinhAnh}
                    alt={book.Tensach}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                    }}
                  />
                </figure>

                {/* Meta details */}
                <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="badge badge-xs bg-neutral border border-neutral-content/10 text-emerald-400 font-semibold px-2 py-1.5 text-[10px]">
                        {book.TheLoai}
                      </span>
                      <span className="badge badge-xs bg-emerald-500 border-none text-white px-2 py-1.5 text-[10px] font-medium">
                        {book.TinhTrang}
                      </span>
                      <span
                        className={`badge badge-xs px-2 py-1.5 text-[10px] font-bold border-none ${
                          book.TrangThai === "Sẵn sàng"
                            ? "bg-success/15 text-success"
                            : "bg-neutral-content/20 text-neutral-content/60"
                        }`}
                      >
                        {book.TrangThai}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-neutral-content text-base truncate pr-2">
                      {book.Tensach}
                    </h3>
                    <p className="text-xs text-neutral-content/60 italic truncate">Tác giả: {book.TacGia}</p>
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-neutral-content/5">
                    <Link
                      to={`/books/${book._id}`}
                      className="btn btn-ghost btn-xs text-neutral-content/60 hover:text-emerald-400 gap-1 rounded-lg"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Xem</span>
                    </Link>
                    {book.TrangThai === "Sẵn sàng" && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(book)}
                          className="btn btn-ghost btn-xs text-neutral-content/60 hover:text-warning gap-1 rounded-lg"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Sửa</span>
                        </button>
                        <button
                          onClick={() => handleDelete(book._id)}
                          className="btn btn-ghost btn-xs text-neutral-content/60 hover:text-error gap-1 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBooksPage;
