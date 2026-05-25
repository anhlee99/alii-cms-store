"use client"

import {
  BanknoteIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  Loader2Icon,
  QrCodeIcon,
} from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  posPaymentSchema,
  type PosBankAccount,
  type PosOrderDraft,
  type PosPaymentValues,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { MoneyInput } from "@/components/shared/money-input"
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"

type PosPaymentDialogProps = {
  open: boolean
  order: PosOrderDraft
  bankAccounts: PosBankAccount[]
  subtotal: number
  taxAmount: number
  totalAmount: number
  onOpenChange: (open: boolean) => void
  onConfirm: (values: PosPaymentValues) => Promise<void>
}

const defaultValues: PosPaymentValues = {
  paymentMethod: "cash",
  cashReceived: 0,
  bankAccountId: "",
  paymentCode: "",
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

export function PosPaymentDialog({
  open,
  order,
  bankAccounts,
  subtotal,
  taxAmount,
  totalAmount,
  onOpenChange,
  onConfirm,
}: PosPaymentDialogProps) {
  const form = useForm<PosPaymentValues>({
    resolver: zodFormResolver(posPaymentSchema),
    defaultValues,
  })
  const paymentMethod = useWatch({ control: form.control, name: "paymentMethod" })
  const cashReceived = useWatch({ control: form.control, name: "cashReceived" })
  const bankAccountId = useWatch({ control: form.control, name: "bankAccountId" })
  const paymentCode = useWatch({ control: form.control, name: "paymentCode" })

  useEffect(() => {
    if (open) {
      form.reset(defaultValues)
    }
  }, [form, open, order.id])

  async function handleSubmit(values: PosPaymentValues) {
    if (values.paymentMethod === "bank_transfer" && !values.paymentCode) {
      form.setError("paymentCode", {
        message: "Vui lòng tạo mã thanh toán trước khi xác nhận.",
      })
      return
    }

    await onConfirm(values)
  }

  const changeAmount = Math.max(0, cashReceived - totalAmount)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[94vh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Thanh toán đơn #{order.sequence}</DialogTitle>
          <DialogDescription>
            Kiểm tra đơn hàng và chọn phương thức thanh toán trước khi hoàn tất.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 overflow-auto">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead className="text-right">SL</TableHead>
                  <TableHead className="text-right">Đơn giá</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.productId}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.productName}</span>
                        <span className="text-xs text-muted-foreground">
                          {item.unitName} · VAT {item.vatRate}%
                        </span>
                        {item.note ? (
                          <span className="text-xs text-muted-foreground">
                            Ghi chú: {item.note}
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(item.unitPrice)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 grid gap-5 md:grid-cols-[0.8fr_1fr]">
            <div className="rounded-lg border bg-muted/20 p-4 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Giá bán đã gồm VAT</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">VAT</span>
                <span>{formatCurrency(taxAmount)}</span>
              </div>
              <div className="mt-3 flex justify-between border-t pt-3 text-base font-semibold">
                <span>Tổng cộng</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <form
              id="pos-payment-form"
              className="flex flex-col gap-4"
              onSubmit={form.handleSubmit(handleSubmit)}
            >
              <FieldGroup>
                <Field>
                  <FieldLabel>Phương thức thanh toán</FieldLabel>
                  <Select
                    value={paymentMethod}
                    onValueChange={(value) => {
                      form.setValue(
                        "paymentMethod",
                        value as PosPaymentValues["paymentMethod"],
                        { shouldDirty: true, shouldValidate: true },
                      )
                      form.setValue("paymentCode", "")
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Chọn phương thức" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="cash">
                          <BanknoteIcon />
                          Tiền mặt
                        </SelectItem>
                        <SelectItem value="bank_transfer">
                          <CreditCardIcon />
                          Chuyển khoản
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {paymentMethod === "cash" ? (
                  <Field>
                    <FieldLabel htmlFor="cash-received">
                      Tiền khách đưa (không bắt buộc)
                    </FieldLabel>
                    <MoneyInput
                      id="cash-received"
                      value={cashReceived}
                      onValueChange={(value) =>
                        form.setValue("cashReceived", value, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      Chỉ dùng để hỗ trợ tính tiền thừa. Tiền thừa:{" "}
                      <span className="font-medium text-foreground">
                        {formatCurrency(changeAmount)}
                      </span>
                    </p>
                  </Field>
                ) : (
                  <>
                    <Field data-invalid={!!form.formState.errors.bankAccountId}>
                      <FieldLabel>Tài khoản nhận tiền</FieldLabel>
                      <Select
                        value={bankAccountId || undefined}
                        onValueChange={(value) =>
                          form.setValue("bankAccountId", value, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn tài khoản ngân hàng" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {bankAccounts
                              .filter((account) => account.status === "active")
                              .map((account) => (
                                <SelectItem key={account.id} value={account.id}>
                                  {account.bankName} - {account.accountNumber}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldError errors={[form.formState.errors.bankAccountId]} />
                    </Field>
                    <Field data-invalid={!!form.formState.errors.paymentCode}>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!bankAccountId}
                        onClick={() =>
                          form.setValue(
                            "paymentCode",
                            `PAY-${order.sequence}-${Date.now().toString().slice(-6)}`,
                            { shouldDirty: true, shouldValidate: true },
                          )
                        }
                      >
                        <QrCodeIcon data-icon="inline-start" />
                        Tạo mã thanh toán
                      </Button>
                      {paymentCode ? (
                        <div className="rounded-lg border bg-muted/30 p-3 text-center">
                          <QrCodeIcon className="mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">
                            Mã thanh toán
                          </p>
                          <p className="font-medium">{paymentCode}</p>
                        </div>
                      ) : null}
                      <FieldError errors={[form.formState.errors.paymentCode]} />
                    </Field>
                  </>
                )}
              </FieldGroup>
            </form>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Quay lại
          </Button>
          <Button
            type="submit"
            form="pos-payment-form"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <CheckCircle2Icon data-icon="inline-start" />
            )}
            Xác nhận hoàn tất đơn
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
