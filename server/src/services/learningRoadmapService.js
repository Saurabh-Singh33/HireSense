import { createHash } from "node:crypto";
import mongoose from "mongoose";
import InterviewSession from "../models/InterviewSession.js";
import LearningProgress from "../models/LearningProgress.js";

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function learningTopicKey(topic) {
  const normalized = topic.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const slug = normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/g, "");
  if (!slug) return "";
  const hash = createHash("sha256").update(normalized).digest("hex").slice(0, 8);
  return `${slug}-${hash}`;
}

export function buildLearningTopics(sessions) {
  const topics = new Map();

  for (const session of sessions) {
    if (session.status !== "completed") continue;
    const sessionId = String(session._id || session.id || "");
    for (const question of session.questions || []) {
      const answer = question.answer;
      const evaluation = answer?.evaluation;
      if (answer?.evaluationStatus !== "completed" || !evaluation) continue;

      const seenInAnswer = new Set();
      for (const rawTopic of evaluation.missingConcepts || []) {
        if (typeof rawTopic !== "string") continue;
        const topic = rawTopic.trim().replace(/\s+/g, " ").slice(0, 120);
        const topicKey = learningTopicKey(topic);
        if (!topicKey || seenInAnswer.has(topicKey)) continue;
        seenInAnswer.add(topicKey);

        let item = topics.get(topicKey);
        if (!item) {
          item = {
            topicKey,
            topic,
            occurrences: 0,
            sessionIds: new Set(),
            scores: [],
            lastPracticedAt: null
          };
          topics.set(topicKey, item);
        }
        item.occurrences += 1;
        if (sessionId) item.sessionIds.add(sessionId);
        if (Number.isFinite(evaluation.score)) item.scores.push(evaluation.score);
        const practicedAt = answer.submittedAt || session.completedAt;
        if (practicedAt && (!item.lastPracticedAt || new Date(practicedAt) > new Date(item.lastPracticedAt))) {
          item.lastPracticedAt = practicedAt;
        }
      }
    }
  }

  return [...topics.values()]
    .map((item) => ({
      topicKey: item.topicKey,
      topic: item.topic,
      occurrences: item.occurrences,
      sourceInterviewCount: item.sessionIds.size,
      averageScore: item.scores.length
        ? Math.round((item.scores.reduce((sum, score) => sum + score, 0) / item.scores.length) * 10) / 10
        : null,
      recommendation: `Review ${item.topic} and practice explaining it with a concrete example.`,
      lastPracticedAt: item.lastPracticedAt
    }))
    .sort((left, right) => (
      right.occurrences - left.occurrences
      || (left.averageScore ?? 101) - (right.averageScore ?? 101)
      || left.topic.localeCompare(right.topic)
    ))
    .slice(0, 25);
}

export async function getLearningRoadmap(userId) {
  const sessions = await InterviewSession.find({ userId, status: "completed" })
    .sort({ completedAt: -1 })
    .limit(50)
    .lean();
  const topics = buildLearningTopics(sessions);
  const progressRecords = topics.length
    ? await LearningProgress.find({
      userId,
      topicKey: { $in: topics.map((topic) => topic.topicKey) }
    }).lean()
    : [];
  const progressByTopic = new Map(progressRecords.map((record) => [record.topicKey, record.status]));
  const items = topics.map((topic) => ({
    ...topic,
    status: progressByTopic.get(topic.topicKey) || "not_started"
  }));
  const completedItems = items.filter((item) => item.status === "completed").length;
  const inProgressItems = items.filter((item) => item.status === "in_progress").length;

  return {
    items,
    totalItems: items.length,
    completedItems,
    inProgressItems,
    notStartedItems: items.length - completedItems - inProgressItems,
    sourceInterviewCount: sessions.length,
    disclaimer: "Topics are derived from rule-based interview practice feedback. They are study prompts, not a course catalog or professional assessment."
  };
}

export async function updateLearningProgress({ userId, topicKey, status }) {
  if (!mongoose.isValidObjectId(userId)) throw appError("Learning roadmap not found.", 404);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topicKey) || topicKey.length > 100) {
    throw appError("Learning topic not found.", 404);
  }

  const roadmap = await getLearningRoadmap(userId);
  const topic = roadmap.items.find((item) => item.topicKey === topicKey);
  if (!topic) throw appError("Learning topic not found.", 404);

  await LearningProgress.findOneAndUpdate(
    { userId, topicKey },
    {
      $set: { topicKey, topic: topic.topic, status },
      $setOnInsert: { userId }
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true }
  );
  return getLearningRoadmap(userId);
}
