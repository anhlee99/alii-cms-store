"use client"

import useSWR from "swr"

import { scheduleEventListResponseSchema } from "@/app/(dashboard)/employees/schedule/schemas/schedule-schema"
import { schedulesService } from "@/services/modules/schedules/schedules.service"
import { swrKeys } from "@/services/swr-keys"

export function useScheduleEvents() {
  return useSWR(swrKeys.schedules.list, async () => {
    const response = await schedulesService.listEvents()
    return scheduleEventListResponseSchema.parse(response)
  })
}
