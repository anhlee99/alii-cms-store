export type DashboardPeriod = "today" | "7d" | "30d"

export type DashboardOverviewParams = {
  branchId: string
  period: DashboardPeriod
}

export type DashboardMetric = {
  value: number
  changePercent: number
}

export type DashboardTrendPoint = {
  date: string
  revenue: number
  orders: number
}

export type DashboardPaymentBreakdown = {
  method: "cash" | "bank_transfer"
  amount: number
  orderCount: number
}

export type DashboardTopProduct = {
  id: string
  name: string
  unitName: string
  soldQuantity: number
  revenue: number
}

export type DashboardLowStock = {
  productName: string
  branchName: string
  unitName: string
  quantity: number
}

export type DashboardShiftSummary = {
  id: string
  branchName: string
  openedByEmployeeName: string
  revenue: number
  status: "open" | "closed"
}

export type DashboardOverviewResponse = {
  metrics: {
    revenue: DashboardMetric
    orders: DashboardMetric
    averageOrderValue: DashboardMetric
    customers: DashboardMetric
  }
  trend: DashboardTrendPoint[]
  paymentBreakdown: DashboardPaymentBreakdown[]
  topProducts: DashboardTopProduct[]
  lowStocks: DashboardLowStock[]
  activeShifts: DashboardShiftSummary[]
  updatedAt: string
}
