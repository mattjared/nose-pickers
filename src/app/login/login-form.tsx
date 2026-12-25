"use client"

import { useState } from "react"
import { authClient } from "@/lib/auth-client"

export function LoginForm({ inviteCode = "", startOnSignUp = false }: { inviteCode?: string; startOnSignUp?: boolean }) {
  // Someone who arrives from an invite link is new, so start on "Create account".
  const [mode, setMode] = useState<"sign-in" | "sign-up">(startOnSignUp ? "sign-up" : "sign-in")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(formData: FormData) {
    setBusy(true)
    setMessage("")
    const email = String(formData.get("email") ?? "").trim().toLowerCase()
    const password = String(formData.get("password") ?? "")

    try {
      if (mode === "sign-in") {
        const result = await authClient.signIn.email({ email, password })
        if (result.error) {
          setMessage("That email and password didn’t work. Check them and try again.")
          return
        }
        window.location.assign("/")
        return
      }

      const name = String(formData.get("name") ?? "").trim()
      const code = String(formData.get("inviteCode") ?? "").trim()
      const result = await authClient.signUp.email(
        { name, email, password },
        { headers: { "x-family-invite-code": code } },
      )
      if (result.error) {
        setMessage(
          result.error.status === 403
            ? "That family code didn’t match. Ask whoever invited you for the right one."
            : result.error.message || "We couldn’t create that account. Try again.",
        )
        return
      }
      window.location.assign("/")
    } catch {
      setMessage("We couldn’t connect. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form action={submit} className="mt-8 grid gap-4" aria-describedby={message ? "login-message" : undefined}>
      {mode === "sign-up" ? <Field label="Your name" name="name" autoComplete="name" required /> : null}
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
        minLength={10}
        required
      />
      {mode === "sign-up" ? <Field label="Family code" name="inviteCode" autoComplete="off" defaultValue={inviteCode} required /> : null}
      {message ? (
        <p id="login-message" role="alert" className="text-sm text-danger">
          {message}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="button button-primary w-full">
        {busy ? "One moment…" : mode === "sign-in" ? "Sign in" : "Create account"}
      </button>
      <button
        type="button"
        onClick={() => {
          setMode(mode === "sign-in" ? "sign-up" : "sign-in")
          setMessage("")
        }}
        className="justify-self-start text-sm text-accent hover:underline"
      >
        {mode === "sign-in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </form>
  )
}

function Field({ label, name, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="grid gap-2 text-sm text-secondary">
      <span>{label}</span>
      <input name={name} {...props} className="field" />
    </label>
  )
}
