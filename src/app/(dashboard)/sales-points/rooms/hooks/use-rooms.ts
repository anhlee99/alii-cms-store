"use client"

import useSWR from "swr"

import { roomListResponseSchema } from "@/app/(dashboard)/sales-points/rooms/schemas/room-schema"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"

export function useSalesRooms() {
  return useSWR(swrKeys.salesPoints.rooms, async () => {
    const response = await salesPointsService.listRooms()
    return roomListResponseSchema.parse(response)
  })
}
