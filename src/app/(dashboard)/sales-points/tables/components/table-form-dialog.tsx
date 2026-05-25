"use client"

import { Loader2Icon, Table2Icon } from "lucide-react"
import { useEffect, useMemo } from "react"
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
  tableFormSchema,
  type TableFormValues,
} from "@/app/(dashboard)/sales-points/tables/schemas/table-schema"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { Branch } from "@/types/inventory"
import type { SalesRoom, SalesTablePayload } from "@/types/sales-points"

type TableFormDialogProps = {
  open: boolean
  branches: Branch[]
  rooms: SalesRoom[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: SalesTablePayload) => Promise<void>
}

function createDefaultValues(branches: Branch[], rooms: SalesRoom[]): TableFormValues {
  const branchId = branches[0]?.id ?? ""
  const roomId = rooms.find((room) => room.branchId === branchId)?.id ?? ""

  return {
    name: "",
    branchId,
    roomId,
    status: "active",
  }
}

export function TableFormDialog({
  open,
  branches,
  rooms,
  onOpenChange,
  onSubmit,
}: TableFormDialogProps) {
  const form = useForm<TableFormValues>({
    resolver: zodFormResolver(tableFormSchema),
    defaultValues: createDefaultValues(branches, rooms),
  })
  const branchId = useWatch({ control: form.control, name: "branchId" })
  const roomId = useWatch({ control: form.control, name: "roomId" })
  const status = useWatch({ control: form.control, name: "status" })
  const filteredRooms = useMemo(
    () =>
      rooms.filter(
        (room) => room.branchId === branchId && room.status === "active",
      ),
    [branchId, rooms],
  )

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(branches, rooms))
    }
  }, [branches, form, open, rooms])

  async function handleSubmit(values: TableFormValues) {
    await onSubmit(values)
    form.reset(createDefaultValues(branches, rooms))
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo bàn</DialogTitle>
          <DialogDescription>
            Bàn chỉ được gán vào phòng/lầu hoạt động thuộc cửa hàng đã chọn.
          </DialogDescription>
        </DialogHeader>

        <form
          id="sales-table-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="sales-table-name">Tên bàn</FieldLabel>
              <Input
                id="sales-table-name"
                placeholder="Bàn 01"
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.branchId}>
              <FieldLabel>Cửa hàng</FieldLabel>
              <Select
                value={branchId || undefined}
                onValueChange={(value) => {
                  const nextRoomId =
                    rooms.find(
                      (room) => room.branchId === value && room.status === "active",
                    )?.id ?? ""
                  form.setValue("branchId", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                  form.setValue("roomId", nextRoomId, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }}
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
            <Field data-invalid={!!form.formState.errors.roomId}>
              <FieldLabel>Phòng/lầu</FieldLabel>
              <Select
                disabled={!filteredRooms.length}
                value={roomId || undefined}
                onValueChange={(value) =>
                  form.setValue("roomId", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full" aria-invalid={!!form.formState.errors.roomId}>
                  <SelectValue
                    placeholder={
                      filteredRooms.length
                        ? "Chọn phòng/lầu"
                        : "Chưa có phòng/lầu hoạt động"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {filteredRooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.roomId]} />
            </Field>
            <Field>
              <FieldLabel>Trạng thái</FieldLabel>
              <Select
                value={status}
                onValueChange={(value) =>
                  form.setValue("status", value as SalesTablePayload["status"], {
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
          <Button type="submit" form="sales-table-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <Table2Icon data-icon="inline-start" />
            )}
            Tạo bàn
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
