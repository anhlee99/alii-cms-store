import { apiClient } from "@/services/api-client"
import { employeesService } from "@/services/modules/employees/employees.service"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import type {
  CloseSalesShiftPayload,
  CompletePosOrderPayload,
  CompletePosOrderResponse,
  SalesRoom,
  SalesRoomListResponse,
  SalesRoomPayload,
  SalesShift,
  SalesShiftListResponse,
  SalesShiftPayload,
  SalesTable,
  SalesTableListResponse,
  SalesTablePayload,
} from "@/types/sales-points"

let fakeRooms: SalesRoom[] = [
  {
    id: "room_ground",
    name: "Tầng trệt",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    status: "active",
    createdAt: "2026-05-22T03:00:00.000Z",
  },
  {
    id: "room_first",
    name: "Lầu 1",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    status: "active",
    createdAt: "2026-05-22T03:05:00.000Z",
  },
]

let fakeTables: SalesTable[] = [
  {
    id: "table_001",
    name: "Bàn 01",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    roomId: "room_ground",
    roomName: "Tầng trệt",
    status: "active",
    createdAt: "2026-05-22T04:00:00.000Z",
  },
  {
    id: "table_002",
    name: "Bàn 02",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    roomId: "room_first",
    roomName: "Lầu 1",
    status: "inactive",
    createdAt: "2026-05-22T04:10:00.000Z",
  },
]

const initialFakeShifts: SalesShift[] = [
  {
    id: "shift_001",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    openedAt: "2026-05-25T01:00:00.000Z",
    openingCash: 1000000,
    revenue: 3520000,
    soldOrderCount: 24,
    status: "open",
    openedByEmployeeId: "emp_001",
    openedByEmployeeName: "Nguyen Minh Anh",
    openingNote: "Tiền mặt đầu ngày.",
  },
  {
    id: "shift_002",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    openedAt: "2026-05-24T01:00:00.000Z",
    closedAt: "2026-05-24T13:30:00.000Z",
    openingCash: 1000000,
    revenue: 2985000,
    soldOrderCount: 18,
    closingCash: 3985000,
    status: "closed",
    openedByEmployeeId: "emp_002",
    openedByEmployeeName: "Tran Bao Chau",
    closedByEmployeeId: "emp_002",
    closedByEmployeeName: "Tran Bao Chau",
    openingNote: "",
    closingNote: "Đã kiểm tiền cuối ca.",
  },
]
let fakeShifts: SalesShift[] = initialFakeShifts

const fakeShiftsStorageKey = "alii-pos-fake-shifts"

function shouldUseFakeApi() {
  return (
    !process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_USE_FAKE_API !== "false"
  )
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function hydrateFakeShifts() {
  if (typeof window === "undefined") {
    return
  }

  const storedShifts = window.localStorage.getItem(fakeShiftsStorageKey)

  if (!storedShifts) {
    return
  }

  try {
    fakeShifts = JSON.parse(storedShifts) as SalesShift[]
  } catch {
    window.localStorage.removeItem(fakeShiftsStorageKey)
  }
}

function persistFakeShifts() {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(fakeShiftsStorageKey, JSON.stringify(fakeShifts))
  }
}

async function getBranchName(branchId: string) {
  const { data: branches } = await inventoryService.listBranches()
  return branches.find((branch) => branch.id === branchId)?.name ?? "Cửa hàng"
}

async function getEmployeeName(employeeId: string) {
  const { data: employees } = await employeesService.listEmployees()
  return employees.find((employee) => employee.id === employeeId)?.name ?? "Nhân viên"
}

function canReviseClosedShift(shift: SalesShift) {
  return (
    shift.status === "closed" &&
    Boolean(shift.closedAt) &&
    Date.now() - new Date(shift.closedAt as string).getTime() <= 24 * 60 * 60 * 1000
  )
}

