import { loginFeedback } from "@/utilities/loginFeedback"

export async function POST(request: Request) {
  if (
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    request.headers.get("content-type") !== "application/json"
  ) {
    return new Response(null, { status: 415 })
  }

  const body = await request.json().catch(() => null)
  const failure = body?.failure
  if (
    failure !== "invalid" &&
    failure !== "unconfirmed" &&
    failure !== "rateLimited" &&
    failure !== "connection" &&
    failure !== "unavailable"
  ) {
    return new Response(null, { status: 400 })
  }
  const log =
    loginFeedback[failure].severity === "warning" ? console.warn : console.error
  log("Member login failure reported by browser", { failure })
  return new Response(null, { status: 204 })
}
