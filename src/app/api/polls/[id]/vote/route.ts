import { createClient } from '@/lib/supabase/server';
import { castVoteSchema } from '@/lib/validations/vote';
import {
  successResponse,
  unauthorizedResponse,
  notFoundResponse,
  conflictResponse,
  validationErrorResponse,
  pollClosedResponse,
} from '@/lib/api-response';
import { isDeadlinePassed } from '@/lib/utils';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: pollId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return unauthorizedResponse();

  // Validate request body
  const body = await request.json();
  const parsed = castVoteSchema.safeParse(body);

  if (!parsed.success) {
    return validationErrorResponse('Validation failed', parsed.error.flatten().fieldErrors);
  }

  const { option_id } = parsed.data;

  // Fetch poll and check deadline
  const { data: poll } = await supabase
    .from('polls')
    .select('id, deadline')
    .eq('id', pollId)
    .single();

  if (!poll) return notFoundResponse('Poll not found');

  if (isDeadlinePassed(poll.deadline)) {
    return pollClosedResponse();
  }

  // Verify the option belongs to this poll
  const { data: option } = await supabase
    .from('options')
    .select('id')
    .eq('id', option_id)
    .eq('poll_id', pollId)
    .single();

  if (!option) {
    return validationErrorResponse('Invalid option for this poll');
  }

  // Check for duplicate vote
  const { data: existingVote } = await supabase
    .from('votes')
    .select('id')
    .eq('poll_id', pollId)
    .eq('voter_id', user.id)
    .maybeSingle();

  if (existingVote) {
    return conflictResponse('ALREADY_VOTED', 'You have already voted on this poll');
  }

  // Cast the vote
  const { data: vote, error } = await supabase
    .from('votes')
    .insert({
      poll_id: pollId,
      option_id,
      voter_id: user.id,
    })
    .select()
    .single();

  if (error) {
    // Handle unique constraint violation at DB level too
    if (error.code === '23505') {
      return conflictResponse('ALREADY_VOTED', 'You have already voted on this poll');
    }
    return validationErrorResponse(error.message);
  }

  return successResponse(
    {
      vote_id: vote.id,
      poll_id: vote.poll_id,
      option_id: vote.option_id,
      created_at: vote.created_at,
    },
    201,
  );
}
