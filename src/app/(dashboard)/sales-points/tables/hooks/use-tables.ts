"use client"

import useSWR from "swr"

import { tableListResponseSchema } from "@/app/(dashboard)/sales-points/tables/schemas/table-schema"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"

export function useSalesTables() {
  return useSWR(swrKeys.salesPoints.tables, async () => {
    const response = await salesPointsService.listTables()
    return tableListResponseSchema.parse(response)
  })
}
