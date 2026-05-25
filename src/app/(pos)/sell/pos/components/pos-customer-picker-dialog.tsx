"use client"

import { PlusIcon, UserRoundIcon, UserRoundPlusIcon } from "lucide-react"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  posCustomerFormSchema,
  type PosCustomer,
  type PosCustomerFormValues,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { DateFilterPicker } from "@/components/shared/date-filter-picker"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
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

type PosCustomerPickerDialogProps = {
  open: boolean
  customers: PosCustomer[]
  selectedCustomer: PosCustomer | null
  onOpenChange: (open: boolean) => void
  onSelect: (customer: PosCustomer | null) => void
  onCreate: (payload: CustomerPayload) => Promise<PosCustomer>
}

const customerDefaultValues: PosCustomerFormValues = {
  name: "",
  phone: "",
  birthday: "",
  note: "",
}

export function PosCustomerPickerDialog({
  open,
  customers,
  selectedCustomer,
  onOpenChange,
  onSelect,
  onCreate,
}: PosCustomerPickerDialogProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const form = useForm<PosCustomerFormValues>({
    resolver: zodFormResolver(posCustomerFormSchema),
    defaultValues: customerDefaultValues,
  })
  const birthday = useWatch({ control: form.control, name: "birthday" })

  async function handleCreate(values: PosCustomerFormValues) {
    const customer = await onCreate(values)
    form.reset(customerDefaultValues)
    setCreateOpen(false)
    onSelect(customer)
    onOpenChange(false)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Chọn khách hàng</DialogTitle>
            <DialogDescription>
              Tìm theo tên hoặc số điện thoại, hoặc tạo nhanh khách hàng mới.
            </DialogDescription>
          </DialogHeader>
          <Command className="rounded-lg border">
            <CommandInput placeholder="Nhập tên hoặc số điện thoại..." />
            <CommandList>
              <CommandEmpty>Không tìm thấy khách hàng.</CommandEmpty>
              <CommandGroup heading="Khách hàng">
                <CommandItem
                  value="khach le walk in"
                  data-checked={!selectedCustomer}
                  onSelect={() => {
                    onSelect(null)
                    onOpenChange(false)
                  }}
                >
                  <UserRoundIcon />
                  Khách lẻ
                </CommandItem>
                {customers.map((customer) => (
                  <CommandItem
                    key={customer.id}
                    value={`${customer.name} ${customer.phone}`}
                    data-checked={selectedCustomer?.id === customer.id}
                    onSelect={() => {
                      onSelect(customer)
                      onOpenChange(false)
                    }}
                  >
                    <UserRoundIcon />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate">{customer.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {customer.phone}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <UserRoundPlusIcon data-icon="inline-start" />
              Thêm khách hàng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Thêm khách hàng nhanh</DialogTitle>
            <DialogDescription>
              Khách hàng mới sẽ được chọn ngay cho đơn hiện tại.
            </DialogDescription>
          </DialogHeader>
          <form
            id="pos-create-customer-form"
            className="flex flex-col gap-5"
            onSubmit={form.handleSubmit(handleCreate)}
          >
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.name}>
                <FieldLabel htmlFor="pos-customer-name">Tên khách hàng</FieldLabel>
                <Input
                  id="pos-customer-name"
                  placeholder="Nguyen Minh Anh"
                  aria-invalid={!!form.formState.errors.name}
                  {...form.register("name")}
                />
                <FieldError errors={[form.formState.errors.name]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.phone}>
                <FieldLabel htmlFor="pos-customer-phone">Số điện thoại</FieldLabel>
                <Input
                  id="pos-customer-phone"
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
                <FieldLabel htmlFor="pos-customer-note">Ghi chú</FieldLabel>
                <Textarea
                  id="pos-customer-note"
                  placeholder="Ghi chú thêm"
                  aria-invalid={!!form.formState.errors.note}
                  {...form.register("note")}
                />
                <FieldError errors={[form.formState.errors.note]} />
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button
              type="submit"
              form="pos-create-customer-form"
              disabled={form.formState.isSubmitting}
            >
              <PlusIcon data-icon="inline-start" />
              Tạo và chọn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
