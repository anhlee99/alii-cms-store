"use client"

import * as React from "react"

import { Input } from "@/components/ui/input"

type MoneyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "type" | "inputMode" | "value" | "onChange"
> & {
  value?: number | string
  onValueChange: (value: number) => void
}

export function formatMoneyInputValue(value?: number | string) {
  const amount =
    typeof value === "number"
      ? value
      : Number(String(value ?? "").replace(/[^\d]/g, ""))

  if (!Number.isFinite(amount) || amount < 0) {
    return "0"
  }

  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 0,
  }).format(amount)
}

export function parseMoneyInputValue(value: string) {
  const digits = value.replace(/[^\d]/g, "")
  return digits ? Number(digits) : 0
}

export function MoneyInput({
  value,
  onValueChange,
  ...props
}: MoneyInputProps) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      value={formatMoneyInputValue(value)}
      onChange={(event) => onValueChange(parseMoneyInputValue(event.target.value))}
    />
  )
}
