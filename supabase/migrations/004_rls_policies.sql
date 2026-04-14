-- Migration: Row Level Security policies

-- ============ POLLS ============

-- Owner can do everything with their polls
CREATE POLICY "polls_owner_all" ON public.polls
  FOR ALL USING (auth.uid() = owner_id);

-- Participants can read polls they voted on
CREATE POLICY "polls_participant_select" ON public.polls
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.votes
      WHERE votes.poll_id = polls.id AND votes.voter_id = auth.uid()
    )
  );

-- Authenticated users can read polls (needed for invite flow)
CREATE POLICY "polls_authenticated_select" ON public.polls
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- ============ OPTIONS ============

-- Anyone authenticated can read options (needed for voting page)
CREATE POLICY "options_read" ON public.options
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Owner can manage options (insert/update/delete)
CREATE POLICY "options_owner_manage" ON public.options
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.polls
      WHERE polls.id = options.poll_id AND polls.owner_id = auth.uid()
    )
  );

-- ============ VOTES ============

-- Users can insert their own vote
CREATE POLICY "votes_insert_own" ON public.votes
  FOR INSERT WITH CHECK (auth.uid() = voter_id);

-- Users can read their own vote
CREATE POLICY "votes_read_own" ON public.votes
  FOR SELECT USING (auth.uid() = voter_id);

-- Poll owner can read all votes on their polls
CREATE POLICY "votes_owner_read" ON public.votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.polls
      WHERE polls.id = votes.poll_id AND polls.owner_id = auth.uid()
    )
  );

-- Participants can read votes on closed polls they voted on
CREATE POLICY "votes_participant_closed" ON public.votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.polls
      WHERE polls.id = votes.poll_id
        AND polls.status = 'closed'
        AND EXISTS (
          SELECT 1 FROM public.votes v2
          WHERE v2.poll_id = polls.id AND v2.voter_id = auth.uid()
        )
    )
  );
