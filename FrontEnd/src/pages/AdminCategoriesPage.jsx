import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router";
import { Check, FolderPlus, Pencil, ShieldCheck, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";

const AdminCategoriesPage = () => {
  const { user, loading } = useAuth();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    try { const { data } = await api.get("/categories"); setCategories(data); }
    catch { toast.error("Không thể tải thể loại"); }
  };
  useEffect(() => { if (user?.VaiTro === "Admin") loadCategories(); }, [user?.VaiTro]);
  const reset = () => { setName(""); setEditing(null); };
  const save = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/categories/${editing._id}`, { Ten: name });
        setCategories((items) => items.map((item) => item._id === data._id ? data : item));
        toast.success("Đã cập nhật thể loại");
      } else {
        const { data } = await api.post("/categories", { Ten: name });
        setCategories((items) => [...items, data].sort((a, b) => a.Ten.localeCompare(b.Ten, "vi")));
        toast.success("Đã tạo thể loại");
      }
      reset();
    } catch (error) { toast.error(error.response?.data?.message || "Không thể lưu thể loại"); }
    finally { setSaving(false); }
  };
  const remove = async (category) => {
    if (!window.confirm(`Xóa thể loại “${category.Ten}”? Sách cũ vẫn giữ tên thể loại này.`)) return;
    try { await api.delete(`/categories/${category._id}`); setCategories((items) => items.filter((item) => item._id !== category._id)); toast.success("Đã xóa thể loại"); }
    catch (error) { toast.error(error.response?.data?.message || "Không thể xóa thể loại"); }
  };
  if (!loading && !user) return <Navigate to="/login" replace />;
  if (!loading && user?.VaiTro !== "Admin") return <Navigate to="/" replace />;

  return <div className="min-h-screen bg-neutral text-neutral-content pb-10"><Navbar /><main className="max-w-4xl mx-auto px-4 md:px-8 py-8">
    <div className="mb-7"><p className="text-emerald-400 text-sm font-bold uppercase tracking-wider flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Khu vực quản trị</p><div className="flex items-center justify-between gap-4"><div><h1 className="text-3xl font-black mt-2">Quản lý thể loại sách</h1><p className="text-neutral-content/55 mt-2">Các thể loại này sẽ hiển thị khi người dùng đăng sách.</p></div><Link className="btn btn-ghost" to="/admin/users">Quản lý tài khoản</Link></div></div>
    <section className="rounded-2xl border border-neutral-content/10 bg-neutral-focus/30 p-5 mb-5"><form onSubmit={save} className="flex flex-col sm:flex-row gap-3"><input className="input input-bordered flex-1 bg-neutral/50 border-neutral-content/10 rounded-xl" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên thể loại, ví dụ: Văn học" maxLength="80" autoFocus /><button className="btn btn-emerald bg-emerald-500 border-none text-white" disabled={saving}>{saving ? <span className="loading loading-spinner loading-sm" /> : editing ? <><Check className="w-4 h-4" /> Lưu</> : <><FolderPlus className="w-4 h-4" /> Thêm thể loại</>}</button>{editing && <button type="button" className="btn btn-ghost" onClick={reset}><X className="w-4 h-4" /> Hủy</button>}</form></section>
    <section className="rounded-2xl border border-neutral-content/10 bg-neutral-focus/30 divide-y divide-neutral-content/10">{categories.map((category) => <div key={category._id} className="p-4 flex items-center justify-between gap-4"><span className="font-semibold">{category.Ten}</span><div className="flex gap-2"><button className="btn btn-sm btn-ghost text-warning" onClick={() => { setEditing(category); setName(category.Ten); }}><Pencil className="w-4 h-4" /> Sửa</button><button className="btn btn-sm btn-ghost text-error" onClick={() => remove(category)}><Trash2 className="w-4 h-4" /> Xóa</button></div></div>)}{!categories.length && <p className="p-10 text-center text-neutral-content/50">Chưa có thể loại nào. Hãy tạo thể loại đầu tiên.</p>}</section>
  </main></div>;
};
export default AdminCategoriesPage;
