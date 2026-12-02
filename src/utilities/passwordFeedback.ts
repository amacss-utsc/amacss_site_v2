import { isAuthError } from "@supabase/supabase-js"
import { UOFT_EMAIL_ERROR } from "./auth"

export function describePasswordFailure(
  cause: unknown,
  action: "request" | "reset",
) {
  const code = isAuthError(cause) ? cause.code : undefined
  const status = isAuthError(cause) ? cause.status : undefined

  if (cause instanceof Error && cause.message === UOFT_EMAIL_ERROR) {
    return { message: UOFT_EMAIL_ERROR, warning: true }
  }

  if (status === 429) {
    return {
      message: "Too many requests. Wait a moment and try again.",
      warning: true,
    }
  }

  switch (code) {
    case "session_not_found":
    case "session_expired":
    case "otp_expired":
      return {
        message: "Your reset link has expired. Request a new one.",
        warning: true,
      }
    case "same_password":
      return {
        message: "Choose a password different from your current one.",
        warning: true,
      }
    case "weak_password":
      return { message: "Choose a stronger password.", warning: true }
  }

  if (isAuthError(cause) && cause.name === "AuthSessionMissingError") {
    return {
      message: "Open a new password reset link to continue.",
      warning: true,
    }
  }

  return {
    message:
      action === "request"
        ? "Couldn’t send a password reset link. Try again shortly."
        : "Couldn’t reset your password. Try again shortly.",
    warning: false,
  }
}
