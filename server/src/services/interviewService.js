import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";
import CandidatePreference from "../models/CandidatePreference.js";
import InterviewSession from "../models/InterviewSession.js";
import Resume from "../models/Resume.js";
import { evaluateInterviewAnswer, generateInterviewQuestions } from "./interviewAiService.js";

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function objectIdOrNotFound(id) {
  if (!mongoose.isValidObjectId(id)) throw appError("Interview session not found.", 404);
}

function average(values) {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

function questionAverage(questions) {
  return average(
    questions
      .map((question) => question.answer?.evaluation?.score)
      .filter((score) => Number.isFinite(score))
  );
}

function publicAnswer(answer) {
  if (!answer) return null;
  return {
    text: answer.text,
    submittedAt: answer.submittedAt,
    evaluationStatus: answer.evaluationStatus,
    evaluation: answer.evaluation || null
  };
}

function publicQuestion(question) {
  return {
    id: question.id,
    index: question.index,
    category: question.category,
    prompt: question.prompt,
    answer: publicAnswer(question.answer)
  };
}

export function publicInterviewSession(session, { includeAllQuestions = false } = {}) {
  const allQuestions = session.questions || [];
  let visibleQuestions = allQuestions;
  if (!includeAllQuestions && session.status !== "completed") {
    visibleQuestions = allQuestions.filter((question) => (
      question.index < session.currentQuestionIndex
      || (session.status === "in_progress" && question.index === session.currentQuestionIndex)
    ));
  }
  const answeredCount = allQuestions.filter(
    (question) => question.answer?.evaluationStatus === "completed"
  ).length;

  return {
    id: String(session._id),
    status: session.status,
    resumeId: String(session.resumeId),
    targetRole: session.targetRole,
    company: session.company,
    experienceLevel: session.experienceLevel,
    interviewType: session.interviewType,
    difficulty: session.difficulty,
    questionCount: session.questionCount,
    questionGenerationMode: session.questionGenerationMode,
    questionGenerationDisclaimer: session.questionGenerationDisclaimer,
    currentQuestionIndex: session.currentQuestionIndex,
    draftAnswer: session.draftQuestionIndex === session.currentQuestionIndex
      ? session.draftAnswerText
      : "",
    questionsAnswered: answeredCount,
    averageScore: questionAverage(allQuestions),
    currentQuestion: session.status === "in_progress" && allQuestions[session.currentQuestionIndex]
      ? publicQuestion(allQuestions[session.currentQuestionIndex])
      : null,
    questions: visibleQuestions.map(publicQuestion),
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    abandonedAt: session.abandonedAt,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt
  };
}

function publicInterviewSummary(session) {
  const answeredCount = session.questions.filter(
    (question) => question.answer?.evaluationStatus === "completed"
  ).length;
  return {
    id: String(session._id),
    status: session.status,
    targetRole: session.targetRole,
    company: session.company,
    interviewType: session.interviewType,
    difficulty: session.difficulty,
    questionCount: session.questionCount,
    questionGenerationMode: session.questionGenerationMode,
    questionsAnswered: answeredCount,
    averageScore: questionAverage(session.questions),
    createdAt: session.createdAt,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    updatedAt: session.updatedAt
  };
}

async function findOwnedSession(userId, sessionId) {
  objectIdOrNotFound(sessionId);
  const session = await InterviewSession.findOne({ _id: sessionId, userId });
  if (!session) throw appError("Interview session not found.", 404);
  return session;
}

function profileFromResume(resume, latestAnalysis) {
  const extracted = resume.extractedData || {};
  return {
    skills: Array.isArray(extracted.skills) ? extracted.skills.slice(0, 80) : [],
    education: typeof extracted.education === "string" ? extracted.education.slice(0, 4000) : "",
    experience: typeof extracted.experience === "string" ? extracted.experience.slice(0, 6000) : "",
    projects: typeof extracted.projects === "string" ? extracted.projects.slice(0, 6000) : "",
    certifications: typeof extracted.certifications === "string" ? extracted.certifications.slice(0, 3000) : "",
    resumeText: typeof resume.extractedText === "string" ? resume.extractedText.slice(0, 12000) : "",
    matchingSkills: latestAnalysis?.matchedSkills || latestAnalysis?.matchingSkills || [],
    missingRequiredSkills: latestAnalysis?.missingRequiredSkills || latestAnalysis?.missingSkills || [],
    missingPreferredSkills: latestAnalysis?.missingPreferredSkills || []
  };
}

export async function createInterviewSession({ userId, input }) {
  const resume = await Resume.findOne({
    _id: input.resumeId,
    userId,
    processingStatus: "completed"
  });
  if (!resume) throw appError("Choose one of your completed resumes to start interview practice.", 404);

  const [preference, latestAnalysis] = await Promise.all([
    CandidatePreference.findOne({ userId }).lean(),
    Analysis.findOne({ userId, resumeId: resume._id }).sort({ createdAt: -1 }).lean()
  ]);
  const targetRole = input.targetRole || preference?.preferredRole;
  if (!targetRole?.trim()) {
    throw appError("Choose a target role before creating an interview.", 400);
  }

  const generated = await generateInterviewQuestions({
    targetRole: targetRole.trim(),
    company: input.company || null,
    experienceLevel: input.experienceLevel || preference?.experienceLevel || "entry",
    difficulty: input.difficulty,
    interviewType: input.interviewType,
    questionCount: input.questionCount,
    jobDescription: input.jobDescription || "",
    profile: profileFromResume(resume, latestAnalysis)
  });
  if (generated.questions.length !== input.questionCount) {
    throw appError("The question service returned an unexpected number of questions.", 502);
  }

  const session = await InterviewSession.create({
    userId,
    resumeId: resume._id,
    targetRole: targetRole.trim(),
    company: input.company || "",
    experienceLevel: input.experienceLevel || preference?.experienceLevel || "entry",
    interviewType: input.interviewType,
    difficulty: input.difficulty,
    questionCount: input.questionCount,
    questionGenerationMode: generated.provider,
    questionGenerationDisclaimer: generated.disclaimer,
    questions: generated.questions.map((question, index) => ({
      id: question.id,
      index,
      category: question.category,
      prompt: question.prompt,
      referenceConcepts: question.referenceConcepts,
      answer: null
    }))
  });

  return publicInterviewSession(session);
}

export async function listInterviewSessions(userId) {
  const sessions = await InterviewSession.find({ userId }).sort({ createdAt: -1 }).limit(50);
  return sessions.map(publicInterviewSummary);
}

export async function getInterviewSession({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  return publicInterviewSession(session);
}

export async function startInterviewSession({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status === "in_progress") return publicInterviewSession(session);
  if (session.status !== "created") {
    throw appError("Only a new interview can be started. In-progress sessions can be resumed from your history.", 409);
  }
  session.status = "in_progress";
  session.startedAt = new Date();
  await session.save();
  return publicInterviewSession(session);
}

export async function abandonInterviewSession({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status === "completed" || session.status === "abandoned") {
    throw appError("This interview can no longer be abandoned.", 409);
  }
  if (session.answeringQuestionIndex !== null) {
    throw appError("Wait for answer feedback to finish before leaving this interview.", 409);
  }
  session.status = "abandoned";
  session.abandonedAt = new Date();
  await session.save();
  return publicInterviewSession(session);
}

export async function saveInterviewDraft({ userId, sessionId, questionIndex, answer }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status !== "in_progress" || questionIndex !== session.currentQuestionIndex) {
    throw appError("A draft can only be saved for the current question in an active interview.", 409);
  }
  if (session.answeringQuestionIndex !== null) {
    throw appError("Wait for answer feedback to finish before saving a draft.", 409);
  }
  if (session.questions[questionIndex]?.answer?.evaluationStatus === "completed") {
    throw appError("This question has already been answered.", 409);
  }
  session.draftQuestionIndex = questionIndex;
  session.draftAnswerText = answer;
  await session.save();
  return publicInterviewSession(session);
}

export async function submitInterviewAnswer({ userId, sessionId, questionIndex, answer }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status !== "in_progress") {
    throw appError("Answers can only be submitted during an active interview.", 409);
  }
  if (questionIndex !== session.currentQuestionIndex) {
    throw appError("This is not the current interview question.", 409);
  }
  const question = session.questions[questionIndex];
  if (!question) throw appError("The current interview question was not found.", 409);
  if (session.answeringQuestionIndex !== null) {
    throw appError("This answer is already being evaluated.", 409);
  }
  if (question.answer?.evaluationStatus === "completed") {
    throw appError("This question has already been answered.", 409);
  }

  session.answeringQuestionIndex = questionIndex;
  session.draftAnswerText = "";
  question.answer = {
    text: answer,
    submittedAt: question.answer?.submittedAt || new Date(),
    evaluationStatus: "pending",
    evaluation: null
  };
  try {
    await session.save();
  } catch (error) {
    if (error.name === "VersionError") throw appError("The interview changed while saving. Reload and retry.", 409);
    throw error;
  }

  let evaluation;
  try {
    evaluation = await evaluateInterviewAnswer({
      question: {
        id: question.id,
        category: question.category,
        prompt: question.prompt,
        referenceConcepts: question.referenceConcepts
      },
      answer,
      interviewType: session.interviewType
    });
  } catch (error) {
    const failedSession = await InterviewSession.findOne({ _id: sessionId, userId });
    if (failedSession?.answeringQuestionIndex === questionIndex) {
      failedSession.answeringQuestionIndex = null;
      failedSession.questions[questionIndex].answer.evaluationStatus = "failed";
      await failedSession.save();
    }
    throw error;
  }

  const updatedSession = await findOwnedSession(userId, sessionId);
  if (
    updatedSession.status !== "in_progress"
    || updatedSession.currentQuestionIndex !== questionIndex
    || updatedSession.answeringQuestionIndex !== questionIndex
  ) {
    throw appError("The interview changed during evaluation. Your answer was saved; reload the session.", 409);
  }
  updatedSession.answeringQuestionIndex = null;
  updatedSession.questions[questionIndex].answer.evaluation = evaluation;
  updatedSession.questions[questionIndex].answer.evaluationStatus = "completed";
  try {
    await updatedSession.save();
  } catch (error) {
    if (error.name === "VersionError") {
      throw appError("Your answer was saved but feedback could not be finalized. Reload and retry.", 409);
    }
    throw error;
  }
  return publicInterviewSession(updatedSession);
}

