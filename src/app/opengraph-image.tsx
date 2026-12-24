import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { BrandMark } from "@/app/brand-mark"

export const alt = "Nose Pickers: pick your winners. A family pick’em where you tap the team you think will win."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// The fonts never depend on the request, so they are read once.
const semiBold = readFile(join(process.cwd(), "assets/fonts/Geist-SemiBold.ttf"))
const medium = readFile(join(process.cwd(), "assets/fonts/Geist-Medium.ttf"))

const INK = "#171717"
const MUTED = "#8f8f8f"
const RING = "0 0 0 1px rgba(0, 0, 0, 0.08)"

/**
 * The picture that appears when the site is shared in iMessage and other apps.
 * Message previews are small, so it is one large headline beside a picture of the
 * one thing you do in the app: tap a team.
 */
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "stretch", justifyContent: "space-between", padding: 72, background: "#fafafa", color: INK, fontFamily: "Geist" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <BrandMark size={56} />
            <div style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.03em" }}>Nose Pickers</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 124, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.055em" }}>
              <div>Pick your</div>
              <div>winners.</div>
            </div>
            <div style={{ marginTop: 28, fontSize: 34, fontWeight: 500, letterSpacing: "-0.02em", color: MUTED }}>The family pick’em. One tap per game.</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ width: 400, display: "flex", flexDirection: "column", gap: 16, padding: 20, borderRadius: 28, background: "#ffffff", boxShadow: RING }}>
            <Choice name="Home team" label="Your pick" picked />
            <Choice name="Away team" label="Tap to switch" />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: await semiBold, style: "normal", weight: 600 },
        { name: "Geist", data: await medium, style: "normal", weight: 500 },
      ],
    },
  )
}

function Choice({ name, label, picked = false }: { name: string; label: string; picked?: boolean }) {
  return (
    <div
      style={{
        height: 196,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: 28,
        borderRadius: 16,
        position: "relative",
        background: "#ffffff",
        boxShadow: picked ? `0 0 0 4px ${INK}` : RING,
        opacity: picked ? 1 : 0.55,
      }}
    >
      {picked ? (
        <div style={{ position: "absolute", top: 22, right: 22, display: "flex" }}>
          <div style={{ width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 26, background: INK }}>
            <svg width="28" height="28" viewBox="0 0 16 16" fill="none">
              <path d="M3 8.6l3.2 3.2L13 4.4" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      ) : null}
      <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.04em" }}>{name}</div>
      <div style={{ marginTop: 6, fontSize: 28, fontWeight: 500, color: picked ? INK : MUTED }}>{label}</div>
    </div>
  )
}
