import mongoose from "mongoose";

const permissionsSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["viewer", "editor", "owner"], default: "viewer" }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    owner_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    collaborator_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    genre: { type: String, default: "" },
    is_completed: { type: Boolean, default: false },
    lyrics_note: { type: String, default: "" },
    lyric_instruments: [{ type: String }],
    permissions: [permissionsSchema]
  },
  { timestamps: true }
);

export const Project = mongoose.model("Project", projectSchema);
