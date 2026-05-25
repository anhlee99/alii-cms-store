"use client"

import {
  ImageIcon,
  Loader2Icon,
  PackagePlusIcon,
  PlusIcon,
  SaveIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"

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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type { FileAsset } from "@/types/files"
import type { ProductDto, ProductPayload, ProductStatus } from "@/types/products"
import { FileManagerDialog } from "@/app/(dashboard)/products/components/file-manager-dialog"
import {
  productFormSchema,
  type ProductFormValues,
} from "@/app/(dashboard)/products/schemas/product-schema"

type ProductFormDialogProps = {
  open: boolean
  product: ProductDto | null
  products: ProductDto[]
  files: FileAsset[]
  categories: Array<{ id: string; name: string }>
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: ProductPayload) => Promise<void>
}

const statusOptions: Array<{ value: ProductStatus; label: string }> = [
  { value: "active", label: "Đang bán" },
  { value: "draft", label: "Bản nháp" },
  { value: "inactive", label: "Ngừng bán" },
]

function createDefaultValues(product: ProductDto | null): ProductFormValues {
  const baseUnit = product?.variant.units.find((unit) => unit.isBase)

  return {
    name: product?.name ?? "",
    vatRate: product?.vatRate ?? 10,
    skuCode: product?.variant.skuCode ?? "",
    barcode: product?.variant.barcode ?? "",
    categoryIds: product?.categoryIds ?? [],
    thumbId: product?.thumbId ?? "",
    galleryIds: product?.galleryIds ?? [],
    shortDescription: product?.shortDescription ?? "",
    longDescription: product?.longDescription ?? "",
    macCost: product?.variant.macCost ?? 0,
    status: product?.status ?? "active",
    units: product?.variant.units.length
      ? product.variant.units.map((unit) => ({
          unitName: unit.unitName,
          isBase: unit.isBase,
          convertRate: unit.convertRate,
          retailPrice: unit.retailPrice,
        }))
      : [
          {
            unitName: "Phần",
            isBase: true,
            convertRate: 1,
            retailPrice: baseUnit?.retailPrice ?? 0,
          },
        ],
    ingredients:
      product?.variant.ingredients.map((ingredient) => ({
        ingredientProductId: ingredient.ingredientProductId,
        variantUnitId: ingredient.variantUnitId,
        quantity: ingredient.quantity,
      })) ?? [],
  }
}

function toPayload(values: ProductFormValues): ProductPayload {
  const baseUnit = values.units.find((unit) => unit.isBase) ?? values.units[0]

  return {
    name: values.name,
    vatRate: Number(values.vatRate),
    thumbId: values.thumbId,
    galleryIds: values.galleryIds,
    shortDescription: values.shortDescription,
    longDescription: values.longDescription,
    categoryIds: values.categoryIds,
    status: values.status,
    variant: {
      name: "Biến thể mặc định",
      skuCode: values.skuCode,
      thumbId: values.thumbId,
      galleryIds: values.galleryIds,
      barcode: values.barcode,
      retailPrice: Number(baseUnit?.retailPrice ?? 0),
      macCost: Number(values.macCost),
      units: values.units.map((unit) => ({
        unitName: unit.unitName,
        isBase: unit.isBase,
        convertRate: Number(unit.convertRate),
        retailPrice: Number(unit.retailPrice),
      })),
      ingredients: values.ingredients.map((ingredient) => ({
        ingredientProductId: ingredient.ingredientProductId,
        variantUnitId: ingredient.variantUnitId,
        quantity: Number(ingredient.quantity),
      })),
    },
  }
}

