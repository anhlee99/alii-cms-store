import { apiClient } from "@/services/api-client"
import type {
  CustomerDetailResponse,
  CustomerDto,
  CustomerListParams,
  CustomerListResponse,
  CustomerOrderDto,
  CustomerPayload,
} from "@/types/customers"

let fakeCustomers: CustomerDto[] = [
  {
    id: "cus_001",
    name: "Nguyen Minh Anh",
    phone: "0901234567",
    birthday: "1996-04-12",
    note: "Ưu tiên bàn gần cửa sổ.",
    createdAt: "2026-03-12T03:20:00.000Z",
    orderCount: 3,
    totalSpent: 2520000,
    lastUsedAt: "2026-05-24T08:15:00.000Z",
  },
  {
    id: "cus_002",
    name: "Tran Bao Chau",
    phone: "0912345678",
    birthday: "1992-11-02",
    note: "",
    createdAt: "2026-04-08T04:00:00.000Z",
    orderCount: 2,
    totalSpent: 1306000,
    lastUsedAt: "2026-05-23T10:45:00.000Z",
  },
  {
    id: "cus_003",
    name: "Le Quoc Bao",
    phone: "0987654321",
    birthday: "1998-08-18",
    note: "Liên hệ qua điện thoại trước khi giao.",
    createdAt: "2026-04-20T09:10:00.000Z",
    orderCount: 1,
    totalSpent: 440000,
    lastUsedAt: "2026-05-22T14:30:00.000Z",
  },
  {
    id: "cus_004",
    name: "Pham Gia Han",
    phone: "0934567890",
    birthday: "1994-06-09",
    note: "",
    createdAt: "2026-05-03T07:45:00.000Z",
    orderCount: 1,
    totalSpent: 2200000,
    lastUsedAt: "2026-05-21T03:20:00.000Z",
  },
  {
    id: "cus_005",
    name: "Hoang Nam",
    phone: "0977001122",
    birthday: "1990-12-21",
    note: "",
    createdAt: "2026-05-10T01:40:00.000Z",
    orderCount: 1,
    totalSpent: 0,
    lastUsedAt: "2026-05-20T16:05:00.000Z",
  },
]

const fakeCustomerOrders: Record<string, CustomerOrderDto[]> = {
  cus_001: [
    {
      orderId: "ord_1001",
      orderCode: "AL-240501",
      paymentStatus: "paid",
      totalAmount: 1320000,
      createdAt: "2026-05-24T08:15:00.000Z",
    },
    {
      orderId: "ord_0901",
      orderCode: "AL-240410",
      paymentStatus: "paid",
      totalAmount: 780000,
      createdAt: "2026-04-10T06:05:00.000Z",
    },
    {
      orderId: "ord_0801",
      orderCode: "AL-240326",
      paymentStatus: "paid",
      totalAmount: 420000,
      createdAt: "2026-03-26T04:50:00.000Z",
    },
  ],
  cus_002: [
    {
      orderId: "ord_1002",
      orderCode: "AL-240502",
      paymentStatus: "processing",
      totalAmount: 946000,
      createdAt: "2026-05-23T10:45:00.000Z",
    },
    {
      orderId: "ord_0902",
      orderCode: "AL-240421",
      paymentStatus: "paid",
      totalAmount: 360000,
      createdAt: "2026-04-21T08:10:00.000Z",
    },
  ],
  cus_003: [
    {
      orderId: "ord_1003",
      orderCode: "AL-240503",
      paymentStatus: "unpaid",
      totalAmount: 440000,
      createdAt: "2026-05-22T14:30:00.000Z",
    },
  ],
  cus_004: [
    {
      orderId: "ord_1004",
      orderCode: "AL-240504",
      paymentStatus: "paid",
      totalAmount: 2200000,
      createdAt: "2026-05-21T03:20:00.000Z",
    },
  ],
  cus_005: [
    {
      orderId: "ord_1005",
      orderCode: "AL-240505",
      paymentStatus: "failed",
      totalAmount: 660000,
      createdAt: "2026-05-20T16:05:00.000Z",
    },
  ],
}

function shouldUseFakeApi() {
  return (
    !process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_USE_FAKE_API !== "false"
  )
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export const customersService = {
  async listCustomers(params: CustomerListParams): Promise<CustomerListResponse> {
    if (shouldUseFakeApi()) {
      await wait(280)
      return {
        data: fakeCustomers.slice(params.offset, params.offset + params.limit),
        pagination: {
          limit: params.limit,
          offset: params.offset,
          totalRecord: fakeCustomers.length,
        },
      }
    }

    const response = await apiClient.get<CustomerListResponse>("/customers", {
      params,
    })
    return response.data
  },

  async getCustomerDetail(
    id: string,
    params: CustomerListParams,
  ): Promise<CustomerDetailResponse> {
    if (shouldUseFakeApi()) {
      await wait(260)
      const customer = fakeCustomers.find((item) => item.id === id)

      if (!customer) {
        throw new Error("Không tìm thấy khách hàng.")
      }

      const orders = fakeCustomerOrders[id] ?? []
      return {
        data: customer,
        orders: orders.slice(params.offset, params.offset + params.limit),
        pagination: {
          limit: params.limit,
          offset: params.offset,
          totalRecord: orders.length,
        },
      }
    }

    const response = await apiClient.get<CustomerDetailResponse>(
      `/customers/${id}`,
      { params },
    )
    return response.data
  },

  async createCustomer(payload: CustomerPayload): Promise<CustomerDto> {
    if (shouldUseFakeApi()) {
      await wait(420)
      const customer: CustomerDto = {
        id: `cus_${crypto.randomUUID()}`,
        ...payload,
        createdAt: new Date().toISOString(),
        orderCount: 0,
        totalSpent: 0,
        lastUsedAt: null,
      }
      fakeCustomers = [customer, ...fakeCustomers]
      return customer
    }

    const response = await apiClient.post<CustomerDto>("/customers", payload)
    return response.data
  },
}
