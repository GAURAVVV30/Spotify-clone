import express from "express";
import { authRequired } from "../middleware/auth.js";
import { Comment } from "../models/Comment.js";

const router = express.Router();

router.post("/", authRequired, async (req, res) => {
  const { track_id, timestamp_in_track, text } = req.body;
  if (!track_id || typeof timestamp_in_track !== "number" || !text) {
    return res.status(400).json({
      message: "track_id, timestamp_in_track (number), and text are required."
    });
  }

  const comment = await Comment.create({
    track_id,
    timestamp_in_track,
    text,
    user_id: req.user.sub
  });

  return res.status(201).json(comment);
});

router.get("/:trackId", authRequired, async (req, res) => {
  const comments = await Comment.find({ track_id: req.params.trackId }).sort({
    timestamp_in_track: 1
  });
  return res.json(comments);
});

export default router;
