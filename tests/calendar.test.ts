import { test } from "node:test"
import assert from "node:assert/strict"
import {
  fromGoogleEvent,
  fromPayloadEvent,
  htmlToText,
  mergeCalendarItems,
  safeGoogleLink,
  type CalendarItem,
} from "../src/components/Calendar/items.ts"
import {
  classifyNotification,
  tokenMatches,
  webhookAddress,
} from "../src/utilities/googleCalendarWebhook.ts"

const google = (overrides: Record<string, unknown> = {}) => ({
  id: "abc",
  status: "confirmed",
  summary: "Study Night",
  htmlLink: "https://www.google.com/calendar/event?eid=abc",
  start: { dateTime: "2026-12-05T18:00:00-05:00" },
  end: { dateTime: "2026-12-05T20:00:00-05:00" },
  ...overrides,
})

const item = (value: ReturnType<typeof fromGoogleEvent>): CalendarItem => {
  assert.ok(value)
  return value
}

test("all-day events keep their dates and drop Google's exclusive end day", () => {
  const single = item(
    fromGoogleEvent(
      google({ start: { date: "2026-12-05" }, end: { date: "2026-12-06" } }),
    ),
  )
  assert.equal(single.startDay, "2026-12-05")
  assert.equal(single.endDay, "2026-12-05")
  assert.equal(single.timeLabel, "All day")

  const span = item(
    fromGoogleEvent(
      google({ start: { date: "2026-12-30" }, end: { date: "2027-01-02" } }),
    ),
  )
  assert.equal(span.startDay, "2026-12-30")
  assert.equal(span.endDay, "2027-01-01")
})

test("timed events land on the Toronto day, not the UTC day", () => {
  const late = item(
    fromGoogleEvent(
      google({
        start: { dateTime: "2026-12-06T03:30:00Z" },
        end: { dateTime: "2026-12-06T04:30:00Z" },
      }),
    ),
  )
  assert.equal(late.startDay, "2026-12-05")
  assert.equal(late.endDay, "2026-12-05")
  assert.equal(late.timeLabel, "10:30 PM - 11:30 PM")

  const toMidnight = item(
    fromGoogleEvent(
      google({
        start: { dateTime: "2026-12-05T23:00:00-05:00" },
        end: { dateTime: "2026-12-06T00:00:00-05:00" },
      }),
    ),
  )
  assert.equal(toMidnight.endDay, "2026-12-05")
})

test("descriptions are flattened to plain text", () => {
  assert.equal(
    htmlToText(
      "<b>Free</b> pizza&nbsp;&amp; drinks<br>Room <a href='x'>IC&#32;200</a>",
    ),
    "Free pizza & drinks Room IC 200",
  )
  assert.equal(htmlToText("<script>alert(1)</script>ok"), "alert(1)ok")

  const e = item(
    fromGoogleEvent(google({ description: "<p>Hi</p><p>there</p>" })),
  )
  assert.equal(e.summary, "Hi there")
})

test("only https Google links are kept", () => {
  assert.ok(safeGoogleLink("https://www.google.com/calendar/event?eid=abc"))
  for (const bad of [
    "javascript:alert(1)",
    "http://www.google.com/calendar/event",
    "https://google.com.evil.example/x",
    "https://evil.example/google.com",
    "not a url",
    undefined,
  ])
    assert.equal(safeGoogleLink(bad), null)

  assert.equal(
    item(fromGoogleEvent(google({ htmlLink: "https://evil.example/" })))
      .externalUrl,
    null,
  )
})

test("cancelled, private and non-default events are skipped", () => {
  for (const overrides of [
    { status: "cancelled" },
    { visibility: "private" },
    { visibility: "confidential" },
    { eventType: "outOfOffice" },
    { eventType: "focusTime" },
    { id: undefined },
    { start: {} },
  ])
    assert.equal(fromGoogleEvent(google(overrides)), null)

  assert.ok(
    fromGoogleEvent(google({ visibility: "public", eventType: "default" })),
  )
})

test("Payload events win over their Google Calendar copies", () => {
  const payload = item(
    fromPayloadEvent({
      id: 42,
      title: "Study Night!",
      date: "2026-12-05T23:00:00.000Z",
      startTime: "6pm",
      endTime: "8pm",
      previewText: "Bring snacks",
      eventTag: [{ id: 1, eventTag: "Social" }, 3],
    } as any),
  )
  assert.equal(payload.startDay, "2026-12-05")
  assert.equal(payload.timeLabel, "6pm - 8pm")
  assert.deepEqual(payload.tags, ["Social"])

  const sameTitle = item(fromGoogleEvent(google({ id: "a" })))
  const linked = item(
    fromGoogleEvent(
      google({
        id: "b",
        summary: "Renamed",
        description: '<a href="https://www.amacss.org/events/42">Details</a>',
      }),
    ),
  )
  const other = item(fromGoogleEvent(google({ id: "c", summary: "Exam Jam" })))

  assert.deepEqual(
    mergeCalendarItems([payload], [sameTitle, linked, other]).map((i) => i.id),
    ["payload-42", "google-c"],
  )
})

test("push notifications need the channel token", () => {
  const secret = "s".repeat(40)
  const notify = (headers: Record<string, string>) =>
    classifyNotification(new Headers(headers), secret)

  assert.equal(notify({ "x-goog-resource-state": "exists" }), "unauthorized")
  assert.equal(
    notify({
      "x-goog-channel-token": "wrong",
      "x-goog-resource-state": "exists",
    }),
    "unauthorized",
  )
  assert.equal(
    notify({ "x-goog-channel-token": secret, "x-goog-resource-state": "sync" }),
    "ignore",
  )
  assert.equal(
    notify({
      "x-goog-channel-token": secret,
      "x-goog-resource-state": "exists",
    }),
    "revalidate",
  )

  // An unset secret must never match, not even an empty token.
  assert.equal(tokenMatches("", undefined), false)
  assert.equal(tokenMatches("", ""), false)
})

test("the webhook address is the site's https origin", () => {
  assert.equal(
    webhookAddress("https://www.amacss.org/some/path"),
    "https://www.amacss.org/apiv2/google-calendar/notify",
  )
  assert.equal(webhookAddress("http://localhost:3000"), null)
  assert.equal(webhookAddress("not a url"), null)
  assert.equal(webhookAddress(undefined), null)
})
