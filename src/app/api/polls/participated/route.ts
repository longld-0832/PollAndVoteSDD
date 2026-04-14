import { createClient } from '@/lib/supabase/server';
import { successResponse, unauthorizedResponse, validationErrorResponse } from '@/lib/api-response';
import { isDeadlinePassed } from '@/lib/utils';

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? 'all';
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)));
  const offset = (page - 1) * limit;

  // Get poll IDs the user has voted on
  const { data: userVotes } = await supabase
    .from('votes')
    .select('poll_id, option_id, created_at')
    .eq('voter_id', user.id);

  if (!userVotes || userVotes.length === 0) {
    return successResponse({ polls: [], total: 0, page, limit });
  }

  const pollIds = Array.from(new Set(userVotes.map((v) => v.poll_id)));

  let query = supabase
    .from('polls')
    .select('id, question, deadline, status, visibility', { count: 'exact' })
    .in('id', pollIds)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status === 'active') {
    query = query.gt('deadline', new Date().toISOString());
  } else if (status === 'closed') {
    query = query.lte('deadline', new Date().toISOString());
  }

  const { data: polls, count, error } = await query;

  if (error) return validationErrorResponse(error.message);

  // Map user votes by poll_id
  const voteMap: Record<string, { option_id: string; voted_at: string }> = {};
  for (const v of userVotes) {
    voteMap[v.poll_id] = { option_id: v.option_id, voted_at: v.created_at };
  }

  // Fetch option texts for user's voted options
  const optionIds = userVotes.map((v) => v.option_id);
  const { data: optionTexts } = await supabase
    .from('options')
    .select('id, text')
    .in('id', optionIds);

  const optionTextMap: Record<string, string> = {};
  if (optionTexts) {
    for (const o of optionTexts) {
      optionTextMap[o.id] = o.text;
    }
  }

  const pollsData = (polls ?? []).map((p) => {
    const vote = voteMap[p.id];
    return {
      id: p.id,
      question: p.question,
      deadline: p.deadline,
      status: isDeadlinePassed(p.deadline) ? 'closed' : 'active',
      user_vote: vote
        ? {
            option_id: vote.option_id,
            option_text: optionTextMap[vote.option_id] ?? '',
            voted_at: vote.voted_at,
          }
        : null,
    };
  });

  return successResponse({ polls: pollsData, total: count ?? 0, page, limit });
}
