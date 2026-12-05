"use client"

import AuthLogo from "@/components/AuthLogo"
import EmailVerification from "@/components/EmailVerification"
import PasswordInput from "@/components/PasswordInput"
import Close from "@/components/svg/Close"
import { useAuth } from "@/providers/Auth"
import {
  isUofTEmail,
  isValidStudyYear,
  isValidPhoneNumber,
  ACCOUNT_REGISTRATION_OPEN,
  PHONE_ERROR,
  STUDY_YEAR_ERROR,
  UOFT_EMAIL_ERROR,
} from "@/utilities/auth"
import { cn } from "@/utilities/cn"
import { InputStyle } from "@/utilities/tailwindShared"
import { safeLocalPath } from "@/utilities/safeLocalPath"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"

type FormData = {
  fullName: string
  email: string
  phone: string
  yearOfStudy: number
  password: string
  passwordConfirm: string
}

export default function RegisterForm() {
  const { create } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get("redirect")
  const [error, setError] = useState<string | null>(null)
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null)
  const inboxDialog = useRef<HTMLDialogElement>(null)
  const next = safeLocalPath(redirectParam)
  const profilePath = `/profile${next === "/" ? "" : `?next=${encodeURIComponent(next)}`}`

  useEffect(() => {
    const dialog = inboxDialog.current
    if (verificationEmail && dialog && !dialog.open) dialog.showModal()
  }, [verificationEmail])

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const password = watch("password", "")

  const onSubmit = useCallback(
    async (data: FormData) => {
      setError(null)
      try {
        await create(data)
        reset()
        setVerificationEmail(data.email.trim().toLowerCase())
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : ""
        setError(
          message === UOFT_EMAIL_ERROR
            ? message
            : message ||
                "There was an error creating your account. Please try again.",
        )
      }
    },
    [create, reset],
  )

  if (!ACCOUNT_REGISTRATION_OPEN) {
    return (
      <main className="flex min-h-screen flex-col overflow-y-auto bg-[#111] px-8 pb-10 uppercase w-full lg:items-center lg:justify-center lg:py-16">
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

        <section className="text-center font-bold text-white mx-auto w-[calc(100%-2rem)] max-w-[670px] rounded-xl border border-white/15 bg-[#1a1a1a] p-6 sm:p-8 lg:px-14 lg:py-16">
          <p className="mb-3 text-sm tracking-[0.16em] text-blue-10">
            Coming soon
          </p>
          <h1 className="text-3xl font-black">Member registration is paused</h1>
          <p className="mx-auto mt-4 max-w-lg normal-case font-medium text-gray-10">
            We’re finishing email verification before opening new accounts.
            Existing members can still log in.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-block w-full rounded-2xl bg-blue-30 py-3 text-base font-black text-white transition-colors hover:bg-blue-40"
          >
            Log in
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen overflow-y-auto bg-[#111] pb-10 uppercase w-full lg:pb-20">
      <Link
        href="/"
        aria-label="Continue browsing without signing in"
        title="Continue browsing"
        className="fixed right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-gray-30 bg-gray-80 transition-colors hover:border-gray-02 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-10"
      >
        <Close className="h-5 w-5 [&_path]:stroke-gray-02" />
      </Link>

      <header className="py-16 lg:pb-12 lg:pt-20">
        <AuthLogo />
      </header>

      <section className="font-bold text-white mx-auto w-[calc(100%-2rem)] max-w-[670px] rounded-xl border border-white/15 bg-[#1a1a1a] p-6 sm:p-8 lg:px-14 lg:py-12">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-8 normal-case">
            <h1 className="text-3xl font-black uppercase">
              Create your account
            </h1>
            <p className="mt-2 font-medium text-gray-10">
              Create an account using your UofT email address.
            </p>
            <p className="mt-2 text-sm font-medium text-gray-10">
              All fields are required.
            </p>
          </div>

          {error && (
            <p role="alert" className="mb-5 normal-case text-red-400">
              {error}
            </p>
          )}

          <section aria-labelledby="signup-details" className="mb-7 border-t border-white/15 pt-4">
            <h2 id="signup-details" className="mb-4 text-lg font-bold normal-case">
              Your details
            </h2>
            <fieldset className="mb-5">
              <label htmlFor="signup-name">
                Full Name
                <span aria-hidden="true" className="ml-1 text-red-400">
                  *
                </span>
              </label>
              <input
                id="signup-name"
                aria-required="true"
                {...register("fullName", {
                  required: "Full name is required",
                  minLength: { value: 2, message: "Enter your full name" },
                })}
                type="text"
                autoComplete="name"
                className={cn(InputStyle)}
              />
              {errors.fullName && (
                <p className="mt-1 normal-case text-red-400">
                  {errors.fullName.message}
                </p>
              )}
            </fieldset>

            <fieldset className="mb-5">
              <label htmlFor="signup-email">
                UofT Email
                <span aria-hidden="true" className="ml-1 text-red-400">
                  *
                </span>
              </label>
              <input
                id="signup-email"
                aria-required="true"
                {...register("email", {
                  required: "Email is required",
                  validate: (value) => isUofTEmail(value) || UOFT_EMAIL_ERROR,
                })}
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                maxLength={254}
                spellCheck={false}
                className={cn(InputStyle)}
              />
              {errors.email && (
                <p className="mt-1 normal-case text-red-400">
                  {errors.email.message}
                </p>
              )}
            </fieldset>

            <fieldset className="mb-5">
              <label htmlFor="signup-phone">
                Phone Number
                <span aria-hidden="true" className="ml-1 text-red-400">
                  *
                </span>
              </label>
              <input
                id="signup-phone"
                aria-required="true"
                {...register("phone", {
                  required: "Phone number is required",
                  validate: (value) => isValidPhoneNumber(value) || PHONE_ERROR,
                })}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={24}
                placeholder="(416) 555-0123"
                className={cn(
                  InputStyle,
                  "placeholder:font-medium placeholder:text-gray-20",
                )}
              />
              {errors.phone && (
                <p className="mt-1 normal-case text-red-400">
                  {errors.phone.message}
                </p>
              )}
            </fieldset>

            <fieldset className="mb-5">
              <label htmlFor="signup-year">
                What year are you in?
                <span aria-hidden="true" className="ml-1 text-red-400">
                  *
                </span>
              </label>
              <select
                id="signup-year"
                aria-required="true"
                defaultValue=""
                {...register("yearOfStudy", {
                  required: STUDY_YEAR_ERROR,
                  valueAsNumber: true,
                  validate: (value) =>
                    isValidStudyYear(value) || STUDY_YEAR_ERROR,
                })}
                className={cn(InputStyle)}
              >
                <option value="" disabled>
                  Select your year
                </option>
                {[1, 2, 3, 4, 5].map((year) => (
                  <option key={year} value={year}>
                    Year {year}
                  </option>
                ))}
              </select>
              {errors.yearOfStudy && (
                <p className="mt-1 normal-case text-red-400">
                  {errors.yearOfStudy.message}
                </p>
              )}
            </fieldset>
          </section>

          <section aria-labelledby="signup-password-heading" className="mb-7 border-t border-white/15 pt-4">
            <h2 id="signup-password-heading" className="mb-4 text-lg font-bold normal-case">
              Password
            </h2>
            <div className="lg:grid lg:grid-cols-2 lg:gap-x-6">
              <fieldset className="mb-5">
                <label htmlFor="signup-password">
                  Password
                  <span aria-hidden="true" className="ml-1 text-red-400">
                    *
                  </span>
                </label>
                <PasswordInput
                  id="signup-password"
                  aria-required="true"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "signup-password-requirements signup-password-error" : "signup-password-requirements"}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 8, message: "Use at least 8 characters" },
                  })}
                  autoComplete="new-password"
                />
                <p id="signup-password-requirements" className="mt-2 text-sm normal-case text-gray-10">
                  Use at least 8 characters.
                </p>
                {errors.password && (
                  <p id="signup-password-error" className="mt-1 normal-case text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </fieldset>

              <fieldset className="mb-8">
                <label htmlFor="signup-password-confirm">
                  Confirm Password
                  <span aria-hidden="true" className="ml-1 text-red-400">
                    *
                  </span>
                </label>
                <PasswordInput
                  id="signup-password-confirm"
                  visibilityLabel="password confirmation"
                  aria-required="true"
                  aria-invalid={Boolean(errors.passwordConfirm)}
                  aria-describedby={errors.passwordConfirm ? "signup-password-confirm-error" : undefined}
                  {...register("passwordConfirm", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === password || "Passwords do not match",
                  })}
                  autoComplete="new-password"
                />
                {errors.passwordConfirm && (
                  <p id="signup-password-confirm-error" className="mt-1 normal-case text-red-400">
                    {errors.passwordConfirm.message}
                  </p>
                )}
              </fieldset>
            </div>
          </section>

          <button
            className="mb-3 w-full rounded-2xl bg-blue-30 py-3 text-base font-black uppercase transition-colors hover:bg-blue-40 disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={isSubmitting || verificationEmail !== null}
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>

          <p className="flex w-full items-center justify-center normal-case text-gray-10">
            Already have an account?{" "}
            <Link
              href={`/login${redirectParam ? `?redirect=${encodeURIComponent(redirectParam)}` : ""}`}
              className="ml-1 text-violet-300 underline-offset-4 hover:underline"
            >
              Log in
            </Link>
          </p>
        </form>
      </section>
      {verificationEmail && (
        <dialog
          ref={inboxDialog}
          aria-labelledby="signup-inbox-title"
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-white/20 bg-[#1a1a1a] p-6 normal-case text-white backdrop:bg-black/75"
          onClose={() => router.replace(profilePath)}
        >
          <h2 id="signup-inbox-title" className="text-2xl font-black">Check your inbox</h2>
          <EmailVerification verified={false} next={profilePath} signupEmail={verificationEmail} />
          <button
            type="button"
            onClick={() => inboxDialog.current?.close()}
            className="mt-4 rounded-md text-sm font-bold text-blue-10 underline underline-offset-4"
          >
            Verify later
          </button>
        </dialog>
      )}
    </main>
  )
}
