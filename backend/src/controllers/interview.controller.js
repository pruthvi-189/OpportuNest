import Interview from '../models/Interview.js';
import Student from '../models/Student.js';
import InterviewFeedback from '../models/InterviewFeedback.js';
import { createInterviewQuestions, evaluateInterview } from '../services/interview.service.js';
import { AppError } from '../utils/AppError.js';

export async function startInterview(req, res) {
  const { role, category, difficulty } = req.body;
  const student = await Student.findOne({ userId: req.user.id });
  if (!student) throw new AppError('Student profile not found.', 404);
  const generated = await createInterviewQuestions(role, category, difficulty);
  const interview = await Interview.create({
    studentId: student.id,
    role,
    category,
    difficulty,
    questions: generated.questions.map((prompt) => ({ prompt }))
  });
  res.status(201).json({ success: true, data: { interview } });
}
export async function answerInterview(req, res) {
  const index = Number(req.body.questionIndex);
  if (!Number.isInteger(index) || index < 0) throw new AppError('A valid question index is required.', 400);
  const student = await Student.findOne({ userId: req.user.id });
  const interview = student
    ? await Interview.findOne({ _id: req.params.id, studentId: student.id, status: 'In Progress' })
    : null;
  if (!interview || index >= interview.questions.length) throw new AppError('Interview or question not found.', 404);
  interview.questions[index].answer = String(req.body.answer || '').trim().slice(0, 10000);
  await interview.save();
  res.json({ success: true, data: { interview } });
}
export async function completeInterview(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const interview = student
    ? await Interview.findOne({ _id: req.params.id, studentId: student.id, status: 'In Progress' })
    : null;
  if (!interview) throw new AppError('Interview not found or already completed.', 404);
  const feedback = await evaluateInterview(interview.questions);
  interview.questions.forEach((question, index) => {
    question.score = feedback.questionFeedback[index]?.score;
    question.feedback = feedback.questionFeedback[index]?.feedback;
  });
  interview.feedback = feedback;
  interview.completedAt = new Date();
  interview.status = 'Completed';
  await interview.save();
  await InterviewFeedback.create({
    interviewId: interview.id,
    studentId: interview.studentId,
    questionScores: feedback.questionFeedback,
    technicalAccuracy: feedback.technicalAccuracy,
    relevance: feedback.relevance,
    communication: feedback.communication,
    overallScore: feedback.overallScore,
    strengths: feedback.strengths,
    weaknesses: feedback.weaknesses,
    suggestions: feedback.suggestions
  });
  res.json({ success: true, data: { interview } });
}
export async function history(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const interviews = student ? await Interview.find({ studentId: student.id }).sort({ startedAt: -1 }) : [];
  res.json({ success: true, data: { interviews } });
}

export async function getFeedback(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const interview = student ? await Interview.findOne({ _id: req.params.id, studentId: student.id, status: 'Completed' }) : null;
  if (!interview) throw new AppError('Interview feedback not found.', 404);
  res.json({ success: true, data: { feedback: interview.feedback } });
}
