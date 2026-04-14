-- Migration: Create options table
CREATE TABLE public.options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.polls(id) ON DELETE CASCADE,
  text text NOT NULL CHECK (char_length(text) <= 200),
  display_order int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (poll_id, display_order)
);

ALTER TABLE public.options ENABLE ROW LEVEL SECURITY;
