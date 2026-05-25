import { apiClient } from "@/services/api-client"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import type {
  DashboardMetric,
  DashboardOverviewParams,
  DashboardOverviewResponse,
  DashboardPaymentBreakdown,
  DashboardTopProduct,
  DashboardTrendPoint,
} from "@/types/dashboard"

type DailySales = DashboardTrendPoint & {
  customers: number
  cashAmount: number
}

const fakeDailySales: DailySales[] = [
  { date: "2026-04-26", revenue: 1860000, orders: 29, customers: 20, cashAmount: 1116000 },
  { date: "2026-04-27", revenue: 2150000, orders: 34, customers: 23, cashAmount: 1290000 },
  { date: "2026-04-28", revenue: 2080000, orders: 32, customers: 24, cashAmount: 1164800 },
  { date: "2026-04-29", revenue: 2370000, orders: 37, customers: 26, cashAmount: 1374600 },
  { date: "2026-04-30", revenue: 2640000, orders: 41, customers: 31, cashAmount: 1531200 },
  { date: "2026-05-01", revenue: 2920000, orders: 44, customers: 34, cashAmount: 1606000 },
  { date: "2026-05-02", revenue: 3160000, orders: 48, customers: 38, cashAmount: 1738000 },
  { date: "2026-05-03", revenue: 2840000, orders: 42, customers: 32, cashAmount: 1533600 },
  { date: "2026-05-04", revenue: 2130000, orders: 34, customers: 24, cashAmount: 1214100 },
  { date: "2026-05-05", revenue: 2210000, orders: 35, customers: 25, cashAmount: 1237600 },
  { date: "2026-05-06", revenue: 2290000, orders: 37, customers: 26, cashAmount: 1236600 },
  { date: "2026-05-07", revenue: 2480000, orders: 39, customers: 29, cashAmount: 1388800 },
  { date: "2026-05-08", revenue: 2780000, orders: 43, customers: 32, cashAmount: 1473400 },
  { date: "2026-05-09", revenue: 3210000, orders: 49, customers: 38, cashAmount: 1701300 },
  { date: "2026-05-10", revenue: 2980000, orders: 46, customers: 34, cashAmount: 1549600 },
  { date: "2026-05-11", revenue: 2190000, orders: 35, customers: 25, cashAmount: 1160700 },
  { date: "2026-05-12", revenue: 2320000, orders: 36, customers: 28, cashAmount: 1206400 },
  { date: "2026-05-13", revenue: 2450000, orders: 39, customers: 29, cashAmount: 1249500 },
  { date: "2026-05-14", revenue: 2610000, orders: 41, customers: 31, cashAmount: 1383300 },
  { date: "2026-05-15", revenue: 2940000, orders: 45, customers: 35, cashAmount: 1558200 },
  { date: "2026-05-16", revenue: 3350000, orders: 52, customers: 40, cashAmount: 1708500 },
  { date: "2026-05-17", revenue: 3090000, orders: 47, customers: 36, cashAmount: 1575900 },
  { date: "2026-05-18", revenue: 2380000, orders: 37, customers: 27, cashAmount: 1237600 },
  { date: "2026-05-19", revenue: 2520000, orders: 40, customers: 29, cashAmount: 1285200 },
  { date: "2026-05-20", revenue: 2660000, orders: 42, customers: 31, cashAmount: 1356600 },
  { date: "2026-05-21", revenue: 2880000, orders: 45, customers: 35, cashAmount: 1411200 },
  { date: "2026-05-22", revenue: 3160000, orders: 48, customers: 37, cashAmount: 1580000 },
  { date: "2026-05-23", revenue: 3620000, orders: 54, customers: 43, cashAmount: 1737600 },
  { date: "2026-05-24", revenue: 3410000, orders: 51, customers: 39, cashAmount: 1705000 },
  { date: "2026-05-25", revenue: 3565000, orders: 55, customers: 42, cashAmount: 1746850 },
]

