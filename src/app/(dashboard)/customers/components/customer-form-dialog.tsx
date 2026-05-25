"use client"

import { SaveIcon, UserPlusIcon } from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  customerFormSchema,
  type CustomerFormValues,
} from "@/app/(dashboard)/customers/schemas/customer-schema"
import { DateFilterPicker } from "@/components/shared/date-filter-picker"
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
import { Textarea } from "@/components/ui/textarea"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { CustomerPayload } from "@/types/customers"

type CustomerFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: CustomerPayload) => Promise<void>
}

const defaultValues: CustomerFormValues = {
  name: "",
  phone: "",
  birthday: "",
  note: "",
}

export function CustomerFormDialog({
  open,
  onOpenChange,
  onSubmit,
}: CustomerFormDialogProps) {
  const form = useForm<CustomerFormValues>({
    resolver: zodFormResolver(customerFormSchema),
    defaultValues,
  })
  const birthday = useWatch({ control: form.control, name: "birthday" })

  useEffect(() => {
    if (!open) {
      form.reset(defaultValues)
    }
  }, [form, open])

  async function handleSubmit(values: CustomerFormValues) {
    await onSubmit(values)
    form.reset(defaultValues)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tạo khách hàng</DialogTitle>
          <DialogDescription>
            Thêm thông tin khách hàng để theo dõi đơn hàng và lịch sử sử dụng.
          </DialogDescription>
        </DialogHeader>

        <form
          id="customer-form"
          className="flex flex-col gap-5"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="customer-name">Tên khách hàng</FieldLabel>
              <Input
                id="customer-name"
                placeholder="Ví dụ: Nguyen Minh Anh"
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.phone}>
              <FieldLabel htmlFor="customer-phone">Số điện thoại</FieldLabel>
              <Input
                id="customer-phone"
                inputMode="tel"
                placeholder="090..."
                aria-invalid={!!form.formState.errors.phone}
                {...form.register("phone")}
              />
              <FieldError errors={[form.formState.errors.phone]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.birthday}>
              <FieldLabel>Ngày sinh</FieldLabel>
              <DateFilterPicker
                value={birthday}
                placeholder="Chọn ngày sinh"
                onChange={(value) =>
                  form.setValue("birthday", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
              <FieldError errors={[form.formState.errors.birthday]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.note}>
              <FieldLabel htmlFor="customer-note">Ghi chú</FieldLabel>
              <Textarea
                id="customer-note"
                placeholder="Ghi chú thêm về khách hàng"
                aria-invalid={!!form.formState.errors.note}
                {...form.register("note")}
              />
              <FieldError errors={[form.formState.errors.note]} />
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="customer-form"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <SaveIcon data-icon="inline-start" className="animate-pulse" />
            ) : (
              <UserPlusIcon data-icon="inline-start" />
            )}
            Lưu khách hàng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
