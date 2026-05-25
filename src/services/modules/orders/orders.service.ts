import { apiClient } from "@/services/api-client"
import type { OrderDto, OrderListParams, OrderListResponse } from "@/types/orders"

const fakeOrders: OrderDto[] = [
  {
    orderId: "ord_1001",
    orderCode: "AL-240501",
    customerName: "Nguyen Minh Anh",
    customerPhone: "0901234567",
    cashierName: "Alii Sale",
    subtotal: 1240000,
    discountAmount: 40000,
    vatAmount: 120000,
    totalAmount: 1320000,
    paymentStatus: "paid",
    createdAt: "2026-05-24T08:15:00.000Z",
  },
  {
    orderId: "ord_1002",
    orderCode: "AL-240502",
    customerName: "Tran Bao Chau",
    customerPhone: "0912345678",
    cashierName: "Mai Cashier",
    subtotal: 860000,
    discountAmount: 0,
    vatAmount: 86000,
    totalAmount: 946000,
    paymentStatus: "processing",
    createdAt: "2026-05-23T10:45:00.000Z",
  },
  {
    orderId: "ord_1003",
    orderCode: "AL-240503",
    customerName: "Le Quoc Bao",
    customerPhone: "0987654321",
    cashierName: "Alii Sale",
    subtotal: 420000,
    discountAmount: 20000,
    vatAmount: 40000,
    totalAmount: 440000,
    paymentStatus: "unpaid",
    createdAt: "2026-05-22T14:30:00.000Z",
  },
  {
    orderId: "ord_1004",
    orderCode: "AL-240504",
    customerName: "Pham Gia Han",
    customerPhone: "0934567890",
    cashierName: "Mai Cashier",
    subtotal: 2150000,
    discountAmount: 150000,
    vatAmount: 200000,
    totalAmount: 2200000,
    paymentStatus: "paid",
    createdAt: "2026-05-21T03:20:00.000Z",
  },
  {
    orderId: "ord_1005",
    orderCode: "AL-240505",
    customerName: "Hoang Nam",
    customerPhone: "0977001122",
    cashierName: "Alii Sale",
    subtotal: 650000,
    discountAmount: 50000,
    vatAmount: 60000,
    totalAmount: 660000,
    paymentStatus: "failed",
    createdAt: "2026-05-20T16:05:00.000Z",
  },
]

function shouldUseFakeApi() {
  return (
    !process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_USE_FAKE_API !== "false"
  )
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function isWithinDateRange(order: OrderDto, params: OrderListParams) {
  const orderTime = new Date(order.createdAt).getTime()
  const fromTime = params.createdAtFrom
    ? new Date(`${params.createdAtFrom}T00:00:00`).getTime()
    : Number.NEGATIVE_INFINITY
  const toTime = params.createdAtTo
    ? new Date(`${params.createdAtTo}T23:59:59`).getTime()
    : Number.POSITIVE_INFINITY

  return orderTime >= fromTime && orderTime <= toTime
}

function getFakeOrders(params: OrderListParams): OrderListResponse {
  const normalizedOrderCode = params.orderCode.trim().toLowerCase()
  const normalizedPhone = params.customerPhone.trim()

  const filteredOrders = fakeOrders.filter((order) => {
    const matchesCode =
      !normalizedOrderCode ||
      order.orderCode.toLowerCase().includes(normalizedOrderCode)
    const matchesPhone =
      !normalizedPhone || order.customerPhone.includes(normalizedPhone)

    return matchesCode && matchesPhone && isWithinDateRange(order, params)
  })

  return {
    data: filteredOrders.slice(params.offset, params.offset + params.limit),
    pagination: {
      limit: params.limit,
      offset: params.offset,
      totalRecord: filteredOrders.length,
    },
  }
}

export const ordersService = {
  async listOrders(params: OrderListParams): Promise<OrderListResponse> {
    if (shouldUseFakeApi()) {
      await wait(350)
      return getFakeOrders(params)
    }

    const response = await apiClient.get<OrderListResponse>("/orders", {
      params,
    })

    return response.data
  },
}
