import { describe, expect, it } from 'vitest';
import { checkEligibility } from '../src/services/eligibility.service.js';
import { evaluateAnswers } from '../src/services/aptitude.service.js';

describe('job eligibility', () => {
  const job = {
    minimumCGPA: 7, maximumBacklogs: 0, eligibleDepartments: ['Computer Science'],
    graduationYear: 2027, applicationDeadline: new Date(Date.now() + 86400000), status: 'Published'
  };
  it('accepts a student meeting all published role criteria', () => {
    expect(checkEligibility({ cgpa: 8, backlogs: 0, department: 'Computer Science', graduationYear: 2027 }, job))
      .toEqual({ eligible: true, reasons: [] });
  });
  it('returns explicit reasons for unmet criteria', () => {
    const result = checkEligibility({ cgpa: 6, backlogs: 2, department: 'Arts', graduationYear: 2025 }, job);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toHaveLength(4);
  });
});

describe('aptitude scoring', () => {
  it('scores correct answers by marks and counts unanswered items as incorrect', () => {
    const questions = [{ _id: 'a', correctAnswer: 1, marks: 2 }, { _id: 'b', correctAnswer: 0, marks: 1 }];
    expect(evaluateAnswers(questions, [{ questionId: 'a', selectedAnswer: 1 }])).toMatchObject({
      totalQuestions: 2, correctAnswers: 1, incorrectAnswers: 1, score: 2, percentage: 67
    });
  });
});
