"use client"

import { useRef, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { PosCatalog } from "@/app/(pos)/sell/pos/components/pos-catalog"
import { PosOrderPanel } from "@/app/(pos)/sell/pos/components/pos-order-panel"
import {
  usePosBankAccounts,
  usePosCategories,
  usePosCustomers,
  usePosProducts,
  usePosRooms,
  usePosTables,
} from "@/app/(pos)/sell/pos/hooks/use-pos-shift"
import type {
  PosCustomer,
  PosOrderDraft,
  PosPaymentValues,
  PosProduct,
  PosTable,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { normalizeError } from "@/lib/errors"
import { customersService } from "@/services/modules/customers/customers.service"
import { salesPointsService } from "@/services/modules/sales-points/sales-points.service"
import { swrKeys } from "@/services/swr-keys"
import type { CustomerPayload } from "@/types/customers"
import type { SalesShift } from "@/types/sales-points"

type PosSalesWorkspaceProps = {
  shift: SalesShift
}

function createOrder(sequence: number): PosOrderDraft {
  return {
    id: `draft_${sequence}_${crypto.randomUUID()}`,
    sequence,
    customer: null,
    table: null,
    items: [],
  }
}

export function PosSalesWorkspace({ shift }: PosSalesWorkspaceProps) {
  const { mutate } = useSWRConfig()
  const nextSequence = useRef(2)
  const initialOrder = useRef<PosOrderDraft | null>(null)

  if (!initialOrder.current) {
    initialOrder.current = createOrder(1)
  }

  const [orders, setOrders] = useState<PosOrderDraft[]>([initialOrder.current])
  const [activeOrderId, setActiveOrderId] = useState(initialOrder.current.id)
  const { data: productsData, isLoading: productsLoading } = usePosProducts()
  const { data: categoriesData, isLoading: categoriesLoading } = usePosCategories()
  const { data: roomsData, isLoading: roomsLoading } = usePosRooms()
  const { data: tablesData, isLoading: tablesLoading } = usePosTables()
  const { data: customersData } = usePosCustomers()
  const { data: bankAccountsData } = usePosBankAccounts()
  const activeOrder =
    orders.find((order) => order.id === activeOrderId) ?? orders[0]

  function updateActiveOrder(update: (order: PosOrderDraft) => PosOrderDraft) {
    setOrders((current) =>
      current.map((order) => (order.id === activeOrderId ? update(order) : order)),
    )
  }

  function handleAddOrder() {
    const newOrder = createOrder(nextSequence.current)
    nextSequence.current += 1
    setOrders((current) => [...current, newOrder])
    setActiveOrderId(newOrder.id)
  }

  function handleAddProduct(product: PosProduct) {
    const unit =
      product.variant.units.find((entry) => entry.isBase) ??
      product.variant.units[0]

    if (!unit) {
      toast.error("Sản phẩm chưa có đơn vị bán.")
      return
    }

    updateActiveOrder((order) => {
      const existing = order.items.find((item) => item.productId === product.id)
      if (existing) {
        return {
          ...order,
          items: order.items.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        }
      }

      return {
        ...order,
        items: [
          ...order.items,
          {
            productId: product.id,
            productName: product.name,
            unitId: unit.id,
            unitName: unit.unitName,
            unitPrice: unit.retailPrice,
            vatRate: product.vatRate,
            quantity: 1,
            note: "",
            noteExpanded: false,
          },
        ],
      }
    })
  }

  function handleSelectTable(table: PosTable | null) {
    updateActiveOrder((order) => ({ ...order, table }))
  }

  function handleSelectCustomer(customer: PosCustomer | null) {
    updateActiveOrder((order) => ({ ...order, customer }))
  }

  async function handleCreateCustomer(payload: CustomerPayload) {
    try {
      const customer = await customersService.createCustomer(payload)
      await mutate(swrKeys.customers.list({ limit: 100, offset: 0 }))
      toast.success("Đã thêm khách hàng vào đơn.")
      return customer
    } catch (error) {
      toast.error(normalizeError(error).message)
      throw error
    }
  }

  function handleQuantityChange(productId: string, quantity: number) {
    if (quantity <= 0) {
      handleRemoveItem(productId)
      return
    }

    updateActiveOrder((order) => ({
      ...order,
      items: order.items.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    }))
  }

  function handleRemoveItem(productId: string) {
    updateActiveOrder((order) => ({
      ...order,
      items: order.items.filter((item) => item.productId !== productId),
    }))
  }

  function handleToggleItemNote(productId: string) {
    updateActiveOrder((order) => ({
      ...order,
      items: order.items.map((item) =>
        item.productId === productId
          ? { ...item, noteExpanded: !item.noteExpanded }
          : item,
      ),
    }))
  }

  function handleItemNoteChange(productId: string, note: string) {
    updateActiveOrder((order) => ({
      ...order,
      items: order.items.map((item) =>
        item.productId === productId ? { ...item, note } : item,
      ),
    }))
  }

  async function handleCompletePayment(
    order: PosOrderDraft,
    values: PosPaymentValues,
    amounts: { subtotal: number; taxAmount: number; totalAmount: number },
  ) {
    try {
      const result = await salesPointsService.completeOrder(shift.id, {
        customerId: order.customer?.id,
        tableId: order.table?.id,
        items: order.items.map((item) => ({
          productId: item.productId,
          unitId: item.unitId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          vatRate: item.vatRate,
          note: item.note || undefined,
        })),
        ...amounts,
        paymentMethod: values.paymentMethod,
        cashReceived:
          values.paymentMethod === "cash" ? values.cashReceived : undefined,
        bankAccountId:
          values.paymentMethod === "bank_transfer"
            ? values.bankAccountId
            : undefined,
        paymentCode:
          values.paymentMethod === "bank_transfer"
            ? values.paymentCode
            : undefined,
      })

      await mutate(swrKeys.salesPoints.shiftDetail(shift.id), result.shift, {
        revalidate: false,
      })
      const remainingOrders = orders.filter((entry) => entry.id !== order.id)
      if (remainingOrders.length) {
        setOrders(remainingOrders)
        setActiveOrderId(remainingOrders[0].id)
      } else {
        const nextOrder = createOrder(nextSequence.current)
        nextSequence.current += 1
        setOrders([nextOrder])
        setActiveOrderId(nextOrder.id)
      }
      toast.success(`Đã hoàn tất đơn ${result.orderCode}.`)
    } catch (error) {
      toast.error(normalizeError(error).message)
      throw error
    }
  }

  return (
    <div className="grid min-h-0 flex-1 gap-4 max-xl:[&>*]:min-h-[600px] xl:grid-cols-[minmax(0,3fr)_minmax(380px,2fr)]">
      <PosCatalog
        branchId={shift.branchId}
        products={productsData?.data ?? []}
        categories={categoriesData?.data ?? []}
        rooms={roomsData?.data ?? []}
        tables={tablesData?.data ?? []}
        loading={
          productsLoading || categoriesLoading || roomsLoading || tablesLoading
        }
        selectedTableId={activeOrder?.table?.id}
        onAddProduct={handleAddProduct}
        onSelectTable={handleSelectTable}
      />
      <PosOrderPanel
        orders={orders}
        activeOrderId={activeOrderId}
        customers={customersData?.data ?? []}
        bankAccounts={bankAccountsData?.data ?? []}
        onActiveOrderChange={setActiveOrderId}
        onAddOrder={handleAddOrder}
        onSelectCustomer={handleSelectCustomer}
        onSelectTable={handleSelectTable}
        onCreateCustomer={handleCreateCustomer}
        onChangeQuantity={handleQuantityChange}
        onRemoveItem={handleRemoveItem}
        onToggleItemNote={handleToggleItemNote}
        onItemNoteChange={handleItemNoteChange}
        onCompletePayment={handleCompletePayment}
      />
    </div>
  )
}
