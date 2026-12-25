import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { addFamilyMemberAction, updateFamilyMemberAction } from "@/app/admin/actions"
import { AdminHeading } from "@/app/admin/admin-nav"
import { appConfigured } from "@/lib/db"
import { getFamilyMembers } from "@/lib/family"
import { requireAdminPage } from "@/lib/admin-page"

export default async function AccountsPage() {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const members = await getFamilyMembers()
  const inviteCode = process.env.FAMILY_INVITE_CODE
  const requestHeaders = await headers()
  const origin = process.env.BETTER_AUTH_URL ?? `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${requestHeaders.get("host")}`
  const inviteLink = inviteCode ? `${origin}/login?code=${encodeURIComponent(inviteCode)}` : null

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      <AdminHeading active="/admin/accounts" title="Players" description="Anyone who signs up with the family code becomes a player automatically. Add players here only for people who won’t sign in themselves." />
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(16rem,0.75fr)_minmax(0,1.25fr)]">
        <section aria-labelledby="invite">
          <h2 id="invite" className="text-lg font-medium">Invite someone</h2>
          {inviteLink ? (
            <>
              <p className="mt-2 text-sm leading-6 text-secondary">Send this link. It opens the sign-up page with the family code already filled in, and they can pick as soon as they finish.</p>
              <p className="mt-3 rounded-md bg-white px-3 py-2.5 font-mono text-sm break-all shadow-control select-all">{inviteLink}</p>
            </>
          ) : (
            <p className="mt-2 text-sm leading-6 text-secondary">Set <code>FAMILY_INVITE_CODE</code> in Vercel to let family members sign up.</p>
          )}

          <h2 id="add-account" className="mt-10 border-t border-line pt-6 text-lg font-medium">Add a player who won’t sign in</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">You enter their picks in Enter picks. If they might sign up later, add their email so their account connects to this player by itself.</p>
          <form action={addFamilyMemberAction} className="mt-5 grid gap-3">
            <label className="grid gap-1.5 text-sm text-secondary">Player name<input name="name" required maxLength={80} placeholder="e.g. Casey" className="field" /></label>
            <label className="grid gap-1.5 text-sm text-secondary">Email, optional<input name="email" type="email" maxLength={254} placeholder="Optional" className="field" /></label>
            <button className="button button-primary justify-self-start">Add player</button>
          </form>
        </section>

        <section aria-labelledby="family-list">
          <h2 id="family-list" className="text-lg font-medium">Players</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">The name shown on picks and the scoreboard, and who can use the admin tools.</p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {members.map((member) => (
              <li key={member.id} className="py-3">
                <form action={updateFamilyMemberAction} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(9rem,0.7fr)_auto] sm:items-end">
                  <input type="hidden" name="memberId" value={member.id} />
                  <label className="grid min-w-0 gap-1 text-xs text-secondary">Player name<input name="name" required maxLength={80} defaultValue={member.display_name} aria-label={`Name for ${member.display_name}`} className="field h-9" /></label>
                  <label className="grid gap-1 text-xs text-secondary">Access<select name="role" defaultValue={member.role} aria-label={`Role for ${member.display_name}`} className="field h-9"><option value="member">Family member</option><option value="admin">Admin</option></select></label>
                  <button className="button h-9">Save</button>
                </form>
                <p className="mt-2 text-xs text-muted">{member.user_id ? `Signs in themselves${member.email ? ` · ${member.email}` : ""}` : `No sign-in · you enter their picks${member.email ? ` · connects when ${member.email} signs up` : ""}`}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
