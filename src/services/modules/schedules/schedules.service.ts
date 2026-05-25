import { apiClient } from "@/services/api-client"
import { employeesService } from "@/services/modules/employees/employees.service"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import type {
  ScheduleEventDto,
  ScheduleEventListResponse,
  ScheduleEventPayload,
} from "@/types/schedules"

let fakeScheduleEvents: ScheduleEventDto[] = [
  {
    id: "schedule_001",
    employeeId: "emp_001",
    employeeName: "Nguyen Minh Anh",
    employeeRole: "cashier",
    employeeThumbUrl:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80",
    employeeThumbAlt: "Nguyen Minh Anh",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    startAt: "2026-05-24T10:00:00.000",
    endAt: "2026-05-24T11:00:00.000",
    allDay: false,
    color: "sky",
    createdAt: "2026-05-20T03:00:00.000Z",
  },
  {
    id: "schedule_002",
    employeeId: "emp_002",
    employeeName: "Tran Bao Chau",
    employeeRole: "manager",
    employeeThumbUrl:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=500&q=80",
    employeeThumbAlt: "Tran Bao Chau",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    startAt: "2026-05-25T12:00:00.000",
    endAt: "2026-05-25T13:15:00.000",
    allDay: false,
    color: "emerald",
    createdAt: "2026-05-21T04:20:00.000Z",
  },
  {
    id: "schedule_003",
    employeeId: "emp_003",
    employeeName: "Le Quoc Bao",
    employeeRole: "warehouse",
    branchId: "branch_warehouse",
    branchName: "Kho tổng",
    startAt: "2026-05-28T07:30:00.000",
    endAt: "2026-05-28T16:30:00.000",
    allDay: false,
    color: "violet",
    createdAt: "2026-05-22T08:30:00.000Z",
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

async function enrichPayload(
  payload: ScheduleEventPayload,
  id = `schedule_${crypto.randomUUID()}`,
  createdAt = new Date().toISOString(),
): Promise<ScheduleEventDto> {
  const [{ data: employees }, { data: branches }] = await Promise.all([
    employeesService.listEmployees(),
    inventoryService.listBranches(),
  ])
  const employee = employees.find((item) => item.id === payload.employeeId)
  const branch = branches.find((item) => item.id === payload.branchId)

  return {
    id,
    employeeId: payload.employeeId,
    employeeName: employee?.name ?? "Nhân viên",
    employeeRole: employee?.role ?? "staff",
    employeeThumbUrl: employee?.thumb?.fullUrl,
    employeeThumbAlt: employee?.thumb?.fileAlt ?? employee?.name,
    branchId: payload.branchId,
    branchName: branch?.name ?? "Cửa hàng/kho",
    startAt: payload.startAt,
    endAt: payload.endAt,
    allDay: payload.allDay,
    color: payload.color,
    createdAt,
  }
}

function createLocalDateTime(date: Date, source: Date) {
  const next = new Date(date)
  next.setHours(
    source.getHours(),
    source.getMinutes(),
    source.getSeconds(),
    source.getMilliseconds(),
  )
  return next
}

function getRepeatEndDate(
  start: Date,
  repeatWeekly?: boolean,
  repeatMonthly?: boolean,
) {
  const end = new Date(start)

  if (repeatMonthly) {
    end.setMonth(start.getMonth() + 1, 0)
    end.setHours(23, 59, 59, 999)
    return end
  }

  if (repeatWeekly) {
    const dayOffset = 6 - start.getDay()
    end.setDate(start.getDate() + dayOffset)
    end.setHours(23, 59, 59, 999)
    return end
  }

  return start
}

function createPayloadOccurrences(payload: ScheduleEventPayload) {
  if (!payload.repeatWeekly && !payload.repeatMonthly) {
    return [{ ...payload, repeatWeekly: false, repeatMonthly: false }]
  }

  const start = new Date(payload.startAt)
  const end = new Date(payload.endAt)
  const repeatEnd = getRepeatEndDate(start, payload.repeatWeekly, payload.repeatMonthly)
  const occurrences: ScheduleEventPayload[] = []
  const overnight =
    end.getHours() < start.getHours() ||
    (end.getHours() === start.getHours() &&
      end.getMinutes() <= start.getMinutes())

  for (
    const currentDate = new Date(start);
    currentDate <= repeatEnd;
    currentDate.setDate(currentDate.getDate() + 1)
  ) {
    const occurrenceStart = createLocalDateTime(currentDate, start)
    const occurrenceEndDate = new Date(currentDate)

    if (overnight) {
      occurrenceEndDate.setDate(occurrenceEndDate.getDate() + 1)
    }

    const occurrenceEnd = createLocalDateTime(occurrenceEndDate, end)

    occurrences.push({
      ...payload,
      startAt: occurrenceStart.toISOString(),
      endAt: occurrenceEnd.toISOString(),
      repeatWeekly: false,
      repeatMonthly: false,
    })
  }

  return occurrences
}

export const schedulesService = {
  async listEvents(): Promise<ScheduleEventListResponse> {
    if (shouldUseFakeApi()) {
      await wait(220)
      return { data: [...fakeScheduleEvents] }
    }

    const response = await apiClient.get<ScheduleEventListResponse>("/schedules")
    return response.data
  },

  async createEvent(payload: ScheduleEventPayload): Promise<ScheduleEventDto> {
    if (shouldUseFakeApi()) {
      await wait(360)
      const events = await Promise.all(
        createPayloadOccurrences(payload).map((occurrence) =>
          enrichPayload(occurrence),
        ),
      )
      const [event] = events
      if (!event) {
        throw new Error("Không thể tạo lịch làm việc.")
      }
      fakeScheduleEvents = [...events, ...fakeScheduleEvents]
      return event
    }

    const response = await apiClient.post<ScheduleEventDto>("/schedules", payload)
    return response.data
  },

  async updateEvent(id: string, payload: ScheduleEventPayload): Promise<ScheduleEventDto> {
    if (shouldUseFakeApi()) {
      await wait(360)
      const existing = fakeScheduleEvents.find((event) => event.id === id)
      const event = await enrichPayload(
        { ...payload, repeatWeekly: false, repeatMonthly: false },
        id,
        existing?.createdAt,
      )

      fakeScheduleEvents = fakeScheduleEvents.map((item) =>
        item.id === id ? event : item,
      )
      return event
    }

    const response = await apiClient.put<ScheduleEventDto>(`/schedules/${id}`, payload)
    return response.data
  },

  async deleteEvent(id: string): Promise<void> {
    if (shouldUseFakeApi()) {
      await wait(260)
      fakeScheduleEvents = fakeScheduleEvents.filter((event) => event.id !== id)
      return
    }

    await apiClient.delete(`/schedules/${id}`)
  },
}
