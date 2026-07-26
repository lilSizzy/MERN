import YeuCauTraoDoi from "../Models/Yeu_Cau_Trao_Doi.js";
import Sach from "../Models/Sach.js";
import TinNhan from "../Models/Tin_Nhan.js";

// @desc    Create a new swap request
// @route   POST /api/swaps
// @access  Private
export const createSwapRequest = async (req, res) => {
  try {
    const { MaSachGui, MaSachNhan, GhiChu } = req.body;

    if (!MaSachGui || !MaSachNhan) {
      return res.status(400).json({ message: "Thiếu thông tin sách gửi hoặc sách nhận" });
    }

    // Find requested book (MaSachNhan)
    const bookNhan = await Sach.findById(MaSachNhan);
    if (!bookNhan) {
      return res.status(404).json({ message: "Không tìm thấy sách bạn muốn đổi" });
    }

    if (bookNhan.TrangThai !== "Sẵn sàng") {
      return res.status(400).json({ message: "Sách muốn đổi hiện đã được trao đổi hoặc không sẵn sàng" });
    }

    // Find offered book (MaSachGui)
    const bookGui = await Sach.findById(MaSachGui);
    if (!bookGui) {
      return res.status(404).json({ message: "Không tìm thấy sách bạn đề nghị gửi đi" });
    }

    if (bookGui.MaND.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn không sở hữu cuốn sách đề nghị gửi" });
    }

    if (bookGui.TrangThai !== "Sẵn sàng") {
      return res.status(400).json({ message: "Sách bạn đề nghị gửi hiện không sẵn sàng" });
    }

    if (bookNhan.MaND.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Bạn không thể tự trao đổi sách với chính mình" });
    }

    // Check if swap already exists
    const swapExists = await YeuCauTraoDoi.findOne({
      NguoiGui: req.user._id,
      NguoiNhan: bookNhan.MaND,
      MaSachGui,
      MaSachNhan,
      TrangThai: "Chờ duyệt",
    });

    if (swapExists) {
      return res.status(400).json({ message: "Bạn đã gửi yêu cầu trao đổi hai cuốn sách này rồi" });
    }

    // Create swap request
    const swap = await YeuCauTraoDoi.create({
      NguoiGui: req.user._id,
      NguoiNhan: bookNhan.MaND,
      MaSachGui,
      MaSachNhan,
      GhiChu: GhiChu || "",
      TrangThai: "Chờ duyệt",
    });

    res.status(201).json(swap);
  } catch (error) {
    console.error("Error creating swap request:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tạo yêu cầu trao đổi" });
  }
};

// @desc    Get incoming swap requests
// @route   GET /api/swaps/incoming
// @access  Private
export const getIncomingSwaps = async (req, res) => {
  try {
    const swaps = await YeuCauTraoDoi.find({ NguoiNhan: req.user._id })
      .populate("NguoiGui", "HoTen Email SDT Diachi")
      .populate("MaSachGui")
      .populate("MaSachNhan")
      .sort({ createdAt: -1 });

    res.status(200).json(swaps);
  } catch (error) {
    console.error("Error fetching incoming swaps:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải yêu cầu nhận được" });
  }
};

// @desc    Get outgoing swap requests
// @route   GET /api/swaps/outgoing
// @access  Private
export const getOutgoingSwaps = async (req, res) => {
  try {
    const swaps = await YeuCauTraoDoi.find({ NguoiGui: req.user._id })
      .populate("NguoiNhan", "HoTen Email SDT Diachi")
      .populate("MaSachGui")
      .populate("MaSachNhan")
      .sort({ createdAt: -1 });

    res.status(200).json(swaps);
  } catch (error) {
    console.error("Error fetching outgoing swaps:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải yêu cầu đã gửi" });
  }
};

// @desc    Get swap request details
// @route   GET /api/swaps/:id
// @access  Private
export const getSwapById = async (req, res) => {
  try {
    const swap = await YeuCauTraoDoi.findById(req.params.id)
      .populate("NguoiGui", "HoTen Email SDT Diachi")
      .populate("NguoiNhan", "HoTen Email SDT Diachi")
      .populate("MaSachGui")
      .populate("MaSachNhan");

    if (!swap) {
      return res.status(404).json({ message: "Không tìm thấy giao dịch trao đổi này" });
    }

    // Check authorization
    if (
      swap.NguoiGui._id.toString() !== req.user._id.toString() &&
      swap.NguoiNhan._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Bạn không được phép truy cập giao dịch này" });
    }

    res.status(200).json(swap);
  } catch (error) {
    console.error("Error fetching swap details:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải chi tiết giao dịch" });
  }
};

