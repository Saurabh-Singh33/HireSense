import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 50000 },
    requiredSkills: { type: [String], default: [] },
    preferredSkills: { type: [String], default: [] },
    experienceRequired: { type: String, default: "", maxlength: 200 },
    educationRequired: { type: String, default: "", maxlength: 300 },
    location: { type: String, default: "", trim: true, maxlength: 200 },
    workArrangement: { type: String, enum: ["Remote", "Hybrid", "On-site"], required: true, default: "On-site" },
    employmentType: { type: String, enum: ["Full-time", "Part-time", "Internship", "Contract"], required: true, default: "Full-time" },
    salaryMin: { type: Number, default: null, min: 0 },
    salaryMax: { type: Number, default: null, min: 0 },
    applicationUrl: { type: String, default: "", trim: true, maxlength: 2048 },
    applicationDeadline: { type: Date, default: null },
    status: { type: String, enum: ["draft", "published", "closed"], default: "published" },
    sourceType: { type: String, enum: ["recruiter", "external"], default: "recruiter", required: true },
    sourceName: { type: String, default: "", trim: true, maxlength: 200 },
    originalUrl: { type: String, default: "", trim: true, maxlength: 2048 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", companyName: "text", description: "text", requiredSkills: "text" });
jobSchema.index({ status: 1, location: 1, workArrangement: 1, employmentType: 1 });
jobSchema.index({ applicationDeadline: 1 });

export default mongoose.model("Job", jobSchema);
