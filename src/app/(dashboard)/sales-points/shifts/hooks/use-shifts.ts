"use client"

import useSWR from "swr"

import {
  shiftListResponseSchema,
  shiftSchema,
} from "@/app/(dashboard)/sales-points/shifts/schemas/shift-schema"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"

export function useSalesShifts() {
  return useSWR(swrKeys.salesPoints.shifts, async () => {
    const response = await salesPointsService.listShifts()
    return shiftListResponseSchema.parse(response)
  })
}

export function useSalesShift(id?: string) {
  return useSWR(id ? swrKeys.salesPoints.shiftDetail(id) : null, async () => {
    const response = await salesPointsService.getShift(id as string)
    return shiftSchema.parse(response)
  })
}
