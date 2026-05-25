"use client"

import { ArrowLeftIcon, ArrowRightIcon, EditIcon, PlusIcon, SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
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
import { useProducts } from "@/app/(dashboard)/products/hooks/use-products"
import { TableMenuFormDialog } from "@/app/(dashboard)/settings/table-menus/components/table-menu-form-dialog"
import { useTableMenus } from "@/app/(dashboard)/settings/table-menus/hooks/use-table-menus"
import { normalizeError } from "@/lib/errors"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"
import type { TableMenu, TableMenuPayload } from "@/types/settings"

export default function TableMenusPage() {
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useTableMenus()
  const { data: branchesData } = useBranches()
  const { data: productsData } = useProducts()
  const [query, setQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState<TableMenu | null>(null)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const menus = useMemo(() => data?.data ?? [], [data?.data])
  const branches = branchesData?.data ?? []
  const products = productsData?.data ?? []
  const filteredMenus = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return menus.filter((menu) => {
      if (!normalizedQuery) {
        return true
      }

      return (
        menu.name.toLowerCase().includes(normalizedQuery) ||
        menu.branchNames.some((name) => name.toLowerCase().includes(normalizedQuery))
      )
    })
  }, [menus, query])
  const paginatedMenus = filteredMenus.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(filteredMenus.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < filteredMenus.length

  function openCreateDialog() {
    setEditingMenu(null)
    setDialogOpen(true)
  }

  function openEditDialog(menu: TableMenu) {
    setEditingMenu(menu)
    setDialogOpen(true)
  }

  async function handleSubmit(payload: TableMenuPayload) {
    try {
      if (editingMenu) {
        await settingsService.updateTableMenu(editingMenu.id, payload)
        toast.success("Đã cập nhật menu tại bàn.")
      } else {
        await settingsService.createTableMenu(payload)
        toast.success("Đã tạo menu tại bàn.")
      }

      await mutate(swrKeys.settings.tableMenus)
      setDialogOpen(false)
      setEditingMenu(null)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Cấu hình menu tại bàn</h1>
        <p className="text-sm text-muted-foreground">
          Thiết lập menu bán theo từng cửa hàng/kho và giá riêng cho từng đơn vị món.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-3 lg:flex-row lg:items-end lg:justify-between">
            <FieldGroup className="lg:max-w-md">
              <Field>
                <FieldLabel htmlFor="table-menu-search">Tìm menu</FieldLabel>
                <div className="relative">
                  <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="table-menu-search"
                    className="pl-8"
                    placeholder="Tên menu hoặc cửa hàng áp dụng"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setOffset(0)
                    }}
                  />
                </div>
              </Field>
            </FieldGroup>
            <Button onClick={openCreateDialog}>
              <PlusIcon data-icon="inline-start" />
              Tạo menu
            </Button>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên menu</TableHead>
                  <TableHead className="text-right">Số lượng món</TableHead>
                  <TableHead>Cửa hàng áp dụng</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedMenus.length ? (
                  paginatedMenus.map((menu) => (
                    <TableRow key={menu.id}>
                      <TableCell className="font-medium">{menu.name}</TableCell>
                      <TableCell className="text-right">{menu.items.length}</TableCell>
                      <TableCell>{menu.branchNames.join(", ")}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" onClick={() => openEditDialog(menu)}>
                          <EditIcon data-icon="inline-start" />
                          Sửa
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Chưa có menu phù hợp.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {filteredMenus.length} menu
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

      <TableMenuFormDialog
        open={dialogOpen}
        menu={editingMenu}
        branches={branches}
        products={products}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingMenu(null)
          }
        }}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
