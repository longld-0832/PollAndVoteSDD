import { z } from 'zod';

export const castVoteSchema = z.object({
  option_id: z.string().uuid('Invalid option ID'),
});

export type CastVoteInput = z.infer<typeof castVoteSchema>;
