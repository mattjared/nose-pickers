# Plan: multiple leagues

Status: plan only. Nothing here is built.

## The model

- **A league is a group of people.** It has a name and an access code.
- **The code you enter decides which leagues you see.** Sign up with a code and you are in that league. Enter another code later and you are in that one too.
- **Your picks are yours, not the league's.** You pick each game once. That pick, and the points it earns, appear in every league you belong to.
- **A league's scoreboard is the same scoring, filtered to that league's people.**

So Matt picks the Packers once. In "Family" he is ranked against Ashley and Nana; in "Work" he is ranked against his coworkers, with the same picks and the same points.

## Where things are today

The app is one league, built in at two places:

- **One code.** `FAMILY_INVITE_CODE` is a single environment variable in Vercel.
- **Every page shows everyone.** Picks, Scoreboard and Admin read all players.

What already fits the model: a person is one row in `family_members`, and `picks` has one row per person per game. Neither needs to change.

## Data changes

One migration, `0005_leagues.sql`. It only adds; no existing table or rule changes.

| Change | Detail |
| --- | --- |
| New table `leagues` | `id`, `name`, `slug` (for links), `access_code` (unique), `sports` (which sports this league follows; empty means all), `created_by`, `created_at` |
| New table `league_members` | `league_id`, `member_id` (points at `family_members`), `role` (`admin` or `member`), `joined_at`. One row per person per league. |
| Backfill | Create one league named "Family" whose code is the current `FAMILY_INVITE_CODE`, and put every existing player in it. |

`family_members`, `games`, `teams` and `picks` are untouched. `family_members.role` keeps its meaning: an `admin` there runs the whole site.

## Codes and joining

- Codes move from the environment variable into `leagues.access_code`. `FAMILY_INVITE_CODE` is removed once the backfill has run.
- **New person:** signs up with any league's code, as now. The sign-up check looks the code up in `leagues`, creates their player, and adds them to that league. Still automatic, no admin step.
- **Joining another league:** a "Join a league" box takes a code and adds that league to your account. No second account, and your existing picks and points come with you.
- **Invite links** keep working: `/login?code=…` already carries the code. For someone already signed in, the same link joins the league.
- A league's code can be replaced if it leaks. People already in stay in.

## Screens

- **League switcher** on Picks and Scoreboard, next to the sport picker. Shown only to people in more than one league; everyone else sees no change.
- **Picks page:** you make picks once, regardless of league. The switcher only changes whose picks you see on games that have started.
- **Scoreboard:** standings and the week-by-week table for the chosen league's people.
- **Links carry the league** (`/scoreboard?league=work`), so a shared link opens the right group. Without one, you get the league you used last.
- **Admin → Players:** shows which leagues each player is in, and lets you add or remove them.
- **New: Admin → Leagues:** create a league, name it, choose its sports, copy its invite link, replace its code.

## Roles

- **Site admin** (you; `family_members.role = 'admin'`, as today): adds games, sets winners, creates leagues, enters and corrects anyone's picks.
- **League admin** (`league_members.role = 'admin'`): renames the league, replaces its code, removes people from it.

Picks are shared across leagues, so a league admin must not be able to edit them: changing a pick for one league would change it in all of them. Entering and correcting picks stays with the site admin and the person themselves.

## Code that has to change

- `src/lib/enroll.ts`, `src/lib/auth.ts`: look the code up in `leagues`; create the player and add the league membership.
- `src/lib/family.ts`: a new `getLeagues(memberId)`, and `getFamilyMembers(leagueId)` to list one league's people. `getPicks` is unchanged.
- `src/app/page.tsx`, `src/app/scoreboard/page.tsx`: read the chosen league and pass its people to the existing scoring. `src/lib/slate.ts` needs no change, since it already scores whatever list of players it is given.
- `src/app/admin/**`: the Leagues screen, and league membership on Players.
- A small league switcher component, built like the sport picker.

## Order of work

1. **Schema and backfill, no visible change.** Everyone is in "Family" and the app behaves exactly as today.
2. **Codes in the database, and joining by code.** Remove the environment variable.
3. **Switcher and filtering** on Picks and Scoreboard. Create a second league and test with it.
4. **Admin → Leagues** and league membership on Players.

Roughly one to two working sessions. Each step can be deployed by itself.

## "Types" of leagues

With shared picks, a type can only be something that does not change what a pick is:

- **Which sports a league follows.** Covered by `leagues.sports`: an NFL-only league and an everything league can exist side by side.
- **Different rules** (confidence points, survivor, against the spread) do not fit this model cleanly, because they need extra or different picks per league, and picks here are per person. If you want one of these later, that league would need its own pick data, which is a separate design.

## Decisions needed before building

1. **Who can create a league?** Only you (assumed above), or any signed-in person?
2. **Players who don't sign in** (you enter their picks): you would place them in leagues yourself from Admin → Players. Is that right?
3. **Can someone leave a league themselves,** or only be removed by an admin?
4. **Texting agent:** since picks are per person, it would text each person once for their picks, not once per league. Assumed.
