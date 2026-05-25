"use client"

import {
  ChevronsUpDownIcon,
  Loader2Icon,
  PackagePlusIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoneyInput } from "@/components/shared/money-input"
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { normalizeError } from "@/lib/errors"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import { productsService } from "@/services/modules/products/products.service"
import { swrKeys } from "@/services/swr-keys"
import type { FileAsset } from "@/types/files"
import type { Branch, InventoryVoucherPayload, StockLedgerType } from "@/types/inventory"
import type { ProductDto, ProductVariantUnit } from "@/types/products"
import { FileManagerDialog } from "@/app/(dashboard)/products/components/file-manager-dialog"
import {
  inventoryVoucherSchema,
  type InventoryVoucherFormValues,
} from "@/app/(dashboard)/inventory/schemas/inventory-schema"

type InventoryVoucherFormProps = {
  open: boolean
  branches: Branch[]
  products: ProductDto[]
  files: FileAsset[]
  onOpenChange: (open: boolean) => void
}

const voucherTypeOptions: Array<{ value: StockLedgerType; label: string }> = [
  { value: "in", label: "Nhập" },
  { value: "out", label: "Xuất" },
  { value: "transfer", label: "Chuyển" },
  { value: "adjust", label: "Điều chỉnh" },
]

type ProductPickerProps = {
  products: ProductDto[]
  value: string
  onChange: (productId: string) => void
}

