# Nose Pickers

A simple family pick’em app for NFL and other games. Family members pick a side from their phones, and the admin can add matchups, enter scores, and make picks for family members without accounts.

## Stack and data boundary

- Next.js App Router and Tailwind CSS on Vercel
- Better Auth for email and password sign-in
- Supabase Postgres connected through the Vercel Marketplace integration
- The server connects to Postgres with `pg` and `POSTGRES_URL`.
- No Supabase SDK, Supabase API key, or Supabase client is used in browser code. The `src/lib/db.ts`, `src/lib/auth.ts`, and `src/lib/family.ts` modules are marked `server-only` so Next.js rejects accidental client imports.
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

4. Create Better Auth's tables. For the Production database, run the migration through Vercel so the production `POSTGRES_URL` is supplied without copying it into a file:

   ```bash
   vercel env run -e production -- pnpm db:auth
   ```

   For a separate Development database, run `pnpm db:auth` after pulling Development variables locally.

5. In the Supabase SQL Editor for the Production database, run [`supabase/migrations/0001_family_picks.sql`](supabase/migrations/0001_family_picks.sql). It creates `family_members`, `games`, and `picks`. Apply the same SQL to the separate Development database if you use one.
6. Run the app locally and create the first admin account using Development variables:

   ```bash
   pnpm dev
   ```

   Open `http://localhost:3000/login`. Sign up with `ADMIN_EMAIL` and enter `ADMIN_BOOTSTRAP_CODE`. Remove `ADMIN_BOOTSTRAP_CODE` from Vercel once the admin account exists. Keep `FAMILY_INVITE_CODE` while family signups are needed.

7. Deploy to Vercel after the schema and Production environment variables are ready. Check `/login`, add a test game in **Admin panel**, and verify the row in Supabase's `games` table.

## Family use

- Family members create an account with their name, email, password, and invite code.
- In **Admin panel → Family members**, add a player without a login, or link an existing account after that person signs up.
- Add game matchups and start times manually. Picks lock when each game starts.
- Enter final scores in the admin panel. The leaderboard updates with one point per correct pick.

## Manual data import

Small CSV files can be imported with Supabase's Table Editor. Import games into `games`, non-login people into `family_members`, and picks into `picks` only after matching `game_id` and `member_id` values exist. Create login accounts through Better Auth in the app; do not insert password/account rows manually. The admin UI currently adds one game or score at a time and has no CSV upload.
