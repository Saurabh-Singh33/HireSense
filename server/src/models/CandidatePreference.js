import mongoose from "mongoose";

const candidatePreferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    preferredRole: { type: String, default: "", trim: true, maxlength: 160 },
    preferredLocation: { type: String, default: "", trim: true, maxlength: 200 },
    workArrangement: { type: String, enum: ["", "Remote", "Hybrid", "On-site"], default: "" },
    employmentType: { type: String, enum: ["", "Full-time", "Part-time", "Internship", "Contract"], default: "" },
    experienceLevel: { type: String, enum: ["", "entry", "mid", "senior", "lead"], default: "" },
    salaryExpectation: { type: Number, default: null, min: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("CandidatePreference", candidatePreferenceSchema);
