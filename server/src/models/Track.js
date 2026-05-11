import mongoose from "mongoose";

const trackSchema = new mongoose.Schema(
  {
    project_id: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    version_number: { type: Number, required: true },
    s3_url: { type: String, required: true },
    uploader_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    file_name: { type: String, required: true }
  },
  { timestamps: true }
);

trackSchema.index({ project_id: 1, version_number: -1 });

export const Track = mongoose.model("Track", trackSchema);
