import { redirect } from "next/navigation"
import { LoginForm } from "@/app/login/login-form"
import { appConfigured } from "@/lib/db"
import { getSession } from "@/lib/family"

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ code?: string | string[]; join?: string | string[] }> }) {
  const { code, join } = await searchParams
  const inviteCode = (Array.isArray(code) ? code[0] : code)?.slice(0, 200) ?? ""

  if (appConfigured()) {
    const session = await getSession()
    if (session) redirect("/")
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:py-24">
      <div className="max-w-md">
        <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.04em]">{inviteCode || join ? "Join the family picks" : "Sign in"}</h1>
        <p className="mt-3 text-base leading-6 text-secondary">
          {inviteCode
            ? "Create your account and you can start picking right away."
            : join
              ? "Create your account with the family code and you can start picking right away."
            : "New here? Create an account with the family code and you can start picking right away."}
        </p>
        {!appConfigured() ? (
          <p className="mt-8 text-sm leading-6 text-secondary">
            <span className="font-medium text-ink">Database not connected.</span> Add the Supabase Postgres variables from the README in Vercel, then come back to sign in.
          </p>
        ) : (
          <LoginForm inviteCode={inviteCode} startOnSignUp={Boolean(inviteCode || join)} />
        )}
      </div>
    </main>
  )
}