// @desc    Update swap request status (Approve, Reject, or Cancel)
// @route   PUT /api/swaps/:id/status
// @access  Private
export const updateSwapStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'Chấp nhận', 'Từ chối', 'Đã hủy'
    const swap = await YeuCauTraoDoi.findById(req.params.id);

    if (!swap) {
      return res.status(404).json({ message: "Không tìm thấy giao dịch trao đổi" });
    }

    const isSender = swap.NguoiGui.toString() === req.user._id.toString();
    const isReceiver = swap.NguoiNhan.toString() === req.user._id.toString();

    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "Bạn không được quyền thực hiện hành động này" });
    }

    if (swap.TrangThai !== "Chờ duyệt") {
      return res.status(400).json({ message: "Giao dịch đã kết thúc, không thể đổi trạng thái" });
    }

    if (status === "Chấp nhận") {
      if (!isReceiver) {
        return res.status(403).json({ message: "Chỉ người nhận mới có quyền đồng ý trao đổi" });
      }

      // Check if both books are still available
      const bookGui = await Sach.findById(swap.MaSachGui);
      const bookNhan = await Sach.findById(swap.MaSachNhan);

      if (!bookGui || !bookNhan || bookGui.TrangThai !== "Sẵn sàng" || bookNhan.TrangThai !== "Sẵn sàng") {
        return res.status(400).json({ message: "Một trong hai cuốn sách không còn sẵn sàng để trao đổi" });
      }

      // Approve swap
      swap.TrangThai = "Chấp nhận";
      await swap.save();

      // Update book statuses
      bookGui.TrangThai = "Đã trao đổi";
      bookNhan.TrangThai = "Đã trao đổi";
      await bookGui.save();
      await bookNhan.save();

      // Reject all other pending swaps involving either of these books
      await YeuCauTraoDoi.updateMany(
        {
          _id: { $ne: swap._id },
          TrangThai: "Chờ duyệt",
          $or: [
            { MaSachGui: swap.MaSachGui },
            { MaSachGui: swap.MaSachNhan },
            { MaSachNhan: swap.MaSachGui },
            { MaSachNhan: swap.MaSachNhan },
          ],
        },
        { TrangThai: "Từ chối" }
      );
    } else if (status === "Từ chối") {
      if (!isReceiver) {
        return res.status(403).json({ message: "Chỉ người nhận mới có quyền từ chối trao đổi" });
      }
      swap.TrangThai = "Từ chối";
      await swap.save();
    } else if (status === "Đã hủy") {
      if (!isSender) {
        return res.status(403).json({ message: "Chỉ người gửi mới có quyền hủy yêu cầu" });
      }
      swap.TrangThai = "Đã hủy";
      await swap.save();
    } else {
      return res.status(400).json({ message: "Trạng thái cập nhật không hợp lệ" });
    }

    res.status(200).json(swap);
  } catch (error) {
    console.error("Error updating swap status:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi cập nhật trạng thái trao đổi" });
  }
};

// @desc    Send a chat message inside a swap request
// @route   POST /api/swaps/:id/messages
// @access  Private
export const sendSwapMessage = async (req, res) => {
  try {
    const { NoiDung } = req.body;
    if (!NoiDung) {
      return res.status(400).json({ message: "Nội dung tin nhắn trống" });
    }

    const swap = await YeuCauTraoDoi.findById(req.params.id);
    if (!swap) {
      return res.status(404).json({ message: "Không tìm thấy giao dịch" });
    }

    const isSender = swap.NguoiGui.toString() === req.user._id.toString();
    const isReceiver = swap.NguoiNhan.toString() === req.user._id.toString();

    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "Bạn không thuộc giao dịch này để nhắn tin" });
    }

    const message = await TinNhan.create({
      MaYeuCau: req.params.id,
      NguoiGui: req.user._id,
      NguoiNhan: isSender ? swap.NguoiNhan : swap.NguoiGui,
      NoiDung,
    });

    const populatedMessage = await TinNhan.findById(message._id).populate("NguoiGui", "HoTen Email");

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi gửi tin nhắn" });
  }
};

// @desc    Get swap message history
// @route   GET /api/swaps/:id/messages
// @access  Private
export const getSwapMessages = async (req, res) => {
  try {
    const swap = await YeuCauTraoDoi.findById(req.params.id);
    if (!swap) {
      return res.status(404).json({ message: "Không tìm thấy giao dịch" });
    }

    const isSender = swap.NguoiGui.toString() === req.user._id.toString();
    const isReceiver = swap.NguoiNhan.toString() === req.user._id.toString();

    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "Bạn không có quyền đọc tin nhắn giao dịch này" });
    }

    await TinNhan.updateMany(
      {
        MaYeuCau: req.params.id,
        NguoiNhan: req.user._id,
        DaDoc: false,
      },
      { DaDoc: true }
    );

    const messages = await TinNhan.find({ MaYeuCau: req.params.id })
      .populate("NguoiGui", "HoTen Email")
      .sort({ createdAt: 1 }); // Chronological order

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching swap messages:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi tải tin nhắn" });
  }
};
