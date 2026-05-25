"use client"

import { ArrowLeftIcon, ArrowRightIcon, EditIcon, StoreIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { normalizeError } from "@/lib/errors"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import { swrKeys } from "@/services/swr-keys"
import type { Branch, BranchPayload } from "@/types/inventory"
import { BranchFormDialog } from "@/app/(dashboard)/branches/components/branch-form-dialog"
import { useBranches } from "@/app/(dashboard)/branches/hooks/use-branches"

export default function BranchesPage() {
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useBranches()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const branches = useMemo(() => data?.data ?? [], [data?.data])
  const paginatedBranches = branches.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(branches.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < branches.length

  function openCreateDialog() {
    setEditingBranch(null)
    setDialogOpen(true)
  }

  function openEditDialog(branch: Branch) {
    setEditingBranch(branch)
    setDialogOpen(true)
  }

  async function handleSubmit(payload: BranchPayload) {
    try {
      if (editingBranch) {
        await inventoryService.updateBranch(editingBranch.id, payload)
        toast.success("Đã cập nhật cửa hàng/kho.")
      } else {
        await inventoryService.createBranch(payload)
        toast.success("Đã tạo cửa hàng/kho.")
      }

      await Promise.all([
        mutate(swrKeys.branches.list),
        mutate(swrKeys.inventory.balances),
      ])
      setDialogOpen(false)
      setEditingBranch(null)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Cửa hàng/kho</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý danh sách branches: cửa hàng bán lẻ và kho lưu trữ.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tổng điểm kho</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {branches.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cửa hàng</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {branches.filter((branch) => branch.type === "store").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Kho</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {branches.filter((branch) => branch.type === "warehouse").length}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex justify-end">
            <Button onClick={openCreateDialog}>
              <StoreIcon data-icon="inline-start" />
              Tạo cửa hàng/kho
            </Button>
          </div>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Địa chỉ</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={5}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedBranches.length ? (
                  paginatedBranches.map((branch) => (
                    <TableRow key={branch.id}>
                      <TableCell className="font-medium">{branch.name}</TableCell>
                      <TableCell>{branch.address}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {branch.type === "store" ? "Cửa hàng" : "Kho"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={branch.status === "active" ? "secondary" : "outline"}
                        >
                          {branch.status === "active" ? "Hoạt động" : "Tạm ngưng"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" onClick={() => openEditDialog(branch)}>
                          <EditIcon data-icon="inline-start" />
                          Sửa
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Chưa có cửa hàng/kho.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {branches.length} cửa hàng/kho
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[10, 20, 50].map((pageSize) => (
              <Button
                key={pageSize}
                type="button"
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
              type="button"
              variant="outline"
              disabled={!canGoPrevious}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Trước
            </Button>
            <Button
              type="button"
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

      <BranchFormDialog
        open={dialogOpen}
        branch={editingBranch}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingBranch(null)
          }
        }}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
