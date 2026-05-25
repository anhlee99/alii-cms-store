"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Clock3Icon,
  LockIcon,
  LogInIcon,
  PencilIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useBranches } from "@/app/(dashboard)/branches/hooks/use-branches"
import { useEmployees } from "@/app/(dashboard)/employees/hooks/use-employees"
import { CloseShiftDialog } from "@/app/(dashboard)/sales-points/shifts/components/close-shift-dialog"
import { CreateShiftDialog } from "@/app/(dashboard)/sales-points/shifts/components/create-shift-dialog"
import { useSalesShifts } from "@/app/(dashboard)/sales-points/shifts/hooks/use-shifts"
import { routes } from "@/constants/routes"
import { normalizeError } from "@/lib/errors"
import {
  canReviseClosedShift,
  salesPointsService,
} from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"
import type {
  CloseSalesShiftPayload,
  SalesShift,
  SalesShiftPayload,
} from "@/types/sales-points"

function formatCurrency(value?: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

function formatDateTime(value?: string) {
  if (!value) {
    return "-"
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}

export default function SalesShiftsPage() {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useSalesShifts()
  const { data: branchesData } = useBranches()
  const { data: employeesData } = useEmployees()
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [closingShift, setClosingShift] = useState<SalesShift | null>(null)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const shifts = useMemo(() => data?.data ?? [], [data?.data])
  const stores = (branchesData?.data ?? []).filter((branch) => branch.type === "store")
  const employees = (employeesData?.data ?? []).filter(
    (employee) => employee.status === "active",
  )
  const paginatedShifts = shifts.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(shifts.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < shifts.length

  function enterShift(shiftId: string) {
    router.push(`${routes.sellPos}?shiftId=${encodeURIComponent(shiftId)}`)
  }

  async function handleCreate(payload: SalesShiftPayload) {
    try {
      const shift = await salesPointsService.createShift(payload)
      await mutate(swrKeys.salesPoints.shifts)
      toast.success("Đã mở ca làm.")
      setCreateDialogOpen(false)
      enterShift(shift.id)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  async function handleClose(payload: CloseSalesShiftPayload) {
    if (!closingShift) {
      return
    }

    try {
      await salesPointsService.closeShift(closingShift.id, payload)
      await Promise.all([
        mutate(swrKeys.salesPoints.shifts),
        mutate(swrKeys.salesPoints.shiftDetail(closingShift.id)),
      ])
      toast.success(
        closingShift.status === "closed"
          ? "Đã cập nhật thông tin kết ca."
          : "Đã kết ca.",
      )
      setClosingShift(null)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Ca làm</h1>
        <p className="text-sm text-muted-foreground">
          Theo dõi tiền đầu ca, doanh thu, tiền cuối ca và thao tác vào POS.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex justify-end rounded-lg border bg-muted/30 p-3">
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Clock3Icon data-icon="inline-start" />
              Tạo ca làm
            </Button>
          </div>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cửa hàng</TableHead>
                  <TableHead>Thời gian bắt đầu</TableHead>
                  <TableHead>Thời gian kết thúc</TableHead>
                  <TableHead className="text-right">Tiền đầu ca</TableHead>
                  <TableHead className="text-right">Doanh thu</TableHead>
                  <TableHead className="text-right">Tiền cuối ca</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Người tạo ca</TableHead>
                  <TableHead>Người kết ca</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={10}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedShifts.length ? (
                  paginatedShifts.map((shift) => (
                    <TableRow key={shift.id}>
                      <TableCell className="font-medium">{shift.branchName}</TableCell>
                      <TableCell>{formatDateTime(shift.openedAt)}</TableCell>
                      <TableCell>{formatDateTime(shift.closedAt)}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(shift.openingCash)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(shift.revenue)}
                      </TableCell>
                      <TableCell className="text-right">
                        {shift.closingCash === undefined
                          ? "-"
                          : formatCurrency(shift.closingCash)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={shift.status === "open" ? "default" : "secondary"}>
                          {shift.status === "open" ? "Đang mở" : "Đã kết ca"}
                        </Badge>
                      </TableCell>
                      <TableCell>{shift.openedByEmployeeName}</TableCell>
                      <TableCell>{shift.closedByEmployeeName ?? "-"}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          {shift.status === "open" ? (
                            <>
                              <Button
                                variant="outline"
                                onClick={() => setClosingShift(shift)}
                              >
                                <LockIcon data-icon="inline-start" />
                                Kết ca
                              </Button>
                              <Button onClick={() => enterShift(shift.id)}>
                                <LogInIcon data-icon="inline-start" />
                                Vào ca
                              </Button>
                            </>
                          ) : canReviseClosedShift(shift) ? (
                            <Button
                              variant="outline"
                              onClick={() => setClosingShift(shift)}
                            >
                              <PencilIcon data-icon="inline-start" />
                              Sửa kết ca
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Chưa có ca làm.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {shifts.length} ca làm
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[10, 20, 50].map((pageSize) => (
              <Button
                key={pageSize}
                variant={limit === pageSize ? "default" : "outline"}
                onClick={() => {
                  setLimit(pageSize)
                  setOffset(0)
                }}
              >
                {pageSize}
              </Button>
            ))}
            <Button
              variant="outline"
              disabled={!canGoPrevious}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Trước
            </Button>
            <Button
              variant="outline"
              disabled={!canGoNext}
              onClick={() => setOffset(offset + limit)}
            >
              Sau
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <CreateShiftDialog
        open={createDialogOpen}
        branches={stores}
        employees={employees}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreate}
      />
      <CloseShiftDialog
        open={Boolean(closingShift)}
        shift={closingShift}
        employees={employees}
        onOpenChange={(open) => {
          if (!open) {
            setClosingShift(null)
          }
        }}
        onSubmit={handleClose}
      />
    </div>
  )
}
