import fs from 'node:fs/promises';
import pdfParse from 'pdf-parse';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';
import { generateStructured } from './gemini.service.js';

export async function extractPdfText(filePath) {
  const buffer = await fs.readFile(filePath);
  const document = await pdfParse(buffer);
  const text = document.text.trim();
  if (!text) throw new AppError('No readable text was found in the PDF.', 422);
  return text.slice(0, 30000);
}

export async function analyzeResume(text) {
  const schema = z.object({
    score: z.number().min(0).max(100),
    skills: z.array(z.string()),
    education: z.array(z.string()),
    projects: z.array(z.string()),
    experience: z.array(z.string()),
    certifications: z.array(z.string()),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    missingInformation: z.array(z.string()),
    suggestions: z.array(z.string())
  });
  return generateStructured(
    `Review this resume text. Only report information present in the text; do not infer facts. Give specific improvement advice and a transparent 0-100 quality score. Return JSON with keys score (number), skills, education, projects, experience, certifications, strengths, weaknesses, missingInformation, suggestions (string arrays).\n\nResume:\n${text}`,
    schema
  );
}
