import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import LearningProgress from "../src/models/LearningProgress.js";
import {
  buildLearningTopics,
  learningTopicKey
} from "../src/services/learningRoadmapService.js";
import { updateLearningProgressSchema } from "../src/validators/learningRoadmapValidator.js";

function session(id, status, questions) {
  return { _id: id, status, completedAt: new Date("2026-01-01T10:00:00Z"), questions };
}

function answeredQuestion(score, missingConcepts, submittedAt = new Date("2026-01-01T09:00:00Z")) {
  return {
    answer: {
      submittedAt,
      evaluationStatus: "completed",
      evaluation: { score, missingConcepts }
    }
  };
}

test("builds prioritized learning topics only from completed interview feedback", () => {
  const firstSessionId = new mongoose.Types.ObjectId();
  const secondSessionId = new mongoose.Types.ObjectId();
  const topics = buildLearningTopics([
    session(firstSessionId, "completed", [
      answeredQuestion(60, ["React", "React", "State management"])
    ]),
    session(secondSessionId, "completed", [
      answeredQuestion(80, ["react"])
    ]),
    session(new mongoose.Types.ObjectId(), "in_progress", [
      answeredQuestion(10, ["Unfinished topic"])
    ])
  ]);
  const react = topics.find((topic) => topic.topic.toLowerCase() === "react");

  assert.equal(react.occurrences, 2);
  assert.equal(react.sourceInterviewCount, 2);
  assert.equal(react.averageScore, 70);
  assert.equal(topics.some((topic) => topic.topic === "Unfinished topic"), false);
  assert.match(react.recommendation, /React/);
});

test("topic keys are stable, URL-safe, and distinguish punctuation variants", () => {
  assert.equal(learningTopicKey("React"), learningTopicKey("react"));
  assert.notEqual(learningTopicKey("C++"), learningTopicKey("C#"));
  assert.match(learningTopicKey("C++"), /^[a-z0-9-]+$/);
});

test("progress updates accept only supported statuses and reject extra fields", () => {
  assert.equal(updateLearningProgressSchema.safeParse({ status: "in_progress" }).success, true);
  assert.equal(updateLearningProgressSchema.safeParse({ status: "paused" }).success, false);
  assert.equal(updateLearningProgressSchema.safeParse({ status: "completed", topic: "React" }).success, false);
});

test("learning progress model rejects unsupported statuses", async () => {
  const progress = new LearningProgress({
    userId: new mongoose.Types.ObjectId(),
    topicKey: "react-1234abcd",
    topic: "React",
    status: "paused"
  });
  const validationError = await progress.validate().then(() => null, (error) => error);

  assert.ok(validationError);
  assert.equal(validationError.errors.status.kind, "enum");
});
