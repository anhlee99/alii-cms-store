"use client"

import { ArrowLeftIcon, ArrowRightIcon, FolderPlusIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { CategoryFormDialog } from "@/app/(dashboard)/products/categories/components/category-form-dialog"
import { useCategories } from "@/app/(dashboard)/products/categories/hooks/use-categories"
import { useProducts } from "@/app/(dashboard)/products/hooks/use-products"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { normalizeError } from "@/lib/errors"
import { productsService } from "@/services/modules/products/products.service"
import { swrKeys } from "@/services/swr-keys"
import type { ProductCategoryPayload } from "@/types/products"

export default function ProductCategoriesPage() {
  const { mutate } = useSWRConfig()
  const { data: categoriesData, isLoading } = useCategories()
  const { data: productsData } = useProducts()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const categories = useMemo(() => categoriesData?.data ?? [], [categoriesData?.data])
  const products = productsData?.data ?? []
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]))
  const paginatedCategories = categories.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(categories.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < categories.length

  async function handleSubmit(payload: ProductCategoryPayload) {
    try {
      await productsService.createCategory(payload)
      await mutate(swrKeys.products.categories)
      toast.success("Đã tạo danh mục.")
      setDialogOpen(false)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Danh mục sản phẩm</h1>
        <p className="text-sm text-muted-foreground">
          Tổ chức món theo nhóm cha/con để quản lý và lọc sản phẩm thuận tiện.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tổng danh mục</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{categories.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đang hoạt động</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {categories.filter((category) => category.status === "active").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đã gắn sản phẩm</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {new Set(products.flatMap((product) => product.categoryIds)).size}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex justify-end rounded-lg border bg-muted/30 p-3">
            <Button onClick={() => setDialogOpen(true)}>
              <FolderPlusIcon data-icon="inline-start" />
              Tạo mới danh mục
            </Button>
          </div>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên danh mục</TableHead>
                  <TableHead>Danh mục cha</TableHead>
                  <TableHead className="text-right">Số sản phẩm</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedCategories.length ? (
                  paginatedCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell className="font-medium">{category.name}</TableCell>
                      <TableCell>
                        {category.parentId
                          ? categoryNames.get(category.parentId) ?? "-"
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        {
                          products.filter((product) =>
                            product.categoryIds.includes(category.id),
                          ).length
                        }
                      </TableCell>
                      <TableCell>
                        <Badge variant={category.status === "active" ? "secondary" : "outline"}>
                          {category.status === "active" ? "Hoạt động" : "Tạm ngưng"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      Chưa có danh mục sản phẩm.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {categories.length} danh mục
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

      <CategoryFormDialog
        open={dialogOpen}
        categories={categories}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
