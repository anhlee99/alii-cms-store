"use client"

import {
  CheckIcon,
  ChevronsUpDownIcon,
  GripVerticalIcon,
  Loader2Icon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import { cn } from "@/lib/utils"
import type { Branch } from "@/types/inventory"
import type { ProductDto, ProductVariantUnit } from "@/types/products"
import type { TableMenu, TableMenuPayload } from "@/types/settings"
import {
  tableMenuFormSchema,
  type TableMenuFormValues,
} from "@/app/(dashboard)/settings/table-menus/schemas/table-menu-schema"

type TableMenuFormDialogProps = {
  open: boolean
  menu: TableMenu | null
  branches: Branch[]
  products: ProductDto[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: TableMenuPayload) => Promise<void>
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

function createDefaultValues(menu: TableMenu | null): TableMenuFormValues {
  return {
    name: menu?.name ?? "",
    branchIds: menu?.branchIds ?? [],
    items:
      menu?.items.map((item, index) => ({
        ...item,
        position: index + 1,
      })) ?? [],
  }
}

function toPayload(values: TableMenuFormValues): TableMenuPayload {
  return {
    name: values.name,
    branchIds: values.branchIds,
    items: values.items.map((item, index) => ({
      productId: item.productId,
      unitId: item.unitId,
      salePrice: item.salePrice,
      position: index + 1,
    })),
  }
}

type BranchPickerProps = {
  branches: Branch[]
  value: string[]
  onChange: (ids: string[]) => void
}

function BranchPicker({ branches, value, onChange }: BranchPickerProps) {
  const [open, setOpen] = useState(false)
  const selectedBranches = branches.filter((branch) => value.includes(branch.id))

  function toggleBranch(id: string) {
    onChange(
      value.includes(id) ? value.filter((branchId) => branchId !== id) : [...value, id],
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="w-full justify-between">
          <span className="truncate">
            {selectedBranches.length
              ? selectedBranches.map((branch) => branch.name).join(", ")
              : "Chọn cửa hàng/kho áp dụng"}
          </span>
          <ChevronsUpDownIcon data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command>
          <CommandInput placeholder="Tìm cửa hàng/kho" />
          <CommandList>
            <CommandEmpty>Không tìm thấy cửa hàng/kho.</CommandEmpty>
            <CommandGroup>
              {branches.map((branch) => {
                const selected = value.includes(branch.id)

                return (
                  <CommandItem
                    key={branch.id}
                    value={`${branch.name} ${branch.address}`}
                    onSelect={() => toggleBranch(branch.id)}
                  >
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded border",
                        selected && "bg-primary text-primary-foreground",
                      )}
                    >
                      {selected ? <CheckIcon /> : null}
                    </span>
                    <span className="truncate">{branch.name}</span>
                    <Badge variant="outline" className="ml-auto">
                      {branch.type === "store" ? "Cửa hàng" : "Kho"}
                    </Badge>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

type ProductUnitOption = {
  product: ProductDto
  unit: ProductVariantUnit
}

function MenuItemPicker({
  products,
  selectedItems,
  onAdd,
}: {
  products: ProductDto[]
  selectedItems: TableMenuFormValues["items"]
  onAdd: (option: ProductUnitOption) => void
}) {
  const [open, setOpen] = useState(false)
  const options = useMemo(
    () =>
      products.flatMap((product) =>
        product.variant.units.map((unit) => ({ product, unit })),
      ),
    [products],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline">
          <PlusIcon data-icon="inline-start" />
          Thêm món
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[440px] p-0" align="end">
        <Command>
          <CommandInput placeholder="Tìm tên món hoặc SKU" />
          <CommandList className="max-h-72">
            <CommandEmpty>Không tìm thấy món.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const selected = selectedItems.some(
                  (item) =>
                    item.productId === option.product.id &&
                    item.unitId === option.unit.id,
                )

                return (
                  <CommandItem
                    key={`${option.product.id}-${option.unit.id}`}
                    value={`${option.product.name} ${option.product.variant.skuCode} ${option.unit.unitName}`}
                    disabled={selected}
                    onSelect={() => {
                      onAdd(option)
                      setOpen(false)
                    }}
                  >
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">
                        {option.product.name} - {option.unit.unitName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {option.product.variant.skuCode} · {formatCurrency(option.unit.retailPrice)}
                      </span>
                    </div>
                    {selected ? <Badge variant="secondary">Đã thêm</Badge> : null}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export function TableMenuFormDialog({
  open,
  menu,
  branches,
  products,
  onOpenChange,
  onSubmit,
}: TableMenuFormDialogProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const form = useForm<TableMenuFormValues>({
    resolver: zodFormResolver(tableMenuFormSchema),
    defaultValues: createDefaultValues(menu),
  })
  const branchIds = useWatch({ control: form.control, name: "branchIds" })
  const items = useWatch({ control: form.control, name: "items" }) ?? []

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(menu))
    }
  }, [form, menu, open])

  function setItems(nextItems: TableMenuFormValues["items"]) {
    form.setValue(
      "items",
      nextItems.map((item, index) => ({ ...item, position: index + 1 })),
      { shouldDirty: true, shouldValidate: true },
    )
  }

  function addItem({ product, unit }: ProductUnitOption) {
    setItems([
      ...items,
      {
        id: `pending_${crypto.randomUUID()}`,
        productId: product.id,
        productName: product.name,
        skuCode: product.variant.skuCode,
        unitId: unit.id,
        unitName: unit.unitName,
        defaultPrice: unit.retailPrice,
        salePrice: unit.retailPrice,
        position: items.length + 1,
      },
    ])
  }

  function dropItem(targetIndex: number) {
    if (draggedIndex === null || draggedIndex === targetIndex) {
      return
    }

    const reorderedItems = [...items]
    const [movedItem] = reorderedItems.splice(draggedIndex, 1)

    if (movedItem) {
      reorderedItems.splice(targetIndex, 0, movedItem)
      setItems(reorderedItems)
    }

    setDraggedIndex(null)
  }

  async function handleSubmit(values: TableMenuFormValues) {
    await onSubmit(toPayload(values))
    form.reset(createDefaultValues(null))
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setDraggedIndex(null)
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{menu ? "Chỉnh sửa menu tại bàn" : "Tạo menu tại bàn"}</DialogTitle>
          <DialogDescription>
            Thiết lập món bán, đơn vị, giá riêng và thứ tự hiển thị tại bàn.
          </DialogDescription>
        </DialogHeader>

        <form
          id="table-menu-form"
          className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto pr-1"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="table-menu-name">Tên menu</FieldLabel>
              <Input
                id="table-menu-name"
                placeholder="Menu tối / Menu tầng 1"
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.branchIds}>
              <FieldLabel>Cửa hàng/kho áp dụng</FieldLabel>
              <BranchPicker
                branches={branches}
                value={branchIds}
                onChange={(ids) =>
                  form.setValue("branchIds", ids, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
              <FieldError errors={[form.formState.errors.branchIds]} />
            </Field>
          </FieldGroup>

          <Field data-invalid={!!form.formState.errors.items}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <FieldLabel>Danh sách món</FieldLabel>
                <p className="text-sm text-muted-foreground">
                  Kéo thả để đổi thứ tự. Giá mới chỉ áp dụng trong menu này.
                </p>
              </div>
              <MenuItemPicker products={products} selectedItems={items} onAdd={addItem} />
            </div>
            <FieldError errors={[form.formState.errors.items]} />
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12" />
                    <TableHead>Món</TableHead>
                    <TableHead>Đơn vị</TableHead>
                    <TableHead className="text-right">Giá mặc định</TableHead>
                    <TableHead className="w-48">Giá bán menu</TableHead>
                    <TableHead className="w-16" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length ? (
                    items.map((item, index) => (
                      <TableRow
                        key={item.id}
                        draggable
                        className={cn(draggedIndex === index && "opacity-50")}
                        onDragStart={() => setDraggedIndex(index)}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={() => dropItem(index)}
                        onDragEnd={() => setDraggedIndex(null)}
                      >
                        <TableCell>
                          <GripVerticalIcon className="cursor-grab text-muted-foreground" />
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{item.productName}</span>
                            <span className="text-xs text-muted-foreground">
                              {item.skuCode}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{item.unitName}</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatCurrency(item.defaultPrice)}
                        </TableCell>
                        <TableCell>
                          <MoneyInput
                            value={item.salePrice}
                            onValueChange={(salePrice) => {
                              setItems(
                                items.map((entry, itemIndex) =>
                                  itemIndex === index ? { ...entry, salePrice } : entry,
                                ),
                              )
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setItems(items.filter((_, itemIndex) => itemIndex !== index))
                            }
                          >
                            <Trash2Icon />
                            <span className="sr-only">Xóa món</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        Chưa thêm món vào menu.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Field>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type="submit" form="table-menu-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            {menu ? "Lưu thay đổi" : "Tạo menu"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
