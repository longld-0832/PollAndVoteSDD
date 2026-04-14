import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import ParticipatedPollItem from '@/components/polls/participated-poll-item';
import { isDeadlinePassed } from '@/lib/utils';

export const metadata = {
  title: 'Participated — Poll & Voting',
};

export default async function ParticipatedPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const status = resolvedParams.status ?? 'all';
  const page = Math.max(1, parseInt(resolvedParams.page ?? '1', 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  // Get user's votes
  const { data: userVotes } = await supabase
    .from('votes')
    .select('poll_id, option_id, created_at')
    .eq('voter_id', user.id);

  if (!userVotes || userVotes.length === 0) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-bold">Participated</h1>
        <div className="py-12 text-center text-gray-500">
          <p>You haven&apos;t voted on any polls yet.</p>
        </div>
      </div>
    );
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

  const { data: polls, count } = await query;

  // Map user votes
  const voteMap: Record<string, { option_id: string; voted_at: string }> = {};
  for (const v of userVotes) {
    voteMap[v.poll_id] = { option_id: v.option_id, voted_at: v.created_at };
  }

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

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Participated</h1>
        <div className="flex gap-2">
          {['all', 'active', 'closed'].map((s) => (
            <a
              key={s}
              href={`/participated?status=${s}`}
              className={`rounded-full px-3 py-1 text-sm ${
                status === s ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {(polls ?? []).map((poll) => {
          const vote = voteMap[poll.id];
          return (
            <ParticipatedPollItem
              key={poll.id}
              id={poll.id}
              question={poll.question}
              deadline={poll.deadline}
              status={isDeadlinePassed(poll.deadline) ? 'closed' : 'active'}
              userVote={
                vote
                  ? { option_text: optionTextMap[vote.option_id] ?? '', voted_at: vote.voted_at }
                  : null
              }
            />
          );
        })}
      </div>

      {(count ?? 0) > limit && (
        <div className="mt-6 flex justify-center gap-2">
          {page > 1 && (
            <a href={`/participated?status=${status}&page=${page - 1}`} className="btn btn-secondary text-sm">
              ← Previous
            </a>
          )}
          {offset + limit < (count ?? 0) && (
            <a href={`/participated?status=${status}&page=${page + 1}`} className="btn btn-secondary text-sm">
              Next →
            </a>
          )}
        </div>
      )}
    </div>
  );
}
