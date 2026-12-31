import { asyncHandler } from "../utils/asyncHandler.js";
import {
  abandonInterviewSession,
  advanceInterviewQuestion,
  completeInterviewSession,
  createInterviewSession,
  deleteInterviewSession,
  getInterviewFeedback,
  getInterviewSession,
  listInterviewSessions,
  saveInterviewDraft,
  startInterviewSession,
  submitInterviewAnswer
} from "../services/interviewService.js";

export const createInterview = asyncHandler(async (req, res) => {
  const session = await createInterviewSession({ userId: req.user._id, input: req.body });
  res.status(201).json({ status: "success", data: { session } });
});

export const listInterviews = asyncHandler(async (req, res) => {
  const sessions = await listInterviewSessions(req.user._id);
  res.status(200).json({ status: "success", data: { sessions } });
});

export const getInterview = asyncHandler(async (req, res) => {
  const session = await getInterviewSession({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: { session } });
});

export const patchInterview = asyncHandler(async (req, res) => {
  const session = req.body.action === "save_draft"
    ? await saveInterviewDraft({
      userId: req.user._id,
      sessionId: req.params.sessionId,
      questionIndex: req.body.questionIndex,
      answer: req.body.answer
    })
    : await abandonInterviewSession({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: { session } });
});

export const startInterview = asyncHandler(async (req, res) => {
  const session = await startInterviewSession({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: { session } });
});

export const submitAnswer = asyncHandler(async (req, res) => {
  const session = await submitInterviewAnswer({
    userId: req.user._id,
    sessionId: req.params.sessionId,
    questionIndex: req.body.questionIndex,
    answer: req.body.answer
  });
  res.status(200).json({ status: "success", data: { session } });
});

export const nextQuestion = asyncHandler(async (req, res) => {
  const result = await advanceInterviewQuestion({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: result });
});

export const completeInterview = asyncHandler(async (req, res) => {
  const session = await completeInterviewSession({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: { session } });
});

export const interviewFeedback = asyncHandler(async (req, res) => {
  const feedback = await getInterviewFeedback({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: { feedback } });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const deleted = await deleteInterviewSession({ userId: req.user._id, sessionId: req.params.sessionId });
  res.status(200).json({ status: "success", data: { interview: deleted }, message: "Interview session deleted." });
});
