import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    originalFilename: { type: String, required: true, trim: true, maxlength: 255 },
    storedFilename: { type: String, required: true },
    fileSize: { type: Number, required: true, min: 1 },
    mimeType: { type: String, required: true },
    storageKey: { type: String, required: true },
    extractedText: { type: String, default: "" },
    extractedData: { type: mongoose.Schema.Types.Mixed, default: {} },
    processingStatus: {
      type: String,
      enum: ["uploaded", "processing", "completed", "failed"],
      default: "uploaded",
      required: true
    },
    processingError: { type: String, default: null },
    pageCount: { type: Number, default: null, min: 0 }
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, createdAt: -1 });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
