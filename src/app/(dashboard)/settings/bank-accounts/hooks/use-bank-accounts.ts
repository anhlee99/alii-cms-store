"use client"

import useSWR from "swr"

import { bankAccountListResponseSchema } from "@/app/(dashboard)/settings/bank-accounts/schemas/bank-account-schema"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"

export function useBankAccounts() {
  return useSWR(swrKeys.settings.bankAccounts, async () => {
    const response = await settingsService.listBankAccounts()
    return bankAccountListResponseSchema.parse(response)
  })
}
