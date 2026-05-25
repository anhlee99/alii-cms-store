"use client"

import { Loader2Icon, LockIcon } from "lucide-react"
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
  shiftCloseFormSchema,
  type ShiftCloseFormValues,
} from "@/app/(dashboard)/sales-points/shifts/schemas/shift-schema"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { EmployeeDto } from "@/types/employees"
import type { CloseSalesShiftPayload, SalesShift } from "@/types/sales-points"

type CloseShiftDialogProps = {
  open: boolean
  shift: SalesShift | null
  employees: EmployeeDto[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: CloseSalesShiftPayload) => Promise<void>
}

function createDefaultValues(
  shift: SalesShift | null,
  employees: EmployeeDto[],
): ShiftCloseFormValues {
  return {
    closingCash:
      shift?.closingCash ?? (shift ? shift.openingCash + shift.revenue : 0),
    closingNote: shift?.closingNote ?? "",
    closedByEmployeeId: shift?.closedByEmployeeId ?? employees[0]?.id ?? "",
  }
}

export function CloseShiftDialog({
  open,
  shift,
  employees,
  onOpenChange,
  onSubmit,
}: CloseShiftDialogProps) {
  const form = useForm<ShiftCloseFormValues>({
    resolver: zodFormResolver(shiftCloseFormSchema),
    defaultValues: createDefaultValues(shift, employees),
  })
  const employeeId = useWatch({ control: form.control, name: "closedByEmployeeId" })
  const closingCash = useWatch({ control: form.control, name: "closingCash" })

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(shift, employees))
    }
  }, [employees, form, open, shift])

  const revise = shift?.status === "closed"
  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{revise ? "Sửa thông tin kết ca" : "Kết ca làm"}</DialogTitle>
          <DialogDescription>
            {revise
              ? "Ca đã kết có thể cập nhật lại trong vòng 24 giờ."
              : "Nhập số tiền thực nhận và người thực hiện kết ca."}
          </DialogDescription>
        </DialogHeader>
        <form
          id="close-shift-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.closingCash}>
              <FieldLabel htmlFor="closing-cash">Tiền cuối ca</FieldLabel>
              <MoneyInput
                id="closing-cash"
                value={closingCash}
                aria-invalid={!!form.formState.errors.closingCash}
                onValueChange={(value) =>
                  form.setValue("closingCash", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
              <FieldError errors={[form.formState.errors.closingCash]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="closing-note">Ghi chú cuối ca</FieldLabel>
              <Textarea
                id="closing-note"
                placeholder="Ghi nhận chênh lệch hoặc bàn giao cuối ca"
                {...form.register("closingNote")}
              />
            </Field>
            <Field data-invalid={!!form.formState.errors.closedByEmployeeId}>
              <FieldLabel>Nhân viên kết ca</FieldLabel>
              <Select
                value={employeeId || undefined}
                onValueChange={(value) =>
                  form.setValue("closedByEmployeeId", value, {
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
              <FieldError errors={[form.formState.errors.closedByEmployeeId]} />
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type="submit" form="close-shift-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <LockIcon data-icon="inline-start" />
            )}
            {revise ? "Cập nhật kết ca" : "Xác nhận kết ca"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
