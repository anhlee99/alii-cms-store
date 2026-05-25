"use client"

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { useState } from "react"

import { useCustomerDetail } from "@/app/(dashboard)/customers/hooks/use-customers"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { CustomerPaymentStatus } from "@/types/customers"

type CustomerDetailDialogProps = {
  customerId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusLabels: Record<CustomerPaymentStatus, string> = {
  paid: "Đã thanh toán",
  unpaid: "Chưa thanh toán",
  processing: "Đang xử lý",
  failed: "Thanh toán lỗi",
}

const statusVariants: Record<
  CustomerPaymentStatus,
  React.ComponentProps<typeof Badge>["variant"]
> = {
  paid: "secondary",
  unpaid: "outline",
  processing: "default",
  failed: "destructive",
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short" }).format(
    new Date(value),
  )
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "Chưa phát sinh"
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}

export function CustomerDetailDialog({
  customerId,
  open,
  onOpenChange,
}: CustomerDetailDialogProps) {
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const { data, error, isLoading } = useCustomerDetail({
    customerId,
    enabled: open,
    limit,
    offset,
  })

  const customer = data?.data
  const orders = data?.orders ?? []
  const pagination = data?.pagination ?? { limit, offset, totalRecord: 0 }
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1
  const totalPages = Math.max(
    1,
    Math.ceil(pagination.totalRecord / pagination.limit),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Chi tiết khách hàng</DialogTitle>
          <DialogDescription>
            Thông tin khách hàng và lịch sử đơn hàng đã sử dụng.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-col gap-5 overflow-auto pr-1">
          {isLoading ? (
            <Skeleton className="h-36 w-full" />
          ) : error || !customer ? (
            <div className="rounded-lg border p-6 text-center text-muted-foreground">
              Không thể tải thông tin khách hàng.
            </div>
          ) : (
            <div className="grid gap-3 rounded-lg border bg-muted/20 p-4 md:grid-cols-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Tên</span>
                <span className="font-medium">{customer.name}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Số điện thoại</span>
                <span>{customer.phone}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Ngày sinh</span>
                <span>{formatDate(customer.birthday)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Ngày tạo</span>
                <span>{formatDate(customer.createdAt)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Số đơn</span>
                <span>{customer.orderCount}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Tổng chi</span>
                <span className="font-medium">
                  {formatCurrency(customer.totalSpent)}
                </span>
              </div>
              <div className="flex flex-col gap-1 md:col-span-2">
                <span className="text-xs text-muted-foreground">
                  Lần cuối sử dụng
                </span>
                <span>{formatDateTime(customer.lastUsedAt)}</span>
              </div>
              <div className="flex flex-col gap-1 md:col-span-4">
                <span className="text-xs text-muted-foreground">Ghi chú</span>
                <span>{customer.note || "Không có ghi chú."}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <h3 className="font-medium">Danh sách đơn hàng</h3>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ngày giờ</TableHead>
                    <TableHead className="text-right">Tổng tiền</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell colSpan={4}>
                          <Skeleton className="h-8 w-full" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : orders.length ? (
                    orders.map((order) => (
                      <TableRow key={order.orderId}>
                        <TableCell className="font-medium">
                          {order.orderCode}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusVariants[order.paymentStatus]}>
                            {statusLabels[order.paymentStatus]}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateTime(order.createdAt)}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(order.totalAmount)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="h-20 text-center text-muted-foreground"
                      >
                        Khách hàng chưa có đơn hàng.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-muted-foreground">
                Trang {currentPage}/{totalPages}, tổng {pagination.totalRecord} đơn hàng
              </span>
              <div className="flex flex-wrap gap-2">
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
                  disabled={pagination.offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - limit))}
                >
                  <ArrowLeftIcon data-icon="inline-start" />
                  Trước
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pagination.offset + pagination.limit >= pagination.totalRecord}
                  onClick={() => setOffset(offset + limit)}
                >
                  Sau
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
