import { z } from "zod/v4"

export const dashboardPeriodSchema = z.enum(["today", "7d", "30d"])

export const dashboardOverviewParamsSchema = z.object({
  branchId: z.string(),
  period: dashboardPeriodSchema,
})

const metricSchema = z.object({
  value: z.number(),
  changePercent: z.number(),
})

export const dashboardOverviewSchema = z.object({
  metrics: z.object({
    revenue: metricSchema,
    orders: metricSchema,
    averageOrderValue: metricSchema,
    customers: metricSchema,
  }),
  trend: z.array(
    z.object({
      date: z.string(),
      revenue: z.number(),
      orders: z.number(),
    }),
  ),
  paymentBreakdown: z.array(
    z.object({
      method: z.enum(["cash", "bank_transfer"]),
      amount: z.number(),
      orderCount: z.number(),
    }),
  ),
  topProducts: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      unitName: z.string(),
      soldQuantity: z.number(),
      revenue: z.number(),
    }),
  ),
  lowStocks: z.array(
    z.object({
      productName: z.string(),
      branchName: z.string(),
      unitName: z.string(),
      quantity: z.number(),
    }),
  ),
  activeShifts: z.array(
    z.object({
      id: z.string(),
      branchName: z.string(),
      openedByEmployeeName: z.string(),
      revenue: z.number(),
      status: z.enum(["open", "closed"]),
    }),
  ),
  updatedAt: z.string(),
})

export type DashboardOverviewFilters = z.infer<typeof dashboardOverviewParamsSchema>
