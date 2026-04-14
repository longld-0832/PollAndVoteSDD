import { createClient } from '@/lib/supabase/server';
import { createPollSchema } from '@/lib/validations/poll';
import {
  successResponse,
  unauthorizedResponse,
  notFoundResponse,
  forbiddenResponse,
  conflictResponse,
  validationErrorResponse,
} from '@/lib/api-response';
import { isDeadlinePassed } from '@/lib/utils';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return unauthorizedResponse();

  // Fetch poll
  const { data: poll, error } = await supabase
    .from('polls')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !poll) return notFoundResponse('Poll not found');

  const isOwner = poll.owner_id === user.id;
  const isClosed = isDeadlinePassed(poll.deadline);

  // Fetch options with vote counts
  const { data: options } = await supabase
    .from('options')
    .select('id, text, display_order')
    .eq('poll_id', id)
    .order('display_order');

  // Count votes per option
  const { data: voteCounts } = await supabase
    .from('votes')
    .select('option_id')
    .eq('poll_id', id);

  const voteCountMap: Record<string, number> = {};
  let totalVotes = 0;
  if (voteCounts) {
    for (const v of voteCounts) {
      voteCountMap[v.option_id] = (voteCountMap[v.option_id] || 0) + 1;
      totalVotes++;
    }
  }

  // Check if current user has voted
  const { data: userVote } = await supabase
    .from('votes')
    .select('option_id')
    .eq('poll_id', id)
    .eq('voter_id', user.id)
    .maybeSingle();

  // Show vote counts if owner, visibility is live, or poll is closed
  const showCounts = isOwner || poll.visibility === 'live' || isClosed;

  const optionsData = (options ?? []).map((opt) => ({
    ...opt,
    vote_count: showCounts ? (voteCountMap[opt.id] || 0) : undefined,
  }));

  return successResponse({
    id: poll.id,
    question: poll.question,
    deadline: poll.deadline,
    status: isClosed ? 'closed' : poll.status,
    visibility: poll.visibility,
    share_code: poll.share_code,
    owner_id: poll.owner_id,
    is_owner: isOwner,
    can_edit: isOwner && totalVotes === 0,
    user_vote: userVote?.option_id ?? null,
    options: optionsData,
    total_votes: showCounts ? totalVotes : undefined,
    created_at: poll.created_at,
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return unauthorizedResponse();

  // Check ownership
  const { data: poll } = await supabase
    .from('polls')
    .select('owner_id')
    .eq('id', id)
    .single();

  if (!poll) return notFoundResponse('Poll not found');
  if (poll.owner_id !== user.id) return forbiddenResponse('Only the poll owner can edit');

  // Check no votes exist
  const { count } = await supabase
    .from('votes')
    .select('*', { count: 'exact', head: true })
    .eq('poll_id', id);

  if (count && count > 0) {
    return conflictResponse('CONFLICT', 'Cannot edit a poll that already has votes');
  }

  const body = await request.json();
  const parsed = createPollSchema.safeParse(body);

  if (!parsed.success) {
    return validationErrorResponse('Validation failed', parsed.error.flatten().fieldErrors);
  }

  const { question, deadline, visibility, options } = parsed.data;

  // Update poll
  const { error: updateError } = await supabase
    .from('polls')
    .update({ question, deadline, visibility })
    .eq('id', id);

  if (updateError) return validationErrorResponse(updateError.message);

  // Delete old options and insert new ones
  await supabase.from('options').delete().eq('poll_id', id);

  const optionRows = options.map((opt) => ({
    poll_id: id,
    text: opt.text,
    display_order: opt.display_order,
  }));

  await supabase.from('options').insert(optionRows);

  // Return updated poll via GET logic
  return GET(request, { params });
}
