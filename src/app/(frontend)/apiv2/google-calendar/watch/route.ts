import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { CONTENT_CACHE_TAGS } from "@/utilities/contentCacheTags"
import { watchCalendar } from "@/utilities/googleCalendar"
import {
  WATCH_TTL_SECONDS,
  webhookAddress,
} from "@/utilities/googleCalendarWebhook"

export const dynamic = "force-dynamic"

// Vercel invokes this daily to open a fresh Google Calendar push channel.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Previews and local dev can't receive Google's callbacks, and one live
  // channel per calendar is all the site needs.
  if (process.env.VERCEL_ENV !== "production") {
    return NextResponse.json({ skipped: "not production" })
  }

  const webhookSecret = process.env.GOOGLE_CALENDAR_WEBHOOK_SECRET
  const address = webhookAddress(process.env.NEXT_PUBLIC_SERVER_URL)

  if (!webhookSecret || !address) {
    return NextResponse.json({ skipped: "webhook not configured" })
  }

  try {
    const channel = await watchCalendar(
      address,
      webhookSecret,
      WATCH_TTL_SECONDS,
    )

    // Catch anything a lapsed channel may have missed.
    revalidateTag(CONTENT_CACHE_TAGS.googleCalendar, { expire: 0 })

    return NextResponse.json({
      channel: channel.id,
      expiresAt: new Date(Number(channel.expiration)).toISOString(),
    })
  } catch (error) {
    console.error("Google Calendar watch renewal failed:", error)
    return NextResponse.json(
      { error: "Google Calendar watch renewal failed" },
      { status: 500 },
    )
  }
}
