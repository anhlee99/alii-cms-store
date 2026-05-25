"use client"

import { FolderPlusIcon, Loader2Icon } from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  categoryFormSchema,
  type CategoryFormValues,
} from "@/app/(dashboard)/products/categories/schemas/category-schema"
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
import type { ProductCategory, ProductCategoryPayload } from "@/types/products"

type CategoryFormDialogProps = {
  open: boolean
  categories: ProductCategory[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: ProductCategoryPayload) => Promise<void>
}

const emptyValues: CategoryFormValues = {
  name: "",
  parentId: null,
  status: "active",
}

export function CategoryFormDialog({
  open,
  categories,
  onOpenChange,
  onSubmit,
}: CategoryFormDialogProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodFormResolver(categoryFormSchema),
    defaultValues: emptyValues,
  })
  const parentId = useWatch({ control: form.control, name: "parentId" })
  const status = useWatch({ control: form.control, name: "status" })

  useEffect(() => {
    if (open) {
      form.reset(emptyValues)
    }
  }, [form, open])

  async function handleSubmit(values: CategoryFormValues) {
    await onSubmit(values)
    form.reset(emptyValues)
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo mới danh mục</DialogTitle>
          <DialogDescription>
            Dùng danh mục để tổ chức sản phẩm và lọc nhanh trong bán hàng, tồn kho.
          </DialogDescription>
        </DialogHeader>

        <form
          id="category-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="category-name">Tên danh mục</FieldLabel>
              <Input
                id="category-name"
                placeholder="Ví dụ: Trà trái cây"
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field>
              <FieldLabel>Danh mục cha</FieldLabel>
              <Select
                value={parentId ?? "none"}
                onValueChange={(value) =>
                  form.setValue("parentId", value === "none" ? null : value, {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Không có danh mục cha" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">Không có danh mục cha</SelectItem>
                    {categories
                      .filter((category) => category.status === "active")
                      .map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Trạng thái</FieldLabel>
              <Select
                value={status}
                onValueChange={(value) =>
                  form.setValue("status", value as ProductCategory["status"], {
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
          <Button type="submit" form="category-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <FolderPlusIcon data-icon="inline-start" />
            )}
            Tạo danh mục
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
