// Kept free of Next.js imports so `node --test` can load it directly.
import { createHash, timingSafeEqual } from "node:crypto"

export const WEBHOOK_PATH = "/apiv2/google-calendar/notify"

// Opened daily with a two-day lifetime, so one missed cron run never leaves the
// calendar without a live channel.
export const WATCH_TTL_SECONDS = 2 * 24 * 60 * 60

const digest = (value: string) => createHash("sha256").update(value).digest()

/** Constant-time comparison that also hides the secret's length. */
export const tokenMatches = (
  received: string | null,
  secret: string | undefined,
): boolean =>
  Boolean(secret && received !== null) &&
  timingSafeEqual(digest(received ?? ""), digest(secret ?? ""))

export type NotificationAction = "unauthorized" | "ignore" | "revalidate"

/**
 * Google sends no body, only headers. `sync` confirms a newly opened channel;
 * anything else (`exists`, `not_exists`) means the calendar changed.
 */
export const classifyNotification = (
  headers: Headers,
  secret: string | undefined,
): NotificationAction => {
  if (!tokenMatches(headers.get("x-goog-channel-token"), secret)) {
    return "unauthorized"
  }

  return headers.get("x-goog-resource-state") === "sync"
    ? "ignore"
    : "revalidate"
}

/**
 * Google only delivers to public HTTPS and does not follow redirects, so the
 * address must be the site's canonical origin.
 */
export const webhookAddress = (
  serverUrl: string | undefined,
): string | null => {
  if (!serverUrl) return null

  try {
    const url = new URL(serverUrl)

    if (url.protocol !== "https:") return null

    return new URL(WEBHOOK_PATH, url.origin).toString()
  } catch {
    return null
  }
}
