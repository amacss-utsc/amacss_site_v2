"use client"

import { useState, type ComponentProps } from "react"
import { cn } from "@/utilities/cn"
import { InputStyle } from "@/utilities/tailwindShared"

export default function PasswordInput({
  className,
  visibilityLabel = "password",
  ...props
}: ComponentProps<"input"> & { visibilityLabel?: string }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="none"
        className={cn(InputStyle, "pr-16", className)}
      />
      <button
        type="button"
        aria-label={`${visible ? "Hide" : "Show"} ${visibilityLabel}`}
        aria-controls={props.id}
        onClick={() => setVisible(!visible)}
        className="absolute right-2 top-2 flex h-16 items-center rounded-lg px-2 text-sm text-blue-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-5px]"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  )
}
