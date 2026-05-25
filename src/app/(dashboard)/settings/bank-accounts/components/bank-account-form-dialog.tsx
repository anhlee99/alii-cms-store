"use client"

import { LandmarkIcon, Loader2Icon, SaveIcon } from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { BankAccount, BankAccountPayload } from "@/types/settings"
import {
  bankAccountFormSchema,
  type BankAccountFormValues,
} from "@/app/(dashboard)/settings/bank-accounts/schemas/bank-account-schema"

type BankAccountFormDialogProps = {
  open: boolean
  account: BankAccount | null
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: BankAccountPayload) => Promise<void>
}

const bankOptions = [
  { value: "vietcombank", label: "Vietcombank" },
  { value: "techcombank", label: "Techcombank" },
  { value: "mbbank", label: "MB Bank" },
  { value: "acb", label: "ACB" },
  { value: "bidv", label: "BIDV" },
]

function createDefaultValues(account: BankAccount | null): BankAccountFormValues {
  return {
    bankCode: account?.bankCode ?? "",
    accountNumber: account?.accountNumber ?? "",
    accountOwner: account?.accountOwner ?? "",
    status: account?.status ?? "active",
  }
}

export function BankAccountFormDialog({
  open,
  account,
  onOpenChange,
  onSubmit,
}: BankAccountFormDialogProps) {
  const form = useForm<BankAccountFormValues>({
    resolver: zodFormResolver(bankAccountFormSchema),
    defaultValues: createDefaultValues(account),
  })
  const bankCode = useWatch({ control: form.control, name: "bankCode" })
  const status = useWatch({ control: form.control, name: "status" })

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(account))
    }
  }, [account, form, open])

  async function handleSubmit(values: BankAccountFormValues) {
    await onSubmit(values)
    form.reset(createDefaultValues(null))
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{account ? "Sửa tài khoản ngân hàng" : "Thêm tài khoản ngân hàng"}</DialogTitle>
          <DialogDescription>
            Tài khoản hoạt động có thể được dùng để hiển thị thanh toán QR trên hóa đơn.
          </DialogDescription>
        </DialogHeader>

        <form
          id="bank-account-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.bankCode}>
              <FieldLabel>Ngân hàng</FieldLabel>
              <Select
                value={bankCode || undefined}
                onValueChange={(value) =>
                  form.setValue("bankCode", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full" aria-invalid={!!form.formState.errors.bankCode}>
                  <SelectValue placeholder="Chọn ngân hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {bankOptions.map((bank) => (
                      <SelectItem key={bank.value} value={bank.value}>
                        {bank.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.bankCode]} />
            </Field>

            <Field data-invalid={!!form.formState.errors.accountNumber}>
              <FieldLabel htmlFor="bank-account-number">Số tài khoản</FieldLabel>
              <Input
                id="bank-account-number"
                inputMode="numeric"
                placeholder="1020304050"
                aria-invalid={!!form.formState.errors.accountNumber}
                {...form.register("accountNumber")}
              />
              <FieldError errors={[form.formState.errors.accountNumber]} />
            </Field>

            <Field data-invalid={!!form.formState.errors.accountOwner}>
              <FieldLabel htmlFor="bank-account-owner">Tên chủ tài khoản</FieldLabel>
              <Input
                id="bank-account-owner"
                placeholder="CONG TY ALII POS"
                aria-invalid={!!form.formState.errors.accountOwner}
                {...form.register("accountOwner")}
              />
              <FieldError errors={[form.formState.errors.accountOwner]} />
            </Field>

            <Field>
              <FieldLabel>Trạng thái</FieldLabel>
              <Select
                value={status}
                onValueChange={(value) =>
                  form.setValue("status", value as BankAccount["status"], {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="active">Hoạt động</SelectItem>
                    <SelectItem value="closed">Đóng</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type="submit" form="bank-account-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : account ? (
              <SaveIcon data-icon="inline-start" />
            ) : (
              <LandmarkIcon data-icon="inline-start" />
            )}
            {account ? "Lưu thay đổi" : "Thêm tài khoản"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
