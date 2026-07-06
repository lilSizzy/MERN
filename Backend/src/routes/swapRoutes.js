import express from "express";
import {
  createSwapRequest,
  getIncomingSwaps,
  getOutgoingSwaps,
  getSwapById,
  updateSwapStatus,
  getSwapMessages,
  sendSwapMessage,
} from "../controller/swapController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createSwapRequest);
router.get("/incoming", protect, getIncomingSwaps);
router.get("/outgoing", protect, getOutgoingSwaps);
router.get("/:id", protect, getSwapById);
router.put("/:id/status", protect, updateSwapStatus);
router.get("/:id/messages", protect, getSwapMessages);
router.post("/:id/messages", protect, sendSwapMessage);

export default router;
