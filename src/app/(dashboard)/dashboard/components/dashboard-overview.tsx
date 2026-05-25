"use client"

import {
  AlertTriangleIcon,
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  BanknoteIcon,
  PackageIcon,
  ReceiptTextIcon,
  RefreshCwIcon,
  StoreIcon,
  UsersRoundIcon,
} from "lucide-react"
import { startTransition, useEffect, useState } from "react"
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"

import { useBranches } from "@/app/(dashboard)/branches/hooks/use-branches"
import { useDashboardOverview } from "@/app/(dashboard)/dashboard/hooks/use-dashboard-overview"
import type { DashboardOverviewFilters } from "@/app/(dashboard)/dashboard/schemas/dashboard-schema"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import type { DashboardMetric } from "@/types/dashboard"

const revenueChartConfig = {
  revenue: {
    label: "Doanh thu",
    color: "var(--chart-3)",
  },
  orders: {
    label: "Đơn hàng",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

const paymentChartConfig = {
  cash: {
    label: "Tiền mặt",
    color: "var(--chart-2)",
  },
  bank_transfer: {
    label: "Chuyển khoản",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig

const periodLabels: Record<DashboardOverviewFilters["period"], string> = {
  today: "Hôm nay",
  "7d": "7 ngày qua",
  "30d": "30 ngày qua",
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatCompactCurrency(value: number) {
  return `${new Intl.NumberFormat("vi-VN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)} ₫`
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${value}T00:00:00`))
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}

function ChangeBadge({ metric }: { metric: DashboardMetric }) {
  const positive = metric.changePercent >= 0

  return (
    <Badge variant={positive ? "secondary" : "destructive"}>
      {positive ? (
        <ArrowUpRightIcon data-icon="inline-start" />
      ) : (
        <ArrowDownRightIcon data-icon="inline-start" />
      )}
      {Math.abs(metric.changePercent)}%
    </Badge>
  )
}

function StatCard({
  title,
  value,
  metric,
  icon: Icon,
}: {
  title: string
  value: string
  metric: DashboardMetric
  icon: React.ElementType
}) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>
          <Icon className="text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-2">
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
        <ChangeBadge metric={metric} />
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        So với kỳ trước
      </CardFooter>
    </Card>
  )
}

function OverviewLoading() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36 w-full" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <Skeleton className="h-[420px] w-full" />
        <Skeleton className="h-[420px] w-full" />
      </div>
    </>
  )
}

export function DashboardOverview() {
  const [filters, setFilters] = useState<DashboardOverviewFilters>({
    branchId: "all",
    period: "7d",
  })
  const { data: branchesData } = useBranches()
  const { data, error, isLoading, isValidating, mutate } =
    useDashboardOverview(filters)
  const branches = (branchesData?.data ?? []).filter(
    (branch) => branch.type === "store",
  )

  useEffect(() => {
    if (error) {
      toast.error(normalizeError(error).message)
    }
  }, [error])

  function updateFilters(next: Partial<DashboardOverviewFilters>) {
    startTransition(() => {
      setFilters((current) => ({ ...current, ...next }))
    })
  }

  if (isLoading || !data) {
    return <OverviewLoading />
  }

  const paymentData = data.paymentBreakdown.map((entry) => ({
    ...entry,
    fill: `var(--color-${entry.method})`,
  }))
  const totalPayment = data.paymentBreakdown.reduce(
    (total, entry) => total + entry.amount,
    0,
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Doanh thu"
          value={formatCurrency(data.metrics.revenue.value)}
          metric={data.metrics.revenue}
          icon={BanknoteIcon}
        />
        <StatCard
          title="Đơn hoàn tất"
          value={String(data.metrics.orders.value)}
          metric={data.metrics.orders}
          icon={ReceiptTextIcon}
        />
        <StatCard
          title="Giá trị trung bình"
          value={formatCurrency(data.metrics.averageOrderValue.value)}
          metric={data.metrics.averageOrderValue}
          icon={PackageIcon}
        />
        <StatCard
          title="Lượt khách"
          value={String(data.metrics.customers.value)}
          metric={data.metrics.customers}
          icon={UsersRoundIcon}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Xu hướng bán hàng</CardTitle>
            <CardDescription>
              Doanh thu và số lượng đơn theo thời gian.
            </CardDescription>
            <CardAction className="col-span-2 col-start-1 row-start-3 mt-2 flex flex-wrap justify-start gap-2 xl:col-span-1 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:justify-end">
              <Select
                value={filters.branchId}
                onValueChange={(value) => updateFilters({ branchId: value })}
              >
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Cửa hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Tất cả cửa hàng</SelectItem>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Select
                value={filters.period}
                onValueChange={(value) =>
                  updateFilters({
                    period: value as DashboardOverviewFilters["period"],
                  })
                }
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Thời gian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="today">Hôm nay</SelectItem>
                    <SelectItem value="7d">7 ngày</SelectItem>
                    <SelectItem value="30d">30 ngày</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={isValidating}
                onClick={() => mutate()}
              >
                <RefreshCwIcon className={isValidating ? "animate-spin" : undefined} />
                <span className="sr-only">Làm mới tổng quan</span>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={revenueChartConfig}
              className="h-[290px] w-full aspect-auto"
            >
              <ComposedChart accessibilityLayer data={data.trend}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  tickFormatter={formatDate}
                />
                <YAxis
                  yAxisId="amount"
                  axisLine={false}
                  tickLine={false}
                  width={72}
                  tickFormatter={formatCompactCurrency}
                />
                <YAxis
                  yAxisId="orders"
                  axisLine={false}
                  orientation="right"
                  tickLine={false}
                  width={34}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  yAxisId="amount"
                  dataKey="revenue"
                  type="monotone"
                  fill="var(--color-revenue)"
                  fillOpacity={0.16}
                  stroke="var(--color-revenue)"
                  strokeWidth={2}
                />
                <Bar
                  yAxisId="orders"
                  dataKey="orders"
                  fill="var(--color-orders)"
                  radius={4}
                  barSize={12}
                />
              </ComposedChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="justify-between text-xs text-muted-foreground">
            <span>Phạm vi: {periodLabels[filters.period]}</span>
            <span>Cập nhật: {formatDateTime(data.updatedAt)}</span>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Phương thức thanh toán</CardTitle>
            <CardDescription>Tỷ trọng doanh thu đã ghi nhận.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ChartContainer
              config={paymentChartConfig}
              className="mx-auto h-[205px] w-full max-w-[270px] aspect-auto"
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey="method" hideLabel />}
                />
                <Pie
                  data={paymentData}
                  dataKey="amount"
                  nameKey="method"
                  innerRadius={54}
                  outerRadius={82}
                  paddingAngle={3}
                />
              </PieChart>
            </ChartContainer>
            <div className="flex flex-col gap-3">
              {data.paymentBreakdown.map((entry) => (
                <div key={entry.method} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{
                        backgroundColor: `var(--chart-${entry.method === "cash" ? "2" : "4"})`,
                      }}
                    />
                    <span>
                      {entry.method === "cash" ? "Tiền mặt" : "Chuyển khoản"}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatCurrency(entry.amount)}</div>
                    <div className="text-xs text-muted-foreground">
                      {totalPayment
                        ? Math.round((entry.amount / totalPayment) * 100)
                        : 0}
                      % · {entry.orderCount} đơn
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Sản phẩm bán chạy</CardTitle>
            <CardDescription>
              Xếp hạng món theo doanh thu trong {periodLabels[filters.period].toLowerCase()}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sản phẩm</TableHead>
                    <TableHead className="text-right">Đã bán</TableHead>
                    <TableHead className="text-right">Doanh thu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.topProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-right">
                        {product.soldQuantity} {product.unitName.toLowerCase()}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(product.revenue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vận hành hôm nay</CardTitle>
            <CardDescription>
              Ca đang mở và mặt hàng cần lưu ý bổ sung.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium">
                  <StoreIcon />
                  Ca đang mở
                </span>
                <Badge variant="secondary">{data.activeShifts.length}</Badge>
              </div>
              {data.activeShifts.length ? (
                data.activeShifts.map((shift) => (
                  <div key={shift.id} className="rounded-lg border bg-muted/30 p-3">
                    <div className="font-medium">{shift.branchName}</div>
                    <div className="text-xs text-muted-foreground">
                      {shift.openedByEmployeeName} · {formatCurrency(shift.revenue)}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Không có ca đang mở.</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium">
                  <AlertTriangleIcon />
                  Tồn kho thấp
                </span>
                <Badge variant={data.lowStocks.length ? "destructive" : "secondary"}>
                  {data.lowStocks.length}
                </Badge>
              </div>
              {data.lowStocks.map((stock) => (
                <div key={`${stock.productName}-${stock.branchName}`} className="flex justify-between rounded-lg border p-3">
                  <div>
                    <div className="font-medium">{stock.productName}</div>
                    <div className="text-xs text-muted-foreground">{stock.branchName}</div>
                  </div>
                  <Badge variant="outline">
                    {stock.quantity} {stock.unitName.toLowerCase()}
                  </Badge>
                </div>
              ))}
              {!data.lowStocks.length ? (
                <p className="text-sm text-muted-foreground">
                  Không có mặt hàng dưới ngưỡng cảnh báo.
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
