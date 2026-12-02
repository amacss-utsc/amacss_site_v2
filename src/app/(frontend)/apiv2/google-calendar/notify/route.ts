import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { CONTENT_CACHE_TAGS } from "@/utilities/contentCacheTags"
import { classifyNotification } from "@/utilities/googleCalendarWebhook"

export const dynamic = "force-dynamic"

// Google Calendar push notifications. They say only that the calendar changed,
// so this marks the cached events stale and the next /calendar visit refetches.
export async function POST(req: Request) {
  const action = classifyNotification(
    req.headers,
    process.env.GOOGLE_CALENDAR_WEBHOOK_SECRET,
  )

  if (action === "unauthorized") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (action === "revalidate") {
    revalidateTag(CONTENT_CACHE_TAGS.googleCalendar, { expire: 0 })
  }

  return new NextResponse(null, { status: 204 })
}
