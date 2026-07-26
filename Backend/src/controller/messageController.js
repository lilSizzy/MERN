import mongoose from "mongoose";
import TinNhan from "../Models/Tin_Nhan.js";
import NguoiDung from "../Models/NguoiDung.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getUnreadMessageCount = async (req, res) => {
  try {
    const count = await TinNhan.countDocuments({
      NguoiNhan: req.user._id,
      DaDoc: false,
    });

    res.status(200).json({ count });
  } catch (error) {
    console.error("Error counting unread messages:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải thông báo tin nhắn" });
  }
};

export const getConversations = async (req, res) => {
  try {
    const myId = req.user._id;
    const messages = await TinNhan.find({
      MaYeuCau: null,
      $or: [{ NguoiGui: myId }, { NguoiNhan: myId }],
    })
      .populate("NguoiGui", "HoTen Email")
      .populate("NguoiNhan", "HoTen Email")
      .sort({ createdAt: -1 });

    const conversations = new Map();

    messages.forEach((message) => {
      const senderId = message.NguoiGui?._id?.toString();
      const receiverId = message.NguoiNhan?._id?.toString();
      const partner = senderId === myId.toString() ? message.NguoiNhan : message.NguoiGui;

      if (!partner?._id) return;

      const partnerId = partner._id.toString();
      const current = conversations.get(partnerId);
      const unreadIncrement =
        receiverId === myId.toString() && !message.DaDoc ? 1 : 0;

      if (!current) {
        conversations.set(partnerId, {
          user: partner,
          lastMessage: message,
          unreadCount: unreadIncrement,
        });
      } else {
        current.unreadCount += unreadIncrement;
      }
    });

    res.status(200).json(Array.from(conversations.values()));
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải danh sách hội thoại" });
  }
};

export const getMessagesWithUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({ message: "Người dùng không hợp lệ" });
    }

    const partner = await NguoiDung.findById(userId).select("HoTen Email SDT Diachi");
    if (!partner) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    await TinNhan.updateMany(
      {
        MaYeuCau: null,
        NguoiGui: userId,
        NguoiNhan: req.user._id,
        DaDoc: false,
      },
      { DaDoc: true }
    );

    const messages = await TinNhan.find({
      MaYeuCau: null,
      $or: [
        { NguoiGui: req.user._id, NguoiNhan: userId },
        { NguoiGui: userId, NguoiNhan: req.user._id },
      ],
    })
      .populate("NguoiGui", "HoTen Email")
      .populate("NguoiNhan", "HoTen Email")
      .sort({ createdAt: 1 });

    res.status(200).json({ partner, messages });
  } catch (error) {
    console.error("Error fetching direct messages:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải tin nhắn" });
  }
};

export const sendDirectMessage = async (req, res) => {
  try {
    const { userId } = req.params;
    const { NoiDung } = req.body;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({ message: "Người dùng không hợp lệ" });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: "Bạn không thể tự nhắn tin cho chính mình" });
    }

    if (!NoiDung?.trim()) {
      return res.status(400).json({ message: "Nội dung tin nhắn trống" });
    }

    const receiver = await NguoiDung.findById(userId);
    if (!receiver) {
      return res.status(404).json({ message: "Không tìm thấy người nhận" });
    }

    const message = await TinNhan.create({
      MaYeuCau: null,
      NguoiGui: req.user._id,
      NguoiNhan: userId,
      NoiDung: NoiDung.trim(),
    });

    const populatedMessage = await TinNhan.findById(message._id)
      .populate("NguoiGui", "HoTen Email")
      .populate("NguoiNhan", "HoTen Email");

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error("Error sending direct message:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi gửi tin nhắn" });
  }
};
