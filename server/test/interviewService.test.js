import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import InterviewSession from "../src/models/InterviewSession.js";
import {
  analyticsFromSessions,
  publicInterviewSession
} from "../src/services/interviewService.js";
import {
  createInterviewSchema,
  submitAnswerSchema,
  updateInterviewSchema
} from "../src/validators/interviewValidator.js";

function question(index, category, score, missingConcepts = []) {
  return {
    id: `q-${index + 1}`,
    index,
    category,
    prompt: `Question ${index + 1}?`,
    referenceConcepts: ["React"],
    answer: score === null ? null : {
      text: "A saved answer",
      evaluationStatus: "completed",
      evaluation: {
        score,
        dimensions: {
          technicalCorrectness: score,
          relevance: score,
          clarity: score,
          completeness: score,
          practicalReasoning: score
        },
        missingConcepts
      }
    }
  };
}

test("validates interview setup, answer, and draft update payloads", () => {
  const setup = createInterviewSchema.safeParse({
    resumeId: "0123456789abcdef01234567",
    targetRole: "Frontend developer",
    experienceLevel: "entry",
    interviewType: "mixed",
    difficulty: "beginner",
    questionCount: 6
  });
  assert.equal(setup.success, true);
  assert.equal(submitAnswerSchema.safeParse({ questionIndex: 0, answer: "A thoughtful response." }).success, true);
  assert.equal(updateInterviewSchema.safeParse({ action: "save_draft", questionIndex: 0, answer: "" }).success, true);
  assert.equal(createInterviewSchema.safeParse({ resumeId: "bad", targetRole: "x" }).success, false);
  assert.equal(submitAnswerSchema.safeParse({ questionIndex: -1, answer: "test" }).success, false);
});

test("public active sessions do not expose future questions or evaluation hints", () => {
  const session = {
    _id: new mongoose.Types.ObjectId(),
    userId: new mongoose.Types.ObjectId(),
    resumeId: new mongoose.Types.ObjectId(),
    status: "in_progress",
    targetRole: "Frontend developer",
    company: "",
    experienceLevel: "entry",
    interviewType: "technical",
    difficulty: "beginner",
    questionCount: 3,
    questionGenerationMode: "rule_based_fallback",
    questionGenerationDisclaimer: "Practice only.",
    currentQuestionIndex: 0,
    draftQuestionIndex: 0,
    draftAnswerText: "Saved draft",
    questions: [question(0, "technical", null), question(1, "project", null), question(2, "hr", null)],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const response = publicInterviewSession(session);
  assert.equal(response.questions.length, 1);
  assert.equal(response.currentQuestion.prompt, "Question 1?");
  assert.equal(response.draftAnswer, "Saved draft");
  assert.equal("referenceConcepts" in response.currentQuestion, false);
});

test("analytics use completed sessions only and calculate genuine trend and gaps", () => {
  const completed = {
    _id: new mongoose.Types.ObjectId(),
    status: "completed",
    targetRole: "Frontend developer",
    interviewType: "technical",
    completedAt: new Date("2026-01-01T10:00:00Z"),
    questions: [
      question(0, "technical", 80, ["React"]),
      question(1, "behavioral", 60, ["React"])
    ]
  };
  const incomplete = {
    _id: new mongoose.Types.ObjectId(),
    status: "in_progress",
    questions: [question(0, "technical", 100)]
  };

  const result = analyticsFromSessions([completed, incomplete]);
  assert.equal(result.completedSessions, 1);
  assert.equal(result.questionsAnswered, 2);
  assert.equal(result.overallScore, 70);
  assert.equal(result.technicalPerformance, 80);
  assert.equal(result.communicationPerformance, 70);
  assert.equal(result.recurringWeaknesses[0].topic, "React");
  assert.equal(result.improvementTrend.length, 1);
});

test("empty analytics has no fabricated score or history", () => {
  const result = analyticsFromSessions([]);
  assert.equal(result.completedSessions, 0);
  assert.equal(result.overallScore, null);
  assert.deepEqual(result.improvementTrend, []);
  assert.deepEqual(result.strongestAreas, []);
});

test("session schema rejects unsupported status and enforces persisted question data", async () => {
  const session = new InterviewSession({
    userId: new mongoose.Types.ObjectId(),
    resumeId: new mongoose.Types.ObjectId(),
    status: "paused",
    targetRole: "Frontend developer",
    experienceLevel: "entry",
    interviewType: "technical",
    difficulty: "beginner",
    questionCount: 3,
    questionGenerationMode: "rule_based_fallback",
    questionGenerationDisclaimer: "Practice only.",
    questions: [
      { id: "q-1", index: 0, category: "technical", prompt: "Explain a technical concept." },
      { id: "q-2", index: 1, category: "technical", prompt: "Explain a second concept." },
      { id: "q-3", index: 2, category: "technical", prompt: "Explain a third concept." }
    ]
  });

  const validationError = await session.validate().then(() => null, (error) => error);
  assert.ok(validationError);
  assert.equal(validationError.errors.status.kind, "enum");
});
