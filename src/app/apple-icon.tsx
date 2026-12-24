import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

/**
 * Home-screen icon, also used by iMessage beside a shared link. iOS rounds the
 * corners itself, so this fills the whole square with no transparent edges.
 */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#171717" }}>
        <svg width="104" height="104" viewBox="0 0 16 16" fill="none">
          <path d="M3 8.6l3.2 3.2L13 4.4" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  )
}
