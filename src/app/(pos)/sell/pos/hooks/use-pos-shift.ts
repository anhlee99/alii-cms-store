"use client"

import useSWR from "swr"

import {
  posBankAccountListResponseSchema,
  posCategoryListResponseSchema,
  posCustomerListResponseSchema,
  posEmployeeListResponseSchema,
  posProductListResponseSchema,
  posRoomListResponseSchema,
  posShiftSchema,
  posTableListResponseSchema,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { customersService } from "@/services/modules/customers/customers.service"
import { employeesService } from "@/services/modules/employees/employees.service"
import { productsService } from "@/services/modules/products/products.service"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"

export function usePosShift(id?: string) {
  return useSWR(id ? swrKeys.salesPoints.shiftDetail(id) : null, async () => {
    const response = await salesPointsService.getShift(id as string)
    return posShiftSchema.parse(response)
  })
}

export function usePosEmployees() {
  return useSWR(swrKeys.employees.list, async () => {
    const response = await employeesService.listEmployees()
    return posEmployeeListResponseSchema.parse(response)
  })
}

export function usePosProducts() {
  return useSWR(swrKeys.products.list, async () => {
    const response = await productsService.listProducts()
    return posProductListResponseSchema.parse(response)
  })
}

export function usePosCategories() {
  return useSWR(swrKeys.products.categories, async () => {
    const response = await productsService.listCategories()
    return posCategoryListResponseSchema.parse(response)
  })
}

export function usePosRooms() {
  return useSWR(swrKeys.salesPoints.rooms, async () => {
    const response = await salesPointsService.listRooms()
    return posRoomListResponseSchema.parse(response)
  })
}

export function usePosTables() {
  return useSWR(swrKeys.salesPoints.tables, async () => {
    const response = await salesPointsService.listTables()
    return posTableListResponseSchema.parse(response)
  })
}

export function usePosCustomers() {
  const query = { limit: 100, offset: 0 }

  return useSWR(swrKeys.customers.list(query), async () => {
    const response = await customersService.listCustomers(query)
    return posCustomerListResponseSchema.parse(response)
  })
}

export function usePosBankAccounts() {
  return useSWR(swrKeys.settings.bankAccounts, async () => {
    const response = await settingsService.listBankAccounts()
    return posBankAccountListResponseSchema.parse(response)
  })
}
