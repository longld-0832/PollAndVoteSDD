-- Seed data for development
-- Run with: psql -f supabase/seed.sql

-- Note: Users are managed by Supabase Auth. Create test users via the Supabase dashboard
-- or the Auth API. These seed records assume the following test user IDs exist:
-- User 1 (poll owner): Replace '11111111-1111-1111-1111-111111111111' with a real auth user ID
-- User 2 (voter):      Replace '22222222-2222-2222-2222-222222222222' with a real auth user ID

-- Sample polls
INSERT INTO polls (id, owner_id, question, deadline, status, visibility, share_code, created_at) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'What should we have for lunch?', NOW() + INTERVAL '7 days', 'active', 'live', 'share-lunch-001', NOW()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Which framework should we use?', NOW() + INTERVAL '3 days', 'active', 'hidden', 'share-framework-002', NOW()),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111', 'Best day for team meeting?', NOW() - INTERVAL '1 day', 'closed', 'live', 'share-meeting-003', NOW() - INTERVAL '8 days')
ON CONFLICT (id) DO NOTHING;

-- Options for "What should we have for lunch?"
INSERT INTO options (id, poll_id, text, display_order) VALUES
  ('a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza', 1),
  ('a2a2a2a2-a2a2-a2a2-a2a2-a2a2a2a2a2a2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Sushi', 2),
  ('a3a3a3a3-a3a3-a3a3-a3a3-a3a3a3a3a3a3', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Tacos', 3)
ON CONFLICT (id) DO NOTHING;

-- Options for "Which framework should we use?"
INSERT INTO options (id, poll_id, text, display_order) VALUES
  ('b1b1b1b1-b1b1-b1b1-b1b1-b1b1b1b1b1b1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Next.js', 1),
  ('b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Remix', 2),
  ('b3b3b3b3-b3b3-b3b3-b3b3-b3b3b3b3b3b3', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'SvelteKit', 3),
  ('b4b4b4b4-b4b4-b4b4-b4b4-b4b4b4b4b4b4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Nuxt', 4)
ON CONFLICT (id) DO NOTHING;

-- Options for "Best day for team meeting?"
INSERT INTO options (id, poll_id, text, display_order) VALUES
  ('c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Monday', 1),
  ('c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Wednesday', 2),
  ('c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Friday', 3)
ON CONFLICT (id) DO NOTHING;

-- Sample vote on the closed poll
INSERT INTO votes (poll_id, option_id, voter_id) VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', '22222222-2222-2222-2222-222222222222')
ON CONFLICT (poll_id, voter_id) DO NOTHING;
