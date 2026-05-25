"use client"

import useSWR from "swr"

import { branchListResponseSchema } from "@/app/(dashboard)/branches/schemas/branch-schema"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import { swrKeys } from "@/services/swr-keys"

export function useBranches() {
  return useSWR(swrKeys.branches.list, async () => {
    const response = await inventoryService.listBranches()
    return branchListResponseSchema.parse(response)
  })
}
