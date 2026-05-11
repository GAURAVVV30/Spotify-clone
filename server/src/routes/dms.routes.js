import express from "express";
import mongoose from "mongoose";
import { authRequired } from "../middleware/auth.js";
import { DirectMessage } from "../models/DirectMessage.js";
import { User } from "../models/User.js";

const router = express.Router();
const CHAT_CLEARED_MARKER = "__CHAT_CLEARED__";

router.get("/threads", authRequired, async (req, res) => {
  const userId = req.user.sub;

  const rows = await DirectMessage.aggregate([
    {
      $match: {
        $or: [
          { sender_id: new mongoose.Types.ObjectId(userId) },
          { recipient_id: new mongoose.Types.ObjectId(userId) }
        ]
      }
    },
    { $sort: { createdAt: -1 } },
    {
      $project: {
        text: 1,
        createdAt: 1,
        partner_id: {
          $cond: [{ $eq: ["$sender_id", new mongoose.Types.ObjectId(userId)] }, "$recipient_id", "$sender_id"]
        }
      }
    },
    {
      $group: {
        _id: "$partner_id",
        last_text: { $first: "$text" },
        last_created_at: { $first: "$createdAt" }
      }
    },
    { $sort: { last_created_at: -1 } }
  ]);

  const partnerIds = rows.map((r) => r._id);
  const users = await User.find({ _id: { $in: partnerIds } }, { username: 1, email: 1 }).lean();
  const usersById = new Map(users.map((u) => [String(u._id), u]));

  const threads = rows.map((r) => ({
    partner_id: String(r._id),
    partner: usersById.get(String(r._id)) || null,
    last_text: r.last_text === CHAT_CLEARED_MARKER ? "" : r.last_text,
    last_created_at: r.last_created_at
  }));
  return res.json(threads);
});

router.get("/", authRequired, async (req, res) => {
  const userId = req.user.sub;
  const withUser = req.query.withUser;
  if (!withUser) return res.status(400).json({ message: "withUser query is required." });

  const messages = await DirectMessage.find({
    $or: [
      { sender_id: userId, recipient_id: withUser },
      { sender_id: withUser, recipient_id: userId }
    ]
  })
    .sort({ createdAt: 1 })
    .lean();

  return res.json(messages.filter((m) => m.text !== CHAT_CLEARED_MARKER));
});

router.post("/", authRequired, async (req, res) => {
  const { recipient_id, text, related_request_id } = req.body;
  if (!recipient_id || !text) {
    return res.status(400).json({ message: "recipient_id and text are required." });
  }
  if (recipient_id === req.user.sub) {
    return res.status(400).json({ message: "Cannot send DM to yourself." });
  }

  const recipient = await User.findById(recipient_id);
  if (!recipient) return res.status(404).json({ message: "Recipient not found." });

  const message = await DirectMessage.create({
    sender_id: req.user.sub,
    recipient_id,
    text,
    related_request_id: related_request_id || null
  });
  return res.status(201).json(message);
});

router.delete("/thread/:partnerId", authRequired, async (req, res) => {
  const userId = req.user.sub;
  const partnerId = req.params.partnerId;

  await DirectMessage.deleteMany({
    $or: [
      { sender_id: userId, recipient_id: partnerId },
      { sender_id: partnerId, recipient_id: userId }
    ]
  });

  return res.json({ message: "Chat thread deleted." });
});

router.post("/thread/:partnerId/clear", authRequired, async (req, res) => {
  const userId = req.user.sub;
  const partnerId = req.params.partnerId;

  const partner = await User.findById(partnerId);
  if (!partner) return res.status(404).json({ message: "User not found." });

  await DirectMessage.deleteMany({
    $or: [
      { sender_id: userId, recipient_id: partnerId },
      { sender_id: partnerId, recipient_id: userId }
    ]
  });

  // Keep thread presence without showing content in chat window.
  await DirectMessage.create({
    sender_id: userId,
    recipient_id: partnerId,
    text: CHAT_CLEARED_MARKER
  });

  return res.json({ message: "Chat cleared." });
});

export default router;

