"use client"

import AuthLogo from "@/components/AuthLogo"
import PasswordInput from "@/components/PasswordInput"
import Close from "@/components/svg/Close"
import { useAuth } from "@/providers/Auth"
import { isUofTEmail, UOFT_EMAIL_ERROR } from "@/utilities/auth"
import { loginFeedback, type LoginFailure } from "@/utilities/loginFeedback"
import { cn } from "@/utilities/cn"
import { InputStyle } from "@/utilities/tailwindShared"
import { safeLocalPath } from "@/utilities/safeLocalPath"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useCallback, useState } from "react"
import { useForm } from "react-hook-form"

const linkFailures = new Map<string, LoginFailure>([
  ["confirmation-link", "link"],
  ["link-rate-limit", "linkRateLimited"],
  ["link-unavailable", "linkUnavailable"],
])

type FormData = { email: string; password: string }

export default function LoginForm() {
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get("redirect")
  const { login } = useAuth()
  const router = useRouter()
  const [failure, setFailure] = useState<LoginFailure | null>(
    linkFailures.get(searchParams.get("error") ?? "") ?? null,
  )
  const feedback = failure ? loginFeedback[failure] : null

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const onSubmit = useCallback(
    async (data: FormData) => {
      setFailure(null)
      const result = await login(data)
      if ("failure" in result) {
        setFailure(result.failure)
        return
      }
      router.replace(safeLocalPath(redirectParam))
      router.refresh()
    },
    [login, redirectParam, router],
  )

  return (
    <main className="uppercase bg-[#111] flex min-h-screen flex-col overflow-y-auto pb-10 w-full lg:items-center lg:justify-center lg:py-16">
      <Link
        href="/"
        aria-label="Continue browsing without signing in"
        title="Continue browsing"
        className="fixed right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-gray-30 bg-gray-80 transition-colors hover:border-gray-02 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-10"
      >
        <Close className="h-5 w-5 [&_path]:stroke-gray-02" />
      </Link>

      <header className="py-20 lg:pb-14 lg:pt-0">
        <AuthLogo />
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="font-bold text-white mx-auto w-[calc(100%-2rem)] max-w-[670px] rounded-xl border border-white/15 bg-[#1a1a1a] p-6 sm:p-8 lg:px-14 lg:py-12"
      >
        <div className="mb-8 normal-case">
          <h1 className="text-3xl font-black uppercase">Welcome back</h1>
          <p className="mt-2 font-medium text-gray-10">
            Log in with your University of Toronto email.
          </p>
        </div>

        <div role="status">
          {feedback && (
            <p
              className={cn(
                "mb-5 normal-case",
                feedback.severity === "warning"
                  ? "text-amber-300"
                  : "text-red-400",
              )}
            >
              {feedback.message}
              {failure === "link" && (
                <span className="mt-2 block">
                  <Link href="/forgot-password" className="underline underline-offset-4">
                    Request a new password reset link
                  </Link>
                  {" if you were resetting your password. To verify your email, log in and "}
                  <Link href="/profile" className="underline underline-offset-4">
                    request a code from your profile
                  </Link>
                  .
                </span>
              )}
            </p>
          )}
        </div>

        <fieldset className="mb-6">
          <label htmlFor="login-email">UofT Email</label>
          <input
            id="login-email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-feedback" : undefined}
            {...register("email", {
              required: "Email is required",
              validate: (value) => isUofTEmail(value) || UOFT_EMAIL_ERROR,
            })}
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className={cn(InputStyle)}
          />
          {errors.email && (
            <p
              id="login-email-feedback"
              className="mt-1 normal-case text-amber-300"
            >
              {errors.email.message}
            </p>
          )}
        </fieldset>

        <fieldset className="mb-10">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password">Password</label>
            <Link
              href="/forgot-password"
              className="normal-case text-sm text-blue-10"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-feedback" : undefined
            }
            {...register("password", { required: "Password is required" })}
            autoComplete="current-password"
          />
          {errors.password && (
            <p
              id="login-password-feedback"
              className="mt-1 normal-case text-amber-300"
            >
              {errors.password.message}
            </p>
          )}
        </fieldset>

        <button
          type="submit"
          className="mb-3 w-full rounded-2xl bg-blue-30 py-3 text-base font-black uppercase transition-colors hover:bg-blue-40 disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
        <Link
          href={`/register${redirectParam ? `?redirect=${encodeURIComponent(redirectParam)}` : ""}`}
          className="mt-2 block w-full rounded-2xl border border-blue-10/50 py-3 text-center text-base normal-case text-blue-10 hover:bg-blue-30/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Create an account
        </Link>
      </form>
    </main>
  )
}
