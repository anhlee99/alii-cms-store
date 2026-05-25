"use client"

import { LayersIcon, Loader2Icon } from "lucide-react"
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
import {
  roomFormSchema,
  type RoomFormValues,
} from "@/app/(dashboard)/sales-points/rooms/schemas/room-schema"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { Branch } from "@/types/inventory"
import type { SalesRoomPayload } from "@/types/sales-points"

type RoomFormDialogProps = {
  open: boolean
  branches: Branch[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: SalesRoomPayload) => Promise<void>
}

function createDefaultValues(branches: Branch[]): RoomFormValues {
  return {
    name: "",
    branchId: branches[0]?.id ?? "",
    status: "active",
  }
}

export function RoomFormDialog({
  open,
  branches,
  onOpenChange,
  onSubmit,
}: RoomFormDialogProps) {
  const form = useForm<RoomFormValues>({
    resolver: zodFormResolver(roomFormSchema),
    defaultValues: createDefaultValues(branches),
  })
  const branchId = useWatch({ control: form.control, name: "branchId" })
  const status = useWatch({ control: form.control, name: "status" })

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(branches))
    }
  }, [branches, form, open])

  async function handleSubmit(values: RoomFormValues) {
    await onSubmit(values)
    form.reset(createDefaultValues(branches))
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo phòng/lầu</DialogTitle>
          <DialogDescription>
            Nhóm bàn theo khu vực phục vụ tại từng cửa hàng.
          </DialogDescription>
        </DialogHeader>

        <form
          id="room-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="room-name">Tên phòng/lầu</FieldLabel>
              <Input
                id="room-name"
                placeholder="Tầng trệt hoặc Lầu 1"
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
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
            <Field>
              <FieldLabel>Trạng thái</FieldLabel>
              <Select
                value={status}
                onValueChange={(value) =>
                  form.setValue("status", value as SalesRoomPayload["status"], {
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
                    <SelectItem value="inactive">Tạm ngưng</SelectItem>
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
          <Button type="submit" form="room-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <LayersIcon data-icon="inline-start" />
            )}
            Tạo phòng/lầu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
