"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  LayoutGridIcon,
  PlusIcon,
  SearchIcon,
  Table2Icon,
} from "lucide-react"
import { useMemo, useState } from "react"

import type {
  PosCategory,
  PosProduct,
  PosRoom,
  PosTable,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PosCatalogProps = {
  branchId: string
  products: PosProduct[]
  categories: PosCategory[]
  rooms: PosRoom[]
  tables: PosTable[]
  loading: boolean
  selectedTableId?: string
  onAddProduct: (product: PosProduct) => void
  onSelectTable: (table: PosTable | null) => void
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

export function PosCatalog({
  branchId,
  products,
  categories,
  rooms,
  tables,
  loading,
  selectedTableId,
  onAddProduct,
  onSelectTable,
}: PosCatalogProps) {
  const [searchValue, setSearchValue] = useState("")
  const [categoryId, setCategoryId] = useState("all")
  const [roomId, setRoomId] = useState("all")
  const [productOffset, setProductOffset] = useState(0)
  const productLimit = 10
  const availableProducts = useMemo(() => {
    const normalizedQuery = searchValue.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.variant.skuCode.toLowerCase().includes(normalizedQuery)
      const matchesCategory =
        categoryId === "all" || product.categoryIds.includes(categoryId)
      return product.status === "active" && matchesSearch && matchesCategory
    })
  }, [categoryId, products, searchValue])
  const shownProducts = availableProducts.slice(
    productOffset,
    productOffset + productLimit,
  )
  const branchRooms = rooms.filter(
    (room) => room.branchId === branchId && room.status === "active",
  )
  const shownTables = tables.filter(
    (table) =>
      table.branchId === branchId &&
      table.status === "active" &&
      (roomId === "all" || table.roomId === roomId),
  )
  const currentPage = Math.floor(productOffset / productLimit) + 1
  const totalPages = Math.max(1, Math.ceil(availableProducts.length / productLimit))

  return (
    <Card className="min-h-0 overflow-hidden py-0">
      <Tabs defaultValue="products" className="flex h-full min-h-0 flex-col gap-0">
        <div className="border-b px-4 pt-4">
          <TabsList variant="line" className="h-10">
            <TabsTrigger value="products">
              <LayoutGridIcon data-icon="inline-start" />
              Sản phẩm
            </TabsTrigger>
            <TabsTrigger value="tables">
              <Table2Icon data-icon="inline-start" />
              Bàn
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="products" className="flex min-h-0 flex-1 flex-col">
          <div className="border-b bg-muted/20 p-4">
            <FieldGroup className="grid gap-3 sm:grid-cols-[1fr_190px]">
              <Field>
                <FieldLabel htmlFor="pos-product-search">Tìm sản phẩm</FieldLabel>
                <div className="relative">
                  <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="pos-product-search"
                    className="pl-8"
                    placeholder="Tên hoặc SKU sản phẩm"
                    value={searchValue}
                    onChange={(event) => {
                      setSearchValue(event.target.value)
                      setProductOffset(0)
                    }}
                  />
                </div>
              </Field>
              <Field>
                <FieldLabel>Loại sản phẩm</FieldLabel>
                <Select
                  value={categoryId}
                  onValueChange={(value) => {
                    setCategoryId(value)
                    setProductOffset(0)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tất cả loại" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">Tất cả loại</SelectItem>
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
            </FieldGroup>
          </div>

          <CardContent className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {loading ? (
                Array.from({ length: 10 }).map((_, index) => (
                  <Skeleton key={index} className="h-44 w-full" />
                ))
              ) : shownProducts.length ? (
                shownProducts.map((product) => {
                  const unit =
                    product.variant.units.find((entry) => entry.isBase) ??
                    product.variant.units[0]
                  return (
                    <div
                      key={product.id}
                      className="flex min-h-44 flex-col overflow-hidden rounded-lg border bg-background"
                    >
                      <div className="h-20 bg-muted">
                        {product.thumb?.fullUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.thumb.fullUrl}
                            alt={product.thumb.fileAlt}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-muted-foreground">
                            <LayoutGridIcon />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-1.5 p-2">
                        <div className="flex-1">
                          <p className="line-clamp-2 font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {unit?.unitName ?? "Đơn vị"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            VAT {product.vatRate}%
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">
                            {formatCurrency(unit?.retailPrice ?? 0)}
                          </span>
                          <Button
                            type="button"
                            size="icon-sm"
                            onClick={() => onAddProduct(product)}
                          >
                            <PlusIcon />
                            <span className="sr-only">Thêm {product.name}</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="col-span-full py-16 text-center text-sm text-muted-foreground">
                  Không tìm thấy sản phẩm phù hợp.
                </div>
              )}
            </div>
          </CardContent>
          <div className="flex items-center justify-between gap-3 border-t p-3">
            <span className="text-sm text-muted-foreground">
              Trang {currentPage}/{totalPages}, tổng {availableProducts.length} sản phẩm
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={productOffset === 0}
                onClick={() =>
                  setProductOffset(Math.max(0, productOffset - productLimit))
                }
              >
                <ArrowLeftIcon data-icon="inline-start" />
                Trước
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={productOffset + productLimit >= availableProducts.length}
                onClick={() => setProductOffset(productOffset + productLimit)}
              >
                Sau
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tables" className="flex min-h-0 flex-1 flex-col">
          <div className="border-b bg-muted/20 p-4">
            <Field className="max-w-xs">
              <FieldLabel>Phòng/lầu</FieldLabel>
              <Select value={roomId} onValueChange={setRoomId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Tất cả phòng/lầu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Tất cả phòng/lầu</SelectItem>
                    {branchRooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <CardContent className="min-h-0 flex-1 overflow-auto p-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 min-[1500px]:grid-cols-5">
              {loading ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="h-28 w-full" />
                ))
              ) : shownTables.length ? (
                shownTables.map((table) => (
                  <div
                    key={table.id}
                    role="button"
                    tabIndex={0}
                    className="flex min-h-28 cursor-pointer flex-col items-start justify-between rounded-lg border bg-background p-3 text-left transition-colors hover:bg-muted/40 data-[selected=true]:border-primary data-[selected=true]:bg-muted"
                    data-selected={selectedTableId === table.id}
                    onClick={() => onSelectTable(table)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        onSelectTable(table)
                      }
                    }}
                  >
                    <Table2Icon className="text-muted-foreground" />
                    <div className="flex w-full items-end justify-between gap-2">
                      <div>
                        <p className="font-medium">{table.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {table.roomName}
                        </p>
                      </div>
                      {selectedTableId === table.id ? (
                        <div className="flex items-center gap-1">
                          <Badge>Đã chọn</Badge>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={(event) => {
                              event.stopPropagation()
                              onSelectTable(null)
                            }}
                          >
                            <span aria-hidden>×</span>
                            <span className="sr-only">Bỏ chọn {table.name}</span>
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-sm text-muted-foreground">
                  Không có bàn hoạt động trong phòng/lầu này.
                </div>
              )}
            </div>
          </CardContent>
        </TabsContent>
      </Tabs>
    </Card>
  )
}
