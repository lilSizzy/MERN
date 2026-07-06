import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { BookOpen, RefreshCw, LogOut, User, PlusCircle, Bookmark } from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 bg-neutral/80 backdrop-blur-md border-b border-neutral-content/10 shadow-lg">
      <div className="navbar max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex-1">
          <Link to="/" className="flex items-center gap-2 text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 hover:opacity-90 transition">
            <BookOpen className="w-7 h-7 text-emerald-400" />
            <span>Book<span className="text-teal-400">Loop</span></span>
            <RefreshCw className="w-4 h-4 text-emerald-300 animate-spin-slow ml-1" />
          </Link>
        </div>

        <div className="flex-none gap-2">
          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1 mr-4">
            <Link to="/" className="btn btn-ghost btn-sm text-neutral-content hover:text-emerald-400">
              Trang chủ
            </Link>
            {user && (
              <>
                <Link to="/swaps" className="btn btn-ghost btn-sm text-neutral-content hover:text-emerald-400">
                  Giao dịch
                </Link>
                <Link to="/my-books" className="btn btn-ghost btn-sm text-neutral-content hover:text-emerald-400">
                  Sách của tôi
                </Link>
              </>
            )}
          </div>

          {/* Action Buttons & User Menu */}
          {user ? (
            <div className="flex items-center gap-3">
              {/* Desktop Post Book Button */}
              <Link to="/my-books?add=true" className="hidden sm:flex btn btn-emerald btn-sm gap-1 shadow-md hover:scale-105 transition-transform bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-semibold">
                <PlusCircle className="w-4 h-4" />
                Đăng sách
              </Link>

              {/* User Dropdown */}
              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20">
                  <div className="w-10 rounded-full flex items-center justify-center text-emerald-300 font-bold text-lg">
                    {user.HoTen?.charAt(0).toUpperCase()}
                  </div>
                </div>
                <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow-2xl menu menu-sm dropdown-content bg-neutral border border-neutral-content/10 rounded-box w-52">
                  <li className="menu-title text-neutral-content/50 border-b border-neutral-content/10 pb-2 mb-1">
                    Xin chào, {user.HoTen}
                  </li>
                  {/* Mobile navigation links inside menu */}
                  <li className="md:hidden">
                    <Link to="/">Trang chủ</Link>
                  </li>
                  <li className="md:hidden">
                    <Link to="/swaps">Giao dịch</Link>
                  </li>
                  <li className="md:hidden">
                    <Link to="/my-books">Sách của tôi</Link>
                  </li>
                  <li className="sm:hidden">
                    <Link to="/my-books?add=true" className="text-emerald-400">Đăng sách mới</Link>
                  </li>
                  <li>
                    <Link to="/my-books"><Bookmark className="w-4 h-4" /> Sách đã đăng</Link>
                  </li>
                  <li>
                    <button onClick={handleLogout} className="text-error font-semibold hover:bg-error/10">
                      <LogOut className="w-4 h-4" /> Đăng xuất
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost btn-sm text-neutral-content hover:text-emerald-400">
                Đăng nhập
              </Link>
              <Link to="/register" className="btn btn-emerald btn-sm bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-semibold shadow-md hover:scale-105 transition-transform">
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
