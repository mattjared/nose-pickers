/**
 * Game times are formatted on the server, and Vercel servers run in UTC. Without a
 * fixed zone a 7:15 PM kickoff would read as 1:15 AM the next day. Set
 * APP_TIME_ZONE to the family's IANA zone to change it.
 */
export const TIME_ZONE = process.env.APP_TIME_ZONE || "America/Chicago"

const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE })
const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: TIME_ZONE })
const key = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: TIME_ZONE })
const dateTime = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE })

/** "7:15 PM" */
export function formatTime(value: string) {
  return time.format(new Date(value))
}

/** "Thursday, December 24" */
export function formatDay(value: string) {
  return day.format(new Date(value))
}

/** "2026-12-24", for grouping games that share a calendar day. */
export function dayKey(value: string) {
  return key.format(new Date(value))
}

/** "Thu, Dec 24, 7:15 PM" */
export function formatDateTime(value: string) {
  return dateTime.format(new Date(value))
}
