import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";
import { toast } from "react-hot-toast";
import Navbar from "../components/Navbar";
import { Book, User, Calendar, Tag, ArrowRightLeft, Send, MapPin, Phone, MessageSquare, AlertCircle } from "lucide-react";

const BookDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myBooks, setMyBooks] = useState([]);
  const [loadingMyBooks, setLoadingMyBooks] = useState(false);
  const [selectedMyBookId, setSelectedMyBookId] = useState("");
  const [note, setNote] = useState("");
  const [submittingSwap, setSubmittingSwap] = useState(false);

  // Fetch book details
  useEffect(() => {
    const fetchBookDetails = async () => {
      try {
        const res = await api.get(`/books/${id}`);
        setBook(res.data);
      } catch (error) {
        console.error("Error fetching book details:", error);
        toast.error("Không thể tải chi tiết cuốn sách này");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchBookDetails();
  }, [id, navigate]);

  // Fetch my books for swap modal
  const handleOpenSwapModal = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để gửi yêu cầu trao đổi");
      return navigate("/login");
    }

    setLoadingMyBooks(true);
    document.getElementById("swap_modal").showModal();

    try {
      const res = await api.get("/books/my-books");
      // Filter only books that are available
      const availableBooks = res.data.filter((b) => b.TrangThai === "Sẵn sàng");
      setMyBooks(availableBooks);
      if (availableBooks.length > 0) {
        setSelectedMyBookId(availableBooks[0]._id);
      }
    } catch (error) {
      console.error("Error fetching my books for swap:", error);
      toast.error("Không thể tải danh sách sách cá nhân");
    } finally {
      setLoadingMyBooks(false);
    }
  };

  const handleSwapSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMyBookId) {
      return toast.error("Vui lòng chọn một cuốn sách của bạn để trao đổi");
    }

    setSubmittingSwap(true);
    try {
      await api.post("/swaps", {
        MaSachGui: selectedMyBookId,
        MaSachNhan: book._id,
        GhiChu: note,
      });

      toast.success("Gửi yêu cầu trao đổi thành công!");
      document.getElementById("swap_modal").close();
      setNote("");
      navigate("/swaps");
    } catch (error) {
      console.error("Error creating swap request:", error);
      toast.error(error.response?.data?.message || "Không thể gửi yêu cầu trao đổi");
    } finally {
      setSubmittingSwap(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral text-neutral-content flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <span className="loading loading-spinner loading-lg text-emerald-400"></span>
          <p className="text-neutral-content/50">Đang tải thông tin sách...</p>
        </div>
      </div>
    );
  }

  if (!book) return null;

  const isOwner = user && book.MaND?._id === user._id;

  return (
    <div className="min-h-screen bg-neutral text-neutral-content flex flex-col pb-16">
      <Navbar />

      <div className="max-w-5xl mx-auto w-full px-4 md:px-8 mt-8 flex-1">
        {/* Breadcrumbs */}
        <div className="text-sm breadcrumbs mb-6 text-neutral-content/60">
          <ul>
            <li>
              <Link to="/" className="hover:text-emerald-400">Trang chủ</Link>
            </li>
            <li>Chi tiết sách</li>
            <li className="text-emerald-400 font-medium truncate max-w-xs">{book.Tensach}</li>
          </ul>
        </div>

        {/* Book Grid Detail */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 md:p-8 bg-neutral-focus/30 border border-neutral-content/10 rounded-3xl shadow-xl backdrop-blur-md">
          {/* Cover Column */}
          <div className="md:col-span-1 flex flex-col gap-4">
            <figure className="relative h-96 rounded-2xl overflow-hidden shadow-2xl border border-neutral-content/10">
              <img
                src={book.HinhAnh}
                alt={book.Tensach}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                }}
              />
              <span className="absolute top-4 left-4 badge badge-md bg-emerald-500 text-white border-none shadow px-3 py-2.5 font-semibold">
                {book.TinhTrang}
              </span>
            </figure>
          </div>

          {/* Details Column */}
          <div className="md:col-span-2 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Title & Author */}
              <div className="space-y-2">
                <span className="badge badge-outline border-emerald-500/30 text-emerald-400 bg-emerald-500/5 px-3 py-2 font-medium">
                  {book.TheLoai}
                </span>
                <h1 className="text-3xl md:text-4xl font-extrabold text-neutral-content tracking-tight">
                  {book.Tensach}
                </h1>
                <p className="text-neutral-content/70 text-lg">
                  Tác giả: <span className="text-emerald-400 font-semibold">{book.TacGia}</span>
                </p>
              </div>

              {/* Detailed Specs */}
              <div className="grid grid-cols-2 gap-4 py-4 px-4 bg-neutral/30 border border-neutral-content/5 rounded-2xl text-sm">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-xs text-neutral-content/50 uppercase">Thể loại</p>
                    <p className="font-semibold">{book.TheLoai}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-xs text-neutral-content/50 uppercase">Năm XB</p>
                    <p className="font-semibold">{book.NamXB || "Chưa cập nhật"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 col-span-2 md:col-span-1">
                  <Book className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-xs text-neutral-content/50 uppercase">Nhà xuất bản</p>
                    <p className="font-semibold">{book.NhaXB || "Chưa cập nhật"}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-bold text-neutral-content/90 border-b border-neutral-content/10 pb-1">Mô tả sách</h3>
                <p className="text-neutral-content/85 text-sm leading-relaxed whitespace-pre-line">
                  {book.MoTa || "Không có mô tả chi tiết cho cuốn sách này."}
                </p>
              </div>
            </div>

            {/* Swap Actions / Owner Card */}
            <div className="border-t border-neutral-content/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
              {/* Owner details */}
              <div className="flex items-center gap-3">
                <div className="avatar bg-emerald-500/10 border border-emerald-500/30 w-12 h-12 rounded-full flex items-center justify-center text-emerald-300 font-bold text-xl">
                  {book.MaND?.HoTen?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs text-neutral-content/50">Chủ sở hữu</p>
                  <p className="font-bold text-neutral-content text-sm">{book.MaND?.HoTen || "Người dùng ẩn danh"}</p>
                  <p className="text-[11px] text-neutral-content/40 flex items-center gap-1">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span>{book.MaND?.Diachi || "Chưa cập nhật địa chỉ"}</span>
                  </p>
                </div>
              </div>

              {/* Action Button */}
              {isOwner ? (
                <div className="alert alert-info py-2.5 px-4 text-sm bg-blue-500/10 border-blue-500/20 text-blue-300 w-full sm:w-auto rounded-xl">
                  <AlertCircle className="w-5 h-5" />
                  <span>Sách do bạn đăng</span>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <Link
                    to={user ? `/messages/${book.MaND?._id}` : "/login"}
                    className="btn btn-ghost w-full sm:w-auto border border-neutral-content/10 text-neutral-content hover:text-emerald-400 rounded-xl flex items-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    Nhắn tin
                  </Link>
                  <button
                    onClick={handleOpenSwapModal}
                    className="btn btn-emerald w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-bold px-6 py-3 shadow-lg rounded-xl hover:scale-105 transition-transform flex items-center gap-2"
                  >
                    <ArrowRightLeft className="w-5 h-5" />
                    Đề xuất đổi sách
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Swap Proposal Modal */}
      <dialog id="swap_modal" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box bg-neutral-focus border border-neutral-content/10 p-6 rounded-2xl max-w-lg">
          <h3 className="font-black text-2xl mb-2 flex items-center gap-2 text-emerald-400">
            <ArrowRightLeft className="w-6 h-6" />
            Đề xuất trao đổi sách
          </h3>
          <p className="text-sm text-neutral-content/70 mb-6">
            Bạn đang gửi đề nghị đổi một cuốn sách của mình lấy cuốn <strong>{book.Tensach}</strong> của <strong>{book.MaND?.HoTen}</strong>.
          </p>

          {loadingMyBooks ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2">
              <span className="loading loading-spinner text-emerald-400"></span>
              <p className="text-xs text-neutral-content/50">Đang tải tủ sách cá nhân...</p>
            </div>
          ) : myBooks.length === 0 ? (
            <div className="space-y-4 py-4 text-center">
              <div className="alert alert-warning py-3 px-4 rounded-xl text-sm bg-warning/10 border-warning/20 text-warning">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>Bạn chưa đăng cuốn sách nào ở trạng thái "Sẵn sàng".</span>
              </div>
              <p className="text-xs text-neutral-content/50">
                Để đề xuất trao đổi, bạn cần có ít nhất một cuốn sách sẵn sàng trong tủ sách của mình.
              </p>
              <Link
                to="/my-books?add=true"
                className="btn btn-sm btn-emerald bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white rounded-lg mt-2"
                onClick={() => document.getElementById("swap_modal").close()}
              >
                Đăng sách mới ngay
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSwapSubmit} className="space-y-4">
              <div className="form-control">
                <label className="label text-xs font-semibold uppercase tracking-wider text-neutral-content/70">
                  Chọn sách của bạn muốn đổi *
                </label>
                <select
                  className="select select-bordered bg-neutral border-neutral-content/10 focus:border-emerald-500 focus:outline-none rounded-xl text-neutral-content w-full"
                  value={selectedMyBookId}
                  onChange={(e) => setSelectedMyBookId(e.target.value)}
                  required
                >
                  {myBooks.map((myBook) => (
                    <option key={myBook._id} value={myBook._id}>
                      {myBook.Tensach} ({myBook.TinhTrang}) - {myBook.TheLoai}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label text-xs font-semibold uppercase tracking-wider text-neutral-content/70">
                  Lời nhắn gửi đối tác
                </label>
                <textarea
                  placeholder="Ví dụ: Chào bạn, mình rất muốn đọc cuốn này, hy vọng bạn sẽ đồng ý đổi với cuốn sách của mình nhé!"
                  className="textarea textarea-bordered h-24 bg-neutral border-neutral-content/10 focus:border-emerald-500 focus:outline-none rounded-xl text-neutral-content w-full resize-none p-3"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className="modal-action flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm text-neutral-content hover:bg-neutral/40 rounded-lg"
                  onClick={() => document.getElementById("swap_modal").close()}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submittingSwap}
                  className="btn btn-sm btn-emerald bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-semibold rounded-lg flex items-center gap-1"
                >
                  {submittingSwap ? (
                    <span className="loading loading-spinner loading-xs"></span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Gửi yêu cầu
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
        {/* Click outside to close */}
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
};

export default BookDetailPage;
