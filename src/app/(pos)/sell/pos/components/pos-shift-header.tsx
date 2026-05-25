"use client"

import {
  ArrowLeftIcon,
  BanknoteIcon,
  Building2Icon,
  LockIcon,
  ReceiptTextIcon,
  TrendingUpIcon,
  UserIcon,
} from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { routes } from "@/constants/routes"
import type { SalesShift } from "@/types/sales-points"

type PosShiftHeaderProps = {
  shift: SalesShift
  canClose: boolean
  onClose: () => void
}

function formatCurrency(value?: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

export function PosShiftHeader({
  shift,
  canClose,
  onClose,
}: PosShiftHeaderProps) {
  return (
    <header className="grid gap-3 rounded-xl border bg-background p-3 lg:grid-cols-[minmax(270px,1fr)_auto_auto] lg:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <Button asChild variant="outline" size="icon">
          <Link href={routes.salesShifts}>
            <ArrowLeftIcon />
            <span className="sr-only">Quay lại ca làm</span>
          </Link>
        </Button>
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Building2Icon className="text-muted-foreground" />
            <h1 className="truncate font-semibold">{shift.branchName}</h1>
            <Badge variant={shift.status === "open" ? "default" : "secondary"}>
              {shift.status === "open" ? "Đang mở" : "Đã kết ca"}
            </Badge>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            Không gian bán hàng nhanh cho nhân viên tại quầy
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border text-sm sm:grid-cols-4">
        <div className="flex min-w-32 items-center gap-2 bg-muted/30 px-3 py-2">
          <UserIcon className="text-muted-foreground" />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Nhân viên tạo ca</span>
            <span className="font-medium">{shift.openedByEmployeeName}</span>
          </div>
        </div>
        <div className="flex min-w-32 items-center gap-2 bg-muted/30 px-3 py-2">
          <BanknoteIcon className="text-muted-foreground" />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Tiền đầu ca</span>
            <span className="font-medium">{formatCurrency(shift.openingCash)}</span>
          </div>
        </div>
        <div className="flex min-w-36 items-center gap-2 bg-muted/30 px-3 py-2">
          <TrendingUpIcon className="text-muted-foreground" />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Doanh thu trong ca</span>
            <span className="font-medium">{formatCurrency(shift.revenue)}</span>
          </div>
        </div>
        <div className="flex min-w-28 items-center gap-2 bg-muted/30 px-3 py-2">
          <ReceiptTextIcon className="text-muted-foreground" />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Số đơn đã bán</span>
            <span className="font-medium">{shift.soldOrderCount ?? 0}</span>
          </div>
        </div>
      </div>

      {canClose ? (
        <Button type="button" variant="outline" className="justify-self-end" onClick={onClose}>
          <LockIcon data-icon="inline-start" />
          {shift.status === "open" ? "Kết ca" : "Sửa kết ca"}
        </Button>
      ) : null}
    </header>
  )
}
