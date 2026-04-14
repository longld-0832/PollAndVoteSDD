-- Migration: Performance indexes

CREATE INDEX polls_owner_id_idx ON public.polls (owner_id);
CREATE INDEX polls_deadline_active_idx ON public.polls (deadline) WHERE status = 'active';
CREATE INDEX options_poll_id_order_idx ON public.options (poll_id, display_order);
CREATE INDEX votes_poll_id_option_id_idx ON public.votes (poll_id, option_id);
