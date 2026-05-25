"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import {
  orderFiltersSchema,
  type Order,
  type OrderFiltersForm,
} from "@/app/(dashboard)/orders/schemas/order-schema"
import { DateFilterPicker } from "@/components/shared/date-filter-picker"

type OrdersDataTableProps = {
  orders: Order[]
  filters: OrderFiltersForm
  loading: boolean
  validating: boolean
  limit: number
  offset: number
  totalRecord: number
  onApplyFilters: (filters: OrderFiltersForm) => void
  onResetFilters: () => void
  onRefresh: () => void
  onLimitChange: (limit: number) => void
  onOffsetChange: (offset: number) => void
}

const statusLabels: Record<Order["paymentStatus"], string> = {
  paid: "Đã thanh toán",
  unpaid: "Chưa thanh toán",
  processing: "Đang xử lý",
  failed: "Thanh toán lỗi",
}

const statusVariants: Record<
  Order["paymentStatus"],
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

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}

export function OrdersDataTable({
  orders,
  filters,
  loading,
  validating,
  limit,
  offset,
  totalRecord,
  onApplyFilters,
  onResetFilters,
  onRefresh,
  onLimitChange,
  onOffsetChange,
}: OrdersDataTableProps) {
  const form = useForm<OrderFiltersForm>({
    resolver: zodFormResolver(orderFiltersSchema),
    defaultValues: filters,
  })
  const createdAtFrom = useWatch({
    control: form.control,
    name: "createdAtFrom",
  })
  const createdAtTo = useWatch({
    control: form.control,
    name: "createdAtTo",
  })

  useEffect(() => {
    form.reset(filters)
  }, [filters, form])

  const currentPage = Math.floor(offset / limit) + 1
  const totalPages = Math.max(1, Math.ceil(totalRecord / limit))
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < totalRecord

  function handleReset() {
    onResetFilters()
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <form
          className="rounded-lg border bg-muted/30 p-3"
          onSubmit={form.handleSubmit(onApplyFilters)}
        >
          <FieldGroup className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <Field>
              <FieldLabel htmlFor="order-code">Mã đơn</FieldLabel>
              <Input
                id="order-code"
                placeholder="AL-240501"
                autoComplete="off"
                {...form.register("orderCode")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="customer-phone">Số điện thoại</FieldLabel>
              <Input
                id="customer-phone"
                inputMode="tel"
                placeholder="090..."
                autoComplete="off"
                {...form.register("customerPhone")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="created-at-from">Từ ngày</FieldLabel>
              <DateFilterPicker
                value={createdAtFrom}
                placeholder="Từ ngày"
                onChange={(value) => form.setValue("createdAtFrom", value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="created-at-to">Đến ngày</FieldLabel>
              <DateFilterPicker
                value={createdAtTo}
                placeholder="Đến ngày"
                onChange={(value) => form.setValue("createdAtTo", value)}
              />
            </Field>
            <Field className="justify-end md:col-span-2 xl:col-span-1">
              <div className="flex gap-2">
                <Button type="submit">
                  <SearchIcon data-icon="inline-start" />
                  Lọc
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  <XIcon data-icon="inline-start" />
                  Xóa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRefresh}
                  disabled={validating}
                >
                  <RefreshCwIcon
                    data-icon="inline-start"
                    className={validating ? "animate-spin" : undefined}
                  />
                  Làm mới
                </Button>
              </div>
            </Field>
          </FieldGroup>
        </form>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Thu ngân</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="text-right">Tổng tiền</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={6}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : orders.length ? (
                orders.map((order) => (
                  <TableRow key={order.orderId}>
                    <TableCell className="font-medium">{order.orderCode}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{order.customerName}</span>
                        <span className="text-xs text-muted-foreground">
                          {order.customerPhone}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{order.cashierName}</TableCell>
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
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không tìm thấy đơn hàng phù hợp.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
        <div className="text-sm text-muted-foreground">
          Trang {currentPage}/{totalPages}, tổng {totalRecord} đơn hàng
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[10, 20, 50].map((pageSize) => (
            <Button
              key={pageSize}
              type="button"
              variant={limit === pageSize ? "default" : "outline"}
              onClick={() => onLimitChange(pageSize)}
            >
              {pageSize}
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOffsetChange(Math.max(0, offset - limit))}
            disabled={!canGoPrevious}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            Trước
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOffsetChange(offset + limit)}
            disabled={!canGoNext}
          >
            Sau
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
