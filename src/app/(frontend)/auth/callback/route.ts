import { safeLocalPath } from "@/utilities/safeLocalPath"
import { createSupabaseServerClient } from "@/utilities/supabase/server"
import { isAuthError } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

function linkFailure(url: URL, status: number, cause?: unknown) {
  const authStatus = isAuthError(cause) ? cause.status : undefined
  const code = isAuthError(cause) ? cause.code : undefined
  const rateLimited = authStatus === 429
  const invalidLink =
    cause === undefined ||
    (typeof authStatus === "number" && authStatus >= 400 && authStatus < 500)
  const reason = rateLimited
    ? "link-rate-limit"
    : invalidLink
      ? "confirmation-link"
      : "link-unavailable"

  const log = rateLimited || invalidLink ? console.warn : console.error
  log("Auth link could not be completed", { reason, code, status: authStatus })
  return NextResponse.redirect(new URL(`/login?error=${reason}`, url.origin), {
    status,
  })
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  if (!code) return linkFailure(url, 307)

  const next = safeLocalPath(url.searchParams.get("next"))
  try {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) return linkFailure(url, 307, error)
  } catch (cause) {
    return linkFailure(url, 307, cause)
  }
  return NextResponse.redirect(new URL(next, url.origin))
}

export async function POST(request: Request) {
  const url = new URL(request.url)
  const formData = await request.formData().catch(() => null)
  const tokenHash = formData?.get("token_hash")
  if (
    typeof tokenHash !== "string" ||
    !tokenHash ||
    formData?.get("type") !== "recovery"
  ) {
    return linkFailure(url, 303)
  }

  const next = safeLocalPath(String(formData.get("next") || ""))
  try {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "recovery",
    })
    if (error) return linkFailure(url, 303, error)
  } catch (cause) {
    return linkFailure(url, 303, cause)
  }
  return NextResponse.redirect(new URL(next, url.origin), { status: 303 })
}
