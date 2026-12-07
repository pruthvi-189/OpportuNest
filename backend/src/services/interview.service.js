import { z } from 'zod';
import { generateStructured } from './gemini.service.js';

export async function createInterviewQuestions(role, category, difficulty) {
  const schema = z.object({ questions: z.array(z.string().min(10)).min(3).max(8) });
  return generateStructured(
    `Create 5 original ${difficulty} ${category} interview questions for a candidate applying for ${role}. Return JSON with a questions string array.`,
    schema
  );
}

export async function evaluateInterview(questions) {
  const schema = z.object({
    overallScore: z.number().min(0).max(100),
    technicalAccuracy: z.number().min(0).max(100),
    relevance: z.number().min(0).max(100),
    communication: z.number().min(0).max(100),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    suggestions: z.array(z.string()),
    questionFeedback: z.array(z.object({
      score: z.number().min(0).max(100),
      feedback: z.string()
    })).length(questions.length)
  });
  return generateStructured(
    `Evaluate each interview answer fairly. Do not penalize grammar/accent or infer personal attributes. Return JSON with overallScore, technicalAccuracy, relevance, communication (0-100 numbers), strengths, weaknesses, suggestions (string arrays), and questionFeedback (one {score, feedback} per question, in order).\n\n${questions.map((item, index) => `Q${index + 1}: ${item.prompt}\nAnswer: ${item.answer || '[No answer]'}`).join('\n\n')}`,
    schema
  );
}