export async function advanceInterviewQuestion({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status !== "in_progress") {
    throw appError("Only an active interview can move to the next question.", 409);
  }
  const currentQuestion = session.questions[session.currentQuestionIndex];
  if (currentQuestion?.answer?.evaluationStatus !== "completed") {
    throw appError("Submit and review feedback for the current question before continuing.", 409);
  }
  if (session.currentQuestionIndex < session.questions.length - 1) {
    session.currentQuestionIndex += 1;
    session.draftQuestionIndex = session.currentQuestionIndex;
    session.draftAnswerText = "";
    await session.save();
  }
  return {
    session: publicInterviewSession(session),
    hasNext: session.currentQuestionIndex < session.questions.length - 1
  };
}

export async function completeInterviewSession({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status !== "in_progress") {
    throw appError("Only an active interview can be completed.", 409);
  }
  if (session.answeringQuestionIndex !== null) {
    throw appError("Wait for answer feedback to finish before completing the interview.", 409);
  }
  const allAnswersEvaluated = session.questions.every(
    (question) => question.answer?.evaluationStatus === "completed"
  );
  if (!allAnswersEvaluated) {
    throw appError("Answer every question and review its feedback before completing the interview.", 409);
  }
  session.status = "completed";
  session.completedAt = new Date();
  await session.save();
  return publicInterviewSession(session, { includeAllQuestions: true });
}

