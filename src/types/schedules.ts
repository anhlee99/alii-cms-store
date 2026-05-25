export type ScheduleView = "month" | "week" | "day" | "agenda"

export type ScheduleColor = "sky" | "amber" | "violet" | "rose" | "emerald" | "orange"

export type ScheduleEventDto = {
  id: string
  employeeId: string
  employeeName: string
  employeeRole: string
  employeeThumbUrl?: string
  employeeThumbAlt?: string
  branchId: string
  branchName: string
  startAt: string
  endAt: string
  allDay: boolean
  color: ScheduleColor
  createdAt: string
}

export type ScheduleEventPayload = {
  employeeId: string
  branchId: string
  startAt: string
  endAt: string
  allDay: boolean
  repeatWeekly?: boolean
  repeatMonthly?: boolean
  color: ScheduleColor
}

export type ScheduleEventListResponse = {
  data: ScheduleEventDto[]
}
