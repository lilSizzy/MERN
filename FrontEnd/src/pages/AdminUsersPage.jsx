import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router";
import { Ban, CheckCircle2, Search, ShieldCheck, Users, X } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";

const AdminUsersPage = () => {
  const { user, loading } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Tất cả");
  const [fetching, setFetching] = useState(true);
  const [updating, setUpdating] = useState("");

  const loadAccounts = async () => {
    setFetching(true);
    try { const { data } = await api.get("/users"); setAccounts(data); }
    catch (error) { toast.error(error.response?.data?.message || "Không thể tải danh sách tài khoản"); }
    finally { setFetching(false); }
  };
  useEffect(() => {
    if (user?.VaiTro !== "Admin") return undefined;
    const timer = window.setTimeout(loadAccounts, 0);
    return () => window.clearTimeout(timer);
  }, [user?.VaiTro]);
  const updateAccount = async (id, changes) => {
    setUpdating(id);
    try { const { data } = await api.patch(`/users/${id}`, changes); setAccounts((current) => current.map((account) => account._id === id ? data : account)); toast.success("Đã cập nhật tài khoản"); }
    catch (error) { toast.error(error.response?.data?.message || "Cập nhật thất bại"); }
    finally { setUpdating(""); }
  };
  const visibleAccounts = useMemo(() => accounts.filter((account) => {
    const term = query.toLowerCase().trim();
    return (status === "Tất cả" || account.TrangThai === status) && (!term || [account.HoTen, account.Email, account.SDT].some((value) => value?.toLowerCase().includes(term)));
  }), [accounts, query, status]);
  if (!loading && !user) return <Navigate to="/login" replace />;
  if (!loading && user?.VaiTro !== "Admin") return <Navigate to="/" replace />;
  const active = accounts.filter((account) => account.TrangThai === "Hoạt động").length;

  return <div className="min-h-screen bg-neutral text-neutral-content pb-10"><Navbar />
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7"><div><p className="text-emerald-400 text-sm font-bold uppercase tracking-wider flex gap-2 items-center"><ShieldCheck className="w-4 h-4" /> Khu vực quản trị</p><h1 className="text-3xl font-black mt-2">Quản lý tài khoản</h1><p className="text-neutral-content/55 mt-2">Theo dõi trạng thái và phân quyền người dùng BookSwap.</p></div><div className="flex gap-2"><Link className="btn btn-emerald bg-emerald-500 border-none text-white" to="/admin/categories">Quản lý thể loại</Link><button className="btn btn-outline border-neutral-content/20" onClick={loadAccounts} disabled={fetching}>Làm mới danh sách</button></div></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">{[["Tổng tài khoản", accounts.length, Users, "text-sky-300"], ["Đang hoạt động", active, CheckCircle2, "text-emerald-300"], ["Đã khóa", accounts.length - active, Ban, "text-red-300"]].map(([label, value, Icon, color]) => <div key={label} className="rounded-2xl border border-neutral-content/10 bg-neutral-focus/30 p-5 flex justify-between items-center"><div><p className="text-sm text-neutral-content/55">{label}</p><p className="text-3xl font-black">{value}</p></div><Icon className={`w-9 h-9 ${color}`} /></div>)}</div>
      <section className="rounded-2xl border border-neutral-content/10 bg-neutral-focus/30 overflow-hidden"><div className="p-4 border-b border-neutral-content/10 flex flex-col md:flex-row justify-between gap-3"><label className="input input-bordered bg-neutral/50 border-neutral-content/10 rounded-xl flex items-center gap-2 md:w-96"><Search className="w-4 h-4 text-emerald-400" /><input className="grow" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên, email, số điện thoại..." /></label><select className="select select-bordered bg-neutral/50 border-neutral-content/10 rounded-xl" value={status} onChange={(e) => setStatus(e.target.value)}><option>Tất cả</option><option>Hoạt động</option><option>Khóa</option></select></div>
      {fetching ? <div className="py-20 text-center"><span className="loading loading-spinner loading-lg text-emerald-400" /></div> : <div className="overflow-x-auto"><table className="table table-lg"><thead><tr className="text-neutral-content/45"><th>Người dùng</th><th>Liên hệ</th><th>Vai trò</th><th>Trạng thái</th><th className="text-right">Thao tác</th></tr></thead><tbody>{visibleAccounts.map((account) => { const busy = updating === account._id; const enabled = account.TrangThai === "Hoạt động"; return <tr key={account._id} className="hover:bg-neutral/35"><td><div className="flex gap-3 items-center"><div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-bold">{account.HoTen?.[0]?.toUpperCase()}</div><div><p className="font-bold">{account.HoTen}</p><p className="text-xs text-neutral-content/45">Tham gia {new Date(account.NgayDangKy || account.createdAt).toLocaleDateString("vi-VN")}</p></div></div></td><td><p>{account.Email}</p><p className="text-xs text-neutral-content/50">{account.SDT || "Chưa có SĐT"}</p></td><td><select className="select select-sm bg-neutral border-neutral-content/10" value={account.VaiTro || "Người dùng"} disabled={busy} onChange={(e) => updateAccount(account._id, { VaiTro: e.target.value })}><option>Người dùng</option><option>Admin</option></select></td><td><span className={`badge badge-outline ${enabled ? "badge-success" : "badge-error"}`}>{account.TrangThai}</span></td><td className="text-right"><button className={`btn btn-sm btn-outline ${enabled ? "btn-error" : "btn-success"}`} disabled={busy} onClick={() => updateAccount(account._id, { TrangThai: enabled ? "Khóa" : "Hoạt động" })}>{busy ? <span className="loading loading-spinner loading-xs" /> : enabled ? <><X className="w-4 h-4" /> Khóa</> : <><CheckCircle2 className="w-4 h-4" /> Mở khóa</>}</button></td></tr>})}{!visibleAccounts.length && <tr><td colSpan="5" className="py-14 text-center text-neutral-content/50">Không tìm thấy tài khoản phù hợp.</td></tr>}</tbody></table></div>}</section>
    </main></div>;
};
export default AdminUsersPage;
