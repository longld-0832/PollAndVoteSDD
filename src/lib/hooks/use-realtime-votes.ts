'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

interface VoteUpdate {
  option_id: string;
}

export function useRealtimeVotes(pollId: string, initialCounts: Record<string, number>) {
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>(initialCounts);
  const [totalVotes, setTotalVotes] = useState(
    Object.values(initialCounts).reduce((a, b) => a + b, 0),
  );

  const refetchCounts = useCallback(async () => {
    try {
      const res = await fetch(`/api/polls/${pollId}`);
      if (!res.ok) return;
      const json = await res.json();
      const newCounts: Record<string, number> = {};
      let total = 0;
      for (const opt of json.data.options ?? []) {
        if (opt.vote_count !== undefined) {
          newCounts[opt.id] = opt.vote_count;
          total += opt.vote_count;
        }
      }
      setVoteCounts(newCounts);
      setTotalVotes(total);
    } catch {
      // Silently fail on refetch
    }
  }, [pollId]);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`poll-${pollId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'votes',
          filter: `poll_id=eq.${pollId}`,
        },
        (payload) => {
          const vote = payload.new as VoteUpdate;
          setVoteCounts((prev) => ({
            ...prev,
            [vote.option_id]: (prev[vote.option_id] || 0) + 1,
          }));
          setTotalVotes((prev) => prev + 1);
        },
      )
      .subscribe((status) => {
        // On reconnect, refetch full data to ensure consistency
        if (status === 'CHANNEL_ERROR') {
          refetchCounts();
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [pollId, refetchCounts]);

  return { voteCounts, totalVotes };
}
