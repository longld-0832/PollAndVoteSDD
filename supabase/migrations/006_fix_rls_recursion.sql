-- Fix: Remove circular RLS policies and use SECURITY DEFINER functions

-- Drop the problematic policies
DROP POLICY IF EXISTS "polls_participant_select" ON public.polls;
DROP POLICY IF EXISTS "votes_owner_read" ON public.votes;
DROP POLICY IF EXISTS "votes_participant_closed" ON public.votes;

-- Create helper function to check poll ownership without triggering RLS
CREATE OR REPLACE FUNCTION public.is_poll_owner(p_poll_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.polls WHERE id = p_poll_id AND owner_id = p_user_id
  );
$$;

-- Create helper function to check if poll is closed and user voted
CREATE OR REPLACE FUNCTION public.is_poll_closed_and_voted(p_poll_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.polls p
    JOIN public.votes v ON v.poll_id = p.id
    WHERE p.id = p_poll_id
      AND p.status = 'closed'
      AND v.voter_id = p_user_id
  );
$$;

-- Re-create votes_owner_read using the helper function
CREATE POLICY "votes_owner_read" ON public.votes
  FOR SELECT USING (
    public.is_poll_owner(poll_id, auth.uid())
  );

-- Re-create votes_participant_closed using the helper function
CREATE POLICY "votes_participant_closed" ON public.votes
  FOR SELECT USING (
    public.is_poll_closed_and_voted(poll_id, auth.uid())
  );
