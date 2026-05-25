"use client"

import { ArrowLeftIcon, ArrowRightIcon, Table2Icon } from "lucide-react"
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
import { useSalesRooms } from "@/app/(dashboard)/sales-points/rooms/hooks/use-rooms"
import { TableFormDialog } from "@/app/(dashboard)/sales-points/tables/components/table-form-dialog"
import { useSalesTables } from "@/app/(dashboard)/sales-points/tables/hooks/use-tables"
import { normalizeError } from "@/lib/errors"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"
import type { SalesTablePayload } from "@/types/sales-points"

export default function SalesTablesPage() {
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useSalesTables()
  const { data: roomsData } = useSalesRooms()
  const { data: branchesData } = useBranches()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const tables = useMemo(() => data?.data ?? [], [data?.data])
  const rooms = roomsData?.data ?? []
  const stores = (branchesData?.data ?? []).filter((branch) => branch.type === "store")
  const paginatedTables = tables.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(tables.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < tables.length

  async function handleSubmit(payload: SalesTablePayload) {
    try {
      await salesPointsService.createTable(payload)
      await mutate(swrKeys.salesPoints.tables)
      toast.success("Đã tạo bàn.")
      setDialogOpen(false)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Bàn</h1>
        <p className="text-sm text-muted-foreground">
          Xếp bàn theo phòng/lầu và cửa hàng phục vụ.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex justify-end rounded-lg border bg-muted/30 p-3">
            <Button onClick={() => setDialogOpen(true)}>
              <Table2Icon data-icon="inline-start" />
              Tạo bàn
            </Button>
          </div>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Cửa hàng</TableHead>
                  <TableHead>Phòng/lầu</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedTables.length ? (
                  paginatedTables.map((table) => (
                    <TableRow key={table.id}>
                      <TableCell className="font-medium">{table.name}</TableCell>
                      <TableCell>{table.branchName}</TableCell>
                      <TableCell>{table.roomName}</TableCell>
                      <TableCell>
                        <Badge variant={table.status === "active" ? "secondary" : "outline"}>
                          {table.status === "active" ? "Hoạt động" : "Tạm ngưng"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Chưa có bàn.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {tables.length} bàn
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

      <TableFormDialog
        open={dialogOpen}
        branches={stores}
        rooms={rooms}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
