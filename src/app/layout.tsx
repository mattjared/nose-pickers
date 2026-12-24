import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import Link from "next/link"
import { signOutAction } from "@/app/actions"
import { appConfigured } from "@/lib/db"
import { getCurrentMember, isAdmin } from "@/lib/family"
import "./globals.css"

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-sans",
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: "Nose Pickers",
  description: "Nose Pickers: a simple web app built with Next.js and Vercel.",
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { session, member } = appConfigured() ? await getCurrentMember() : { session: null, member: null }
  const admin = session && member ? await isAdmin(session) : false
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-canvas font-sans text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <header className="sticky top-0 z-10 bg-canvas/90 shadow-hairline backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-6">
            <Link href="/" className="text-sm font-medium tracking-[-0.02em]">
              Nose Pickers
            </Link>
            <nav aria-label="Main" className="flex items-center gap-1">
              <Link href="/" className="rounded-md px-2 py-2 text-sm text-secondary hover:bg-line hover:text-ink">
                Picks
              </Link>
              {admin ? (
                <Link href="/admin" className="rounded-md px-2 py-2 text-sm text-ink hover:bg-line">
                  Admin
                </Link>
              ) : null}
              {session ? (
                <form action={signOutAction}>
                  <button className="rounded-md px-2 py-2 text-sm text-secondary hover:bg-line hover:text-ink">Sign out</button>
                </form>
              ) : (
                <Link href="/login" className="rounded-md px-2 py-2 text-sm text-secondary hover:bg-line hover:text-ink">
                  Sign in
                </Link>
              )}
            </nav>
          </div>
        </header>
        <div id="main">{children}</div>
      </body>
    </html>
  )
}