export async function getInterviewFeedback({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.status !== "completed") {
    throw appError("Interview feedback is available after the session is completed.", 409);
  }
  return publicInterviewSession(session, { includeAllQuestions: true });
}

export async function deleteInterviewSession({ userId, sessionId }) {
  const session = await findOwnedSession(userId, sessionId);
  if (session.answeringQuestionIndex !== null) {
    throw appError("Wait for answer feedback to finish before deleting this interview.", 409);
  }
  await InterviewSession.deleteOne({ _id: session._id, userId });
  return { id: String(session._id) };
}

function summarizeCompletedSession(session) {
  const evaluations = session.questions
    .map((question) => question.answer?.evaluation)
    .filter(Boolean);
  return {
    id: String(session._id),
    targetRole: session.targetRole,
    interviewType: session.interviewType,
    completedAt: session.completedAt,
    averageScore: average(evaluations.map((evaluation) => evaluation.score)),
    questionsAnswered: evaluations.length
  };
}

function analyticsFromSessions(sessions) {
  const completed = sessions.filter((session) => session.status === "completed");
  const evaluations = completed.flatMap((session) => session.questions
    .filter((question) => question.answer?.evaluationStatus === "completed")
    .map((question) => ({ question, evaluation: question.answer.evaluation })));
  const averageDimension = (key) => average(
    evaluations.map(({ evaluation }) => evaluation.dimensions?.[key]).filter(Number.isFinite)
  );
  const technicalEvaluations = evaluations
    .filter(({ question }) => ["technical", "problem_solving", "scenario"].includes(question.category))
    .map(({ evaluation }) => evaluation.dimensions?.technicalCorrectness)
    .filter(Number.isFinite);
  const categoryScores = new Map();
  const weaknessCounts = new Map();

  for (const { question, evaluation } of evaluations) {
    if (Number.isFinite(evaluation.score)) {
      const current = categoryScores.get(question.category) || [];
      current.push(evaluation.score);
      categoryScores.set(question.category, current);
    }
    for (const concept of evaluation.missingConcepts || []) {
      weaknessCounts.set(concept, (weaknessCounts.get(concept) || 0) + 1);
    }
  }

  const categoryAverages = [...categoryScores.entries()]
    .map(([category, scores]) => ({ category, averageScore: average(scores), sampleCount: scores.length }));
  const strongestAreas = [...categoryAverages]
    .sort((left, right) => right.averageScore - left.averageScore)
    .slice(0, 3);
  const weakestAreas = [...categoryAverages]
    .sort((left, right) => left.averageScore - right.averageScore)
    .slice(0, 3);
  const recurringWeaknesses = [...weaknessCounts.entries()]
    .filter(([, count]) => count > 1)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5)
    .map(([topic, occurrences]) => ({
      topic,
      occurrences,
      recommendation: `Review ${topic} and practice explaining it with a concrete example.`
    }));

  const history = completed
    .slice()
    .sort((left, right) => new Date(left.completedAt) - new Date(right.completedAt))
    .map(summarizeCompletedSession);

  return {
    completedSessions: completed.length,
    questionsAnswered: evaluations.length,
    overallScore: average(history.map((item) => item.averageScore).filter(Number.isFinite)),
    averageAnswerScore: average(evaluations.map(({ evaluation }) => evaluation.score).filter(Number.isFinite)),
    technicalPerformance: average(technicalEvaluations),
    communicationPerformance: averageDimension("clarity"),
    strongestAreas,
    weakestAreas,
    recurringWeaknesses,
    revisionTopics: recurringWeaknesses.map((item) => item.topic),
    improvementTrend: history,
    evaluationMode: "rule_based_fallback",
    disclaimer: "These estimates come from local rule-based practice feedback, not a real employer assessment."
  };
}

export async function getInterviewAnalytics(userId) {
  const sessions = await InterviewSession.find({ userId, status: "completed" }).sort({ completedAt: 1 });
  return analyticsFromSessions(sessions);
}

export async function getInterviewAnalyticsHistory(userId) {
  const sessions = await InterviewSession.find({ userId, status: "completed" }).sort({ completedAt: -1 }).limit(50);
  return sessions.map(summarizeCompletedSession);
}

export { analyticsFromSessions };
