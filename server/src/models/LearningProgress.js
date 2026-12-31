import mongoose from "mongoose";

const learningProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    topicKey: { type: String, required: true, trim: true, maxlength: 100 },
    topic: { type: String, required: true, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
      required: true
    }
  },
  { timestamps: true }
);

learningProgressSchema.index({ userId: 1, topicKey: 1 }, { unique: true });

export default mongoose.model("LearningProgress", learningProgressSchema);
