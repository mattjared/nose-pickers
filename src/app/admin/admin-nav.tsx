import Link from "next/link"

const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"

// Ordered by how often each is used during a week.
const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/picks", label: "Enter picks" },
  { href: "/admin/games", label: "Games" },
  { href: "/admin/accounts", label: "Players" },
]

/** Tabs for the admin section. Pages pass their own path; the overview passes none. */
export function AdminNav({ active = "/admin" }: { active?: string }) {
  return (
    <nav aria-label="Admin" className="mt-8 flex max-w-full gap-1 overflow-x-auto rounded-lg bg-line p-1 sm:w-fit">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "page" : undefined}
          className={`flex h-9 shrink-0 items-center rounded-md px-2.5 text-sm sm:px-3 transition-colors ${FOCUS} ${active === item.href ? "bg-white font-medium text-ink shadow-control" : "text-secondary hover:text-ink"}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export function AdminHeading({ title, description, active }: { title: string; description: string; active?: string }) {
  return (
    <>
      <p className="text-xs font-medium tracking-[0.08em] text-muted uppercase">Admin</p>
      <h1 className="mt-2 text-[40px] leading-none font-semibold tracking-[-0.0475em]">{title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-6 text-secondary">{description}</p>
      <AdminNav active={active} />
    </>
  )
}
