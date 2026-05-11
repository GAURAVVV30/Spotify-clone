import mongoose from "mongoose";

const directMessageSchema = new mongoose.Schema(
  {
    sender_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true },
    related_request_id: { type: mongoose.Schema.Types.ObjectId, ref: "RequestIssue", default: null },
    read_at: { type: Date, default: null }
  },
  { timestamps: true }
);

directMessageSchema.index({ sender_id: 1, recipient_id: 1, createdAt: -1 });
directMessageSchema.index({ recipient_id: 1, read_at: 1 });

export const DirectMessage = mongoose.model("DirectMessage", directMessageSchema);

