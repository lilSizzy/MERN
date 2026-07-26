import express from "express";
import {
  getConversations,
  getMessagesWithUser,
  getUnreadMessageCount,
  sendDirectMessage,
} from "../controller/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/unread-count", protect, getUnreadMessageCount);
router.get("/conversations", protect, getConversations);
router.get("/:userId", protect, getMessagesWithUser);
router.post("/:userId", protect, sendDirectMessage);

export default router;
