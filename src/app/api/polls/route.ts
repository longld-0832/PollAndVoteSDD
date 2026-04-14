import { createClient } from '@/lib/supabase/server';
import { createPollSchema } from '@/lib/validations/poll';
import { successResponse, unauthorizedResponse, validationErrorResponse } from '@/lib/api-response';
import { generateShareCode, isDeadlinePassed } from '@/lib/utils';

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? 'all';
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)));
  const offset = (page - 1) * limit;

  let query = supabase
    .from('polls')
    .select('*', { count: 'exact' })
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status === 'active') {
    query = query.gt('deadline', new Date().toISOString());
  } else if (status === 'closed') {
    query = query.lte('deadline', new Date().toISOString());
  }

  const { data: polls, count, error } = await query;

  if (error) return validationErrorResponse(error.message);

  // Get vote counts and option counts per poll
  const pollIds = (polls ?? []).map((p) => p.id);

  const { data: voteCounts } = await supabase
    .from('votes')
    .select('poll_id')
    .in('poll_id', pollIds);

  const voteCountMap: Record<string, number> = {};
  if (voteCounts) {
    for (const v of voteCounts) {
      voteCountMap[v.poll_id] = (voteCountMap[v.poll_id] || 0) + 1;
    }
  }

  const { data: optionCounts } = await supabase
    .from('options')
    .select('poll_id')
    .in('poll_id', pollIds);

  const optionCountMap: Record<string, number> = {};
  if (optionCounts) {
    for (const o of optionCounts) {
      optionCountMap[o.poll_id] = (optionCountMap[o.poll_id] || 0) + 1;
    }
  }

  const pollsData = (polls ?? []).map((p) => ({
    id: p.id,
    question: p.question,
    deadline: p.deadline,
    status: isDeadlinePassed(p.deadline) ? 'closed' : 'active',
    visibility: p.visibility,
    share_code: p.share_code,
    vote_count: voteCountMap[p.id] || 0,
    option_count: optionCountMap[p.id] || 0,
    created_at: p.created_at,
  }));

  return successResponse({
    polls: pollsData,
    total: count ?? 0,
    page,
    limit,
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const parsed = createPollSchema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return validationErrorResponse('Validation failed', fieldErrors);
  }

  const { question, deadline, visibility, options } = parsed.data;
  const share_code = generateShareCode();

  // Insert poll
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .insert({
      owner_id: user.id,
      question,
      deadline,
      visibility,
      share_code,
    })
    .select()
    .single();

  if (pollError) {
    return validationErrorResponse(pollError.message);
  }

  // Insert options
  const optionRows = options.map((opt) => ({
    poll_id: poll.id,
    text: opt.text,
    display_order: opt.display_order,
  }));

  const { data: insertedOptions, error: optionsError } = await supabase
    .from('options')
    .insert(optionRows)
    .select();

  if (optionsError) {
    // Roll back poll on option insert failure
    await supabase.from('polls').delete().eq('id', poll.id);
    return validationErrorResponse(optionsError.message);
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  return successResponse(
    {
      id: poll.id,
      question: poll.question,
      deadline: poll.deadline,
      status: poll.status,
      visibility: poll.visibility,
      share_code: poll.share_code,
      share_url: `${baseUrl}/polls/invite/${poll.share_code}`,
      options: insertedOptions,
      created_at: poll.created_at,
    },
    201,
  );
}