export const salesPointsService = {
  async listRooms(): Promise<SalesRoomListResponse> {
    if (shouldUseFakeApi()) {
      await wait(220)
      return { data: [...fakeRooms] }
    }

    const response = await apiClient.get<SalesRoomListResponse>("/sales-points/rooms")
    return response.data
  },

  async createRoom(payload: SalesRoomPayload): Promise<SalesRoom> {
    if (shouldUseFakeApi()) {
      await wait(320)
      const room: SalesRoom = {
        id: `room_${crypto.randomUUID()}`,
        ...payload,
        branchName: await getBranchName(payload.branchId),
        createdAt: new Date().toISOString(),
      }
      fakeRooms = [room, ...fakeRooms]
      return room
    }

    const response = await apiClient.post<SalesRoom>("/sales-points/rooms", payload)
    return response.data
  },

  async listTables(): Promise<SalesTableListResponse> {
    if (shouldUseFakeApi()) {
      await wait(220)
      return { data: [...fakeTables] }
    }

    const response = await apiClient.get<SalesTableListResponse>("/sales-points/tables")
    return response.data
  },

  async createTable(payload: SalesTablePayload): Promise<SalesTable> {
    if (shouldUseFakeApi()) {
      await wait(320)
      const room = fakeRooms.find((entry) => entry.id === payload.roomId)
      const table: SalesTable = {
        id: `table_${crypto.randomUUID()}`,
        ...payload,
        branchName: await getBranchName(payload.branchId),
        roomName: room?.name ?? "Phòng/lầu",
        createdAt: new Date().toISOString(),
      }
      fakeTables = [table, ...fakeTables]
      return table
    }

    const response = await apiClient.post<SalesTable>("/sales-points/tables", payload)
    return response.data
  },

  async listShifts(): Promise<SalesShiftListResponse> {
    if (shouldUseFakeApi()) {
      await wait(250)
      hydrateFakeShifts()
      return { data: [...fakeShifts] }
    }

    const response = await apiClient.get<SalesShiftListResponse>("/sales-points/shifts")
    return response.data
  },

  async getShift(id: string): Promise<SalesShift> {
    if (shouldUseFakeApi()) {
      await wait(180)
      hydrateFakeShifts()
      const shift = fakeShifts.find((entry) => entry.id === id)

      if (!shift) {
        throw new Error("Không tìm thấy ca làm.")
      }

      return shift
    }

    const response = await apiClient.get<SalesShift>(`/sales-points/shifts/${id}`)
    return response.data
  },

  async createShift(payload: SalesShiftPayload): Promise<SalesShift> {
    if (shouldUseFakeApi()) {
      await wait(380)
      hydrateFakeShifts()
      const shift: SalesShift = {
        id: `shift_${crypto.randomUUID()}`,
        ...payload,
        branchName: await getBranchName(payload.branchId),
        openedAt: new Date().toISOString(),
        revenue: 0,
        soldOrderCount: 0,
        status: "open",
        openedByEmployeeName: await getEmployeeName(payload.openedByEmployeeId),
      }
      fakeShifts = [shift, ...fakeShifts]
      persistFakeShifts()
      return shift
    }

    const response = await apiClient.post<SalesShift>("/sales-points/shifts", payload)
    return response.data
  },

  async closeShift(
    id: string,
    payload: CloseSalesShiftPayload,
  ): Promise<SalesShift> {
    if (shouldUseFakeApi()) {
      await wait(380)
      hydrateFakeShifts()
      const existing = fakeShifts.find((entry) => entry.id === id)

      if (!existing) {
        throw new Error("Không tìm thấy ca làm.")
      }

      if (existing.status === "closed" && !canReviseClosedShift(existing)) {
        throw new Error("Ca đã kết thúc quá 24 giờ và không thể sửa.")
      }

      const shift: SalesShift = {
        ...existing,
        ...payload,
        closedAt: new Date().toISOString(),
        closedByEmployeeName: await getEmployeeName(payload.closedByEmployeeId),
        status: "closed",
      }
      fakeShifts = fakeShifts.map((entry) => (entry.id === id ? shift : entry))
      persistFakeShifts()
      return shift
    }

    const response = await apiClient.put<SalesShift>(
      `/sales-points/shifts/${id}/close`,
      payload,
    )
    return response.data
  },

  async completeOrder(
    id: string,
    payload: CompletePosOrderPayload,
  ): Promise<CompletePosOrderResponse> {
    if (shouldUseFakeApi()) {
      await wait(420)
      hydrateFakeShifts()
      const existing = fakeShifts.find((entry) => entry.id === id)

      if (!existing) {
        throw new Error("Không tìm thấy ca làm.")
      }

      if (existing.status !== "open") {
        throw new Error("Ca đã kết thúc, không thể tạo đơn mới.")
      }

      const shift: SalesShift = {
        ...existing,
        revenue: existing.revenue + payload.totalAmount,
        soldOrderCount: (existing.soldOrderCount ?? 0) + 1,
      }
      fakeShifts = fakeShifts.map((entry) => (entry.id === id ? shift : entry))
      persistFakeShifts()

      return {
        orderCode: `POS-${String(shift.soldOrderCount).padStart(4, "0")}`,
        shift,
      }
    }

    const response = await apiClient.post<CompletePosOrderResponse>(
      `/sales-points/shifts/${id}/orders`,
      payload,
    )
    return response.data
  },
}

export { canReviseClosedShift }
