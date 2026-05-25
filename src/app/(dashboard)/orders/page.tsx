"use client"

import { startTransition, useEffect, useState } from "react"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { normalizeError } from "@/lib/errors"
import { OrdersDataTable } from "@/app/(dashboard)/orders/components/orders-data-table"
import { useOrders } from "@/app/(dashboard)/orders/hooks/use-orders"
import type { OrderFiltersForm } from "@/app/(dashboard)/orders/schemas/order-schema"

function formatDateForFilter(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function getDefaultFilters(): OrderFiltersForm {
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(today.getDate() - 30)

  return {
    createdAtFrom: formatDateForFilter(thirtyDaysAgo),
    createdAtTo: formatDateForFilter(today),
    orderCode: "",
    customerPhone: "",
  }
}

export default function OrdersPage() {
  const [filters, setFilters] = useState<OrderFiltersForm>(() => getDefaultFilters())
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const { data, error, isLoading, isValidating, mutate } = useOrders({
    filters,
    limit,
    offset,
  })

  useEffect(() => {
    if (error) {
      toast.error(normalizeError(error).message)
    }
  }, [error])

  function handleApplyFilters(nextFilters: OrderFiltersForm) {
    startTransition(() => {
      setFilters(nextFilters)
      setOffset(0)
    })
  }

  function handleResetFilters() {
    startTransition(() => {
      setFilters({
        createdAtFrom: "",
        createdAtTo: "",
        orderCode: "",
        customerPhone: "",
      })
      setOffset(0)
    })
  }

  function handleLimitChange(nextLimit: number) {
    startTransition(() => {
      setLimit(nextLimit)
      setOffset(0)
    })
  }

  const orders = data?.data ?? []
  const pagination = data?.pagination ?? {
    limit,
    offset,
    totalRecord: 0,
  }
  const paidTotal = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + order.totalAmount, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Đơn hàng</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý đơn hàng, kiểm tra thanh toán và tra cứu nhanh cho quầy POS.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tổng đơn</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {pagination.totalRecord}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đang hiển thị</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {orders.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu đã thanh toán</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
              maximumFractionDigits: 0,
            }).format(paidTotal)}
          </CardContent>
        </Card>
      </div>

      <OrdersDataTable
        orders={orders}
        filters={filters}
        loading={isLoading}
        validating={isValidating}
        limit={pagination.limit}
        offset={pagination.offset}
        totalRecord={pagination.totalRecord}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRefresh={() => mutate()}
        onLimitChange={handleLimitChange}
        onOffsetChange={setOffset}
      />
    </div>
  )
}
