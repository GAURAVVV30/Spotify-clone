import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    track_id: { type: mongoose.Schema.Types.ObjectId, ref: "Track", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    timestamp_in_track: { type: Number, required: true, min: 0 },
    text: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

commentSchema.index({ track_id: 1, timestamp_in_track: 1 });

export const Comment = mongoose.model("Comment", commentSchema);
