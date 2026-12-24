/**
 * The Nose Pickers mark: the check from a made pick, on an ink tile. Written with
 * inline styles only, because it is drawn by `ImageResponse` for the share image
 * and the app icons, where Tailwind classes do not apply.
 */
export function BrandMark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: size * 0.24,
        background: "#171717",
      }}
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 16 16" fill="none">
        <path d="M3 8.6l3.2 3.2L13 4.4" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
