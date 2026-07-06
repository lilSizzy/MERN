import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { BookOpen, User, Mail, Lock, Phone, MapPin } from "lucide-react";
import Navbar from "../components/Navbar";

const RegisterPage = () => {
  const [HoTen, setHoTen] = useState("");
  const [Email, setEmail] = useState("");
  const [MatKhau, setMatKhau] = useState("");
  const [SDT, setSDT] = useState("");
  const [Diachi, setDiachi] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!HoTen || !Email || !MatKhau) {
      return toast.error("Vui lòng điền đầy đủ các thông tin bắt buộc");
    }

    setSubmitting(true);
    const result = await register(HoTen, Email, MatKhau, SDT, Diachi);
    setSubmitting(false);

    if (result.success) {
      toast.success("Đăng ký tài khoản thành công!");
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

        <div className="card w-full max-w-lg bg-neutral-focus/40 backdrop-blur-xl border border-neutral-content/10 shadow-2xl p-8 rounded-2xl">
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="flex items-center gap-2 text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              <BookOpen className="w-8 h-8 text-emerald-400" />
              <span>BookLoop</span>
            </div>
            <p className="text-sm text-neutral-content/70">Tham gia cộng đồng trao đổi sách ngay hôm nay!</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Họ và Tên *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Nguyễn Văn A"
                    className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={HoTen}
                    onChange={(e) => setHoTen(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Số điện thoại</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    placeholder="0901234567"
                    className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                    value={SDT}
                    onChange={(e) => setSDT(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Email *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                  <Mail className="w-4 h-4" />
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
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Địa chỉ nhận sách</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                  <MapPin className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Số nhà, Tên đường, Quận/Huyện, Tỉnh/Thành phố"
                  className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                  value={Diachi}
                  onChange={(e) => setDiachi(e.target.value)}
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">Mật khẩu *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-content/40">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="Tối thiểu 6 ký tự"
                  className="input input-bordered w-full pl-10 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content rounded-xl"
                  value={MatKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-emerald w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-semibold text-base py-3 rounded-xl hover:scale-[1.01] transition-transform active:scale-[0.99]"
            >
              {submitting ? (
                <span className="loading loading-spinner"></span>
              ) : (
                "Đăng ký tài khoản"
              )}
            </button>
          </form>

          <div className="text-center mt-6 text-sm text-neutral-content/70">
            Đã có tài khoản?{" "}
            <Link to="/login" className="text-emerald-400 font-semibold hover:underline">
              Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
