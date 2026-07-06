import { useState, useEffect } from "react";
import { Link } from "react-router";
import Navbar from "../components/Navbar";
import RatelimitedUI from "../components/RatelimitedUI";
import api from "../lib/axios";
import { toast } from "react-hot-toast";
import { Search, Filter, BookOpen, User, BookMarked, Sparkles } from "lucide-react";

const HomePage = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRateLimited, setIsRateLimited] = useState(false);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (condition) params.condition = condition;

      const response = await api.get("/books", { params });
      setBooks(response.data);
      setIsRateLimited(false);
    } catch (error) {
      console.error("Error fetching books:", error);
      if (error.response && error.response.status === 429) {
        setIsRateLimited(true);
      } else {
        toast.error("Không thể tải danh sách sách. Vui lòng thử lại sau.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly or just load on search/category change
    const delayDebounceFn = setTimeout(() => {
      fetchBooks();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, condition]);

  const categories = ["Văn học", "Kinh tế", "Khoa học - Công nghệ", "Kỹ năng sống", "Khác"];
  const conditions = ["Mới 99%", "Mới 95%", "Mới 90%", "Hơi cũ", "Cũ"];

  return (
    <div className="min-h-screen bg-neutral text-neutral-content flex flex-col pb-12">
      <Navbar />

      {isRateLimited && <RatelimitedUI />}

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-neutral-focus/30 to-neutral py-16 px-4 text-center">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(125%_125%_at_50%_10%,rgba(0,0,0,0)_50%,rgba(16,185,129,0.1)_100%)]" />
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider animate-pulse">
            <Sparkles className="w-4 h-4" />
            <span>Nền tảng chia sẻ tri thức miễn phí</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            Trao đổi tri thức, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              Kết nối những tâm hồn yêu sách
            </span>
          </h1>
          <p className="text-neutral-content/75 max-w-2xl mx-auto text-base md:text-lg">
            "Cũ người mới ta" — Hãy đăng những cuốn sách bạn đã đọc xong và tìm kiếm những hành trình tri thức mới từ mọi người xung quanh. Hoàn toàn miễn phí!
          </p>
        </div>
      </div>

      {/* Search & Filter Panel */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 mb-8">
        <div className="p-6 bg-neutral-focus/30 border border-neutral-content/10 rounded-2xl backdrop-blur-md shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                <Search className="w-5 h-5" />
              </span>
              <input
                type="text"
                placeholder="Tìm sách theo tên hoặc tác giả..."
                className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-4">
              <select
                className="select select-bordered bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none rounded-xl text-neutral-content w-full md:w-48"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Tất cả thể loại</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Condition Filter */}
              <select
                className="select select-bordered bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none rounded-xl text-neutral-content w-full md:w-44"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                <option value="">Tất cả tình trạng</option>
                {conditions.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <span className="loading loading-spinner loading-lg text-emerald-400"></span>
            <p className="text-neutral-content/50">Đang tìm sách phù hợp...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-neutral-content/10 rounded-2xl bg-neutral-focus/10">
            <BookMarked className="w-16 h-16 mx-auto text-neutral-content/30 mb-4" />
            <h3 className="text-xl font-bold text-neutral-content/75 mb-1">Không tìm thấy sách</h3>
            <p className="text-neutral-content/50 max-w-sm mx-auto text-sm">
              Không tìm thấy cuốn sách nào khớp với tìm kiếm của bạn. Hãy thử thay đổi bộ lọc hoặc từ khóa nhé!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {books.map((book) => (
              <Link
                to={`/books/${book._id}`}
                key={book._id}
                className="group card bg-neutral-focus/20 hover:bg-neutral-focus/40 border border-neutral-content/5 hover:border-emerald-500/30 transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-emerald-500/5 rounded-2xl overflow-hidden"
              >
                {/* Book Cover Image */}
                <figure className="relative h-64 overflow-hidden bg-neutral-focus">
                  <img
                    src={book.HinhAnh}
                    alt={book.Tensach}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                    }}
                  />
                  {/* Category Tag */}
                  <span className="absolute top-3 left-3 badge badge-sm bg-neutral/80 text-emerald-400 border border-emerald-500/20 backdrop-blur-md px-2.5 py-2 font-semibold">
                    {book.TheLoai}
                  </span>
                  {/* Condition Tag */}
                  <span className="absolute bottom-3 right-3 badge badge-sm bg-emerald-500 text-white border-none shadow px-2.5 py-2 font-medium">
                    {book.TinhTrang}
                  </span>
                </figure>

                {/* Book Details */}
                <div className="card-body p-5 space-y-3">
                  <div className="space-y-1">
                    <h2 className="card-title text-base font-bold text-neutral-content group-hover:text-emerald-300 transition-colors line-clamp-1">
                      {book.Tensach}
                    </h2>
                    <p className="text-xs text-neutral-content/60 italic line-clamp-1">Tác giả: {book.TacGia}</p>
                  </div>

                  <div className="border-t border-neutral-content/5 pt-3 flex items-center justify-between text-xs text-neutral-content/75">
                    <span className="flex items-center gap-1.5 line-clamp-1">
                      <User className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span>{book.MaND?.HoTen || "Người dùng"}</span>
                    </span>
                    <span className="text-[10px] text-neutral-content/40">
                      {new Date(book.NgayDang).toLocaleDateString("vi-VN", {
                        day: "numeric",
                        month: "short"
                      })}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
