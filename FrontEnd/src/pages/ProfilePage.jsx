import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Check, LockKeyhole, Mail, MapPin, Phone, UserRound } from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { user, loading, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [HoTen, setHoTen] = useState("");
  const [SDT, setSDT] = useState("");
  const [Diachi, setDiachi] = useState("");
  const [Email, setEmail] = useState("");
  const [MatKhauHienTai, setMatKhauHienTai] = useState("");
  const [MatKhauMoi, setMatKhauMoi] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      toast.error("Vui lòng đăng nhập để chỉnh sửa hồ sơ");
      navigate("/login");
      return;
    }

    if (user) {
      setHoTen(user.HoTen || "");
      setSDT(user.SDT || "");
      setDiachi(user.Diachi || "");
      setEmail(user.Email || "");
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!HoTen.trim()) {
      return toast.error("Vui lòng nhập họ tên");
    }

    setSaving(true);
    const result = await updateProfile({ HoTen, SDT, Diachi, Email, MatKhauHienTai, MatKhauMoi });
    setSaving(false);

    if (result.success) {
      toast.success("Cập nhật hồ sơ thành công!");
    } else {
      toast.error(result.message);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-neutral text-neutral-content flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <span className="loading loading-spinner loading-lg text-emerald-400"></span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral text-neutral-content flex flex-col pb-10">
      <Navbar />

      <main className="max-w-3xl mx-auto w-full px-4 md:px-8 mt-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-sm text-emerald-400 hover:underline mb-5"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>

        <div className="bg-neutral-focus/30 border border-neutral-content/10 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-neutral-content/10 bg-neutral/25 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-black text-2xl">
              {user.HoTen?.charAt(0).toUpperCase() || <UserRound className="w-7 h-7" />}
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-black truncate">Hồ sơ cá nhân</h1>
              <p className="text-sm text-neutral-content/55 truncate">{user.Email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                Họ tên *
              </label>
              <label className="input input-bordered bg-neutral/50 border-neutral-content/10 focus-within:border-emerald-500 rounded-xl flex items-center gap-2">
                <UserRound className="w-4 h-4 text-emerald-400" />
                <input
                  type="text"
                  className="grow"
                  value={HoTen}
                  onChange={(e) => setHoTen(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                Email
              </label>
              <label className="input input-bordered bg-neutral/50 border-neutral-content/10 focus-within:border-emerald-500 rounded-xl flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400" />
                <input type="email" className="grow" value={Email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <span className="label-text-alt text-neutral-content/40 mt-1">Email dùng để đăng nhập nên không chỉnh sửa tại đây.</span>
            </div>

            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                Số điện thoại
              </label>
              <label className="input input-bordered bg-neutral/50 border-neutral-content/10 focus-within:border-emerald-500 rounded-xl flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" />
                <input
                  type="tel"
                  className="grow"
                  value={SDT}
                  onChange={(e) => setSDT(e.target.value)}
                />
              </label>
            </div>

            <div className="form-control">
              <label className="label text-neutral-content/70 text-xs font-semibold uppercase tracking-wider">
                Địa chỉ
              </label>
              <label className="textarea textarea-bordered bg-neutral/50 border-neutral-content/10 focus-within:border-emerald-500 rounded-xl flex items-start gap-2 min-h-28">
                <MapPin className="w-4 h-4 text-emerald-400 mt-1" />
                <textarea
                  className="grow bg-transparent outline-none resize-none min-h-24"
                  value={Diachi}
                  onChange={(e) => setDiachi(e.target.value)}
                />
              </label>
            </div>

            <div className="rounded-xl border border-neutral-content/10 bg-neutral/20 p-4 space-y-4">
              <div>
                <p className="font-bold">Bảo mật tài khoản</p>
                <p className="text-xs text-neutral-content/55 mt-1">Nhập mật khẩu hiện tại khi đổi email hoặc đặt mật khẩu mới.</p>
              </div>
              <label className="input input-bordered bg-neutral/50 border-neutral-content/10 focus-within:border-emerald-500 rounded-xl flex items-center gap-2">
                <LockKeyhole className="w-4 h-4 text-emerald-400" />
                <input type="password" className="grow" value={MatKhauHienTai} onChange={(e) => setMatKhauHienTai(e.target.value)} placeholder="Mật khẩu hiện tại" autoComplete="current-password" />
              </label>
              <label className="input input-bordered bg-neutral/50 border-neutral-content/10 focus-within:border-emerald-500 rounded-xl flex items-center gap-2">
                <LockKeyhole className="w-4 h-4 text-emerald-400" />
                <input type="password" className="grow" value={MatKhauMoi} onChange={(e) => setMatKhauMoi(e.target.value)} placeholder="Mật khẩu mới (ít nhất 8 ký tự)" minLength="8" autoComplete="new-password" />
              </label>
            </div>

            <div className="flex justify-end pt-3 border-t border-neutral-content/10">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-emerald bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-bold rounded-xl"
              >
                {saving ? <span className="loading loading-spinner loading-sm"></span> : <><Check className="w-5 h-5" /> Lưu hồ sơ</>}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
