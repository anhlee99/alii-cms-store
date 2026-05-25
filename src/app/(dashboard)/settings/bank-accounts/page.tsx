"use client"

import { ArrowLeftIcon, ArrowRightIcon, EditIcon, LandmarkIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { BankAccountFormDialog } from "@/app/(dashboard)/settings/bank-accounts/components/bank-account-form-dialog"
import { useBankAccounts } from "@/app/(dashboard)/settings/bank-accounts/hooks/use-bank-accounts"
import { normalizeError } from "@/lib/errors"
import { settingsService } from "@/services/modules/settings/settings.service"
import { swrKeys } from "@/services/swr-keys"
import type { BankAccount, BankAccountPayload } from "@/types/settings"

export default function BankAccountsPage() {
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useBankAccounts()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const accounts = useMemo(() => data?.data ?? [], [data?.data])
  const paginatedAccounts = accounts.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(accounts.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < accounts.length

  async function handleSubmit(payload: BankAccountPayload) {
    try {
      if (editingAccount) {
        await settingsService.updateBankAccount(editingAccount.id, payload)
        toast.success("Đã cập nhật tài khoản ngân hàng.")
      } else {
        await settingsService.createBankAccount(payload)
        toast.success("Đã thêm tài khoản ngân hàng.")
      }

      await mutate(swrKeys.settings.bankAccounts)
      setDialogOpen(false)
      setEditingAccount(null)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Tài khoản ngân hàng</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý tài khoản nhận thanh toán và trạng thái sử dụng trên hóa đơn.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex justify-end rounded-lg border bg-muted/30 p-3">
            <Button
              onClick={() => {
                setEditingAccount(null)
                setDialogOpen(true)
              }}
            >
              <LandmarkIcon data-icon="inline-start" />
              Thêm tài khoản
            </Button>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ngân hàng</TableHead>
                  <TableHead>Số tài khoản</TableHead>
                  <TableHead>Chủ tài khoản</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={5}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedAccounts.length ? (
                  paginatedAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-medium">{account.bankName}</TableCell>
                      <TableCell>{account.accountNumber}</TableCell>
                      <TableCell>{account.accountOwner}</TableCell>
                      <TableCell>
                        <Badge variant={account.status === "active" ? "secondary" : "outline"}>
                          {account.status === "active" ? "Hoạt động" : "Đóng"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setEditingAccount(account)
                            setDialogOpen(true)
                          }}
                        >
                          <EditIcon data-icon="inline-start" />
                          Sửa
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Chưa có tài khoản ngân hàng.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {accounts.length} tài khoản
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

      <BankAccountFormDialog
        open={dialogOpen}
        account={editingAccount}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingAccount(null)
          }
        }}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
