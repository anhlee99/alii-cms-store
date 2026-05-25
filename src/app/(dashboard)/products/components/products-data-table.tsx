"use client"

import { EditIcon, ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ProductDto, ProductStatus } from "@/types/products"

type ProductsDataTableProps = {
  products: ProductDto[]
  loading: boolean
  onEdit: (product: ProductDto) => void
}

const statusLabels: Record<ProductStatus, string> = {
  active: "Đang bán",
  draft: "Bản nháp",
  inactive: "Ngừng bán",
}

const statusVariants: Record<
  ProductStatus,
  React.ComponentProps<typeof Badge>["variant"]
> = {
  active: "secondary",
  draft: "outline",
  inactive: "destructive",
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

export function ProductsDataTable({
  products,
  loading,
  onEdit,
}: ProductsDataTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sản phẩm</TableHead>
            <TableHead>SKU / Barcode</TableHead>
            <TableHead>Danh mục</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">VAT</TableHead>
            <TableHead className="text-right">Giá bán (đã gồm VAT)</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={7}>
                  <Skeleton className="h-10 w-full" />
                </TableCell>
              </TableRow>
            ))
          ) : products.length ? (
            products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex min-w-64 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                      {product.thumb?.fullUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.thumb.fullUrl}
                          alt={product.thumb.fileAlt}
                          className="size-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">{product.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {product.shortDescription || "Chưa có mô tả ngắn"}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{product.variant.skuCode}</span>
                    <span className="text-xs text-muted-foreground">
                      {product.variant.barcode || "Chưa có barcode"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {product.categories?.length ? (
                      product.categories.map((category) => (
                        <Badge key={category.id} variant="outline">
                          {category.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariants[product.status]}>
                    {statusLabels[product.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{product.vatRate}%</TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(product.variant.retailPrice)}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" onClick={() => onEdit(product)}>
                    <EditIcon data-icon="inline-start" />
                    Sửa
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={7}
                className="h-24 text-center text-muted-foreground"
              >
                Không tìm thấy sản phẩm phù hợp.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
