# Nose Pickers

A simple family pick’em app for NFL and other games. Family members pick a side from their phones, and the admin can add matchups, enter scores, and make picks for family members without accounts.

## Stack and data boundary

- Next.js App Router and Tailwind CSS on Vercel
- Better Auth for email and password sign-in
- Supabase Postgres connected through the Vercel Marketplace integration
- The server connects to Postgres with `pg` and `POSTGRES_URL`.
- No Supabase SDK, Supabase API key, or Supabase client is used in browser code. Family data access is marked `server-only`; the database and auth modules are only imported from server components, server actions, and the Better Auth route. The Better Auth config stays loadable by its CLI for database migrations.
- Browser sign-in calls the app's Better Auth route at `/api/auth/*`; it never connects to Supabase.

This keeps the database credential out of browser bundles. Database access and role checks run on the server. Supabase's dashboard and SQL Editor are administrative tools; treat access to them as privileged.

## Environment variables

Configure these in **Vercel → Project → Settings → Environment Variables**:

| Variable | Required value | Where to get it |
| --- | --- | --- |
| `POSTGRES_URL` | Postgres connection string | Added by the Vercel Supabase integration. The app uses this variable only. |
| `BETTER_AUTH_SECRET` | Long random secret | Generate with `pnpm dlx auth@1.7.31 secret`. Keep stable for the environment. |
| `BETTER_AUTH_URL` | Full app origin, such as `https://your-production-domain.com` | Your deployed app URL. For local development use `http://localhost:3000`. Preview deployments can use Vercel's automatic `VERCEL_URL` when this variable is unset for Preview. |
| `ADMIN_EMAIL` | The email address for the first admin account | Choose this yourself; use the same address when signing up. |
| `ADMIN_BOOTSTRAP_CODE` | A private, hard-to-guess one-time signup code | Choose this yourself. Remove it after the first admin account is created. |
| `FAMILY_INVITE_CODE` | A private signup code for family accounts | Choose and share it privately with family members. |
| `NEXT_PUBLIC_LOGODEV_PUBLISHABLE_KEY` | Required to display NFL, MLB, WNBA, and Premier League Logo.dev images | Logo.dev dashboard. This publishable display key is safe in the browser and is not a database credential. |

Optional: set `APP_TIME_ZONE` to an IANA zone such as `America/New_York` to control how game times are shown and how games are grouped by day. It defaults to `America/Chicago`. Vercel servers run in UTC, so times are always formatted in this zone rather than the server's.

You do **not** need to configure `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for this app. Do not add a `NEXT_PUBLIC_` prefix to `POSTGRES_URL` or any secret. The integration may provide additional variables; this code does not read them.

Use separate Vercel environment scopes deliberately:

- **Production:** production database URL, production auth secret, production site URL, and signup codes.
- **Development:** use a non-production Supabase project if possible; set `BETTER_AUTH_URL` to `http://localhost:3000`.
- **Preview:** use a separate non-production database and auth secret if previews are enabled. Avoid pointing previews at family production data. If `BETTER_AUTH_URL` is unset for Preview, the app uses Vercel's per-deployment `VERCEL_URL`.

## Set up the database and app

1. In Vercel, install/connect the Supabase Marketplace integration and select the Vercel project. Confirm that `POSTGRES_URL` is present for the environment you are setting up. Do not copy a database password into source files.
2. Add the required environment variables above. Generate a different `BETTER_AUTH_SECRET` for non-production environments. Set `ADMIN_EMAIL` before making the first account.
3. From the project folder, link the Vercel CLI to the right Vercel project if it is not linked already, then pull Development variables locally:

   ```bash
   vercel link
   vercel env pull .env.local
   ```

   `.env.local` is ignored by Git. Keep it private.

4. Create Better Auth's tables. Vercel may refuse to pull Marketplace secret values for a production CLI command. For the local migration, open Supabase Studio, click **Connect**, select **Session pooler**, and copy its connection URI. Put it in a local, Git-ignored `.env` file in the project root (replace the password placeholder; do not commit or share this file):

   ```bash
   POSTGRES_URL='paste-the-session-pooler-URI-here'
   ```

   Run the Better Auth migration against that Supabase database:

   ```bash
   pnpm db:auth
   ```

   If you use separate Supabase databases for Production and Development, use the matching database's Session pooler URI for each migration. Supabase provides connection strings in the project's **Connect** dialog. If you reset the database password to obtain a URI, update or reconnect the Vercel integration as needed because existing password-based URLs may stop working.

