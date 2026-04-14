import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PollListItem from '@/components/polls/poll-list-item';
import { isDeadlinePassed } from '@/lib/utils';

export const metadata = {
  title: 'My Polls — Poll & Voting',
};

export default async function MyPollsPage({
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

  const { data: polls, count } = await query;

  // Fetch vote counts
  const pollIds = (polls ?? []).map((p) => p.id);
  const { data: voteCounts } = pollIds.length > 0
    ? await supabase.from('votes').select('poll_id').in('poll_id', pollIds)
    : { data: [] };

  const voteCountMap: Record<string, number> = {};
  if (voteCounts) {
    for (const v of voteCounts) {
      voteCountMap[v.poll_id] = (voteCountMap[v.poll_id] || 0) + 1;
    }
  }

  const { data: optionCounts } = pollIds.length > 0
    ? await supabase.from('options').select('poll_id').in('poll_id', pollIds)
    : { data: [] };

  const optionCountMap: Record<string, number> = {};
  if (optionCounts) {
    for (const o of optionCounts) {
      optionCountMap[o.poll_id] = (optionCountMap[o.poll_id] || 0) + 1;
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">My Polls</h1>
        <div className="flex gap-2">
          {['all', 'active', 'closed'].map((s) => (
            <a
              key={s}
              href={`/my-polls?status=${s}`}
              className={`rounded-full px-3 py-1 text-sm ${
                status === s ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </a>
          ))}
        </div>
      </div>

      {(polls ?? []).length === 0 ? (
        <div className="py-12 text-center text-gray-500">
          <p>No polls yet.</p>
          <a href="/polls/create" className="btn btn-primary mt-4 inline-block">
            Create your first poll
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {(polls ?? []).map((poll) => (
            <PollListItem
              key={poll.id}
              id={poll.id}
              question={poll.question}
              deadline={poll.deadline}
              status={isDeadlinePassed(poll.deadline) ? 'closed' : 'active'}
              voteCount={voteCountMap[poll.id] || 0}
              optionCount={optionCountMap[poll.id] || 0}
              shareCode={poll.share_code}
            />
          ))}
        </div>
      )}

      {(count ?? 0) > limit && (
        <div className="mt-6 flex justify-center gap-2">
          {page > 1 && (
            <a href={`/my-polls?status=${status}&page=${page - 1}`} className="btn btn-secondary text-sm">
              ← Previous
            </a>
          )}
          {offset + limit < (count ?? 0) && (
            <a href={`/my-polls?status=${status}&page=${page + 1}`} className="btn btn-secondary text-sm">
              Next →
            </a>
          )}
        </div>
      )}
    </div>
  );
}
