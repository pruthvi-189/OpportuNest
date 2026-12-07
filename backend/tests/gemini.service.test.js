import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { getGeminiClient } from '../src/config/gemini.js';
import { generateStructured } from '../src/services/gemini.service.js';

vi.mock('../src/config/gemini.js', () => ({ getGeminiClient: vi.fn() }));

const originalModel = process.env.GEMINI_MODEL;

afterEach(() => {
  if (originalModel === undefined) delete process.env.GEMINI_MODEL;
  else process.env.GEMINI_MODEL = originalModel;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Gemini structured generation', () => {
  it('retries temporary 503 failures and returns the successful response', async () => {
    process.env.GEMINI_MODEL = 'test-model';
    vi.useFakeTimers();
    const generateContent = vi.fn()
      .mockRejectedValueOnce(Object.assign(new Error('temporarily unavailable'), { status: 503 }))
      .mockResolvedValueOnce({ text: '{"ready":true}' });
    getGeminiClient.mockReturnValue({ models: { generateContent } });

    const result = generateStructured('prompt', z.object({ ready: z.boolean() }));
    await vi.runAllTimersAsync();

    await expect(result).resolves.toEqual({ ready: true });
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it('does not retry non-503 failures', async () => {
    process.env.GEMINI_MODEL = 'test-model';
    const generateContent = vi.fn()
      .mockRejectedValue(Object.assign(new Error('bad request'), { status: 400 }));
    getGeminiClient.mockReturnValue({ models: { generateContent } });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(generateStructured('prompt', z.object({ ready: z.boolean() })))
      .rejects.toMatchObject({ status: 502 });
    expect(generateContent).toHaveBeenCalledTimes(1);
  });
});
