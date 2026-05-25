"use client"

import useSWR from "swr"

import {
  customerDetailResponseSchema,
  customerListResponseSchema,
  customerPaginationQuerySchema,
} from "@/app/(dashboard)/customers/schemas/customer-schema"
import { customersService } from "@/services/modules/customers/customers.service"
import { swrKeys } from "@/services/swr-keys"

type PaginatedCustomersArgs = {
  limit: number
  offset: number
}

type CustomerDetailArgs = PaginatedCustomersArgs & {
  customerId: string | null
  enabled: boolean
}

export function useCustomers({ limit, offset }: PaginatedCustomersArgs) {
  const query = customerPaginationQuerySchema.parse({ limit, offset })

  return useSWR(
    swrKeys.customers.list(query),
    async () => {
      const response = await customersService.listCustomers(query)
      return customerListResponseSchema.parse(response)
    },
    { keepPreviousData: true },
  )
}

export function useCustomerDetail({
  customerId,
  enabled,
  limit,
  offset,
}: CustomerDetailArgs) {
  const query = customerPaginationQuerySchema.parse({ limit, offset })

  return useSWR(
    enabled && customerId ? swrKeys.customers.detail(customerId, query) : null,
    async () => {
      const response = await customersService.getCustomerDetail(
        customerId as string,
        query,
      )
      return customerDetailResponseSchema.parse(response)
    },
  )
}
