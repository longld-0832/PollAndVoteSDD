import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { isDeadlinePassed, formatDeadline } from '@/lib/utils';
import PollResultsClient from './results-client';

interface PollPageProps {
  params: Promise<{ id: string }>;
}

export default async function PollPage({ params }: PollPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: poll } = await supabase
    .from('polls')
    .select('*')
    .eq('id', id)
    .single();

  if (!poll) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="card p-8 text-center">
          <h1 className="text-xl font-bold text-red-600">Poll Not Found</h1>
          <a href="/" className="btn btn-primary mt-4 inline-block">Go Home</a>
        </div>
      </div>
    );
  }

  const isOwner = poll.owner_id === user.id;
  const isClosed = isDeadlinePassed(poll.deadline);

  // Fetch options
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

  // Check user's vote
  const { data: userVote } = await supabase
    .from('votes')
    .select('option_id')
    .eq('poll_id', id)
    .eq('voter_id', user.id)
    .maybeSingle();

  // Visibility: show counts if owner, or visibility is live, or poll is closed
  const showResults = isOwner || poll.visibility === 'live' || isClosed;

  // Check if poll has no votes and user is owner (can edit)
  const canEdit = isOwner && totalVotes === 0;

  return (
    <div className="mx-auto max-w-lg py-10 px-4">
      <h1 className="mb-2 text-2xl font-bold">{poll.question}</h1>
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-gray-500">
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          isClosed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
        }`}>
          {isClosed ? 'Closed' : 'Active'}
        </span>
        <span>Deadline: {formatDeadline(poll.deadline)}</span>
        {isOwner && <span className="text-blue-600">You own this poll</span>}
      </div>

      {showResults ? (
        <PollResultsClient
          pollId={id}
          options={options ?? []}
          initialCounts={voteCountMap}
          initialTotal={totalVotes}
          userVote={userVote?.option_id ?? null}
          enableRealtime={!isClosed}
        />
      ) : (
        <div className="rounded-md bg-gray-50 p-6 text-center text-gray-500">
          <p>Results are hidden until the poll closes.</p>
          {userVote && <p className="mt-2 text-sm">You have already voted.</p>}
        </div>
      )}

      <div className="mt-6 flex gap-2">
        {!userVote && !isClosed && (
          <a href={`/polls/${id}/vote`} className="btn btn-primary">
            Cast Your Vote
          </a>
        )}
        {canEdit && (
          <a href={`/polls/${id}/edit`} className="btn btn-secondary">
            Edit Poll
          </a>
        )}
        <a href="/" className="btn btn-secondary">
          Back to Dashboard
        </a>
      </div>
    </div>
  );
}
