"use client"

import { PackagePlusIcon, SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { normalizeError } from "@/lib/errors"
import { productsService } from "@/services/modules/products/products.service"
import { swrKeys } from "@/services/swr-keys"
import type { ProductDto, ProductPayload } from "@/types/products"
import { ProductFormDialog } from "@/app/(dashboard)/products/components/product-form-dialog"
import { ProductsDataTable } from "@/app/(dashboard)/products/components/products-data-table"
import {
  useFiles,
  useProductCategories,
  useProducts,
} from "@/app/(dashboard)/products/hooks/use-products"

export default function ProductsPage() {
  const { mutate } = useSWRConfig()
  const { data: productsData, isLoading: productsLoading } = useProducts()
  const { data: categoriesData } = useProductCategories()
  const { data: filesData } = useFiles()
  const [query, setQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null)

  const products = useMemo(() => productsData?.data ?? [], [productsData?.data])
  const categories = categoriesData?.data ?? []
  const files = filesData?.data ?? []

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return products
    }

    return products.filter((product) => {
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.variant.skuCode.toLowerCase().includes(normalizedQuery) ||
        product.variant.barcode.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [products, query])

  function openCreateDialog() {
    setEditingProduct(null)
    setDialogOpen(true)
  }

  function openEditDialog(product: ProductDto) {
    setEditingProduct(product)
    setDialogOpen(true)
  }

  async function handleSubmit(payload: ProductPayload) {
    try {
      if (editingProduct) {
        await productsService.updateProduct(editingProduct.id, payload)
        toast.success("Đã cập nhật sản phẩm.")
      } else {
        await productsService.createProduct(payload)
        toast.success("Đã tạo sản phẩm.")
      }

      await mutate(swrKeys.products.list)
      setDialogOpen(false)
      setEditingProduct(null)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Sản phẩm</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý danh sách sản phẩm, SKU, barcode và file ảnh qua File Manager.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tổng sản phẩm</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {products.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đang bán</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {products.filter((product) => product.status === "active").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>File trong manager</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {files.length}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-3 lg:flex-row lg:items-end lg:justify-between">
            <FieldGroup className="lg:max-w-md">
              <Field>
                <FieldLabel htmlFor="product-search">Tìm sản phẩm</FieldLabel>
                <div className="relative">
                  <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="product-search"
                    className="pl-8"
                    placeholder="Tên, SKU hoặc barcode"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
              </Field>
            </FieldGroup>
            <Button onClick={openCreateDialog}>
              <PackagePlusIcon data-icon="inline-start" />
              Tạo sản phẩm
            </Button>
          </div>

          <ProductsDataTable
            products={filteredProducts}
            loading={productsLoading}
            onEdit={openEditDialog}
          />
        </CardContent>
      </Card>

      <ProductFormDialog
        open={dialogOpen}
        product={editingProduct}
        products={products}
        files={files}
        categories={categories}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingProduct(null)
          }
        }}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
