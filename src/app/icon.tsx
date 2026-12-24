import { ImageResponse } from "next/og"
import { BrandMark } from "@/app/brand-mark"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

/** Browser tab icon. */
export default function Icon() {
  return new ImageResponse(<BrandMark size={64} />, size)
}