5. For a new empty app database, run [`supabase/migrations/0001_family_picks.sql`](supabase/migrations/0001_family_picks.sql) in Supabase SQL Editor. It creates the family, team, game, and pick tables and seeds the built-in professional team catalog.

   If you already ran the older schema with text team names, run [`supabase/migrations/0002_teams_and_winner.sql`](supabase/migrations/0002_teams_and_winner.sql), then [`supabase/migrations/0003_team_logo_url.sql`](supabase/migrations/0003_team_logo_url.sql), once each. These migrations add team IDs, backfill existing games and picks, and use existing numeric final scores to fill a winner where one can be derived. Back up first. Do not rerun `0001` on the existing database. Then run [`supabase/migrations/0004_more_team_logos_and_premier_league.sql`](supabase/migrations/0004_more_team_logos_and_premier_league.sql) to add MLB and WNBA Logo.dev URLs and the Premier League catalog. A fresh database gets those teams from the updated `0001` seed. If you already ran an earlier copy of `0001`, run `0004` to update the existing catalog; do not rerun `0001`.
6. Run the app locally and create the first admin account using Development variables:

   ```bash
   pnpm dev
   ```

   Open `http://localhost:3000/login`. Sign up with `ADMIN_EMAIL` and enter `ADMIN_BOOTSTRAP_CODE`. Remove `ADMIN_BOOTSTRAP_CODE` from Vercel once the admin account exists. Keep `FAMILY_INVITE_CODE` while family signups are needed.

7. Deploy to Vercel after the schema and Production environment variables are ready. Check `/login`, add a test game in **Admin panel**, and verify the row in Supabase's `games` table.

## Family use

- Family members create an account with their name, email, password, and the family code. They become a player immediately and can pick straight away; no admin step is needed. **Admin → Players** shows an invite link that opens the sign-up page with the code already filled in.
- In **Admin → Players**, add a player only for someone who won’t sign in; you enter their picks in **Admin → Enter picks**. If you add their email and they sign up later, the account connects to that player by itself. The first player ever created, and the `ADMIN_EMAIL` account, are admins.
- Add matchups by selecting saved teams and setting the event/week and start time. Team names are selected from the catalog, not retyped for each game. Add a new or college team once under Game management → Team catalog. Picks lock when each game starts.
- **Scoreboard** (in the header) shows the standings for a sport's whole season, with each player's right, wrong and unpicked games, and a week-by-week table of points. Its dropdown switches from the whole season to any single week, and a season dropdown appears once a sport has more than one season.
- Set the winning team as the result. **Game management → Needs a result** lists finished games with no winner yet, most recent first; choosing a team in that game's single **Winner** dropdown saves immediately. Final scores are optional, live behind the "Final score" toggle on each game, and do not determine the winner. The leaderboard gives one point for a pick matching the selected winner.
- **Admin panel → Pick manager** groups open games by week and gives every player one dropdown per game. Changing that dropdown saves the pick immediately; choosing "No pick" clears it. Picks lock for players when a game starts. An admin can still set, change or clear anyone’s pick after that from this screen, where started games are marked; the scoreboard updates to match.

## Manual data import

Small CSV files can be imported with Supabase's Table Editor. The normalized model uses `teams.id` in `games.home_team_id`, `games.away_team_id`, and `games.result_team_id`, and `picks.picked_team_id`. Import teams first, then games using those team UUIDs, then picks using the game and family-member UUIDs. Family members without logins can be imported to `family_members`; create sign-in accounts through Better Auth in the app and link them to family members. Do not insert passwords or Better Auth account rows manually. The admin UI handles one game, team, or result at a time; it has no CSV upload. Team records include an optional `logo_url`. NBA logos use the NBA CDN directly. The built-in team catalog also has logo URLs, so these display even if an existing database row has a blank `logo_url`. NFL, MLB, WNBA, and Premier League Logo.dev images require `NEXT_PUBLIC_LOGODEV_PUBLISHABLE_KEY` in local and Vercel environments; without it, the UI shows the team abbreviation fallback.
