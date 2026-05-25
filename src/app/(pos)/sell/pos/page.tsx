"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { PosCloseShiftDialog } from "@/app/(pos)/sell/pos/components/pos-close-shift-dialog"
import { PosSalesWorkspace } from "@/app/(pos)/sell/pos/components/pos-sales-workspace"
import { PosShiftHeader } from "@/app/(pos)/sell/pos/components/pos-shift-header"
import {
  usePosEmployees,
  usePosShift,
} from "@/app/(pos)/sell/pos/hooks/use-pos-shift"
import { routes } from "@/constants/routes"
import { normalizeError } from "@/lib/errors"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"
import type { CloseSalesShiftPayload } from "@/types/sales-points"

function PosShiftWorkspace() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const shiftId = searchParams.get("shiftId") ?? undefined
  const { data: shift, isLoading } = usePosShift(shiftId)
  const { data: employeesData } = usePosEmployees()
  const { mutate } = useSWRConfig()
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)

  async function handleClose(payload: CloseSalesShiftPayload) {
    if (!shift) {
      return
    }

    try {
      await salesPointsService.closeShift(shift.id, payload)
      await Promise.all([
        mutate(swrKeys.salesPoints.shiftDetail(shift.id)),
        mutate(swrKeys.salesPoints.shifts),
      ])
      toast.success(shift.status === "closed" ? "Đã cập nhật kết ca." : "Đã kết ca.")
      setCloseDialogOpen(false)
      router.replace(routes.salesShifts)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  if (!shiftId) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-muted p-4">
        <Card>
          <CardHeader>
            <CardTitle>Chưa chọn ca bán hàng</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={routes.salesShifts}>Mở danh sách ca làm</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  if (isLoading || !shift) {
    return (
      <main className="flex min-h-svh flex-col gap-4 bg-muted p-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-[520px] w-full" />
      </main>
    )
  }

  if (shift.status === "closed") {
    return (
      <main className="flex min-h-svh flex-col gap-4 bg-muted p-4">
        <PosShiftHeader shift={shift} canClose={false} onClose={() => undefined} />
        <Dialog open onOpenChange={() => undefined}>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Ca bán hàng đã kết thúc</DialogTitle>
              <DialogDescription>
                Ca này đã được kết
                {shift.closedAt
                  ? ` vào ${new Intl.DateTimeFormat("vi-VN", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(shift.closedAt))}`
                  : ""}
                . Bạn không thể tạo hoặc chỉnh sửa đơn hàng trong ca đã đóng.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => router.replace(routes.salesShifts)}>
                Về danh sách ca làm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    )
  }

  return (
    <main className="flex min-h-svh flex-col gap-4 bg-muted p-4 xl:h-svh">
      <PosShiftHeader
        shift={shift}
        canClose
        onClose={() => setCloseDialogOpen(true)}
      />
      <PosSalesWorkspace shift={shift} />

      <PosCloseShiftDialog
        open={closeDialogOpen}
        shift={shift}
        employees={(employeesData?.data ?? []).filter(
          (employee) => employee.status === "active",
        )}
        onOpenChange={setCloseDialogOpen}
        onSubmit={handleClose}
      />
    </main>
  )
}

export default function PosPage() {
  return (
    <Suspense fallback={<Skeleton className="h-svh w-full" />}>
      <PosShiftWorkspace />
    </Suspense>
  )
}
