"use client"

import { UserPlusIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { CustomerDetailDialog } from "@/app/(dashboard)/customers/components/customer-detail-dialog"
import { CustomerFormDialog } from "@/app/(dashboard)/customers/components/customer-form-dialog"
import { CustomersDataTable } from "@/app/(dashboard)/customers/components/customers-data-table"
import { useCustomers } from "@/app/(dashboard)/customers/hooks/use-customers"
import { Button } from "@/components/ui/button"
import { normalizeError } from "@/lib/errors"
import { customersService } from "@/services/modules/customers/customers.service"
import { swrKeys } from "@/services/swr-keys"
import type { CustomerDto, CustomerPayload } from "@/types/customers"

export default function CustomersPage() {
  const { mutate } = useSWRConfig()
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  )
  const { data, isLoading } = useCustomers({ limit, offset })
  const customers = data?.data ?? []
  const pagination = data?.pagination ?? { limit, offset, totalRecord: 0 }

  function openDetail(customer: CustomerDto) {
    setSelectedCustomerId(customer.id)
    setDetailDialogOpen(true)
  }

  async function handleCreateCustomer(payload: CustomerPayload) {
    try {
      await customersService.createCustomer(payload)
      await mutate(swrKeys.customers.list({ limit, offset: 0 }))
      setOffset(0)
      setFormDialogOpen(false)
      toast.success("Đã tạo khách hàng.")
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Khách hàng</h1>
          <p className="text-sm text-muted-foreground">
            Quản lý thông tin khách hàng và theo dõi lịch sử đơn hàng.
          </p>
        </div>
        <Button type="button" onClick={() => setFormDialogOpen(true)}>
          <UserPlusIcon data-icon="inline-start" />
          Thêm khách hàng
        </Button>
      </div>

      <CustomersDataTable
        customers={customers}
        loading={isLoading}
        limit={pagination.limit}
        offset={pagination.offset}
        totalRecord={pagination.totalRecord}
        onDetail={openDetail}
        onLimitChange={(nextLimit) => {
          setLimit(nextLimit)
          setOffset(0)
        }}
        onOffsetChange={setOffset}
      />

      <CustomerFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        onSubmit={handleCreateCustomer}
      />
      <CustomerDetailDialog
        key={selectedCustomerId ?? "no-customer"}
        customerId={selectedCustomerId}
        open={detailDialogOpen}
        onOpenChange={(open) => {
          setDetailDialogOpen(open)
          if (!open) {
            setSelectedCustomerId(null)
          }
        }}
      />
    </div>
  )
}