const fakeTopProducts: DashboardTopProduct[] = [
  { id: "prod_001", name: "Trà đào cam sả", unitName: "Ly", soldQuantity: 164, revenue: 7380000 },
  { id: "prod_002", name: "Matcha latte", unitName: "Ly", soldQuantity: 116, revenue: 6380000 },
  { id: "prod_003", name: "Bánh mì thịt", unitName: "Phần", soldQuantity: 92, revenue: 2760000 },
]

function shouldUseFakeApi() {
  return (
    !process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_USE_FAKE_API !== "false"
  )
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function sum(records: DailySales[], key: keyof DailySales) {
  return records.reduce((total, record) => total + Number(record[key]), 0)
}

function createMetric(current: number, previous: number): DashboardMetric {
  return {
    value: current,
    changePercent:
      previous === 0 ? 0 : Math.round(((current - previous) / previous) * 1000) / 10,
  }
}

function getPeriodLength(period: DashboardOverviewParams["period"]) {
  if (period === "today") {
    return 1
  }

  return period === "7d" ? 7 : 30
}

async function buildFakeOverview(
  params: DashboardOverviewParams,
): Promise<DashboardOverviewResponse> {
  await wait(260)

  const includeSales = params.branchId === "all" || params.branchId === "branch_main"
  const dataSet = includeSales ? fakeDailySales : []
  const periodLength = getPeriodLength(params.period)
  const trend = dataSet.slice(-periodLength)
  const previous = dataSet.slice(-periodLength * 2, -periodLength)
  const currentRevenue = sum(trend, "revenue")
  const currentOrders = sum(trend, "orders")
  const previousRevenue = sum(previous, "revenue")
  const previousOrders = sum(previous, "orders")
  const currentCustomers = sum(trend, "customers")
  const previousCustomers = sum(previous, "customers")
  const currentCash = sum(trend, "cashAmount")
  const { data: balances } = await inventoryService.listBalances()
  const { data: shifts } = await salesPointsService.listShifts()
  const branchMatches = (branchId: string) =>
    params.branchId === "all" || branchId === params.branchId
  const productScale = periodLength === 1 ? 0.07 : periodLength === 7 ? 0.48 : 1

  const paymentBreakdown: DashboardPaymentBreakdown[] = [
    {
      method: "cash",
      amount: currentCash,
      orderCount: Math.round(currentOrders * 0.53),
    },
    {
      method: "bank_transfer",
      amount: currentRevenue - currentCash,
      orderCount: currentOrders - Math.round(currentOrders * 0.53),
    },
  ]

  return {
    metrics: {
      revenue: createMetric(currentRevenue, previousRevenue),
      orders: createMetric(currentOrders, previousOrders),
      averageOrderValue: createMetric(
        currentOrders ? Math.round(currentRevenue / currentOrders) : 0,
        previousOrders ? Math.round(previousRevenue / previousOrders) : 0,
      ),
      customers: createMetric(currentCustomers, previousCustomers),
    },
    trend,
    paymentBreakdown,
    topProducts: includeSales
      ? fakeTopProducts.map((product) => ({
          ...product,
          soldQuantity: Math.round(product.soldQuantity * productScale),
          revenue: Math.round(product.revenue * productScale),
        }))
      : [],
    lowStocks: balances
      .filter((balance) => branchMatches(balance.branchId) && balance.quantity <= 20)
      .map((balance) => ({
        productName: balance.productName,
        branchName: balance.branchName,
        unitName: balance.unitName,
        quantity: balance.quantity,
      })),
    activeShifts: shifts
      .filter((shift) => branchMatches(shift.branchId) && shift.status === "open")
      .map((shift) => ({
        id: shift.id,
        branchName: shift.branchName,
        openedByEmployeeName: shift.openedByEmployeeName,
        revenue: shift.revenue,
        status: shift.status,
      })),
    updatedAt: new Date().toISOString(),
  }
}

export const dashboardService = {
  async getOverview(
    params: DashboardOverviewParams,
  ): Promise<DashboardOverviewResponse> {
    if (shouldUseFakeApi()) {
      return buildFakeOverview(params)
    }

    const response = await apiClient.get<DashboardOverviewResponse>(
      "/dashboard/overview",
      { params },
    )
    return response.data
  },
}