export function ProductFormDialog({
  open,
  product,
  products,
  files,
  categories,
  onOpenChange,
  onSubmit,
}: ProductFormDialogProps) {
  const [filePickerMode, setFilePickerMode] = useState<"thumb" | "gallery" | null>(
    null,
  )
  const form = useForm<ProductFormValues>({
    resolver: zodFormResolver(productFormSchema),
    defaultValues: createDefaultValues(product),
  })
  const {
    fields: unitFields,
    append: appendUnit,
    remove: removeUnit,
  } = useFieldArray({
    control: form.control,
    name: "units",
  })
  const {
    fields: ingredientFields,
    append: appendIngredient,
    remove: removeIngredient,
  } = useFieldArray({
    control: form.control,
    name: "ingredients",
  })
  const thumbId = useWatch({ control: form.control, name: "thumbId" })
  const galleryIds = useWatch({ control: form.control, name: "galleryIds" })
  const status = useWatch({ control: form.control, name: "status" })
  const categoryIds = useWatch({ control: form.control, name: "categoryIds" })
  const units = useWatch({ control: form.control, name: "units" })
  const ingredients = useWatch({ control: form.control, name: "ingredients" })
  const macCost = useWatch({ control: form.control, name: "macCost" })

  useEffect(() => {
    form.reset(createDefaultValues(product))
  }, [form, product, open])

  const ingredientProductOptions = useMemo(
    () => products.filter((item) => item.id !== product?.id),
    [product?.id, products],
  )
  const selectedThumb = useMemo(
    () => files.find((file) => file.id === thumbId) ?? null,
    [files, thumbId],
  )
  const selectedGallery = useMemo(
    () =>
      galleryIds
        .map((id) => files.find((file) => file.id === id))
        .filter((file): file is FileAsset => Boolean(file)),
    [files, galleryIds],
  )

  async function handleSubmit(values: ProductFormValues) {
    await onSubmit(toPayload(values))
    form.reset(createDefaultValues(null))
  }

  function handleFileConfirm(selectedFiles: FileAsset[]) {
    if (filePickerMode === "thumb") {
      form.setValue("thumbId", selectedFiles[0]?.id ?? "", {
        shouldDirty: true,
        shouldValidate: true,
      })
    }

    if (filePickerMode === "gallery") {
      form.setValue(
        "galleryIds",
        selectedFiles.map((file) => file.id),
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      )
    }
  }

  function toggleCategory(categoryId: string) {
    form.setValue(
      "categoryIds",
      categoryIds.includes(categoryId)
        ? categoryIds.filter((id) => id !== categoryId)
        : [...categoryIds, categoryId],
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    )
  }

  function markBaseUnit(index: number) {
    units.forEach((_, unitIndex) => {
      form.setValue(`units.${unitIndex}.isBase`, unitIndex === index, {
        shouldDirty: true,
        shouldValidate: true,
      })
    })
    form.setValue(`units.${index}.convertRate`, 1, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  function appendIngredientRow() {
    const firstProduct = ingredientProductOptions[0]
    const firstUnit = firstProduct?.variant.units.find((unit) => unit.isBase)

    appendIngredient({
      ingredientProductId: firstProduct?.id ?? "",
      variantUnitId: firstUnit?.id ?? "",
      quantity: 1,
    })
  }

  function handleIngredientProductChange(index: number, productId: string) {
    const selectedProduct = ingredientProductOptions.find((item) => item.id === productId)
    const baseUnit = selectedProduct?.variant.units.find((unit) => unit.isBase)

    form.setValue(`ingredients.${index}.ingredientProductId`, productId, {
      shouldDirty: true,
      shouldValidate: true,
    })
    form.setValue(`ingredients.${index}.variantUnitId`, baseUnit?.id ?? "", {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  const isSubmitting = form.formState.isSubmitting
  const dialogTitle = product ? "Chỉnh sửa sản phẩm" : "Tạo sản phẩm"

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-6xl">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              Quản lý thông tin, file ảnh, danh mục, đơn vị bán và công thức thành phần.
            </DialogDescription>
          </DialogHeader>

          <form
            id="product-form"
            className="grid min-h-0 flex-1 gap-5 overflow-auto pr-1 lg:grid-cols-[1.1fr_0.9fr]"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <FieldGroup>
              <div className="rounded-lg border p-4">
                <FieldGroup>
                  <Field data-invalid={!!form.formState.errors.name}>
                    <FieldLabel htmlFor="product-name">Tên sản phẩm</FieldLabel>
                    <Input
                      id="product-name"
                      placeholder="Ví dụ: Trà đào cam sả"
                      aria-invalid={!!form.formState.errors.name}
                      {...form.register("name")}
                    />
                    <FieldError errors={[form.formState.errors.name]} />
                  </Field>

                  <div className="grid gap-4 md:grid-cols-4">
                    <Field data-invalid={!!form.formState.errors.skuCode}>
                      <FieldLabel htmlFor="sku-code">SKU</FieldLabel>
                      <Input
                        id="sku-code"
                        placeholder="TRA-DAO-001"
                        aria-invalid={!!form.formState.errors.skuCode}
                        {...form.register("skuCode")}
                      />
                      <FieldError errors={[form.formState.errors.skuCode]} />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="barcode">Barcode</FieldLabel>
                      <Input
                        id="barcode"
                        placeholder="893..."
                        inputMode="numeric"
                        {...form.register("barcode")}
                      />
                    </Field>
                    <Field data-invalid={!!form.formState.errors.macCost}>
                      <FieldLabel htmlFor="mac-cost">Giá vốn</FieldLabel>
                      <MoneyInput
                        id="mac-cost"
                        value={macCost}
                        aria-invalid={!!form.formState.errors.macCost}
                        onValueChange={(value) =>
                          form.setValue("macCost", value, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      />
                      <FieldError errors={[form.formState.errors.macCost]} />
                    </Field>
                    <Field data-invalid={!!form.formState.errors.vatRate}>
                      <FieldLabel htmlFor="vat-rate">VAT (%)</FieldLabel>
                      <Input
                        id="vat-rate"
                        type="number"
                        min={0}
                        max={100}
                        placeholder="10"
                        aria-invalid={!!form.formState.errors.vatRate}
                        {...form.register("vatRate")}
                      />
                      <FieldError errors={[form.formState.errors.vatRate]} />
                    </Field>
                  </div>

                  <Field data-invalid={!!form.formState.errors.categoryIds}>
                    <FieldLabel>Danh mục</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((category) => (
                        <Button
                          key={category.id}
                          type="button"
                          variant={
                            categoryIds.includes(category.id) ? "default" : "outline"
                          }
                          onClick={() => toggleCategory(category.id)}
                        >
                          {category.name}
                        </Button>
                      ))}
                    </div>
                    <FieldError errors={[form.formState.errors.categoryIds]} />
                  </Field>

                  <Field>
                    <FieldLabel>Trạng thái</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {statusOptions.map((option) => (
                        <Button
                          key={option.value}
                          type="button"
                          variant={status === option.value ? "default" : "outline"}
                          onClick={() =>
                            form.setValue("status", option.value, {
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
              </div>

              <div className="rounded-lg border p-4">
                <FieldGroup>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-medium">Đơn vị bán</h3>
                      <p className="text-sm text-muted-foreground">
                        Cần đúng 1 đơn vị chuẩn, mỗi đơn vị có giá bán riêng.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        appendUnit({
                          unitName: "",
                          isBase: false,
                          convertRate: 1,
                          retailPrice: 0,
                        })
                      }
                    >
                      <PlusIcon data-icon="inline-start" />
                      Thêm đơn vị
                    </Button>
                  </div>

                  <FieldError errors={[form.formState.errors.units]} />

                  {unitFields.map((field, index) => {
                    const isBase = units[index]?.isBase

                    return (
                      <div
                        key={field.id}
                        className="grid gap-3 rounded-lg border bg-muted/30 p-3 md:grid-cols-[1fr_0.8fr_1fr_auto]"
                      >
                        <Field>
                          <FieldLabel htmlFor={`unit-name-${field.id}`}>
                            Tên đơn vị
                          </FieldLabel>
                          <Input
                            id={`unit-name-${field.id}`}
                            placeholder="Ly, chai, phần..."
                            {...form.register(`units.${index}.unitName` as const)}
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor={`unit-rate-${field.id}`}>
                            Quy đổi
                          </FieldLabel>
                          <Input
                            id={`unit-rate-${field.id}`}
                            type="number"
                            min={0.0001}
                            step="0.0001"
                            disabled={isBase}
                            {...form.register(`units.${index}.convertRate` as const)}
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor={`unit-price-${field.id}`}>
                            Giá bán (đã gồm VAT)
                          </FieldLabel>
                          <MoneyInput
                            id={`unit-price-${field.id}`}
                            value={units[index]?.retailPrice ?? 0}
                            onValueChange={(value) =>
                              form.setValue(`units.${index}.retailPrice`, value, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            }
                          />
                        </Field>
                        <div className="flex items-end gap-2">
                          <Button
                            type="button"
                            variant={isBase ? "default" : "outline"}
                            onClick={() => markBaseUnit(index)}
                          >
                            <StarIcon data-icon="inline-start" />
                            Chuẩn
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={unitFields.length === 1}
                            onClick={() => removeUnit(index)}
                          >
                            <Trash2Icon />
                            <span className="sr-only">Xóa đơn vị</span>
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </FieldGroup>
              </div>

              <div className="rounded-lg border p-4">
                <FieldGroup>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-medium">Thành phần công thức</h3>
                      <p className="text-sm text-muted-foreground">
                        Thành phần là sản phẩm khác, kèm đơn vị và số lượng.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={appendIngredientRow}
                      disabled={!ingredientProductOptions.length}
                    >
                      <PlusIcon data-icon="inline-start" />
                      Thêm thành phần
                    </Button>
                  </div>

                  {ingredientFields.length ? (
                    ingredientFields.map((field, index) => {
                      const selectedProduct = ingredientProductOptions.find(
                        (item) => item.id === ingredients[index]?.ingredientProductId,
                      )

                      return (
                        <div
                          key={field.id}
                          className="grid gap-3 rounded-lg border bg-muted/30 p-3 md:grid-cols-[1.2fr_0.9fr_0.6fr_auto]"
                        >
                          <Field>
                            <FieldLabel>Sản phẩm</FieldLabel>
                            <Select
                              value={ingredients[index]?.ingredientProductId}
                              onValueChange={(value) =>
                                handleIngredientProductChange(index, value)
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Chọn sản phẩm" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {ingredientProductOptions.map((item) => (
                                    <SelectItem key={item.id} value={item.id}>
                                      {item.name}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </Field>
                          <Field>
                            <FieldLabel>Đơn vị</FieldLabel>
                            <Select
                              value={ingredients[index]?.variantUnitId}
                              onValueChange={(value) =>
                                form.setValue(
                                  `ingredients.${index}.variantUnitId`,
                                  value,
                                  {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                  },
                                )
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Đơn vị" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {selectedProduct?.variant.units.map((unit) => (
                                    <SelectItem key={unit.id} value={unit.id}>
                                      {unit.unitName}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </Field>
                          <Field>
                            <FieldLabel>Số lượng</FieldLabel>
                            <Input
                              type="number"
                              min={0.0001}
                              step="0.0001"
                              {...form.register(
                                `ingredients.${index}.quantity` as const,
                              )}
                            />
                          </Field>
                          <div className="flex items-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => removeIngredient(index)}
                            >
                              <Trash2Icon />
                              <span className="sr-only">Xóa thành phần</span>
                            </Button>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                      Chưa có thành phần. Để trống nếu sản phẩm bán độc lập.
                    </div>
                  )}
                </FieldGroup>
              </div>

              <div className="rounded-lg border p-4">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="short-description">Mô tả ngắn</FieldLabel>
                    <Textarea
                      id="short-description"
                      placeholder="Mô tả ngắn hiển thị ở danh sách/bán hàng"
                      {...form.register("shortDescription")}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="long-description">Mô tả dài</FieldLabel>
                    <Textarea
                      id="long-description"
                      placeholder="Ghi chú chi tiết sản phẩm"
                      {...form.register("longDescription")}
                    />
                  </Field>
                </FieldGroup>
              </div>
            </FieldGroup>

            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.thumbId}>
                <FieldLabel>Ảnh đại diện</FieldLabel>
                <div className="rounded-lg border bg-muted/30 p-3">
                  {selectedThumb ? (
                    <div className="relative flex gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedThumb.fullUrl}
                        alt={selectedThumb.fileAlt}
                        className="size-20 rounded-md object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1 pr-8">
                        <span className="truncate font-medium">
                          {selectedThumb.fileName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          File đã chọn từ File Manager
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute right-0 top-0"
                        onClick={() =>
                          form.setValue("thumbId", "", {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      >
                        <XIcon />
                        <span className="sr-only">Bỏ ảnh đại diện</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <ImageIcon />
                      <span>Chưa chọn ảnh đại diện.</span>
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 w-full"
                    onClick={() => setFilePickerMode("thumb")}
                  >
                    Chọn từ File Manager
                  </Button>
                </div>
                <FieldError errors={[form.formState.errors.thumbId]} />
              </Field>

              <Field>
                <FieldLabel>Gallery</FieldLabel>
                <div className="rounded-lg border bg-muted/30 p-3">
                  {selectedGallery.length ? (
                    <div className="grid grid-cols-3 gap-2">
                      {selectedGallery.map((file) => (
                        <div
                          key={file.id}
                          className="relative overflow-hidden rounded-md"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={file.fullUrl}
                            alt={file.fileAlt}
                            className="aspect-square w-full object-cover"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="absolute right-1 top-1 bg-background/80"
                            onClick={() =>
                              form.setValue(
                                "galleryIds",
                                galleryIds.filter((id) => id !== file.id),
                                { shouldDirty: true },
                              )
                            }
                          >
                            <XIcon />
                            <span className="sr-only">Bỏ {file.fileName}</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <ImageIcon />
                      <span>Chưa chọn gallery.</span>
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 w-full"
                    onClick={() => setFilePickerMode("gallery")}
                  >
                    Chọn gallery
                  </Button>
                </div>
              </Field>
            </FieldGroup>
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" form="product-form" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              ) : product ? (
                <SaveIcon data-icon="inline-start" />
              ) : (
                <PackagePlusIcon data-icon="inline-start" />
              )}
              {product ? "Lưu thay đổi" : "Tạo sản phẩm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FileManagerDialog
        key={`${filePickerMode}-${filePickerMode === "gallery" ? galleryIds.join(",") : thumbId}`}
        open={filePickerMode !== null}
        title={filePickerMode === "gallery" ? "Chọn gallery" : "Chọn ảnh đại diện"}
        multiple={filePickerMode === "gallery"}
        uploadAccept="image/*"
        selectableFileTypes={["image/*"]}
        selectedIds={filePickerMode === "gallery" ? galleryIds : thumbId ? [thumbId] : []}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setFilePickerMode(null)
          }
        }}
        onConfirm={handleFileConfirm}
      />
    </>
  )
}
