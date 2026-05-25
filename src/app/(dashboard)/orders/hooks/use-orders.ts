"use client"

import useSWR from "swr"

import {
  orderListResponseSchema,
  orderQuerySchema,
  type OrderFiltersForm,
} from "@/app/(dashboard)/orders/schemas/order-schema"
import { ordersService } from "@/services/modules/orders/orders.service"
import { swrKeys } from "@/services/swr-keys"

type UseOrdersArgs = {
  filters: OrderFiltersForm
  limit: number
  offset: number
}

export function useOrders({ filters, limit, offset }: UseOrdersArgs) {
  const query = orderQuerySchema.parse({
    ...filters,
    limit,
    offset,
  })

  return useSWR(
    swrKeys.orders.list(query),
    async () => {
      const response = await ordersService.listOrders(query)
      return orderListResponseSchema.parse(response)
    },
    {
      keepPreviousData: true,
    },
  )
}
