"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"

/**
 * The header's links. It is a client component so the current section can be
 * marked: the root layout is not re-rendered when moving between pages, so only
 * the browser knows which page is showing.
 */
export function SiteNav({ signedIn, admin, name, signOutAction }: { signedIn: boolean; admin: boolean; name: string | null; signOutAction: () => Promise<void> }) {
  const pathname = usePathname()
  const links = [
    { href: "/", label: "Picks", current: pathname === "/" },
    { href: "/scoreboard", label: "Scoreboard", current: pathname.startsWith("/scoreboard") },
    ...(admin ? [{ href: "/admin", label: "Admin", current: pathname.startsWith("/admin") }] : []),
  ]

  if (!signedIn) {
    // The sign-in page does not need a link to itself.
    if (pathname === "/login") return null
    return (
      <Link href="/login" className={`button h-9 px-3 ${FOCUS}`}>
        Sign in / Sign up
      </Link>
    )
  }

  return (
    <div className="flex min-w-0 items-center gap-0.5 sm:gap-2">
      <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={link.current ? "page" : undefined}
            className={`flex h-9 items-center rounded-md px-2.5 text-sm transition-colors sm:px-3 ${FOCUS} ${link.current ? "bg-line font-medium text-ink" : "text-secondary hover:bg-line hover:text-ink"}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-line sm:block" />
      {name ? <span className="hidden max-w-40 truncate text-sm text-secondary sm:block">{name}</span> : null}
      <form action={signOutAction}>
        <button className={`flex h-9 cursor-pointer items-center rounded-md px-2.5 text-sm whitespace-nowrap sm:px-3 text-secondary transition-colors hover:bg-line hover:text-ink ${FOCUS}`}>Sign out</button>
      </form>
    </div>
  )
}
