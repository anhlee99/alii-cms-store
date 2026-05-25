"use client"

import { ArrowLeftIcon, ArrowRightIcon, LayersIcon } from "lucide-react"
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
import { RoomFormDialog } from "@/app/(dashboard)/sales-points/rooms/components/room-form-dialog"
import { useSalesRooms } from "@/app/(dashboard)/sales-points/rooms/hooks/use-rooms"
import { normalizeError } from "@/lib/errors"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"
import type { SalesRoomPayload } from "@/types/sales-points"

export default function SalesRoomsPage() {
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useSalesRooms()
  const { data: branchesData } = useBranches()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const rooms = useMemo(() => data?.data ?? [], [data?.data])
  const stores = (branchesData?.data ?? []).filter((branch) => branch.type === "store")
  const paginatedRooms = rooms.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(rooms.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < rooms.length

  async function handleSubmit(payload: SalesRoomPayload) {
    try {
      await salesPointsService.createRoom(payload)
      await mutate(swrKeys.salesPoints.rooms)
      toast.success("Đã tạo phòng/lầu.")
      setDialogOpen(false)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Phòng/lầu</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý khu vực xếp bàn tại từng điểm bán hàng.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex justify-end rounded-lg border bg-muted/30 p-3">
            <Button onClick={() => setDialogOpen(true)}>
              <LayersIcon data-icon="inline-start" />
              Tạo phòng/lầu
            </Button>
          </div>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Cửa hàng</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={3}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedRooms.length ? (
                  paginatedRooms.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="font-medium">{room.name}</TableCell>
                      <TableCell>{room.branchName}</TableCell>
                      <TableCell>
                        <Badge variant={room.status === "active" ? "secondary" : "outline"}>
                          {room.status === "active" ? "Hoạt động" : "Tạm ngưng"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Chưa có phòng/lầu.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {rooms.length} phòng/lầu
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

      <RoomFormDialog
        open={dialogOpen}
        branches={stores}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
