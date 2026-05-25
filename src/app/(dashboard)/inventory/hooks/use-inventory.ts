"use client"

import useSWR from "swr"

import {
  inventoryBalanceListResponseSchema,
  stockLedgerListResponseSchema,
  stockVoucherListResponseSchema,
} from "@/app/(dashboard)/inventory/schemas/inventory-schema"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import { swrKeys } from "@/services/swr-keys"

export function useInventoryBalances() {
  return useSWR(swrKeys.inventory.balances, async () => {
    const response = await inventoryService.listBalances()
    return inventoryBalanceListResponseSchema.parse(response)
  })
}

export function useStockLedgers(variantId?: string) {
  return useSWR(swrKeys.inventory.ledgers(variantId), async () => {
    const response = await inventoryService.listLedgers(variantId)
    return stockLedgerListResponseSchema.parse(response)
  })
}

export function useStockVouchers() {
  return useSWR(swrKeys.inventory.vouchers, async () => {
    const response = await inventoryService.listVouchers()
    return stockVoucherListResponseSchema.parse(response)
  })
}
