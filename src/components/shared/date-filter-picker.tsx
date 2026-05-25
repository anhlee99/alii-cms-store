"use client"

import { CalendarIcon, XCircleIcon } from "lucide-react"
import { useState } from "react"
import { vi } from "date-fns/locale/vi"

import { Button, buttonVariants } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type DateFilterPickerProps = {
  value: string
  placeholder: string
  onChange: (value: string) => void
}

function parseFilterDate(value: string) {
  if (!value) {
    return undefined
  }

  const [year, month, day] = value.split("-").map(Number)

  if (!year || !month || !day) {
    return undefined
  }

  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function formatFilterDate(date: Date | undefined) {
  if (!date) {
    return ""
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function formatDisplayDate(date: Date) {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()

  return `${day}/${month}/${year}`
}

export function DateFilterPicker({
  value,
  placeholder,
  onChange,
}: DateFilterPickerProps) {
  const [open, setOpen] = useState(false)
  const selectedDate = parseFilterDate(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div
          role="button"
          tabIndex={0}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "relative h-8 w-full justify-start pr-9 text-left font-normal",
            !selectedDate && "text-muted-foreground",
          )}
        >
          <CalendarIcon data-icon="inline-start" />
          <span className="truncate">
            {selectedDate ? formatDisplayDate(selectedDate) : placeholder}
          </span>
          {selectedDate ? (
            <button
              type="button"
              aria-label={`Xóa ${placeholder.toLowerCase()}`}
              className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={(event) => {
                event.stopPropagation()
                onChange("")
              }}
            >
              <XCircleIcon />
            </button>
          ) : null}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            onChange(formatFilterDate(date))
            setOpen(false)
          }}
          locale={vi}
          captionLayout="dropdown"
          className="[&_button]:cursor-pointer"
          classNames={{
            today:
              "border border-ring bg-muted font-semibold text-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground",
          }}
        />
        <div className="border-t p-2">
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              onChange("")
              setOpen(false)
            }}
          >
            Xóa ngày đã chọn
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
