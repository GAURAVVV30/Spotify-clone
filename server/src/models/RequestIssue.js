import mongoose from "mongoose";

const requestIssueSchema = new mongoose.Schema(
  {
    owner_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project_id: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    project_title: { type: String, required: true, trim: true },
    genre: { type: String, default: "" },
    instruments_used: [{ type: String }],
    specific_need: { type: String, required: true, trim: true },
    status: { type: String, enum: ["open", "closed"], default: "open" }
  },
  { timestamps: true }
);

requestIssueSchema.index({ createdAt: -1 });

export const RequestIssue = mongoose.model("RequestIssue", requestIssueSchema);

