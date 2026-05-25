"use client"

import useSWR from "swr"

import {
  dashboardOverviewParamsSchema,
  dashboardOverviewSchema,
  type DashboardOverviewFilters,
} from "@/app/(dashboard)/dashboard/schemas/dashboard-schema"
import { dashboardService } from "@/services/modules/dashboard/dashboard.service"
import { swrKeys } from "@/services/swr-keys"

export function useDashboardOverview(filters: DashboardOverviewFilters) {
  const params = dashboardOverviewParamsSchema.parse(filters)
  const keyParams = { branchId: params.branchId, period: params.period }

  return useSWR(swrKeys.dashboard.overview(keyParams), async () => {
    const response = await dashboardService.getOverview(params)
    return dashboardOverviewSchema.parse(response)
  })
}
