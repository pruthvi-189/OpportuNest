import { getGeminiClient } from '../config/gemini.js';
import { AppError } from '../utils/AppError.js';

const MAX_ATTEMPTS = 3;

export async function generateStructured(prompt, validator) {
  const client = getGeminiClient();
  const model = process.env.GEMINI_MODEL;
  if (!model) throw new AppError('Gemini is not configured. Set GEMINI_MODEL on the backend.', 503);
  let response;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      response = await client.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      break;
    } catch (error) {
      if (error?.status === 503 && attempt < MAX_ATTEMPTS) {
        const delay = 1000 * attempt;
        console.warn(`Gemini is temporarily unavailable; retrying in ${delay}ms.`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      console.error('Gemini request failed:', error.message);
      throw new AppError('The AI service could not complete this request. Please try again later.', 502);
    }
  }
  const text = response.text;
  if (!text?.trim()) throw new AppError('The AI service returned an empty response.', 502);
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AppError('The AI service returned an invalid response. Please try again.', 502);
  }
  const result = validator.safeParse(parsed);
  if (!result.success) throw new AppError('The AI service response did not match the expected format.', 502);
  return result.data;
}
