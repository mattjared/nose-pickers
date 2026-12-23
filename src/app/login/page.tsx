import { redirect } from "next/navigation"
import { LoginForm } from "@/app/login/login-form"
import { appConfigured } from "@/lib/db"
import { getSession } from "@/lib/family"

export default async function LoginPage() {
  if (appConfigured()) {
    const session = await getSession()
    if (session) redirect("/")
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:py-24">
      <div className="max-w-md">
        <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.04em]">Your account</h1>
        <p className="mt-3 text-base leading-6 text-secondary">
          Sign in from any phone or computer. New family members need an invite code from the admin.
        </p>
        {!appConfigured() ? (
          <p className="mt-8 text-sm leading-6 text-secondary">
            <span className="font-medium text-ink">Database not connected.</span> Add the Supabase Postgres variables from the README in Vercel, then come back to sign in.
          </p>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  )
}
