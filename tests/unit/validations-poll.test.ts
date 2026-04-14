import { describe, it, expect } from 'vitest';
import { createPollSchema } from '@/lib/validations/poll';

describe('createPollSchema', () => {
  const validInput = {
    question: "What's for lunch?",
    deadline: new Date(Date.now() + 86400000).toISOString(),
    visibility: 'live' as const,
    options: [
      { text: 'Pizza', display_order: 1 },
      { text: 'Sushi', display_order: 2 },
    ],
  };

  it('should accept a valid poll', () => {
    const result = createPollSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it('should reject empty question', () => {
    const result = createPollSchema.safeParse({ ...validInput, question: '' });
    expect(result.success).toBe(false);
  });

  it('should reject question longer than 500 characters', () => {
    const result = createPollSchema.safeParse({ ...validInput, question: 'a'.repeat(501) });
    expect(result.success).toBe(false);
  });

  it('should reject past deadline', () => {
    const result = createPollSchema.safeParse({
      ...validInput,
      deadline: new Date(Date.now() - 86400000).toISOString(),
    });
    expect(result.success).toBe(false);
  });

  it('should require at least 2 options', () => {
    const result = createPollSchema.safeParse({
      ...validInput,
      options: [{ text: 'Only one', display_order: 1 }],
    });
    expect(result.success).toBe(false);
  });

  it('should reject more than 20 options', () => {
    const options = Array.from({ length: 21 }, (_, i) => ({
      text: `Option ${i + 1}`,
      display_order: i + 1,
    }));
    const result = createPollSchema.safeParse({ ...validInput, options });
    expect(result.success).toBe(false);
  });

  it('should reject option text longer than 200 characters', () => {
    const result = createPollSchema.safeParse({
      ...validInput,
      options: [
        { text: 'a'.repeat(201), display_order: 1 },
        { text: 'Valid', display_order: 2 },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('should default visibility to live', () => {
    const { visibility, ...withoutVisibility } = validInput;
    const result = createPollSchema.safeParse(withoutVisibility);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.visibility).toBe('live');
    }
  });

  it('should accept hidden visibility', () => {
    const result = createPollSchema.safeParse({ ...validInput, visibility: 'hidden' });
    expect(result.success).toBe(true);
  });

  it('should reject invalid visibility value', () => {
    const result = createPollSchema.safeParse({ ...validInput, visibility: 'private' });
    expect(result.success).toBe(false);
  });
});
