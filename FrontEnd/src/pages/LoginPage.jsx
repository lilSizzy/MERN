import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { BookOpen, RefreshCw, Mail, Lock } from "lucide-react";
import Navbar from "../components/Navbar";

const LoginPage = () => {
  const [Email, setEmail] = useState("");
  const [MatKhau, setMatKhau] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Email || !MatKhau) {
      return toast.error("Vui lòng điền đầy đủ email và mật khẩu");
    }

    setSubmitting(true);
    const result = await login(Email, MatKhau);
    setSubmitting(false);

    if (result.success) {
      toast.success("Đăng nhập thành công!");
      navigate("/");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral text-neutral-content">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/4 -z-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 -z-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />

        <div className="card w-full max-w-md bg-neutral-focus/40 backdrop-blur-xl border border-neutral-content/10 shadow-2xl p-8 rounded-2xl">
          <div className="flex flex-col items-center gap-2 mb-8">
            <div className="flex items-center gap-2 text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              <BookOpen className="w-8 h-8 text-emerald-400" />
              <span>BookLoop</span>
            </div>
            <p className="text-sm text-neutral-content/70">Chào mừng bạn quay trở lại!</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                  value={Email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Mật khẩu</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                  value={MatKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-emerald w-full mt-2 bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-semibold text-base py-3 rounded-xl hover:scale-[1.02] transition-transform active:scale-[0.98]"
            >
              {submitting ? (
                <span className="loading loading-spinner"></span>
              ) : (
                "Đăng nhập"
              )}
            </button>
          </form>

          <div className="text-center mt-6 text-sm text-neutral-content/70">
            Chưa có tài khoản?{" "}
            <Link to="/register" className="text-emerald-400 font-semibold hover:underline">
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
