import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { ArrowRightLeft, Calendar, MessageCircle, Check, X, ShieldAlert, ArrowRight } from "lucide-react";

const SwapRequestsPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("incoming"); // 'incoming' or 'outgoing'
  const [incomingSwaps, setIncomingSwaps] = useState([]);
  const [outgoingSwaps, setOutgoingSwaps] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSwaps = async () => {
    setLoading(true);
    try {
      const [incomingRes, outgoingRes] = await Promise.all([
        api.get("/swaps/incoming"),
        api.get("/swaps/outgoing"),
      ]);
      setIncomingSwaps(incomingRes.data);
      setOutgoingSwaps(outgoingRes.data);
    } catch (error) {
      console.error("Error loading swap requests:", error);
      toast.error("Không thể tải danh sách yêu cầu trao đổi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Vui lòng đăng nhập để xem danh sách trao đổi");
      navigate("/login");
      return;
    }

    if (user) {
      fetchSwaps();
    }
  }, [user, authLoading, navigate]);

  const handleUpdateStatus = async (swapId, newStatus) => {
    const statusText =
      newStatus === "Chấp nhận" ? "đồng ý trao đổi" : newStatus === "Từ chối" ? "từ chối" : "hủy yêu cầu";
    
    if (window.confirm(`Bạn có chắc muốn ${statusText} giao dịch này?`)) {
      try {
        await api.put(`/swaps/${swapId}/status`, { status: newStatus });
        toast.success("Cập nhật trạng thái thành công!");
        fetchSwaps();
      } catch (error) {
        console.error("Error updating swap status:", error);
        toast.error(error.response?.data?.message || "Không thể cập nhật trạng thái");
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Chờ duyệt":
        return <span className="badge badge-warning text-warning-content border-none px-3 py-2 text-xs font-semibold">Chờ duyệt</span>;
      case "Chấp nhận":
        return <span className="badge badge-success text-success-content border-none px-3 py-2 text-xs font-semibold">Đồng ý</span>;
      case "Từ chối":
        return <span className="badge badge-error text-error-content border-none px-3 py-2 text-xs font-semibold">Từ chối</span>;
      case "Đã hủy":
        return <span className="badge badge-ghost text-neutral-content/40 border-none px-3 py-2 text-xs font-semibold">Đã hủy</span>;
      default:
        return <span className="badge px-3 py-2 text-xs font-semibold">{status}</span>;
    }
  };

  const swapsList = activeTab === "incoming" ? incomingSwaps : outgoingSwaps;

  return (
    <div className="min-h-screen bg-neutral text-neutral-content flex flex-col pb-16">
      <Navbar />

      <div className="max-w-6xl mx-auto w-full px-4 md:px-8 mt-8 flex-1">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-neutral-content">Quản lý giao dịch</h1>
          <p className="text-sm text-neutral-content/60">
            Xem và xử lý các đề xuất trao đổi sách đã gửi đi hoặc nhận được.
          </p>
        </div>

        {/* Tab Headers */}
        <div className="tabs tabs-boxed bg-neutral-focus/20 border border-neutral-content/5 p-1 rounded-2xl mb-8 flex justify-center max-w-md mx-auto">
          <button
            onClick={() => setActiveTab("incoming")}
            className={`tab flex-1 rounded-xl font-bold py-2 transition-all ${
              activeTab === "incoming" ? "tab-active bg-emerald-500 text-white" : "text-neutral-content/60 hover:text-emerald-400"
            }`}
          >
            Nhận được ({incomingSwaps.length})
          </button>
          <button
            onClick={() => setActiveTab("outgoing")}
            className={`tab flex-1 rounded-xl font-bold py-2 transition-all ${
              activeTab === "outgoing" ? "tab-active bg-emerald-500 text-white" : "text-neutral-content/60 hover:text-emerald-400"
            }`}
          >
            Đã gửi ({outgoingSwaps.length})
          </button>
        </div>

        {/* List content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <span className="loading loading-spinner loading-lg text-emerald-400"></span>
            <p className="text-neutral-content/50">Đang tải danh sách giao dịch...</p>
          </div>
        ) : swapsList.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-neutral-content/10 rounded-3xl bg-neutral-focus/10">
            <ArrowRightLeft className="w-16 h-16 mx-auto text-neutral-content/30 mb-4" />
            <h3 className="text-xl font-bold text-neutral-content/75 mb-1">
              {activeTab === "incoming" ? "Không có yêu cầu nhận được" : "Chưa gửi yêu cầu nào"}
            </h3>
            <p className="text-neutral-content/50 max-w-sm mx-auto text-sm">
              {activeTab === "incoming"
                ? "Khi có ai đó muốn đổi sách của bạn, yêu cầu sẽ hiện ở đây!"
                : "Tìm kiếm các cuốn sách thú vị trên trang chủ và bấm đổi sách nhé!"}
            </p>
            {activeTab === "outgoing" && (
              <Link to="/" className="btn btn-emerald btn-sm bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white rounded-lg mt-6">
                Khám phá kho sách
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {swapsList.map((swap) => {
              const partner = activeTab === "incoming" ? swap.NguoiGui : swap.NguoiNhan;

              return (
                <div
                  key={swap._id}
                  className="p-6 bg-neutral-focus/30 border border-neutral-content/10 rounded-2xl shadow-md hover:border-neutral-content/20 transition backdrop-blur-md"
                >
                  {/* Info Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-content/10 pb-4 mb-4 gap-2">
                    <div className="flex items-center gap-2 text-sm text-neutral-content/70">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      <span>
                        Ngày yêu cầu:{" "}
                        {new Date(swap.createdAt).toLocaleDateString("vi-VN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-neutral-content/50">Trạng thái:</span>
                      {getStatusBadge(swap.TrangThai)}
                    </div>
                  </div>

                  {/* Books exchange view */}
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-6 items-center">
                    {/* Book 1 (Offered by sender) */}
                    <div className="md:col-span-3 flex items-center gap-4 bg-neutral/20 p-3 rounded-xl border border-neutral-content/5">
                      <figure className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-neutral-content/10 bg-neutral-focus">
                        <img
                          src={swap.MaSachGui?.HinhAnh}
                          alt={swap.MaSachGui?.Tensach}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                          }}
                        />
                      </figure>
                      <div className="min-w-0">
                        <span className="badge badge-xs bg-emerald-500 text-white border-none py-1 px-1.5 text-[9px] font-semibold mb-1">
                          Sách gửi đi
                        </span>
                        <h4 className="font-bold text-neutral-content text-sm truncate">{swap.MaSachGui?.Tensach}</h4>
                        <p className="text-xs text-neutral-content/60 truncate italic">{swap.MaSachGui?.TacGia}</p>
                      </div>
                    </div>

                    {/* Swap arrow icon */}
                    <div className="md:col-span-1 flex flex-col items-center justify-center gap-1 text-emerald-400">
                      <ArrowRightLeft className="w-6 h-6 hidden md:block" />
                      <div className="flex md:hidden items-center gap-1 font-bold text-xs uppercase text-neutral-content/40 py-1">
                        <span>Đổi lấy</span>
                      </div>
                    </div>

                    {/* Book 2 (Requested from receiver) */}
                    <div className="md:col-span-3 flex items-center gap-4 bg-neutral/20 p-3 rounded-xl border border-neutral-content/5">
                      <figure className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-neutral-content/10 bg-neutral-focus">
                        <img
                          src={swap.MaSachNhan?.HinhAnh}
                          alt={swap.MaSachNhan?.Tensach}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                          }}
                        />
                      </figure>
                      <div className="min-w-0">
                        <span className="badge badge-xs bg-teal-500 text-white border-none py-1 px-1.5 text-[9px] font-semibold mb-1">
                          Sách muốn nhận
                        </span>
                        <h4 className="font-bold text-neutral-content text-sm truncate">{swap.MaSachNhan?.Tensach}</h4>
                        <p className="text-xs text-neutral-content/60 truncate italic">{swap.MaSachNhan?.TacGia}</p>
                      </div>
                    </div>
                  </div>

                  {/* Message & Actions Row */}
                  <div className="border-t border-neutral-content/10 mt-5 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-xs text-neutral-content/70">
                      {activeTab === "incoming" ? "Từ đối tác: " : "Gửi đến đối tác: "}
                      <span className="font-bold text-neutral-content">{partner?.HoTen}</span>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      {/* Action buttons */}
                      {swap.TrangThai === "Chờ duyệt" && activeTab === "incoming" && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(swap._id, "Từ chối")}
                            className="btn btn-ghost text-error hover:bg-error/15 btn-sm rounded-lg"
                          >
                            <X className="w-4 h-4" /> Từ chối
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(swap._id, "Chấp nhận")}
                            className="btn btn-emerald bg-emerald-500 hover:bg-emerald-600 border-none text-white btn-sm rounded-lg"
                          >
                            <Check className="w-4 h-4" /> Đồng ý
                          </button>
                        </>
                      )}

                      {swap.TrangThai === "Chờ duyệt" && activeTab === "outgoing" && (
                        <button
                          onClick={() => handleUpdateStatus(swap._id, "Đã hủy")}
                          className="btn btn-ghost text-neutral-content/60 hover:text-error hover:bg-error/10 btn-sm rounded-lg"
                        >
                          <X className="w-4 h-4" /> Hủy yêu cầu
                        </button>
                      )}

                      <Link
                        to={`/swaps/${swap._id}`}
                        className="btn btn-ghost text-emerald-400 hover:bg-emerald-500/10 btn-sm rounded-lg flex items-center gap-1 w-full sm:w-auto"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Chi tiết & Trò chuyện
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SwapRequestsPage;
