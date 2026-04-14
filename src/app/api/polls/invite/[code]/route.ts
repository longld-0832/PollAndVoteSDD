import { createClient } from '@/lib/supabase/server';
import { successResponse, notFoundResponse, unauthorizedResponse, pollClosedResponse } from '@/lib/api-response';
import { isDeadlinePassed } from '@/lib/utils';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return unauthorizedResponse();
  }

  const { data: poll, error } = await supabase
    .from('polls')
    .select('id, question, deadline, status')
    .eq('share_code', code)
    .single();

  if (error || !poll) {
    return notFoundResponse('Poll not found or invalid share link');
  }

  if (isDeadlinePassed(poll.deadline)) {
    return pollClosedResponse();
  }

  return successResponse({ poll_id: poll.id, question: poll.question });
}
