"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/utilities/cn"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type Props = {
  fDate: Date
  fsetDateAction: (d: Date | undefined) => void
  className?: string
}

export function DatePicker({ fDate, fsetDateAction, className }: Props) {
//   const [date, setDate] = React.useState<Date>()

//   React.useEffect(() => {
//     if (date)
//       fsetDateAction(date)
//   }, [date, fsetDateAction])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className={cn(
            "w-[280px] justify-start text-left font-normal bg-gray-70 hover:bg-gray-70 hover:text-gray-02",
            !fDate && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {fDate ? format(fDate, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={fDate}
          onSelect={(d) => fsetDateAction(d)}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

