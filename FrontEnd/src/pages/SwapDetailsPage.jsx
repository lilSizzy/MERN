import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { ArrowLeft, ArrowRightLeft, Send, Phone, Mail, MapPin, Calendar, Check, X } from "lucide-react";

const SwapDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [swap, setSwap] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const chatEndRef = useRef(null);

  // Fetch swap details
  const fetchSwapDetails = async () => {
    try {
      const res = await api.get(`/swaps/${id}`);
      setSwap(res.data);
    } catch (error) {
      console.error("Error loading swap details:", error);
      toast.error("Không thể tải thông tin giao dịch này");
      navigate("/swaps");
    }
  };

  // Fetch swap messages
  const fetchMessages = async () => {
    try {
      const res = await api.get(`/swaps/${id}/messages`);
      setMessages(res.data);
    } catch (error) {
      console.error("Error loading chat messages:", error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchSwapDetails(), fetchMessages()]);
      setLoading(false);
    };

    if (user) {
      initData();
    }
  }, [id, user]);

  // Set up polling for messages (every 5 seconds) to make it feel real-time!
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(() => {
      fetchMessages();
    }, 5000);

    return () => clearInterval(interval);
  }, [id, user]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const res = await api.post(`/swaps/${id}/messages`, { NoiDung: newMessage });
      setMessages((prev) => [...prev, res.data]);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Không thể gửi tin nhắn");
    } finally {
      setSending(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    const statusText =
      newStatus === "Chấp nhận" ? "đồng ý trao đổi" : newStatus === "Từ chối" ? "từ chối" : "hủy yêu cầu";

    if (window.confirm(`Bạn có chắc muốn ${statusText} giao dịch này?`)) {
      try {
        await api.put(`/swaps/${id}/status`, { status: newStatus });
        toast.success("Cập nhật trạng thái thành công!");
        fetchSwapDetails();
      } catch (error) {
        console.error("Error updating swap status:", error);
        toast.error(error.response?.data?.message || "Không thể cập nhật trạng thái");
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Chờ duyệt":
        return <span className="badge badge-warning text-warning-content border-none px-4 py-2 font-bold">Chờ duyệt</span>;
      case "Chấp nhận":
        return <span className="badge badge-success text-success-content border-none px-4 py-2 font-bold">Đồng ý</span>;
      case "Từ chối":
        return <span className="badge badge-error text-error-content border-none px-4 py-2 font-bold">Từ chối</span>;
      case "Đã hủy":
        return <span className="badge badge-ghost text-neutral-content/40 border-none px-4 py-2 font-bold">Đã hủy</span>;
      default:
        return <span className="badge px-4 py-2 font-bold">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral text-neutral-content flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <span className="loading loading-spinner loading-lg text-emerald-400"></span>
          <p className="text-neutral-content/50">Đang tải chi tiết giao dịch...</p>
        </div>
      </div>
    );
  }

  if (!swap) return null;

  const isSender = swap.NguoiGui?._id === user?._id;
  const partner = isSender ? swap.NguoiNhan : swap.NguoiGui;

  return (
    <div className="min-h-screen bg-neutral text-neutral-content flex flex-col pb-16">
      <Navbar />

      <div className="max-w-6xl mx-auto w-full px-4 md:px-8 mt-8 flex-1 flex flex-col">
        {/* Back Link */}
        <Link to="/swaps" className="inline-flex items-center gap-1 text-sm text-emerald-400 hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch flex-1">
          {/* Left panel: Swap Details */}
          <div className="lg:col-span-2 space-y-6 flex flex-col justify-between bg-neutral-focus/30 border border-neutral-content/10 p-6 md:p-8 rounded-3xl backdrop-blur-md shadow-xl">
            <div className="space-y-6">
              {/* Swap header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-content/10 pb-4 gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-neutral-content">Thông tin giao dịch</h2>
                  <p className="text-xs text-neutral-content/50 flex items-center gap-1.5 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Yêu cầu tạo ngày {new Date(swap.createdAt).toLocaleDateString("vi-VN")}</span>
                  </p>
                </div>
                <div>{getStatusBadge(swap.TrangThai)}</div>
              </div>

              {/* Side-by-Side Books */}
              <div className="grid grid-cols-1 sm:grid-cols-7 gap-6 items-center">
                {/* Book offered */}
                <div className="sm:col-span-3 card bg-neutral/30 border border-neutral-content/5 p-4 rounded-2xl flex flex-row sm:flex-col gap-4 items-center sm:text-center text-left">
                  <figure className="w-20 h-28 sm:w-28 sm:h-36 rounded-xl overflow-hidden shadow border border-neutral-content/10 flex-shrink-0 bg-neutral-focus">
                    <img
                      src={swap.MaSachGui?.HinhAnh}
                      alt={swap.MaSachGui?.Tensach}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                      }}
                    />
                  </figure>
                  <div className="space-y-1 min-w-0 w-full">
                    <span className="badge badge-xs bg-emerald-500 text-white border-none py-1.5 px-2 text-[9px] font-bold">
                      Sách của {swap.NguoiGui?.HoTen}
                    </span>
                    <h4 className="font-bold text-neutral-content text-sm sm:text-base truncate">{swap.MaSachGui?.Tensach}</h4>
                    <p className="text-xs text-neutral-content/60 italic truncate">Tác giả: {swap.MaSachGui?.TacGia}</p>
                    <p className="text-[11px] text-neutral-content/40">Tình trạng: {swap.MaSachGui?.TinhTrang}</p>
                  </div>
                </div>

                {/* Arrow */}
                <div className="sm:col-span-1 flex flex-col items-center justify-center text-emerald-400">
                  <ArrowRightLeft className="w-8 h-8 hidden sm:block animate-pulse" />
                  <div className="sm:hidden flex items-center justify-center font-bold text-xs uppercase text-neutral-content/30 py-1">
                    Đổi lấy
                  </div>
                </div>

                {/* Book requested */}
                <div className="sm:col-span-3 card bg-neutral/30 border border-neutral-content/5 p-4 rounded-2xl flex flex-row sm:flex-col gap-4 items-center sm:text-center text-left">
                  <figure className="w-20 h-28 sm:w-28 sm:h-36 rounded-xl overflow-hidden shadow border border-neutral-content/10 flex-shrink-0 bg-neutral-focus">
                    <img
                      src={swap.MaSachNhan?.HinhAnh}
                      alt={swap.MaSachNhan?.Tensach}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";
                      }}
                    />
                  </figure>
                  <div className="space-y-1 min-w-0 w-full">
                    <span className="badge badge-xs bg-teal-500 text-white border-none py-1.5 px-2 text-[9px] font-bold">
                      Sách của {swap.NguoiNhan?.HoTen}
                    </span>
                    <h4 className="font-bold text-neutral-content text-sm sm:text-base truncate">{swap.MaSachNhan?.Tensach}</h4>
                    <p className="text-xs text-neutral-content/60 italic truncate">Tác giả: {swap.MaSachNhan?.TacGia}</p>
                    <p className="text-[11px] text-neutral-content/40">Tình trạng: {swap.MaSachNhan?.TinhTrang}</p>
                  </div>
                </div>
              </div>

              {/* Initial swap note */}
              {swap.GhiChu && (
                <div className="p-4 bg-neutral/45 border border-neutral-content/5 rounded-2xl">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-content/50 mb-1.5">Lời nhắn ban đầu:</h4>
                  <p className="text-sm text-neutral-content/95 italic leading-relaxed">"{swap.GhiChu}"</p>
                </div>
              )}

              {/* Partner Contact Card */}
              <div className="border-t border-neutral-content/10 pt-6 mt-6">
                <h3 className="font-bold text-neutral-content text-base mb-3">Thông tin liên hệ đối tác</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-neutral/20 border border-neutral-content/5 rounded-xl text-xs">
                    <div className="avatar bg-emerald-500/10 w-9 h-9 rounded-full flex items-center justify-center text-emerald-300 font-bold text-sm">
                      {partner?.HoTen?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[10px] text-neutral-content/40 uppercase">Họ tên</p>
                      <p className="font-semibold text-neutral-content text-sm">{partner?.HoTen}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-neutral/20 border border-neutral-content/5 rounded-xl text-xs">
                    <Phone className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-neutral-content/40 uppercase">Số điện thoại</p>
                      <p className="font-semibold text-neutral-content text-sm">{partner?.SDT || "Chưa cung cấp"}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-neutral/20 border border-neutral-content/5 rounded-xl text-xs sm:col-span-2">
                    <MapPin className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-neutral-content/40 uppercase">Địa chỉ nhận sách</p>
                      <p className="font-semibold text-neutral-content text-sm leading-tight">
                        {partner?.Diachi || "Chưa cung cấp địa chỉ"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick action buttons */}
            {swap.TrangThai === "Chờ duyệt" && (
              <div className="border-t border-neutral-content/10 pt-6 mt-6 flex justify-end gap-2">
                {!isSender ? (
                  <>
                    <button
                      onClick={() => handleUpdateStatus("Từ chối")}
                      className="btn btn-ghost text-error hover:bg-error/10 rounded-xl"
                    >
                      <X className="w-5 h-5" />
                      Từ chối trao đổi
                    </button>
                    <button
                      onClick={() => handleUpdateStatus("Chấp nhận")}
                      className="btn btn-emerald bg-gradient-to-r from-emerald-500 to-teal-500 border-none text-white font-bold px-6 shadow-md rounded-xl"
                    >
                      <Check className="w-5 h-5" />
                      Đồng ý trao đổi
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleUpdateStatus("Đã hủy")}
                    className="btn btn-ghost text-error hover:bg-error/10 rounded-xl"
                  >
                    <X className="w-5 h-5" />
                    Hủy yêu cầu trao đổi
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right panel: Chat Box */}
          <div className="lg:col-span-1 bg-neutral-focus/30 border border-neutral-content/10 rounded-3xl backdrop-blur-md shadow-xl flex flex-col overflow-hidden h-[600px] lg:h-auto">
            {/* Chat header */}
            <div className="bg-neutral/40 border-b border-neutral-content/10 px-6 py-4">
              <h3 className="font-black text-lg text-emerald-400">Trò chuyện thương lượng</h3>
              <p className="text-xs text-neutral-content/50">Thương lượng thời gian & địa điểm giao dịch</p>
            </div>

            {/* Chat Messages area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-neutral-content/40 text-xs">
                  Không có tin nhắn nào. Bắt đầu cuộc hội thoại ngay!
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.NguoiGui?._id === user?._id;

                  return (
                    <div key={msg._id} className={`chat ${isMe ? "chat-end" : "chat-start"}`}>
                      <div className="chat-header text-[10px] text-neutral-content/40 mb-1">
                        {isMe ? "Bạn" : msg.NguoiGui?.HoTen}
                      </div>
                      <div
                        className={`chat-bubble text-sm rounded-2xl max-w-[85%] ${
                          isMe ? "chat-bubble-emerald bg-emerald-500 text-white" : "bg-neutral-focus border border-neutral-content/10 text-neutral-content"
                        }`}
                      >
                        {msg.NoiDung}
                      </div>
                      <div className="chat-footer text-[9px] text-neutral-content/30 mt-1">
                        {new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input area */}
            <form onSubmit={handleSendMessage} className="p-4 bg-neutral/40 border-t border-neutral-content/10 flex gap-2">
              <input
                type="text"
                placeholder="Nhập tin nhắn..."
                className="input input-bordered flex-1 bg-neutral/50 border-neutral-content/10 focus:border-emerald-500 focus:outline-none text-neutral-content text-sm rounded-xl"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                disabled={sending}
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="btn btn-emerald bg-emerald-500 hover:bg-emerald-600 border-none text-white btn-circle"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwapDetailsPage;
