-- Apply once to the Supabase Postgres database connected through Vercel.
-- Better Auth's core tables are created by the documented auth migrate command.

CREATE TABLE IF NOT EXISTS family_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text UNIQUE REFERENCES "user"(id) ON DELETE SET NULL,
  display_name text NOT NULL,
  email text UNIQUE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sport text NOT NULL,
  week_label text NOT NULL,
  home_team text NOT NULL,
  away_team text NOT NULL,
  starts_at timestamptz NOT NULL,
  home_score integer CHECK (home_score IS NULL OR home_score >= 0),
  away_score integer CHECK (away_score IS NULL OR away_score >= 0),
  created_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (home_team <> away_team)
);

CREATE INDEX IF NOT EXISTS games_starts_at_idx ON games (starts_at);
CREATE INDEX IF NOT EXISTS games_sport_week_idx ON games (sport, week_label);

CREATE TABLE IF NOT EXISTS picks (
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
  picked_team text NOT NULL,
  updated_by text REFERENCES "user"(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (game_id, member_id)
);

CREATE INDEX IF NOT EXISTS picks_member_idx ON picks (member_id);
