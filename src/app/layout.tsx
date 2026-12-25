import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import Link from "next/link"
import { signOutAction } from "@/app/actions"
import { BrandMark } from "@/app/brand-mark"
import { SiteNav } from "@/components/site-nav"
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

const title = "Nose Pickers"
const description = "The family pick’em. Tap the team you think will win, then see who called it."

// Share previews need absolute image URLs. Production uses the real domain; preview
// deployments and local development fall back to their own address.
const siteUrl =
  process.env.BETTER_AUTH_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: title,
  openGraph: { type: "website", siteName: title, title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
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
          <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-md text-[15px] font-medium tracking-[-0.02em] focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]">
              <BrandMark size={24} />
              {/* The name gives way to the links on a phone; the mark still links home. */}
              <span className={session ? "sr-only sm:not-sr-only" : undefined}>Nose Pickers</span>
            </Link>
            <SiteNav signedIn={Boolean(session)} admin={admin} name={member?.display_name ?? null} signOutAction={signOutAction} />
          </div>
        </header>
        <div id="main">{children}</div>
      </body>
    </html>
  )
}
