"use client"

import { Loader2Icon, SaveIcon, StoreIcon } from "lucide-react"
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
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { Branch, BranchPayload } from "@/types/inventory"
import {
  branchFormSchema,
  type BranchFormValues,
} from "@/app/(dashboard)/branches/schemas/branch-schema"

type BranchFormDialogProps = {
  open: boolean
  branch: Branch | null
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: BranchPayload) => Promise<void>
}

function createDefaultValues(branch: Branch | null): BranchFormValues {
  return {
    name: branch?.name ?? "",
    address: branch?.address ?? "",
    type: branch?.type ?? "store",
    status: branch?.status ?? "active",
  }
}

export function BranchFormDialog({
  open,
  branch,
  onOpenChange,
  onSubmit,
}: BranchFormDialogProps) {
  const form = useForm<BranchFormValues>({
    resolver: zodFormResolver(branchFormSchema),
    defaultValues: createDefaultValues(branch),
  })
  const type = useWatch({ control: form.control, name: "type" })
  const status = useWatch({ control: form.control, name: "status" })

  useEffect(() => {
    form.reset(createDefaultValues(branch))
  }, [branch, form, open])

  async function handleSubmit(values: BranchFormValues) {
    await onSubmit(values)
    form.reset(createDefaultValues(null))
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{branch ? "Chỉnh sửa cửa hàng/kho" : "Tạo cửa hàng/kho"}</DialogTitle>
          <DialogDescription>
            Dữ liệu này map với bảng branches trong thiết kế database.
          </DialogDescription>
        </DialogHeader>

        <form id="branch-form" className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="branch-name">Tên</FieldLabel>
              <Input
                id="branch-name"
                placeholder="Cửa hàng trung tâm"
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.address}>
              <FieldLabel htmlFor="branch-address">Địa chỉ</FieldLabel>
              <Input
                id="branch-address"
                placeholder="Số nhà, đường, quận/huyện"
                aria-invalid={!!form.formState.errors.address}
                {...form.register("address")}
              />
              <FieldError errors={[form.formState.errors.address]} />
            </Field>
            <Field>
              <FieldLabel>Loại</FieldLabel>
              <div className="flex gap-2">
                {[
                  { value: "store", label: "Cửa hàng" },
                  { value: "warehouse", label: "Kho" },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={type === option.value ? "default" : "outline"}
                    onClick={() =>
                      form.setValue("type", option.value as Branch["type"], {
                        shouldDirty: true,
                      })
                    }
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </Field>
            <Field>
              <FieldLabel>Trạng thái</FieldLabel>
              <div className="flex gap-2">
                {[
                  { value: "active", label: "Hoạt động" },
                  { value: "inactive", label: "Tạm ngưng" },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={status === option.value ? "default" : "outline"}
                    onClick={() =>
                      form.setValue("status", option.value as Branch["status"], {
                        shouldDirty: true,
                      })
                    }
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type="submit" form="branch-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : branch ? (
              <SaveIcon data-icon="inline-start" />
            ) : (
              <StoreIcon data-icon="inline-start" />
            )}
            {branch ? "Lưu thay đổi" : "Tạo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
