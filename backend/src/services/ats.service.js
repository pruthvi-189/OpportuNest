import { z } from 'zod';
import { generateStructured } from './gemini.service.js';

const reportSchema = z.object({
  overallScore: z.number().min(0).max(100),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggestions: z.array(z.string())
});

export function scoreResumeAgainstJob(resumeText, job) {
  return generateStructured(
    `Estimate resume compatibility with this job. This is not an employer ATS result. Be evidence-based; do not invent qualifications and do not consider protected characteristics. Return JSON keys overallScore (0-100 number), matchedSkills, missingSkills, strengths, weaknesses, suggestions (string arrays).\n\nJob: ${job.jobTitle}\nRequirements: ${job.requiredSkills.join(', ')}\nDescription: ${job.description}\n\nResume:\n${resumeText}`,
    reportSchema
  );
}
