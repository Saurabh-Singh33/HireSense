import mongoose from "mongoose";

const evaluationSchema = new mongoose.Schema(
  {
    score: { type: Number, min: 0, max: 100, required: true },
    dimensions: {
      technicalCorrectness: { type: Number, min: 0, max: 100, required: true },
      relevance: { type: Number, min: 0, max: 100, required: true },
      clarity: { type: Number, min: 0, max: 100, required: true },
      completeness: { type: Number, min: 0, max: 100, required: true },
      practicalReasoning: { type: Number, min: 0, max: 100, required: true }
    },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    missingConcepts: { type: [String], default: [] },
    suggestedImprovements: { type: [String], default: [] },
    exampleAnswer: { type: String, required: true, maxlength: 2000 },
    followUpQuestion: { type: String, default: null, maxlength: 600 },
    evaluationMode: { type: String, enum: ["rule_based_fallback"], required: true },
    disclaimer: { type: String, required: true, maxlength: 500 }
  },
  { _id: false }
);

const answerSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, maxlength: 10000 },
    submittedAt: { type: Date, required: true, default: Date.now },
    evaluationStatus: { type: String, enum: ["pending", "completed", "failed"], required: true },
    evaluation: { type: evaluationSchema, default: null }
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, maxlength: 40 },
    index: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: ["technical", "problem_solving", "project", "behavioral", "hr", "scenario"],
      required: true
    },
    prompt: { type: String, required: true, maxlength: 1200 },
    referenceConcepts: { type: [String], default: [] },
    answer: { type: answerSchema, default: null }
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    status: {
      type: String,
      enum: ["created", "in_progress", "completed", "abandoned"],
      default: "created",
      required: true
    },
    targetRole: { type: String, required: true, trim: true, maxlength: 160 },
    company: { type: String, default: "", trim: true, maxlength: 160 },
    experienceLevel: { type: String, enum: ["entry", "mid", "senior", "lead"], required: true },
    interviewType: { type: String, enum: ["technical", "hr", "behavioral", "project", "mixed"], required: true },
    difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
    questionCount: { type: Number, required: true, min: 3, max: 15 },
    questionGenerationMode: { type: String, enum: ["rule_based_fallback"], required: true },
    questionGenerationDisclaimer: { type: String, required: true, maxlength: 500 },
    questions: { type: [questionSchema], required: true, validate: [(items) => items.length >= 3, "At least three questions are required."] },
    currentQuestionIndex: { type: Number, default: 0, min: 0 },
    answeringQuestionIndex: { type: Number, default: null, min: 0 },
    draftQuestionIndex: { type: Number, default: 0, min: 0 },
    draftAnswerText: { type: String, default: "", maxlength: 10000 },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    abandonedAt: { type: Date, default: null }
  },
  { timestamps: true, optimisticConcurrency: true }
);

interviewSessionSchema.index({ userId: 1, createdAt: -1 });
interviewSessionSchema.index({ userId: 1, status: 1, updatedAt: -1 });

export default mongoose.model("InterviewSession", interviewSessionSchema);
