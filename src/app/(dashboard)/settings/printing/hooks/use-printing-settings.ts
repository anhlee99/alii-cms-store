"use client"

import useSWR from "swr"

import { receiptPrintSettingsSchema } from "@/app/(dashboard)/settings/printing/schemas/printing-schema"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"

export function usePrintingSettings() {
  return useSWR(swrKeys.settings.receiptPrinting, async () => {
    const response = await settingsService.getReceiptPrinting()
    return receiptPrintSettingsSchema.parse(response)
  })
}
