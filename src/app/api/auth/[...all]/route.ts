import { toNextJsHandler } from "better-auth/next-js"
import { auth, authConfigured } from "@/lib/auth"

const handler = toNextJsHandler(auth)

function unavailable() {
  return Response.json({ message: "Authentication is not configured yet." }, { status: 503 })
}

export function GET(request: Request) {
  return authConfigured ? handler.GET(request) : unavailable()
}

export function POST(request: Request) {
  return authConfigured ? handler.POST(request) : unavailable()
}
