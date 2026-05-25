"use client"

import { Loader2Icon, LogInIcon } from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { MoneyInput } from "@/components/shared/money-input"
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
import { Textarea } from "@/components/ui/textarea"
import {
  shiftCreateFormSchema,
  type ShiftCreateFormValues,
} from "@/app/(dashboard)/sales-points/shifts/schemas/shift-schema"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { EmployeeDto } from "@/types/employees"
import type { Branch } from "@/types/inventory"
import type { SalesShiftPayload } from "@/types/sales-points"

type CreateShiftDialogProps = {
  open: boolean
  branches: Branch[]
  employees: EmployeeDto[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: SalesShiftPayload) => Promise<void>
}

function createDefaultValues(
  branches: Branch[],
  employees: EmployeeDto[],
): ShiftCreateFormValues {
  return {
    branchId: branches[0]?.id ?? "",
    openingCash: 0,
    openingNote: "",
    openedByEmployeeId: employees[0]?.id ?? "",
  }
}

export function CreateShiftDialog({
  open,
  branches,
  employees,
  onOpenChange,
  onSubmit,
}: CreateShiftDialogProps) {
  const form = useForm<ShiftCreateFormValues>({
    resolver: zodFormResolver(shiftCreateFormSchema),
    defaultValues: createDefaultValues(branches, employees),
  })
  const branchId = useWatch({ control: form.control, name: "branchId" })
  const openingCash = useWatch({ control: form.control, name: "openingCash" })
  const employeeId = useWatch({ control: form.control, name: "openedByEmployeeId" })

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(branches, employees))
    }
  }, [branches, employees, form, open])

  async function handleSubmit(values: ShiftCreateFormValues) {
    await onSubmit(values)
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo ca làm</DialogTitle>
          <DialogDescription>
            Ca được mở ngay sau khi tạo và chuyển thẳng vào màn hình POS.
          </DialogDescription>
        </DialogHeader>
        <form
          id="create-shift-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.branchId}>
              <FieldLabel>Cửa hàng</FieldLabel>
              <Select
                value={branchId || undefined}
                onValueChange={(value) =>
                  form.setValue("branchId", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full" aria-invalid={!!form.formState.errors.branchId}>
                  <SelectValue placeholder="Chọn cửa hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.branchId]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.openingCash}>
              <FieldLabel htmlFor="opening-cash">Tiền đầu ca</FieldLabel>
              <MoneyInput
                id="opening-cash"
                value={openingCash}
                aria-invalid={!!form.formState.errors.openingCash}
                onValueChange={(value) =>
                  form.setValue("openingCash", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
              <FieldError errors={[form.formState.errors.openingCash]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="opening-note">Ghi chú đầu ca</FieldLabel>
              <Textarea
                id="opening-note"
                placeholder="Ghi nhận tiền lẻ hoặc bàn giao đầu ca"
                {...form.register("openingNote")}
              />
            </Field>
            <Field data-invalid={!!form.formState.errors.openedByEmployeeId}>
              <FieldLabel>Nhân viên mở ca</FieldLabel>
              <Select
                value={employeeId || undefined}
                onValueChange={(value) =>
                  form.setValue("openedByEmployeeId", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Chọn nhân viên" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {employees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.openedByEmployeeId]} />
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type="submit" form="create-shift-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <LogInIcon data-icon="inline-start" />
            )}
            Tạo và vào ca
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
