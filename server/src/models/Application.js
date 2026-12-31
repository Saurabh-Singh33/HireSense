import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    status: { type: String, enum: ["Saved", "Applied", "Interview", "Rejected", "Offered"], default: "Saved", required: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null },
    notes: { type: String, default: "", maxlength: 2000 }
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ userId: 1, status: 1, createdAt: -1 });

export default mongoose.model("Application", applicationSchema);
