"use client"

import { Banner, useFormFields } from "@payloadcms/ui"
import {
  eventEndDatePrecedesStart,
  hasEventEnded,
} from "@/utilities/eventDates"

export default function EventDateWarning() {
  const date = useFormFields(([fields]) => fields.date?.value)
  const endDate = useFormFields(([fields]) => fields.endDate?.value)
  const end = typeof endDate === "string" ? endDate : null
  const warn =
    typeof date === "string" &&
    !eventEndDatePrecedesStart(date, end) &&
    hasEventEnded({ date, endDate: end })

  return (
    <div role="status">
      {warn && (
        <Banner type="warning">
          This event has already ended. You can still save it.
        </Banner>
      )}
    </div>
  )
}
