"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EyeIcon,
  FileIcon,
  PackagePlusIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { useBranches } from "@/app/(dashboard)/branches/hooks/use-branches"
import {
  useStockLedgers,
  useStockVouchers,
} from "@/app/(dashboard)/inventory/hooks/use-inventory"
import { InventoryVoucherForm } from "@/app/(dashboard)/inventory/vouchers/components/inventory-voucher-form"
import { useFiles, useProducts } from "@/app/(dashboard)/products/hooks/use-products"
import type { FileAsset } from "@/types/files"
import type { StockLedgerType, StockVoucher } from "@/types/inventory"

const voucherTypeLabels: Record<StockLedgerType, string> = {
  in: "Nhập",
  out: "Xuất",
  transfer: "Chuyển",
  adjust: "Điều chỉnh",
}

const voucherTypeVariants: Record<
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

export default function InventoryVouchersPage() {
  const { data: branchesData } = useBranches()
  const { data: productsData } = useProducts()
  const { data: filesData } = useFiles()
  const { data: vouchersData, isLoading } = useStockVouchers()
  const { data: ledgersData, isLoading: ledgersLoading } = useStockLedgers()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedVoucher, setSelectedVoucher] = useState<StockVoucher | null>(null)
  const [typeFilter, setTypeFilter] = useState<StockLedgerType | "all">("all")
  const [branchId, setBranchId] = useState("all")
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const branches = branchesData?.data ?? []
  const files = filesData?.data ?? []
  const vouchers = useMemo(() => vouchersData?.data ?? [], [vouchersData?.data])
  const filteredVouchers = useMemo(
    () =>
      vouchers.filter((voucher) => {
        const matchesType = typeFilter === "all" || voucher.type === typeFilter
        const matchesBranch =
          branchId === "all" ||
          voucher.branchId === branchId ||
          voucher.targetBranchId === branchId

        return matchesType && matchesBranch
      }),
    [branchId, typeFilter, vouchers],
  )
  const paginatedVouchers = filteredVouchers.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(filteredVouchers.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < filteredVouchers.length
  const selectedVoucherLedgers = (ledgersData?.data ?? []).filter(
    (ledger) => ledger.refId === selectedVoucher?.code,
  )
  const selectedVoucherFiles =
    selectedVoucher?.attachmentFileIds
      .map((id) => files.find((file) => file.id === id))
      .filter((file): file is FileAsset => Boolean(file)) ?? []

  function resetOffsetForFilter(next: () => void) {
    next()
    setOffset(0)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Phiếu kho</h1>
        <p className="text-sm text-muted-foreground">
          Theo dõi phiếu nhập, xuất, chuyển và điều chỉnh tồn kho.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid flex-1 gap-3 md:grid-cols-2">
              <Select
                value={typeFilter}
                onValueChange={(value) =>
                  resetOffsetForFilter(() =>
                    setTypeFilter(value as StockLedgerType | "all"),
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Loại phiếu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Tất cả loại phiếu</SelectItem>
                    {Object.entries(voucherTypeLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Select
                value={branchId}
                onValueChange={(value) =>
                  resetOffsetForFilter(() => setBranchId(value))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Cửa hàng/kho" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Tất cả cửa hàng/kho</SelectItem>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => setDialogOpen(true)}>
              <PackagePlusIcon data-icon="inline-start" />
              Tạo phiếu
            </Button>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã phiếu</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Cửa hàng/kho</TableHead>
                  <TableHead className="text-right">Số lượng</TableHead>
                  <TableHead className="text-right">Ngày giờ</TableHead>
                  <TableHead className="text-right">Chi tiết</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedVouchers.length ? (
                  paginatedVouchers.map((voucher) => (
                    <TableRow key={voucher.id}>
                      <TableCell className="font-medium">{voucher.code}</TableCell>
                      <TableCell>
                        <Badge variant={voucherTypeVariants[voucher.type]}>
                          {voucherTypeLabels[voucher.type]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {voucher.targetBranchName
                          ? `${voucher.branchName} -> ${voucher.targetBranchName}`
                          : voucher.branchName}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {voucher.totalQuantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatDateTime(voucher.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setSelectedVoucher(voucher)}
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
                      Không tìm thấy phiếu kho phù hợp.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {filteredVouchers.length} phiếu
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

      <InventoryVoucherForm
        open={dialogOpen}
        branches={branches}
        products={productsData?.data ?? []}
        files={files}
        onOpenChange={setDialogOpen}
      />

      <Dialog
        open={selectedVoucher !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedVoucher(null)
          }
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Chi tiết phiếu kho</DialogTitle>
            <DialogDescription>
              {selectedVoucher
                ? `${selectedVoucher.code} · ${voucherTypeLabels[selectedVoucher.type]} · ${formatDateTime(selectedVoucher.createdAt)}`
                : "Thông tin phiếu kho"}
            </DialogDescription>
          </DialogHeader>

          {selectedVoucher ? (
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto pr-1">
              <div className="grid gap-3 rounded-lg border bg-muted/30 p-3 md:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Mã phiếu</span>
                  <span className="font-medium">{selectedVoucher.code}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Loại phiếu</span>
                  <Badge
                    className="w-fit"
                    variant={voucherTypeVariants[selectedVoucher.type]}
                  >
                    {voucherTypeLabels[selectedVoucher.type]}
                  </Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Tổng số lượng</span>
                  <span className="font-medium">{selectedVoucher.totalQuantity}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Kho</span>
                  <span className="font-medium">
                    {selectedVoucher.targetBranchName
                      ? `${selectedVoucher.branchName} -> ${selectedVoucher.targetBranchName}`
                      : selectedVoucher.branchName}
                  </span>
                </div>
                <div className="flex flex-col gap-1 md:col-span-2">
                  <span className="text-xs text-muted-foreground">Ghi chú</span>
                  <span className="font-medium">
                    {selectedVoucher.note || "Không có ghi chú"}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sản phẩm</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Đơn vị</TableHead>
                      <TableHead className="text-right">Thay đổi</TableHead>
                      <TableHead className="text-right">Tồn sau</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ledgersLoading ? (
                      Array.from({ length: 3 }).map((_, index) => (
                        <TableRow key={index}>
                          <TableCell colSpan={5}>
                            <Skeleton className="h-9 w-full" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : selectedVoucherLedgers.length ? (
                      selectedVoucherLedgers.map((ledger) => (
                        <TableRow key={ledger.id}>
                          <TableCell className="font-medium">
                            {ledger.productName}
                          </TableCell>
                          <TableCell>{ledger.skuCode}</TableCell>
                          <TableCell>{ledger.unitName}</TableCell>
                          <TableCell className="text-right">
                            {ledger.qtyChange > 0 ? "+" : ""}
                            {ledger.qtyChange}
                          </TableCell>
                          <TableCell className="text-right">{ledger.balance}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="h-20 text-center text-muted-foreground"
                        >
                          Chưa có dòng lịch sử cho phiếu này.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="mb-2 font-medium">File đính kèm</div>
                {selectedVoucherFiles.length ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedVoucherFiles.map((file) => (
                      <Badge key={file.id} variant="outline">
                        <FileIcon data-icon="inline-start" />
                        {file.fileName}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    Phiếu này chưa có file đính kèm.
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
