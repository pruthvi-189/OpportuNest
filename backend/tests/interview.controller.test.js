import { afterEach, describe, expect, it, vi } from 'vitest';
import Interview from '../src/models/Interview.js';
import InterviewFeedback from '../src/models/InterviewFeedback.js';
import Student from '../src/models/Student.js';
import { answerInterview, completeInterview } from '../src/controllers/interview.controller.js';
import { evaluateInterview } from '../src/services/interview.service.js';

vi.mock('../src/models/Interview.js', () => ({ default: { findOne: vi.fn() } }));
vi.mock('../src/models/InterviewFeedback.js', () => ({ default: { create: vi.fn() } }));
vi.mock('../src/models/Student.js', () => ({ default: { findOne: vi.fn() } }));
vi.mock('../src/services/interview.service.js', () => ({
  createInterviewQuestions: vi.fn(),
  evaluateInterview: vi.fn()
}));

afterEach(() => vi.clearAllMocks());

describe('interview ownership', () => {
  const userId = 'user-id';
  const studentId = 'student-id';
  const interviewId = 'interview-id';
  const response = () => ({ json: vi.fn() });

  it('uses the student profile id when saving an answer', async () => {
    const interview = { questions: [{ answer: '' }], save: vi.fn() };
    Student.findOne.mockResolvedValue({ id: studentId });
    Interview.findOne.mockResolvedValue(interview);
    const res = response();

    await answerInterview({
      body: { questionIndex: 0, answer: 'My answer' },
      params: { id: interviewId },
      user: { id: userId }
    }, res);

    expect(Interview.findOne).toHaveBeenCalledWith({
      _id: interviewId, studentId, status: 'In Progress'
    });
    expect(interview.questions[0].answer).toBe('My answer');
    expect(interview.save).toHaveBeenCalled();
  });

  it('uses the student profile id when completing an interview', async () => {
    const feedback = {
      questionFeedback: [{ score: 90, feedback: 'Clear answer' }],
      technicalAccuracy: 90, relevance: 90, communication: 90, overallScore: 90,
      strengths: [], weaknesses: [], suggestions: []
    };
    const interview = {
      id: interviewId,
      studentId,
      questions: [{ prompt: 'Question', answer: 'My answer' }],
      save: vi.fn()
    };
    Student.findOne.mockResolvedValue({ id: studentId });
    Interview.findOne.mockResolvedValue(interview);
    evaluateInterview.mockResolvedValue(feedback);
    const res = response();

    await completeInterview({ params: { id: interviewId }, user: { id: userId } }, res);

    expect(Interview.findOne).toHaveBeenCalledWith({
      _id: interviewId, studentId, status: 'In Progress'
    });
    expect(interview.save).toHaveBeenCalled();
    expect(InterviewFeedback.create).toHaveBeenCalledWith(expect.objectContaining({
      interviewId, studentId, overallScore: 90
    }));
  });
});
