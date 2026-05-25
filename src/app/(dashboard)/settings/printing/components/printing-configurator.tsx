"use client"

import { ImageIcon, Loader2Icon, PrinterIcon, QrCodeIcon, SaveIcon, XIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { FileManagerDialog } from "@/app/(dashboard)/products/components/file-manager-dialog"
import {
  receiptPrintFormSchema,
  type ReceiptPrintFormValues,
} from "@/app/(dashboard)/settings/printing/schemas/printing-schema"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { FileAsset } from "@/types/files"
import type {
  BankAccount,
  ReceiptPrintSettings,
  ReceiptPrintSettingsPayload,
} from "@/types/settings"

type PrintingConfiguratorProps = {
  settings: ReceiptPrintSettings
  files: FileAsset[]
  bankAccounts: BankAccount[]
  onSubmit: (payload: ReceiptPrintSettingsPayload) => Promise<void>
}

function createDefaultValues(settings: ReceiptPrintSettings): ReceiptPrintFormValues {
  return {
    paperSize: settings.paperSize,
    copies: settings.copies,
    logoId: settings.logoId,
    storeName: settings.storeName,
    address: settings.address,
    phone: settings.phone,
    footerMessage: settings.footerMessage,
    showSku: settings.showSku,
    showQrPayment: settings.showQrPayment,
    showCashier: settings.showCashier,
    bankAccountId: settings.bankAccountId,
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

export function PrintingConfigurator({
  settings,
  files,
  bankAccounts,
  onSubmit,
}: PrintingConfiguratorProps) {
  const [fileDialogOpen, setFileDialogOpen] = useState(false)
  const form = useForm<ReceiptPrintFormValues>({
    resolver: zodFormResolver(receiptPrintFormSchema),
    defaultValues: createDefaultValues(settings),
  })
  const values = useWatch({ control: form.control })
  const logoId = values.logoId ?? ""
  const activeBankAccountId = values.bankAccountId ?? ""
  const selectedLogo = useMemo(
    () => files.find((file) => file.id === logoId) ?? settings.logo ?? null,
    [files, logoId, settings.logo],
  )
  const selectedBankAccount = bankAccounts.find(
    (account) => account.id === activeBankAccountId,
  )
  const availableAccounts = bankAccounts.filter(
    (account) =>
      account.status === "active" || account.id === settings.bankAccountId,
  )

  useEffect(() => {
    form.reset(createDefaultValues(settings))
  }, [form, settings])

  async function handleSubmit(formValues: ReceiptPrintFormValues) {
    await onSubmit(formValues)
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(400px,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Thiết lập hóa đơn</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              id="receipt-print-form"
              className="flex flex-col gap-5"
              onSubmit={form.handleSubmit(handleSubmit)}
            >
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Khổ in</FieldLabel>
                  <Input value="57mm" disabled />
                </Field>
                <Field>
                  <FieldLabel>Số bản in mỗi lần</FieldLabel>
                  <Select
                    value={String(values.copies ?? 1)}
                    onValueChange={(value) =>
                      form.setValue("copies", Number(value) as 1 | 2, {
                        shouldDirty: true,
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="1">1 bản (mặc định)</SelectItem>
                        <SelectItem value="2">2 bản</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>

              <Field>
                <FieldLabel>Logo hóa đơn</FieldLabel>
                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                    {selectedLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selectedLogo.fullUrl}
                        alt={selectedLogo.fileAlt}
                        className="size-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <span className="truncate text-sm text-muted-foreground">
                      {selectedLogo?.fileName ?? "Chưa chọn logo"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setFileDialogOpen(true)}
                      >
                        Chọn từ File Manager
                      </Button>
                      {selectedLogo ? (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() =>
                            form.setValue("logoId", "", { shouldDirty: true })
                          }
                        >
                          <XIcon data-icon="inline-start" />
                          Bỏ logo
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Field>

              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <Field data-invalid={!!form.formState.errors.storeName}>
                  <FieldLabel htmlFor="receipt-store-name">Tên cửa hàng</FieldLabel>
                  <Input
                    id="receipt-store-name"
                    aria-invalid={!!form.formState.errors.storeName}
                    {...form.register("storeName")}
                  />
                  <FieldError errors={[form.formState.errors.storeName]} />
                </Field>
                <Field data-invalid={!!form.formState.errors.phone}>
                  <FieldLabel htmlFor="receipt-phone">Số điện thoại</FieldLabel>
                  <Input
                    id="receipt-phone"
                    inputMode="tel"
                    aria-invalid={!!form.formState.errors.phone}
                    {...form.register("phone")}
                  />
                  <FieldError errors={[form.formState.errors.phone]} />
                </Field>
              </FieldGroup>

              <Field data-invalid={!!form.formState.errors.address}>
                <FieldLabel htmlFor="receipt-address">Địa chỉ</FieldLabel>
                <Input
                  id="receipt-address"
                  aria-invalid={!!form.formState.errors.address}
                  {...form.register("address")}
                />
                <FieldError errors={[form.formState.errors.address]} />
              </Field>

              <Field data-invalid={!!form.formState.errors.footerMessage}>
                <FieldLabel htmlFor="receipt-footer">Lời cảm ơn cuối hóa đơn</FieldLabel>
                <Textarea
                  id="receipt-footer"
                  aria-invalid={!!form.formState.errors.footerMessage}
                  {...form.register("footerMessage")}
                />
                <FieldError errors={[form.formState.errors.footerMessage]} />
              </Field>

              <Field>
                <FieldLabel>Thông tin hiển thị</FieldLabel>
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    { name: "showSku" as const, label: "Hiện SKU" },
                    { name: "showCashier" as const, label: "Hiện thu ngân" },
                    { name: "showQrPayment" as const, label: "QR thanh toán" },
                  ].map((option) => (
                    <label
                      key={option.name}
                      className="flex items-center gap-2 rounded-lg border p-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="size-4 accent-foreground"
                        checked={Boolean(values[option.name])}
                        onChange={(event) =>
                          form.setValue(option.name, event.target.checked, {
                            shouldDirty: true,
                          })
                        }
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </Field>

              <Field data-invalid={!!form.formState.errors.bankAccountId}>
                <FieldLabel>Tài khoản nhận QR</FieldLabel>
                <Select
                  disabled={!values.showQrPayment}
                  value={activeBankAccountId || undefined}
                  onValueChange={(value) =>
                    form.setValue("bankAccountId", value, { shouldDirty: true })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn tài khoản ngân hàng" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {availableAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.bankName} - {account.accountNumber}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError errors={[form.formState.errors.bankAccountId]} />
              </Field>

              <Button type="submit" className="self-end" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" />
                ) : (
                  <SaveIcon data-icon="inline-start" />
                )}
                Lưu cấu hình in
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PrinterIcon />
              Preview 57mm
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center bg-muted/30 p-6">
            <div className="flex w-[248px] flex-col gap-3 bg-background p-4 text-xs shadow-sm">
              <div className="flex flex-col items-center gap-2 text-center">
                {selectedLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedLogo.fullUrl}
                    alt={selectedLogo.fileAlt}
                    className="size-12 rounded object-cover"
                  />
                ) : null}
                <span className="text-sm font-semibold">
                  {values.storeName || "Tên cửa hàng"}
                </span>
                <span>{values.address || "Địa chỉ cửa hàng"}</span>
                <span>Hotline: {values.phone || "Số điện thoại"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span>HD000024</span>
                <span>25/05/2026 09:30</span>
              </div>
              {values.showCashier ? <div>Thu ngân: Nguyen Minh Anh</div> : null}
              <Separator />
              <div className="flex flex-col gap-2">
                <div>
                  <div className="flex justify-between">
                    <span>Trà đào cam sả x1</span>
                    <span>{formatCurrency(45000)}</span>
                  </div>
                  {values.showSku ? (
                    <span className="text-muted-foreground">SKU: TRA-DAO-001</span>
                  ) : null}
                </div>
                <div className="flex justify-between">
                  <span>Matcha latte x1</span>
                  <span>{formatCurrency(52000)}</span>
                </div>
              </div>
              <Separator />
              <div className="flex justify-between text-sm font-semibold">
                <span>Tổng cộng</span>
                <span>{formatCurrency(97000)}</span>
              </div>
              {values.showQrPayment ? (
                <div className="flex flex-col items-center gap-2 pt-2 text-center">
                  <div className="flex size-20 items-center justify-center rounded border">
                    <QrCodeIcon className="size-14" />
                  </div>
                  <span>
                    {selectedBankAccount
                      ? `${selectedBankAccount.bankName} - ${selectedBankAccount.accountNumber}`
                      : "Chọn tài khoản nhận QR"}
                  </span>
                </div>
              ) : null}
              <Separator />
              <p className="text-center">{values.footerMessage}</p>
              {values.copies === 2 ? (
                <p className="text-center text-muted-foreground">In 2 bản / lần</p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <FileManagerDialog
        key={logoId || "receipt-logo-empty"}
        open={fileDialogOpen}
        title="Chọn logo hóa đơn"
        uploadAccept="image/jpeg,image/png"
        selectableFileTypes={["image/*"]}
        selectedIds={logoId ? [logoId] : []}
        onOpenChange={setFileDialogOpen}
        onConfirm={(selectedFiles) =>
          form.setValue("logoId", selectedFiles[0]?.id ?? "", {
            shouldDirty: true,
          })
        }
      />
    </>
  )
}
