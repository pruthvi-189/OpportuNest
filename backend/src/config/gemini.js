import { GoogleGenAI } from '@google/genai';

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const error = new Error('Gemini is not configured. Set GEMINI_API_KEY on the backend.');
    error.status = 503;
    throw error;
  }
  return new GoogleGenAI({ apiKey });
}
