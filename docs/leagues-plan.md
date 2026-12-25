# Plan: multiple leagues

Status: plan only. Nothing here is built.

## Where things are today

The app is one league. That is built in at three places:

- **One code.** `FAMILY_INVITE_CODE` is a single environment variable in Vercel. Anyone who signs up with it becomes a player.
- **One list of players.** `family_members` has no idea of a league. A row is a player, with a `role` of `admin` or `member`.
- **One set of everything else.** Every page reads all games, all players and all picks.

Picks already point at a player (`picks.member_id`), not at a login. That is what makes this change manageable: if a player belongs to a league, their picks do too.

## The idea

A **league** is a group with its own code, its own players and its own scoreboard. A person has one login and can be in several leagues. They are a separate player in each one, with separate picks.

Games and results stay shared. The Packers–Bears game is entered once and its winner is set once, and every league that plays NFL uses it. This keeps your weekly work the same no matter how many leagues exist.

## Data changes

One migration, `0005_leagues.sql`:

| Change | Detail |
| --- | --- |
| New table `leagues` | `id`, `name`, `slug` (for links), `invite_code` (unique), `kind`, `sports` (which sports this league plays; empty means all), `created_by`, `created_at` |
| `family_members` gains `league_id` | Required, points at `leagues`. The table keeps its name to limit churn; it now means "a player in a league". |
| Uniqueness moves to per league | `user_id` and `email` are unique today across the whole table. They become unique per league, so one login can be a player in two leagues. |
| New column `"user".is_site_admin` | Separates "runs the whole site" from "runs one league". See roles below. |
| Backfill | Create one league named "Family" whose code is the current `FAMILY_INVITE_CODE`, put every existing player in it, and mark today's admins as site admins. |

`games`, `teams` and `picks` do not change.

## Roles

Today "admin" means everything. With leagues it splits in two:

- **Site admin** (you): adds games, sets winners, creates leagues. Stored on the login.
- **League admin**: manages that league's players, sees its invite link, enters and corrects picks for its players. Stored on the player row, as `role` is now.

## Codes and joining

- Codes move from the environment variable into `leagues.invite_code`. `FAMILY_INVITE_CODE` is removed once the backfill has run.
- **New person:** signs up with a league's code, exactly as now. The sign-up check looks the code up in `leagues` and enrols them in that league. Admission stays automatic.
- **Existing person joining a second league:** a "Join a league" page takes a code. No second account.
- **Invite links** keep working: `/login?code=…` already carries the code.
- A league admin can replace their league's code if it leaks.

## Screens

- **League switcher** in the header, shown only to people in more than one league. Everyone else sees no change.
- **Links carry the league:** `/l/family`, `/l/family/scoreboard`. Plain `/` sends you to the league you used last. This keeps shared links and the iMessage preview unambiguous.
- **Picks and Scoreboard** show only the current league's players and only the sports that league plays.
- **Admin** splits by role: Games and results for site admins; Players and Enter picks per league.
- **New: Leagues** (site admin): create a league, name it, choose its sports, copy its invite link.

## Code that has to change

- `src/lib/enroll.ts`, `src/lib/auth.ts`: look the code up in `leagues`; enrol into that league.
- `src/lib/family.ts`: `getCurrentMember`, `getFamilyMembers` and `getPicks` take a league. `isAdmin` becomes two checks.
- `src/app/actions.ts`, `src/app/admin/actions.ts`: every action checks the caller's role **in the league of the player being changed**. This is the main security point: a league admin must never be able to change another league's picks.
- `src/app/page.tsx`, `src/app/scoreboard/page.tsx`, `src/app/admin/**`: move under the league path and filter by league.
- `src/components/site-nav.tsx`: the switcher.

## Order of work

1. **Schema and backfill, no visible change.** Everyone is in "Family". The app behaves exactly as today. Safe to ship alone.
2. **Codes in the database and the join page.** Remove the environment variable.
3. **League links and the switcher.** Create a second league and test with it.
4. **Split the admin roles.** Until this step, only you create and run leagues.
5. **League types** (below), if wanted.

Steps 1 to 3 are the bulk: roughly two to three working sessions. Each step can be deployed by itself.

## "Types" of leagues

Two different things could be meant, and they cost very different amounts:

- **Different groups** (family, friends, office) playing the same game. Fully covered by the plan above. `kind` is only a label.
- **Different games** (rules). Each needs its own scoring and sometimes its own pick screen:
  - *Straight up*: what exists today, one point per correct winner.
  - *Confidence*: rank your picks; a correct pick scores its rank. Needs one extra number per pick.
  - *Survivor*: pick one team a week, never the same team twice, one loss and you are out.
  - *Against the spread*: needs a point spread per game, which means entering more data per game or adding a data provider.

  The plan leaves room for this (`leagues.kind` selects a scoring rule in `src/lib/slate.ts`), but each format is its own piece of work after step 4.

## Decisions needed before building

1. **Who can create a league?** Only you (simplest, assumed above), or any signed-in person?
2. **Are games shared across leagues?** Assumed yes. The alternative, each league adding its own games, multiplies the weekly work.
3. **Which "types" do you mean?** Separate groups only, or different rules too? If rules, which format first?
4. **Texting agent:** when the eve agent arrives, does it text per league (one message per league a person is in) or once per person?
