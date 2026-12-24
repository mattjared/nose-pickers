import Link from "next/link"

const items = [
  { href: "/admin/accounts", label: "Account management" },
  { href: "/admin/games", label: "Game management" },
  { href: "/admin/picks", label: "Pick manager" },
]

export function AdminNav({ active }: { active?: string }) {
  return (
    <nav aria-label="Admin tools" className="mt-8 flex flex-wrap gap-2 border-b border-line pb-4">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "page" : undefined}
          className={active === item.href ? "button button-primary" : "button"}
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
      <Link href="/" className="text-sm text-accent hover:underline">Back to picks</Link>
      <p className="mt-6 text-xs font-medium uppercase tracking-[0.08em] text-muted">Admin</p>
      <h1 className="mt-2 text-[40px] leading-none font-semibold tracking-[-0.0475em]">{title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-6 text-secondary">{description}</p>
      <AdminNav active={active} />
    </>
  )
}
