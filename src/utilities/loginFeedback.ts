import { UOFT_EMAIL_ERROR } from "./auth"

export const loginFeedback = {
  email: {
    message: UOFT_EMAIL_ERROR,
    severity: "warning",
  },
  password: { message: "Enter your password.", severity: "warning" },
  invalid: { message: "Email or password is incorrect.", severity: "warning" },
  unconfirmed: {
    message: "Confirm your email before logging in.",
    severity: "warning",
  },
  rateLimited: {
    message: "Too many login attempts. Wait a moment and try again.",
    severity: "warning",
  },
  link: {
    message: "This email link is invalid or expired. Request a new one.",
    severity: "warning",
  },
  linkRateLimited: {
    message:
      "Too many attempts to open this link. Wait a moment and try again.",
    severity: "warning",
  },
  linkUnavailable: {
    message:
      "Couldn’t verify your email link right now. Try opening it again shortly.",
    severity: "error",
  },
  unavailable: {
    message: "Login is temporarily unavailable. Try again shortly.",
    severity: "error",
  },
  connection: {
    message: "Couldn't reach login. Check your connection and try again.",
    severity: "error",
  },
} as const

export type LoginFailure = keyof typeof loginFeedback
