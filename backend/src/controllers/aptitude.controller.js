import AptitudeTest from '../models/AptitudeTest.js';
import TestResult from '../models/TestResult.js';
import Student from '../models/Student.js';
import { evaluateAnswers } from '../services/aptitude.service.js';
import { AppError } from '../utils/AppError.js';

function studentQuestion(question) {
  const item = question.toObject ? question.toObject() : question;
  delete item.correctAnswer;
  delete item.explanation;
  return item;
}

export async function listTests(req, res) {
  const filter = req.user.role === 'student' ? { status: 'Published' } : {};
  const tests = await AptitudeTest.find(filter).select('-questions.correctAnswer -questions.explanation').sort({ createdAt: -1 });
  res.json({ success: true, data: { tests } });
}
export async function createTest(req, res) {
  const test = await AptitudeTest.create({ ...req.body, createdBy: req.user.id });
  res.status(201).json({ success: true, data: { test } });
}
export async function getTest(req, res) {
  const test = await AptitudeTest.findById(req.params.id);
  if (!test || (req.user.role === 'student' && test.status !== 'Published')) throw new AppError('Test not found.', 404);
  const data = test.toObject();
  if (req.user.role === 'student') data.questions = data.questions.map(studentQuestion);
  res.json({ success: true, data: { test: data } });
}
export async function submitTest(req, res) {
  const [test, student] = await Promise.all([
    AptitudeTest.findOne({ _id: req.params.id, status: 'Published' }),
    Student.findOne({ userId: req.user.id })
  ]);
  if (!test || !student) throw new AppError('Test or student profile not found.', 404);
  const result = evaluateAnswers(test.questions, req.body.answers || []);
  const saved = await TestResult.create({
    studentId: student.id, testId: test.id, ...result,
    timeTaken: Math.max(0, Math.min(Number(req.body.timeTaken) || 0, test.duration * 60))
  });
  res.status(201).json({ success: true, data: { result: saved } });
}
export async function myResults(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const results = student ? await TestResult.find({ studentId: student.id }).populate('testId', 'title category duration').sort({ submittedAt: -1 }) : [];
  res.json({ success: true, data: { results } });
}
