import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import VoteForm from '@/components/polls/vote-form';
import { isDeadlinePassed } from '@/lib/utils';

interface VotePageProps {
  params: Promise<{ id: string }>;
}

export default async function VotePage({ params }: VotePageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Fetch poll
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

  const isClosed = isDeadlinePassed(poll.deadline);
  const isOwner = poll.owner_id === user.id;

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

  // Check user's existing vote
  const { data: userVote } = await supabase
    .from('votes')
    .select('option_id')
    .eq('poll_id', id)
    .eq('voter_id', user.id)
    .maybeSingle();

  const showResults = isOwner || poll.visibility === 'live' || isClosed;

  const optionsData = (options ?? []).map((opt) => ({
    ...opt,
    vote_count: showResults ? (voteCountMap[opt.id] || 0) : undefined,
  }));

  if (isClosed) {
    return (
      <div className="mx-auto max-w-lg py-10 px-4">
        <div className="mb-4 rounded-md bg-yellow-50 p-3 text-sm text-yellow-700">
          This poll has closed.
        </div>
        <VoteForm
          pollId={id}
          question={poll.question}
          options={optionsData}
          userVote={userVote?.option_id ?? null}
          showResults={showResults}
          totalVotes={totalVotes}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg py-10 px-4">
      <VoteForm
        pollId={id}
        question={poll.question}
        options={optionsData}
        userVote={userVote?.option_id ?? null}
        showResults={showResults}
        totalVotes={totalVotes}
      />
    </div>
  );
}
