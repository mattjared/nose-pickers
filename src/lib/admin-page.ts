import "server-only"
import { redirect } from "next/navigation"
import { getCurrentMember, isAdmin } from "@/lib/family"

export async function requireAdminPage() {
  const { session } = await getCurrentMember()
  if (!session) redirect("/login")
  if (!(await isAdmin(session))) redirect("/")
  return session
}
