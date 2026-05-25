"use client"

import { ArrowLeftIcon, ArrowRightIcon, EyeIcon, HistoryIcon, PackagePlusIcon, SearchIcon, XIcon } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { routes } from "@/constants/routes"
import type { InventoryBalance, StockLedgerType } from "@/types/inventory"
import { useBranches } from "@/app/(dashboard)/branches/hooks/use-branches"
import {
  useProductCategories,
  useProducts,
} from "@/app/(dashboard)/products/hooks/use-products"
import {
  useInventoryBalances,
  useStockLedgers,
} from "@/app/(dashboard)/inventory/hooks/use-inventory"

type QuantitySort = "default" | "quantity-asc" | "quantity-desc"

const ledgerTypeLabels: Record<StockLedgerType, string> = {
  in: "Nhập",
  out: "Xuất",
  transfer: "Chuyển",
  adjust: "Điều chỉnh",
}

const ledgerTypeVariants: Record<
  StockLedgerType,
  React.ComponentProps<typeof Badge>["variant"]
> = {
  in: "secondary",
  out: "destructive",
  transfer: "outline",
  adjust: "default",
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

export default function InventoryPage() {
  const { data: balancesData, isLoading: balancesLoading } = useInventoryBalances()
  const { data: branchesData } = useBranches()
  const { data: categoriesData } = useProductCategories()
  const { data: productsData, isLoading: productsLoading } = useProducts()
  const [branchId, setBranchId] = useState("all")
  const [sku, setSku] = useState("")
  const [categoryId, setCategoryId] = useState("all")
  const [quantitySort, setQuantitySort] = useState<QuantitySort>("default")
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const [ledgerLimit, setLedgerLimit] = useState(5)
  const [ledgerOffset, setLedgerOffset] = useState(0)
  const [selectedBalance, setSelectedBalance] = useState<InventoryBalance | null>(
    null,
  )
  const { data: ledgersData, isLoading: ledgersLoading } = useStockLedgers(
    selectedBalance?.variantId,
  )
  const balances = useMemo(() => balancesData?.data ?? [], [balancesData?.data])
  const branches = branchesData?.data ?? []
  const categories = categoriesData?.data ?? []
  const products = useMemo(() => productsData?.data ?? [], [productsData?.data])
  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  )
  const filteredBalances = useMemo(() => {
    const normalizedSku = sku.trim().toLowerCase()
    const entries = balances.filter((balance) => {
      const matchesBranch = branchId === "all" || balance.branchId === branchId
      const matchesSku =
        !normalizedSku || balance.skuCode.toLowerCase().includes(normalizedSku)
      const matchesCategory =
        categoryId === "all" ||
        productsById.get(balance.productId)?.categoryIds.includes(categoryId)

      return matchesBranch && matchesSku && matchesCategory
    })

    if (quantitySort === "quantity-asc") {
      return entries.sort((first, second) => first.quantity - second.quantity)
    }

    if (quantitySort === "quantity-desc") {
      return entries.sort((first, second) => second.quantity - first.quantity)
    }

    return entries
  }, [balances, branchId, categoryId, productsById, quantitySort, sku])
  const paginatedBalances = filteredBalances.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(filteredBalances.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < filteredBalances.length
  const detailLedgers = (ledgersData?.data ?? []).filter((ledger) => {
    if (!selectedBalance) {
      return false
    }

    return (
      ledger.branchId === selectedBalance.branchId &&
      ledger.unitId === selectedBalance.unitId
    )
  })
  const paginatedDetailLedgers = detailLedgers.slice(
    ledgerOffset,
    ledgerOffset + ledgerLimit,
  )
  const ledgerTotalPages = Math.max(1, Math.ceil(detailLedgers.length / ledgerLimit))
  const ledgerCurrentPage = Math.floor(ledgerOffset / ledgerLimit) + 1
  const canGoPreviousLedger = ledgerOffset > 0
  const canGoNextLedger = ledgerOffset + ledgerLimit < detailLedgers.length

  function resetFilters() {
    setBranchId("all")
    setSku("")
    setCategoryId("all")
    setQuantitySort("default")
    setOffset(0)
  }

  function openLedgerDialog(balance: InventoryBalance) {
    setSelectedBalance(balance)
    setLedgerOffset(0)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Tồn kho</h1>
        <p className="text-sm text-muted-foreground">
          Danh sách tồn theo sản phẩm, cửa hàng/kho và đơn vị.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Dòng tồn kho</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {filteredBalances.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tổng số lượng</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {filteredBalances.reduce((total, item) => total + item.quantity, 0)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Điểm kho</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {branches.length}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="rounded-lg border bg-muted/30 p-3">
            <FieldGroup className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
              <Field>
                <FieldLabel>Kho</FieldLabel>
                <Select
                  value={branchId}
                  onValueChange={(value) => {
                    setBranchId(value)
                    setOffset(0)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tất cả kho" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">Tất cả kho</SelectItem>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="inventory-sku">SKU</FieldLabel>
                <Input
                  id="inventory-sku"
                  placeholder="TRA-DAO-001"
                  value={sku}
                  onChange={(event) => {
                    setSku(event.target.value)
                    setOffset(0)
                  }}
                />
              </Field>
              <Field>
                <FieldLabel>Danh mục</FieldLabel>
                <Select
                  value={categoryId}
                  onValueChange={(value) => {
                    setCategoryId(value)
                    setOffset(0)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tất cả danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">Tất cả danh mục</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Sắp xếp số lượng</FieldLabel>
                <Select
                  value={quantitySort}
                  onValueChange={(value) => {
                    setQuantitySort(value as QuantitySort)
                    setOffset(0)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="default">Mặc định</SelectItem>
                      <SelectItem value="quantity-desc">Tồn nhiều nhất</SelectItem>
                      <SelectItem value="quantity-asc">Tồn ít nhất</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field className="justify-end">
                <div className="flex gap-2">
                  <Button type="button">
                    <SearchIcon data-icon="inline-start" />
                    Lọc
                  </Button>
                  <Button type="button" variant="outline" onClick={resetFilters}>
                    <XIcon data-icon="inline-start" />
                    Xóa
                  </Button>
                  <Button asChild variant="outline">
                    <Link href={routes.inventoryVouchers}>
                      <PackagePlusIcon data-icon="inline-start" />
                      Phiếu kho
                    </Link>
                  </Button>
                </div>
              </Field>
            </FieldGroup>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Cửa hàng/kho</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Đơn vị</TableHead>
                  <TableHead className="text-right">Số lượng</TableHead>
                  <TableHead className="text-right">Chi tiết</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {balancesLoading || productsLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedBalances.length ? (
                  paginatedBalances.map((balance) => (
                    <TableRow key={`${balance.branchId}-${balance.variantId}-${balance.unitId}`}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{balance.productName}</span>
                          <span className="text-xs text-muted-foreground">
                            {balance.variantName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{balance.branchName}</TableCell>
                      <TableCell>{balance.skuCode}</TableCell>
                      <TableCell>{balance.unitName}</TableCell>
                      <TableCell className="text-right font-medium">
                        {balance.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openLedgerDialog(balance)}
                        >
                          <EyeIcon data-icon="inline-start" />
                          Chi tiết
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
                      Không tìm thấy dòng tồn kho phù hợp.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {filteredBalances.length} dòng tồn
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[10, 20, 50].map((pageSize) => (
              <Button
                key={pageSize}
                type="button"
                variant={limit === pageSize ? "default" : "outline"}
                onClick={() => {
                  setLimit(pageSize)
                  setOffset(0)
                }}
              >
                {pageSize}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              disabled={!canGoPrevious}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Trước
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!canGoNext}
              onClick={() => setOffset(offset + limit)}
            >
              Sau
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <Dialog
        open={selectedBalance !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedBalance(null)
            setLedgerOffset(0)
          }
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HistoryIcon />
              Lịch sử nhập/xuất
            </DialogTitle>
            <DialogDescription>
              {selectedBalance
                ? `${selectedBalance.productName} · ${selectedBalance.branchName} · ${selectedBalance.unitName}`
                : "Chi tiết lịch sử tồn kho"}
            </DialogDescription>
          </DialogHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto pr-1">
            {ledgersLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-20 w-full" />
              ))
            ) : detailLedgers.length ? (
              paginatedDetailLedgers.map((ledger) => (
                <div key={ledger.id} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <Badge variant={ledgerTypeVariants[ledger.type]}>
                        {ledgerTypeLabels[ledger.type]}
                      </Badge>
                      <span className="text-sm font-medium">
                        {ledger.qtyChange > 0 ? "+" : ""}
                        {ledger.qtyChange} {ledger.unitName} · Tồn {ledger.balance}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(ledger.createdAt)}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-1 text-xs text-muted-foreground">
                    <span>Ref: {ledger.refId}</span>
                    {typeof ledger.importPrice === "number" ? (
                      <span>Giá nhập: {formatCurrency(ledger.importPrice)}</span>
                    ) : null}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                Chưa có lịch sử cho dòng tồn này.
              </div>
            )}
          </div>
          <DialogFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-muted-foreground">
              Trang {ledgerCurrentPage}/{ledgerTotalPages}, tổng {detailLedgers.length} lịch sử
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[5, 10, 20].map((pageSize) => (
                <Button
                  key={pageSize}
                  type="button"
                  variant={ledgerLimit === pageSize ? "default" : "outline"}
                  onClick={() => {
                    setLedgerLimit(pageSize)
                    setLedgerOffset(0)
                  }}
                >
                  {pageSize}
                </Button>
              ))}
              <Button
                type="button"
                variant="outline"
                disabled={!canGoPreviousLedger}
                onClick={() => setLedgerOffset(Math.max(0, ledgerOffset - ledgerLimit))}
              >
                <ArrowLeftIcon data-icon="inline-start" />
                Trước
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!canGoNextLedger}
                onClick={() => setLedgerOffset(ledgerOffset + ledgerLimit)}
              >
                Sau
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
