'use client';

import ResultsChart from '@/components/polls/results-chart';
import { useRealtimeVotes } from '@/lib/hooks/use-realtime-votes';

interface Option {
  id: string;
  text: string;
  display_order: number;
}

interface PollResultsClientProps {
  pollId: string;
  options: Option[];
  initialCounts: Record<string, number>;
  initialTotal: number;
  userVote: string | null;
  enableRealtime: boolean;
}

export default function PollResultsClient({
  pollId,
  options,
  initialCounts,
  initialTotal,
  userVote,
  enableRealtime,
}: PollResultsClientProps) {
  // Use realtime for active polls, static for closed
  const { voteCounts, totalVotes } = enableRealtime
    ? useRealtimeVotes(pollId, initialCounts)
    : { voteCounts: initialCounts, totalVotes: initialTotal };

  return (
    <ResultsChart
      options={options}
      voteCounts={voteCounts}
      totalVotes={totalVotes}
      userVote={userVote}
    />
  );
}
