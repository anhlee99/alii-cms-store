"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { useBankAccounts } from "@/app/(dashboard)/settings/bank-accounts/hooks/use-bank-accounts"
import { PrintingConfigurator } from "@/app/(dashboard)/settings/printing/components/printing-configurator"
import { usePrintingSettings } from "@/app/(dashboard)/settings/printing/hooks/use-printing-settings"
import { useFiles } from "@/app/(dashboard)/products/hooks/use-products"
import { normalizeError } from "@/lib/errors"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"
import type { ReceiptPrintSettingsPayload } from "@/types/settings"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

export default function PrintingSettingsPage() {
  const { mutate } = useSWRConfig()
  const { data: settingsData, isLoading } = usePrintingSettings()
  const { data: accountsData } = useBankAccounts()
  const { data: filesData } = useFiles()

  async function handleSubmit(payload: ReceiptPrintSettingsPayload) {
    try {
      await settingsService.updateReceiptPrinting(payload)
      await mutate(swrKeys.settings.receiptPrinting)
      toast.success("Đã lưu cấu hình in.")
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Cấu hình in</h1>
        <p className="text-sm text-muted-foreground">
          Thiết lập hóa đơn khổ 57mm và xem trước bản in ngay khi điều chỉnh.
        </p>
      </div>

      {isLoading || !settingsData ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(400px,1fr)_360px]">
          <Skeleton className="h-[680px] w-full" />
          <Skeleton className="h-[600px] w-full" />
        </div>
      ) : (
        <PrintingConfigurator
          settings={settingsData}
          files={filesData?.data ?? []}
          bankAccounts={accountsData?.data ?? []}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