function ProductPicker({ products, value, onChange }: ProductPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const selectedProduct = products.find((product) => product.id === value)
  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filteredProducts = normalizedQuery
      ? products.filter((product) => {
          return (
            product.name.toLowerCase().includes(normalizedQuery) ||
            product.variant.skuCode.toLowerCase().includes(normalizedQuery)
          )
        })
      : products

    return filteredProducts.slice(0, 10)
  }, [products, query])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="min-w-0 truncate text-left">
            {selectedProduct
              ? `${selectedProduct.name} · ${selectedProduct.variant.skuCode}`
              : "Chọn sản phẩm"}
          </span>
          <ChevronsUpDownIcon data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Tìm theo tên hoặc SKU"
          />
          <CommandList>
            <CommandEmpty>Không tìm thấy sản phẩm.</CommandEmpty>
            <CommandGroup>
              {visibleProducts.map((product) => (
                <CommandItem
                  key={product.id}
                  value={`${product.name} ${product.variant.skuCode}`}
                  data-checked={product.id === value}
                  onSelect={() => {
                    onChange(product.id)
                    setOpen(false)
                    setQuery("")
                  }}
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{product.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {product.variant.skuCode}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function createDefaultValues(branches: Branch[]): InventoryVoucherFormValues {
  const firstBranch = branches[0]?.id ?? ""

  return {
    type: "in",
    branchId: firstBranch,
    targetBranchId: "",
    note: "",
    attachmentFileIds: [],
    lines: [
      {
        productId: "",
        variantId: "",
        unitId: "",
        quantity: 1,
        importPrice: 0,
      },
    ],
  }
}

function toPayload(values: InventoryVoucherFormValues): InventoryVoucherPayload {
  return {
    type: values.type,
    branchId: values.branchId,
    targetBranchId:
      values.type === "transfer" ? values.targetBranchId : undefined,
    note: values.note,
    attachmentFileIds: values.attachmentFileIds,
    lines: values.lines.map((line) => ({
      productId: line.productId,
      variantId: line.variantId,
      unitId: line.unitId,
      quantity: Number(line.quantity),
      importPrice: values.type === "in" ? Number(line.importPrice) : undefined,
    })),
  }
}

export function InventoryVoucherForm({
  open,
  branches,
  products,
  files,
  onOpenChange,
}: InventoryVoucherFormProps) {
  const { mutate } = useSWRConfig()
  const [fileManagerOpen, setFileManagerOpen] = useState(false)
  const [unitsByProductId, setUnitsByProductId] = useState<
    Record<string, ProductVariantUnit[]>
  >({})
  const [loadingUnitIndexes, setLoadingUnitIndexes] = useState<
    Record<number, boolean>
  >({})
  const form = useForm<InventoryVoucherFormValues>({
    resolver: zodFormResolver(inventoryVoucherSchema),
    defaultValues: createDefaultValues(branches),
  })
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lines",
  })
  const type = useWatch({ control: form.control, name: "type" })
  const lines = useWatch({ control: form.control, name: "lines" })
  const branchId = useWatch({ control: form.control, name: "branchId" })
  const targetBranchId = useWatch({ control: form.control, name: "targetBranchId" })
  const attachmentFileIds = useWatch({
    control: form.control,
    name: "attachmentFileIds",
  })
  const selectedAttachments = useMemo(
    () =>
      attachmentFileIds
        .map((id) => files.find((file) => file.id === id))
        .filter((file): file is FileAsset => Boolean(file)),
    [attachmentFileIds, files],
  )

  useEffect(() => {
    if (!branchId && branches[0]) {
      form.setValue("branchId", branches[0].id)
    }
  }, [branchId, branches, form])

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(branches))
    }
  }, [branches, form, open])

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setUnitsByProductId({})
      setLoadingUnitIndexes({})
    }

    onOpenChange(nextOpen)
  }

  async function handleProductChange(index: number, productId: string) {
    const product = products.find((item) => item.id === productId)

    form.setValue(`lines.${index}.productId`, productId, {
      shouldDirty: true,
      shouldValidate: true,
    })
    form.setValue(`lines.${index}.variantId`, product?.variant.id ?? "", {
      shouldDirty: true,
      shouldValidate: true,
    })
    form.setValue(`lines.${index}.unitId`, "", {
      shouldDirty: true,
      shouldValidate: true,
    })

    if (!product) {
      return
    }

    try {
      setLoadingUnitIndexes((current) => ({ ...current, [index]: true }))
      const { data: units } = await productsService.listProductUnits(productId)
      const baseUnit = units.find((unit) => unit.isBase) ?? units[0]

      setUnitsByProductId((current) => ({
        ...current,
        [productId]: units,
      }))
      form.setValue(`lines.${index}.unitId`, baseUnit?.id ?? "", {
        shouldDirty: true,
        shouldValidate: true,
      })
    } catch (error) {
      toast.error(normalizeError(error).message)
    } finally {
      setLoadingUnitIndexes((current) => ({ ...current, [index]: false }))
    }
  }

  async function handleSubmit(values: InventoryVoucherFormValues) {
    try {
      const payload = toPayload(values)
      await inventoryService.createVoucher(payload)
      await Promise.all([
        mutate(swrKeys.inventory.balances),
        mutate(swrKeys.inventory.ledgers()),
        mutate(swrKeys.inventory.vouchers),
        ...payload.lines.map((line) => mutate(swrKeys.inventory.ledgers(line.variantId))),
      ])
      toast.success("Đã tạo phiếu tồn kho.")
      form.reset(createDefaultValues(branches))
      handleDialogOpenChange(false)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-6xl">
          <DialogHeader>
            <DialogTitle>Tạo phiếu mới</DialogTitle>
            <DialogDescription>
              Chọn sản phẩm, đơn vị và file chứng từ từ File Manager để gửi kèm phiếu.
            </DialogDescription>
          </DialogHeader>

          <form
            id="inventory-voucher-form"
            className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto pr-1"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <div className="grid gap-4 rounded-lg border bg-muted/30 p-3 md:grid-cols-3">
              <Field>
                <FieldLabel>Loại phiếu</FieldLabel>
                <Select
                  value={type}
                  onValueChange={(value) =>
                    form.setValue("type", value as StockLedgerType, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn loại phiếu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {voucherTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field data-invalid={!!form.formState.errors.branchId}>
                <FieldLabel>{type === "transfer" ? "Kho xuất" : "Cửa hàng/kho"}</FieldLabel>
                <Select
                  value={branchId || undefined}
                  onValueChange={(value) =>
                    form.setValue("branchId", value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn cửa hàng/kho" />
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
              {type === "transfer" ? (
                <Field data-invalid={!!form.formState.errors.targetBranchId}>
                  <FieldLabel>Kho nhận</FieldLabel>
                  <Select
                    value={targetBranchId || undefined}
                    onValueChange={(value) =>
                      form.setValue("targetBranchId", value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Chọn kho nhận" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {branches
                          .filter((branch) => branch.id !== branchId)
                          .map((branch) => (
                            <SelectItem key={branch.id} value={branch.id}>
                              {branch.name}
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError errors={[form.formState.errors.targetBranchId]} />
                </Field>
              ) : null}
            </div>

            <Field>
              <FieldLabel htmlFor="voucher-note">Ghi chú</FieldLabel>
              <Textarea
                id="voucher-note"
                placeholder="Lý do nhập/xuất/chuyển/điều chỉnh"
                {...form.register("note")}
              />
            </Field>

            <FieldGroup>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-medium">Dòng sản phẩm</h3>
                  <p className="text-sm text-muted-foreground">
                    Mỗi dòng gồm sản phẩm, đơn vị và số lượng. Phiếu nhập có thêm giá nhập.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    append({
                      productId: "",
                      variantId: "",
                      unitId: "",
                      quantity: 1,
                      importPrice: 0,
                    })
                  }
                >
                  <PlusIcon data-icon="inline-start" />
                  Thêm dòng
                </Button>
              </div>
              <FieldError errors={[form.formState.errors.lines]} />

              {fields.map((field, index) => {
                const selectedProduct = products.find(
                  (product) => product.id === lines[index]?.productId,
                )
                const selectedUnits = selectedProduct
                  ? unitsByProductId[selectedProduct.id] ?? []
                  : []
                const unitsLoading = loadingUnitIndexes[index]

                return (
                  <div
                    key={field.id}
                    className="grid gap-3 rounded-lg border bg-muted/30 p-3 md:grid-cols-[1.2fr_0.7fr_0.8fr_0.8fr_0.8fr_auto]"
                  >
                    <Field>
                      <FieldLabel>Sản phẩm</FieldLabel>
                      <ProductPicker
                        products={products}
                        value={lines[index]?.productId ?? ""}
                        onChange={(value) => void handleProductChange(index, value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>SKU</FieldLabel>
                      <Input value={selectedProduct?.variant.skuCode ?? ""} readOnly />
                    </Field>
                    <Field>
                      <FieldLabel>Đơn vị</FieldLabel>
                      <Select
                        value={lines[index]?.unitId || undefined}
                        disabled={!selectedProduct || unitsLoading}
                        onValueChange={(value) =>
                          form.setValue(`lines.${index}.unitId`, value, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              unitsLoading ? "Đang tải đơn vị..." : "Chọn đơn vị"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {selectedUnits.map((unit) => (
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
                        step="0.0001"
                        {...form.register(`lines.${index}.quantity` as const)}
                      />
                    </Field>
                    {type === "in" ? (
                      <Field>
                        <FieldLabel>Giá nhập</FieldLabel>
                        <MoneyInput
                          value={lines[index]?.importPrice ?? 0}
                          onValueChange={(value) =>
                            form.setValue(`lines.${index}.importPrice`, value, {
                              shouldDirty: true,
                              shouldValidate: true,
                            })
                          }
                        />
                      </Field>
                    ) : null}
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                      >
                        <Trash2Icon />
                        <span className="sr-only">Xóa dòng</span>
                      </Button>
                    </div>
                  </div>
                )
              })}
            </FieldGroup>

            <Field>
              <FieldLabel>File đính kèm</FieldLabel>
              <div className="rounded-lg border bg-muted/30 p-3">
                {selectedAttachments.length ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedAttachments.map((file) => (
                      <Badge key={file.id} variant="outline">
                        {file.fileName}
                        <button
                          type="button"
                          aria-label={`Bỏ ${file.fileName}`}
                          onClick={() =>
                            form.setValue(
                              "attachmentFileIds",
                              attachmentFileIds.filter((id) => id !== file.id),
                              { shouldDirty: true },
                            )
                          }
                        >
                          <XIcon />
                        </button>
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    Chưa chọn file đính kèm.
                  </div>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3"
                  onClick={() => setFileManagerOpen(true)}
                >
                  Chọn file từ File Manager
                </Button>
              </div>
            </Field>
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleDialogOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" form="inventory-voucher-form" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              ) : (
                <PackagePlusIcon data-icon="inline-start" />
              )}
              Tạo phiếu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FileManagerDialog
        key={attachmentFileIds.join(",")}
        open={fileManagerOpen}
        title="Chọn file đính kèm"
        multiple
        uploadAccept="image/*,.pdf,.doc,.docx"
        selectableFileTypes={[
          "image/*",
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          ".pdf",
          ".doc",
          ".docx",
        ]}
        selectedIds={attachmentFileIds}
        onOpenChange={setFileManagerOpen}
        onConfirm={(selectedFiles) =>
          form.setValue(
            "attachmentFileIds",
            selectedFiles.map((file) => file.id),
            { shouldDirty: true },
          )
        }
      />
    </>
  )
}
