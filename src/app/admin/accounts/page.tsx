import { redirect } from "next/navigation"
import { addFamilyMemberAction, linkAccountAction, updateFamilyMemberAction } from "@/app/admin/actions"
import { AdminHeading } from "@/app/admin/admin-nav"
import { appConfigured, pool } from "@/lib/db"
import { getFamilyMembers } from "@/lib/family"
import { requireAdminPage } from "@/lib/admin-page"

type Account = { id: string; name: string; email: string }

export default async function AccountsPage() {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const [members, accountResult] = await Promise.all([
    getFamilyMembers(),
    pool.query<Account>(`SELECT u.id, u.name, u.email FROM "user" u LEFT JOIN family_members m ON m.user_id = u.id WHERE m.id IS NULL ORDER BY u.name`),
  ])
  const unlinked = accountResult.rows

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-12 pb-24 sm:pt-16">
      <AdminHeading active="/admin/accounts" title="Account management" description="Add a family player now, connect their sign-in account when they register, and control who can use admin tools." />
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(16rem,0.75fr)_minmax(0,1.25fr)]">
        <section aria-labelledby="add-account">
          <h2 id="add-account" className="text-lg font-medium">Add a family player</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">For a player without a device, leave email blank. They can still have picks entered for them.</p>
          <form action={addFamilyMemberAction} className="mt-5 grid gap-3">
            <label className="grid gap-1.5 text-sm text-secondary">Player name<input name="name" required maxLength={80} placeholder="e.g. Casey" className="field" /></label>
            <label className="grid gap-1.5 text-sm text-secondary">Email, if they have an account<input name="email" type="email" maxLength={254} placeholder="Optional" className="field" /></label>
            <button className="button button-primary justify-self-start">Add player</button>
          </form>
          {unlinked.length && members.some((member) => !member.user_id) ? (
            <form action={linkAccountAction} className="mt-10 grid gap-3 border-t border-line pt-6">
              <h2 className="text-base font-medium">Connect a signed-up account</h2>
              <label className="grid gap-1.5 text-sm text-secondary">Family player<select name="memberId" required className="field">{members.filter((member) => !member.user_id).map((member) => <option key={member.id} value={member.id}>{member.display_name}</option>)}</select></label>
              <label className="grid gap-1.5 text-sm text-secondary">Sign-in account<select name="userId" required className="field">{unlinked.map((account) => <option key={account.id} value={account.id}>{account.name} · {account.email}</option>)}</select></label>
              <button className="button justify-self-start">Connect account</button>
            </form>
          ) : null}
        </section>

        <section aria-labelledby="family-list">
          <h2 id="family-list" className="text-lg font-medium">Family accounts and players</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">An account is a sign-in. A player is the name that appears on picks and standings.</p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {members.map((member) => (
              <li key={member.id} className="py-3">
                <form action={updateFamilyMemberAction} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(9rem,0.7fr)_auto] sm:items-end">
                  <input type="hidden" name="memberId" value={member.id} />
                  <label className="grid min-w-0 gap-1 text-xs text-secondary">Player name<input name="name" required maxLength={80} defaultValue={member.display_name} aria-label={`Name for ${member.display_name}`} className="field h-9" /></label>
                  <label className="grid gap-1 text-xs text-secondary">Access<select name="role" defaultValue={member.role} aria-label={`Role for ${member.display_name}`} className="field h-9"><option value="member">Family member</option><option value="admin">Admin</option></select></label>
                  <button className="button h-9">Save</button>
                </form>
                <p className="mt-2 text-xs text-muted">{member.user_id ? `Sign-in linked${member.email ? ` · ${member.email}` : ""}` : "No sign-in linked · admin can enter picks"}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
