"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "react-hot-toast"
import { safeLocalPath } from "@/utilities/safeLocalPath"

export default function EmailVerification({
  verified,
  next,
  signupEmail,
}: {
  verified: boolean
  next?: string
  signupEmail?: string
}) {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [sendStatus, setSendStatus] = useState("")
  const codeInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (signupEmail && sent) codeInput.current?.focus()
  }, [signupEmail, sent])

  async function sendCode() {
    setFailure(null)
    setSendStatus("")
    setBusy(true)
    try {
      const response = await fetch("/apiv2/email-verification/send", {
        method: "POST",
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not send a code.")
      setSent(true)
      if (signupEmail) {
        setCode("")
        setSendStatus(sent
          ? `A new code was sent to ${signupEmail}. Enter the most recent code.`
          : `Enter the six-digit code sent to ${signupEmail}. Check your junk folder if it doesn’t arrive.`)
        codeInput.current?.focus()
      } else {
        toast.success("Check your U of T inbox for a code.")
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not send a code."
      if (signupEmail) setFailure(message)
      else toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  async function confirmCode(event: React.FormEvent) {
    event.preventDefault()
    setFailure(null)
    setBusy(true)
    try {
      const response = await fetch("/apiv2/email-verification/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const data = await response.json()
      if (!response.ok)
        throw new Error(data.error || "Could not verify your email.")
      toast.success("Your email is verified!")
      const returnTo = safeLocalPath(next, "")
      if (returnTo) router.replace(returnTo)
      else router.refresh()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not verify your email."
      if (signupEmail) setFailure(message)
      else toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  if (verified) {
    return (
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-green-400/50 bg-green-500/10 px-4 py-2 text-sm font-bold text-green-400">
        Email verified
      </div>
    )
  }

  return (
    <div className={signupEmail ? "mt-3 text-gray-10" : "w-full max-w-sm rounded-2xl border border-red-400/50 bg-red-500/10 p-4 normal-case text-red-300"}>
      {signupEmail ? (
        <>
          {!sent && (
            <p className="break-words text-sm">
              Send a six-digit verification code to {signupEmail} to verify your account.
            </p>
          )}
          <p className="break-words text-sm" role="status">
            {sendStatus || (sent ? "Enter the most recent six-digit code from your inbox." : "")}
          </p>
        </>
      ) : (
        <>
          <p className="font-bold">Email not verified</p>
          <p className="mt-1 text-sm">
            Verify your U of T inbox before checking in or registering for events.
          </p>
        </>
      )}
      {(!signupEmail || !sent) && (
        <button
          type="button"
          disabled={busy}
          onClick={sendCode}
          className="mt-3 rounded-xl bg-blue-30 px-4 py-2 font-bold text-white disabled:opacity-60"
        >
          {sent ? "Send another code" : signupEmail ? "Send code" : "Send verification code"}
        </button>
      )}
      {sent && (
        <form onSubmit={confirmCode} className="mt-4 flex flex-wrap gap-2">
          <input
            ref={codeInput}
            aria-label="Six-digit verification code"
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={6}
            pattern="[0-9]{6}"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            className="min-w-0 flex-1 rounded-xl bg-gray-90 px-3 py-2 text-white"
            required
          />
          <button
            disabled={busy || code.length !== 6}
            type="submit"
            className="rounded-xl bg-blue-30 px-4 py-2 font-bold text-white disabled:opacity-60"
          >
            Verify
          </button>
        </form>
      )}
      {signupEmail && sent && (
        <button
          type="button"
          disabled={busy}
          onClick={sendCode}
          className="mt-4 block rounded-md text-sm font-bold text-blue-10 underline underline-offset-4 disabled:opacity-60"
        >
          Resend code
        </button>
      )}
      {failure && <p role="alert" className="mt-3 text-sm text-red-300">{failure}</p>}
    </div>
  )
}
