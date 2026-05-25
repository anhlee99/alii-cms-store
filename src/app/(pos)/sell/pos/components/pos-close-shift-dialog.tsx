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
  posCloseShiftFormSchema,
  type PosCloseShiftFormValues,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { CloseSalesShiftPayload, SalesShift } from "@/types/sales-points"

type PosEmployee = {
  id: string
  name: string
  status: "active" | "inactive"
}

type PosCloseShiftDialogProps = {
  open: boolean
  shift: SalesShift
  employees: PosEmployee[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: CloseSalesShiftPayload) => Promise<void>
}

function createDefaultValues(
  shift: SalesShift,
  employees: PosEmployee[],
): PosCloseShiftFormValues {
  return {
    closingCash: shift.closingCash ?? shift.openingCash + shift.revenue,
    closingNote: shift.closingNote ?? "",
    closedByEmployeeId: shift.closedByEmployeeId ?? employees[0]?.id ?? "",
  }
}

export function PosCloseShiftDialog({
  open,
  shift,
  employees,
  onOpenChange,
  onSubmit,
}: PosCloseShiftDialogProps) {
  const form = useForm<PosCloseShiftFormValues>({
    resolver: zodFormResolver(posCloseShiftFormSchema),
    defaultValues: createDefaultValues(shift, employees),
  })
  const employeeId = useWatch({ control: form.control, name: "closedByEmployeeId" })
  const closingCash = useWatch({ control: form.control, name: "closingCash" })

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(shift, employees))
    }
  }, [employees, form, open, shift])

  const isSubmitting = form.formState.isSubmitting
  const revise = shift.status === "closed"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{revise ? "Sửa kết ca" : "Kết ca bán hàng"}</DialogTitle>
          <DialogDescription>
            Kiểm tiền tại quầy và ghi nhận nhân viên thực hiện trước khi đóng ca.
          </DialogDescription>
        </DialogHeader>
        <form
          id="pos-close-shift-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.closingCash}>
              <FieldLabel htmlFor="pos-closing-cash">Tiền cuối ca</FieldLabel>
              <MoneyInput
                id="pos-closing-cash"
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
              <FieldLabel htmlFor="pos-closing-note">Ghi chú cuối ca</FieldLabel>
              <Textarea
                id="pos-closing-note"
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
          <Button type="submit" form="pos-close-shift-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <LockIcon data-icon="inline-start" />
            )}
            {revise ? "Cập nhật kết ca" : "Kết ca"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
