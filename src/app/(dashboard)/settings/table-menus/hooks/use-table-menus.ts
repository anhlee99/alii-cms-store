"use client"

import useSWR from "swr"

import { tableMenuListResponseSchema } from "@/app/(dashboard)/settings/table-menus/schemas/table-menu-schema"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"

export function useTableMenus() {
  return useSWR(swrKeys.settings.tableMenus, async () => {
    const response = await settingsService.listTableMenus()
    return tableMenuListResponseSchema.parse(response)
  })
}
