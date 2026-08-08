import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, MessageCircle, Search, Send, UserRound } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const MessagesPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { userId } = useParams();
  const navigate = useNavigate();
  const chatEndRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeUserId, setActiveUserId] = useState(userId || "");
  const [partner, setPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchSidebarData = async () => {
    const [conversationsRes, usersRes] = await Promise.all([
      api.get("/messages/conversations"),
      api.get("/users/directory"),
    ]);
    setConversations(conversationsRes.data);
    setUsers(usersRes.data);
  };

  const fetchConversation = async (selectedUserId = activeUserId) => {
    if (!selectedUserId) return;

    try {
      const res = await api.get(`/messages/${selectedUserId}`);
      setPartner(res.data.partner);
      setMessages(res.data.messages);
      await fetchSidebarData();
    } catch (error) {
      console.error("Error loading messages:", error);
      toast.error(error.response?.data?.message || "Không thể tải tin nhắn");
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Vui lòng đăng nhập để xem tin nhắn");
      navigate("/login");
      return;
    }

    if (!user) return;

    const init = async () => {
      try {
        setLoading(true);
        await fetchSidebarData();
        if (userId) {
          setActiveUserId(userId);
          await fetchConversation(userId);
        }
      } catch (error) {
        console.error("Error initializing messages:", error);
        toast.error("Không thể tải hộp thư");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [user, authLoading, userId, navigate]);

  useEffect(() => {
    if (!user || !activeUserId) return;

    const interval = setInterval(() => {
      fetchConversation(activeUserId);
    }, 5000);

    return () => clearInterval(interval);
  }, [user, activeUserId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectUser = async (selectedUserId) => {
    setActiveUserId(selectedUserId);
    navigate(`/messages/${selectedUserId}`);
    await fetchConversation(selectedUserId);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeUserId || !newMessage.trim()) return;

    try {
      setSending(true);
      const res = await api.post(`/messages/${activeUserId}`, { NoiDung: newMessage });
      setMessages((prev) => [...prev, res.data]);
      setNewMessage("");
      await fetchSidebarData();
    } catch (error) {
      console.error("Error sending direct message:", error);
      toast.error(error.response?.data?.message || "Không thể gửi tin nhắn");
    } finally {
      setSending(false);
    }
  };

  const knownConversationUserIds = new Set(conversations.map((item) => item.user?._id));
  const people = [
    ...conversations.map((item) => ({
      ...item.user,
      lastMessage: item.lastMessage,
      unreadCount: item.unreadCount,
    })),
    ...users
      .filter((item) => !knownConversationUserIds.has(item._id))
      .map((item) => ({ ...item, lastMessage: null, unreadCount: 0 })),
  ].filter((item) => item.HoTen?.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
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

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 mt-8 flex-1">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-emerald-400 hover:underline mb-5">
          <ArrowLeft className="w-4 h-4" /> Trang chủ
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 min-h-[70vh]">
          <aside className="bg-neutral-focus/30 border border-neutral-content/10 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-neutral-content/10">
              <h1 className="text-2xl font-black text-neutral-content flex items-center gap-2">
                <MessageCircle className="w-6 h-6 text-emerald-400" />
                Tin nhắn
              </h1>
              <div className="relative mt-4">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-content/40" />
                <input
                  type="text"
                  placeholder="Tìm người dùng..."
                  className="input input-bordered w-full pl-9 bg-neutral/50 border-neutral-content/10 rounded-xl text-sm focus:border-emerald-500 focus:outline-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="max-h-[62vh] overflow-y-auto">
              {people.length === 0 ? (
                <div className="p-6 text-sm text-neutral-content/50 text-center">Chưa có người dùng phù hợp.</div>
              ) : (
                people.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => handleSelectUser(item._id)}
                    className={`w-full flex items-center gap-3 p-4 text-left border-b border-neutral-content/5 hover:bg-emerald-500/10 transition ${
                      activeUserId === item._id ? "bg-emerald-500/10" : ""
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-bold shrink-0">
                      {item.HoTen?.charAt(0).toUpperCase() || <UserRound className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold truncate">{item.HoTen}</p>
                        {item.unreadCount > 0 && (
                          <span className="badge badge-sm bg-emerald-500 border-none text-white">{item.unreadCount}</span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-content/50 truncate">
                        {item.lastMessage?.NoiDung || item.Email}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>

          <section className="bg-neutral-focus/30 border border-neutral-content/10 rounded-2xl overflow-hidden flex flex-col min-h-[70vh]">
            {activeUserId && partner ? (
              <>
                <div className="px-6 py-4 border-b border-neutral-content/10 bg-neutral/30 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-bold">
                    {partner.HoTen?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-black text-lg">{partner.HoTen}</h2>
                    <p className="text-xs text-neutral-content/50">{partner.Email}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-neutral-content/45 text-sm text-center">
                      Chưa có tin nhắn nào. Bắt đầu cuộc trò chuyện nhé.
                    </div>
                  ) : (
                    messages.map((message) => {
                      const isMe = message.NguoiGui?._id === user?._id;

                      return (
                        <div key={message._id} className={`chat ${isMe ? "chat-end" : "chat-start"}`}>
                          <div
                            className={`chat-bubble max-w-[85%] rounded-2xl text-sm ${
                              isMe ? "bg-emerald-500 text-white" : "bg-neutral border border-neutral-content/10 text-neutral-content"
                            }`}
                          >
                            {message.NoiDung}
                          </div>
                          <div className="chat-footer text-[10px] text-neutral-content/35 mt-1">
                            {new Date(message.createdAt).toLocaleString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-neutral-content/10 bg-neutral/30 flex gap-2">
                  <input
                    type="text"
                    placeholder="Nhập tin nhắn..."
                    className="input input-bordered flex-1 bg-neutral/50 border-neutral-content/10 rounded-xl focus:border-emerald-500 focus:outline-none"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    disabled={sending || !newMessage.trim()}
                    className="btn btn-emerald btn-circle bg-emerald-500 hover:bg-emerald-600 border-none text-white"
                  >
                    {sending ? <span className="loading loading-spinner loading-xs"></span> : <Send className="w-4 h-4" />}
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-neutral-content/50">
                <MessageCircle className="w-14 h-14 text-emerald-400/50 mb-3" />
                <h2 className="font-bold text-neutral-content/80">Chọn một người để bắt đầu nhắn tin</h2>
                <p className="text-sm max-w-sm mt-1">Bạn có thể nhắn với người đăng sách hoặc chọn bất kỳ người dùng nào trong danh sách.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default MessagesPage;
