"use client"

import { ArrowLeftIcon, ArrowRightIcon, EyeIcon } from "lucide-react"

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
import type { CustomerDto } from "@/types/customers"

type CustomersDataTableProps = {
  customers: CustomerDto[]
  loading: boolean
  limit: number
  offset: number
  totalRecord: number
  onDetail: (customer: CustomerDto) => void
  onLimitChange: (limit: number) => void
  onOffsetChange: (offset: number) => void
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
  }).format(new Date(value))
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

export function CustomersDataTable({
  customers,
  loading,
  limit,
  offset,
  totalRecord,
  onDetail,
  onLimitChange,
  onOffsetChange,
}: CustomersDataTableProps) {
  const currentPage = Math.floor(offset / limit) + 1
  const totalPages = Math.max(1, Math.ceil(totalRecord / limit))
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < totalRecord

  return (
    <Card>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Số điện thoại</TableHead>
                <TableHead>Ngày sinh</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="text-right">Số đơn</TableHead>
                <TableHead className="text-right">Tổng chi</TableHead>
                <TableHead>Lần cuối sử dụng</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={8}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : customers.length ? (
                customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell>{formatDate(customer.birthday)}</TableCell>
                    <TableCell>{formatDate(customer.createdAt)}</TableCell>
                    <TableCell className="text-right">{customer.orderCount}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(customer.totalSpent)}
                    </TableCell>
                    <TableCell>{formatDateTime(customer.lastUsedAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => onDetail(customer)}
                      >
                        <EyeIcon data-icon="inline-start" />
                        Chi tiết
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Chưa có khách hàng.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
        <div className="text-sm text-muted-foreground">
          Trang {currentPage}/{totalPages}, tổng {totalRecord} khách hàng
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
            disabled={!canGoPrevious}
            onClick={() => onOffsetChange(Math.max(0, offset - limit))}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            Trước
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!canGoNext}
            onClick={() => onOffsetChange(offset + limit)}
          >
            Sau
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
