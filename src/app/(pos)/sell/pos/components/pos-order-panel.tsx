"use client"

import {
  CreditCardIcon,
  MessageSquarePlusIcon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
  Trash2Icon,
  UserRoundSearchIcon,
  XIcon,
} from "lucide-react"
import { useState } from "react"

import { PosCustomerPickerDialog } from "@/app/(pos)/sell/pos/components/pos-customer-picker-dialog"
import { PosPaymentDialog } from "@/app/(pos)/sell/pos/components/pos-payment-dialog"
import type {
  PosBankAccount,
  PosCustomer,
  PosOrderDraft,
  PosPaymentValues,
} from "@/app/(pos)/sell/pos/schemas/pos-shift-schema"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CustomerPayload } from "@/types/customers"

type PosOrderPanelProps = {
  orders: PosOrderDraft[]
  activeOrderId: string
  customers: PosCustomer[]
  bankAccounts: PosBankAccount[]
  onActiveOrderChange: (orderId: string) => void
  onAddOrder: () => void
  onSelectCustomer: (customer: PosCustomer | null) => void
  onSelectTable: (table: PosOrderDraft["table"]) => void
  onCreateCustomer: (payload: CustomerPayload) => Promise<PosCustomer>
  onChangeQuantity: (productId: string, quantity: number) => void
  onRemoveItem: (productId: string) => void
  onToggleItemNote: (productId: string) => void
  onItemNoteChange: (productId: string, note: string) => void
  onCompletePayment: (
    order: PosOrderDraft,
    values: PosPaymentValues,
    amounts: { subtotal: number; taxAmount: number; totalAmount: number },
  ) => Promise<void>
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value)
}

export function PosOrderPanel({
  orders,
  activeOrderId,
  customers,
  bankAccounts,
  onActiveOrderChange,
  onAddOrder,
  onSelectCustomer,
  onSelectTable,
  onCreateCustomer,
  onChangeQuantity,
  onRemoveItem,
  onToggleItemNote,
  onItemNoteChange,
  onCompletePayment,
}: PosOrderPanelProps) {
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const order = orders.find((entry) => entry.id === activeOrderId) ?? orders[0]

  if (!order) {
    return null
  }

  const subtotal = order.items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  )
  const taxAmount = Math.round(
    order.items.reduce(
      (total, item) =>
        total +
        (item.unitPrice * item.quantity * item.vatRate) / (100 + item.vatRate),
      0,
    ),
  )
  const totalAmount = subtotal
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0)

  async function handleCompletePayment(values: PosPaymentValues) {
    await onCompletePayment(order, values, {
      subtotal,
      taxAmount,
      totalAmount,
    })
    setPaymentDialogOpen(false)
  }

  return (
    <>
      <Card className="flex min-h-0 flex-col overflow-hidden py-0">
        <div className="flex items-center gap-2 border-b p-2">
          <Tabs
            value={order.id}
            onValueChange={onActiveOrderChange}
            className="min-w-0 flex-1 gap-0"
          >
            <TabsList className="max-w-full justify-start overflow-x-auto border bg-muted/60 p-1">
              {orders.map((entry) => (
                <TabsTrigger
                  key={entry.id}
                  value={entry.id}
                  className="border border-transparent data-active:border-border"
                >
                  Đơn #{entry.sequence}
                  {entry.items.length ? <Badge variant="secondary">{entry.items.length}</Badge> : null}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onAddOrder}
          >
            <PlusIcon />
            <span className="sr-only">Thêm đơn hàng</span>
          </Button>
        </div>

        <div className="border-b p-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 justify-start"
              onClick={() => setCustomerDialogOpen(true)}
            >
              <UserRoundSearchIcon data-icon="inline-start" />
              {order.customer
                ? `${order.customer.name} - ${order.customer.phone}`
                : "Chọn khách hàng hoặc tạo nhanh"}
            </Button>
            {order.customer ? (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                onClick={() => onSelectCustomer(null)}
              >
                <XIcon />
                <span className="sr-only">Bỏ chọn khách hàng</span>
              </Button>
            ) : null}
          </div>
          {order.table ? (
            <div className="mt-1.5 flex items-center justify-between rounded-lg bg-muted/40 px-2 py-1.5 text-sm">
              <span className="text-muted-foreground">Bàn phục vụ</span>
              <div className="flex items-center gap-1">
                <Badge variant="outline">
                  {order.table.name} - {order.table.roomName}
                </Badge>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => onSelectTable(null)}
                >
                  <XIcon />
                  <span className="sr-only">Bỏ chọn bàn</span>
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-2">
          {order.items.length ? (
            <div className="flex flex-col gap-2">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col gap-2 rounded-lg border bg-background p-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.unitName} x {formatCurrency(item.unitPrice)} · VAT{" "}
                        {item.vatRate}%
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                  {item.noteExpanded ? (
                    <Input
                      placeholder="Ghi chú cho món, ví dụ: ít đá..."
                      value={item.note}
                      onChange={(event) =>
                        onItemNoteChange(item.productId, event.target.value)
                      }
                    />
                  ) : null}
                  <div className="flex items-end justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onRemoveItem(item.productId)}
                      >
                        <Trash2Icon />
                        <span className="sr-only">Xóa {item.productName}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onToggleItemNote(item.productId)}
                      >
                        <MessageSquarePlusIcon />
                        <span className="sr-only">Ghi chú {item.productName}</span>
                      </Button>
                    </div>
                    <div className="flex items-center gap-1 rounded-lg border p-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          onChangeQuantity(item.productId, item.quantity - 1)
                        }
                      >
                        <MinusIcon />
                        <span className="sr-only">Giảm số lượng</span>
                      </Button>
                      <span className="min-w-8 text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          onChangeQuantity(item.productId, item.quantity + 1)
                        }
                      >
                        <PlusIcon />
                        <span className="sr-only">Tăng số lượng</span>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full min-h-52 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <ShoppingCartIcon />
              <p className="font-medium">Đơn hàng đang trống</p>
              <p className="text-sm">Chọn sản phẩm bên trái để bắt đầu bán hàng.</p>
            </div>
          )}
        </div>

        <div className="border-t bg-muted/20 p-3">
          <div className="flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Giá bán đã gồm VAT ({itemCount} món)
              </span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">VAT</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-lg font-semibold">
              <span>Tổng cộng</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>
          <Button
            type="button"
            className="mt-3 w-full"
            size="lg"
            disabled={!order.items.length}
            onClick={() => setPaymentDialogOpen(true)}
          >
            <CreditCardIcon data-icon="inline-start" />
            Thanh toán
          </Button>
        </div>
      </Card>

      <PosCustomerPickerDialog
        open={customerDialogOpen}
        customers={customers}
        selectedCustomer={order.customer}
        onOpenChange={setCustomerDialogOpen}
        onSelect={onSelectCustomer}
        onCreate={onCreateCustomer}
      />
      <PosPaymentDialog
        open={paymentDialogOpen}
        order={order}
        bankAccounts={bankAccounts}
        subtotal={subtotal}
        taxAmount={taxAmount}
        totalAmount={totalAmount}
        onOpenChange={setPaymentDialogOpen}
        onConfirm={handleCompletePayment}
      />
    </>
  )
}
