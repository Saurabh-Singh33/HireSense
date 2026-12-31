import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true, index: true },
    jobDescription: { type: String, required: true, maxlength: 50000 },
    matchScore: { type: Number, required: true, min: 0, max: 100 },
    overallScore: { type: Number, min: 0, max: 100, default: null },
    componentScores: { type: mongoose.Schema.Types.Mixed, default: {} },
    matchingSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    matchedSkills: { type: [String], default: [] },
    missingRequiredSkills: { type: [String], default: [] },
    missingPreferredSkills: { type: [String], default: [] },
    relevantProjects: { type: [String], default: [] },
    relevantExperience: { type: [String], default: [] },
    explanations: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    modelVersion: { type: String, required: true },
    scoringVersion: { type: String, default: null },
    explanation: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

analysisSchema.index({ userId: 1, resumeId: 1, createdAt: -1 });

export default mongoose.model("Analysis", analysisSchema);
