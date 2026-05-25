"use client"

import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns"
import { vi } from "date-fns/locale"
import {
  CalendarPlusIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  Loader2Icon,
  PlusIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react"
import { Fragment, useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useBranches } from "@/app/(dashboard)/branches/hooks/use-branches"
import { employeeRoleLabels } from "@/app/(dashboard)/employees/components/employees-data-table"
import { useEmployees } from "@/app/(dashboard)/employees/hooks/use-employees"
import { useScheduleEvents } from "@/app/(dashboard)/employees/schedule/hooks/use-schedules"
import {
  scheduleEventFormSchema,
  type ScheduleEventFormValues,
} from "@/app/(dashboard)/employees/schedule/schemas/schedule-schema"
import { normalizeError } from "@/lib/errors"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import { cn } from "@/lib/utils"
import { schedulesService } from "@/services/modules/schedules/schedules.service"
import { swrKeys } from "@/services/swr-keys"
import type { Branch } from "@/types/inventory"
import type { EmployeeDto } from "@/types/employees"
import type {
  ScheduleColor,
  ScheduleEventDto,
  ScheduleEventPayload,
  ScheduleView,
} from "@/types/schedules"

const viewLabels: Record<ScheduleView, string> = {
  month: "Month",
  week: "Week",
  day: "Day",
  agenda: "Agenda",
}

const viewShortcuts: Record<ScheduleView, string> = {
  month: "M",
  week: "W",
  day: "D",
  agenda: "A",
}

const colorOptions: ScheduleColor[] = [
  "sky",
  "amber",
  "violet",
  "rose",
  "emerald",
  "orange",
]

const eventColorClasses: Record<ScheduleColor, string> = {
  sky: "bg-sky-100 text-sky-900",
  amber: "bg-amber-100 text-amber-900",
  violet: "bg-violet-100 text-violet-900",
  rose: "bg-rose-100 text-rose-900",
  emerald: "bg-emerald-100 text-emerald-900",
  orange: "bg-orange-100 text-orange-900",
}

const colorDotClasses: Record<ScheduleColor, string> = {
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  rose: "bg-rose-500",
  emerald: "bg-emerald-500",
  orange: "bg-orange-500",
}

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const hourRows = Array.from({ length: 18 }, (_, index) => index + 6)

function toDateInputValue(date: Date) {
  return format(date, "yyyy-MM-dd")
}

function dateTimeToIso(date: string, time: string, fallback: string) {
  return new Date(`${date}T${time || fallback}:00`).toISOString()
}

function createDefaultValues(
  date: Date,
  employees: EmployeeDto[],
  branches: Branch[],
  event: ScheduleEventDto | null,
) {
  const start = event ? parseISO(event.startAt) : date
  const end = event ? parseISO(event.endAt) : date

  return {
    employeeId: event?.employeeId ?? employees[0]?.id ?? "",
    branchId: event?.branchId ?? branches[0]?.id ?? "",
    startDate: toDateInputValue(start),
    startTime: event ? format(start, "HH:mm") : "09:00",
    endDate: toDateInputValue(end),
    endTime: event ? format(end, "HH:mm") : "17:00",
    repeatWeekly: false,
    repeatMonthly: false,
    color: event?.color ?? "sky",
  } satisfies ScheduleEventFormValues
}

function toPayload(values: ScheduleEventFormValues): ScheduleEventPayload {
  return {
    employeeId: values.employeeId,
    branchId: values.branchId,
    startAt: dateTimeToIso(values.startDate, values.startTime, "09:00"),
    endAt: dateTimeToIso(values.endDate, values.endTime, "17:00"),
    allDay: false,
    repeatWeekly: values.repeatWeekly,
    repeatMonthly: values.repeatMonthly,
    color: values.color,
  }
}

function eventTouchesDay(event: ScheduleEventDto, day: Date) {
  const start = startOfDay(parseISO(event.startAt))
  const end = startOfDay(parseISO(event.endAt))
  const target = startOfDay(day)

  return target >= start && target <= end
}

function formatTimeRange(event: ScheduleEventDto) {
  return `${format(parseISO(event.startAt), "HH:mm")} - ${format(parseISO(event.endAt), "HH:mm")}`
}

function formatEmployeeRole(role: string) {
  return employeeRoleLabels[role as keyof typeof employeeRoleLabels] ?? role
}

function EmployeeScheduleAvatar({ event }: { event: ScheduleEventDto }) {
  return (
    <span className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background/60">
      {event.employeeThumbUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.employeeThumbUrl}
          alt={event.employeeThumbAlt ?? event.employeeName}
          className="size-full object-cover"
        />
      ) : (
        <UserRoundIcon className="size-4" />
      )}
    </span>
  )
}

function formatTitle(date: Date, view: ScheduleView) {
  if (view === "day") {
    return format(date, "EEE MMM d, yyyy", { locale: vi })
  }

  if (view === "agenda") {
    return `${format(date, "MMM", { locale: vi })} - ${format(addDays(date, 14), "MMM yyyy", { locale: vi })}`
  }

  return format(date, "MMMM yyyy", { locale: vi })
}

type EmployeeComboboxProps = {
  employees: EmployeeDto[]
  value: string
  onChange: (employeeId: string) => void
}

function EmployeeCombobox({ employees, value, onChange }: EmployeeComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const selectedEmployee = employees.find((employee) => employee.id === value)
  const visibleEmployees = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filteredEmployees = normalizedQuery
      ? employees.filter((employee) => {
          return (
            employee.name.toLowerCase().includes(normalizedQuery) ||
            employee.phone.includes(normalizedQuery) ||
            employee.username.toLowerCase().includes(normalizedQuery)
          )
        })
      : employees

    return filteredEmployees.slice(0, 10)
  }, [employees, query])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="min-w-0 truncate text-left">
            {selectedEmployee
              ? `${selectedEmployee.name} · ${selectedEmployee.phone}`
              : "Chọn nhân viên"}
          </span>
          <ChevronsUpDownIcon data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Tìm tên, username hoặc số điện thoại"
          />
          <CommandList>
            <CommandEmpty>Không tìm thấy nhân viên.</CommandEmpty>
            <CommandGroup>
              {visibleEmployees.map((employee) => (
                <CommandItem
                  key={employee.id}
                  data-checked={employee.id === value}
                  value={`${employee.name} ${employee.username} ${employee.phone}`}
                  onSelect={() => {
                    onChange(employee.id)
                    setQuery("")
                    setOpen(false)
                  }}
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{employee.name}</span>
                    <span className="text-xs text-muted-foreground">
                      @{employee.username} · {employee.phone}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

type ScheduleEventDialogProps = {
  open: boolean
  date: Date
  event: ScheduleEventDto | null
  employees: EmployeeDto[]
  branches: Branch[]
  onOpenChange: (open: boolean) => void
}

function ScheduleEventDialog({
  open,
  date,
  event,
  employees,
  branches,
  onOpenChange,
}: ScheduleEventDialogProps) {
  const { mutate } = useSWRConfig()
  const form = useForm<ScheduleEventFormValues>({
    resolver: zodFormResolver(scheduleEventFormSchema),
    defaultValues: createDefaultValues(date, employees, branches, event),
  })
  const employeeId = useWatch({ control: form.control, name: "employeeId" })
  const branchId = useWatch({ control: form.control, name: "branchId" })
  const repeatWeekly = useWatch({ control: form.control, name: "repeatWeekly" })
  const repeatMonthly = useWatch({ control: form.control, name: "repeatMonthly" })
  const color = useWatch({ control: form.control, name: "color" })

  useEffect(() => {
    if (open) {
      form.reset(createDefaultValues(date, employees, branches, event))
    }
  }, [branches, date, employees, event, form, open])

  async function handleSubmit(values: ScheduleEventFormValues) {
    try {
      if (event) {
        await schedulesService.updateEvent(event.id, toPayload(values))
      } else {
        await schedulesService.createEvent(toPayload(values))
      }
      await mutate(swrKeys.schedules.list)
      toast.success(event ? "Đã cập nhật lịch làm việc." : "Đã tạo lịch làm việc.")
      onOpenChange(false)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  async function handleDelete() {
    if (!event) {
      return
    }

    try {
      await schedulesService.deleteEvent(event.id)
      await mutate(swrKeys.schedules.list)
      toast.success("Đã xóa lịch làm việc.")
      onOpenChange(false)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  const isSubmitting = form.formState.isSubmitting
  const dialogTitle = event ? "Chỉnh sửa lịch làm việc" : "Tạo lịch làm việc"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>
            Chọn nhân viên, cửa hàng/kho và khung giờ làm việc.
          </DialogDescription>
        </DialogHeader>

        <form
          id="schedule-event-form"
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <Field data-invalid={!!form.formState.errors.employeeId}>
            <FieldLabel>Nhân viên</FieldLabel>
            <EmployeeCombobox
              employees={employees}
              value={employeeId}
              onChange={(value) =>
                form.setValue("employeeId", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
            <FieldError errors={[form.formState.errors.employeeId]} />
          </Field>

          <Field data-invalid={!!form.formState.errors.branchId}>
            <FieldLabel>Cửa hàng/kho</FieldLabel>
            <Select
              value={branchId || undefined}
              onValueChange={(value) =>
                form.setValue("branchId", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn cửa hàng/kho" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FieldError errors={[form.formState.errors.branchId]} />
          </Field>

          <div className="grid gap-4 md:grid-cols-[1fr_0.55fr]">
            <Field data-invalid={!!form.formState.errors.startDate}>
              <FieldLabel htmlFor="schedule-start-date">Ngày bắt đầu</FieldLabel>
              <Input
                id="schedule-start-date"
                type="date"
                aria-invalid={!!form.formState.errors.startDate}
                {...form.register("startDate")}
              />
              <FieldError errors={[form.formState.errors.startDate]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="schedule-start-time">Giờ bắt đầu</FieldLabel>
              <Input
                id="schedule-start-time"
                type="time"
                {...form.register("startTime")}
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_0.55fr]">
            <Field data-invalid={!!form.formState.errors.endDate}>
              <FieldLabel htmlFor="schedule-end-date">Ngày kết thúc</FieldLabel>
              <Input
                id="schedule-end-date"
                type="date"
                aria-invalid={!!form.formState.errors.endDate}
                {...form.register("endDate")}
              />
              <FieldError errors={[form.formState.errors.endDate]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="schedule-end-time">Giờ kết thúc</FieldLabel>
              <Input
                id="schedule-end-time"
                type="time"
                {...form.register("endTime")}
              />
            </Field>
          </div>

          {!event ? (
            <div className="grid gap-3 md:grid-cols-2">
              <label className="flex items-center gap-2 rounded-lg border p-3 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-foreground"
                  checked={repeatWeekly}
                  onChange={(inputEvent) => {
                    const checked = inputEvent.target.checked
                    form.setValue("repeatWeekly", checked, {
                      shouldDirty: true,
                    })
                    if (checked) {
                      form.setValue("repeatMonthly", false, {
                        shouldDirty: true,
                      })
                    }
                  }}
                />
                Lặp lại trong tuần
              </label>
              <label className="flex items-center gap-2 rounded-lg border p-3 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-foreground"
                  checked={repeatMonthly}
                  onChange={(inputEvent) => {
                    const checked = inputEvent.target.checked
                    form.setValue("repeatMonthly", checked, {
                      shouldDirty: true,
                    })
                    if (checked) {
                      form.setValue("repeatWeekly", false, {
                        shouldDirty: true,
                      })
                    }
                  }}
                />
                Lặp lại trong tháng
              </label>
            </div>
          ) : null}

          <Field>
            <FieldLabel>Màu lịch</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={cn(
                    "rounded-full",
                    colorDotClasses[option],
                    color === option && "ring-2 ring-ring ring-offset-2",
                  )}
                  onClick={() =>
                    form.setValue("color", option, {
                      shouldDirty: true,
                    })
                  }
                >
                  {color === option ? <CheckIcon /> : null}
                  <span className="sr-only">Chọn màu {option}</span>
                </Button>
              ))}
            </div>
          </Field>
        </form>

        <DialogFooter>
          {event ? (
            <Button
              type="button"
              variant="outline"
              className="mr-auto"
              onClick={handleDelete}
            >
              <Trash2Icon data-icon="inline-start" />
              Xóa
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type="submit" form="schedule-event-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : (
              <CalendarPlusIcon data-icon="inline-start" />
            )}
            {event ? "Lưu thay đổi" : "Lưu lịch"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function MonthView({
  currentDate,
  events,
  onEventClick,
}: {
  currentDate: Date
  events: ScheduleEventDto[]
  onEventClick: (event: ScheduleEventDto) => void
}) {
  const monthStart = startOfMonth(currentDate)
  const days = eachDayOfInterval({
    start: startOfWeek(monthStart),
    end: endOfWeek(endOfMonth(monthStart)),
  })

  return (
    <div className="grid grid-cols-7 border-t">
      {weekDays.map((day) => (
        <div
          key={day}
          className="border-b py-3 text-center text-sm text-muted-foreground"
        >
          {day}
        </div>
      ))}
      {days.map((day) => {
        const dayEvents = events.filter((event) => eventTouchesDay(event, day))

        return (
          <div
            key={day.toISOString()}
            className={cn(
              "min-h-36 border-b border-r p-2",
              !isSameMonth(day, currentDate) && "bg-muted/20 text-muted-foreground",
            )}
          >
            <div
              className={cn(
                "mb-2 flex size-7 items-center justify-center rounded-full text-sm",
                isSameDay(day, new Date()) && "bg-foreground text-background",
              )}
            >
              {format(day, "d")}
            </div>
            <div className="flex flex-col gap-1">
              {dayEvents.slice(0, 3).map((event) => (
                <button
                  key={event.id}
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-1 truncate rounded px-2 py-1 text-left text-xs font-medium",
                    eventColorClasses[event.color],
                  )}
                  onClick={() => onEventClick(event)}
                >
                  <EmployeeScheduleAvatar event={event} />
                  <span className="truncate">{event.employeeName}</span>
                </button>
              ))}
              {dayEvents.length > 3 ? (
                <span className="text-xs text-muted-foreground">
                  + {dayEvents.length - 3} more
                </span>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TimelineEvent({
  event,
  onEventClick,
}: {
  event: ScheduleEventDto
  onEventClick: (event: ScheduleEventDto) => void
}) {
  return (
    <button
      type="button"
      className={cn(
        "w-full rounded px-2 py-1 text-left text-xs font-medium",
        eventColorClasses[event.color],
      )}
      onClick={() => onEventClick(event)}
    >
      <div className="flex items-center gap-1">
        <EmployeeScheduleAvatar event={event} />
        <span>{event.employeeName}</span>
      </div>
      <div className="font-normal opacity-80">{formatEmployeeRole(event.employeeRole)}</div>
      <div className="font-normal opacity-80">{formatTimeRange(event)}</div>
      <div className="font-normal opacity-80">{event.branchName}</div>
    </button>
  )
}

function WeekView({
  currentDate,
  events,
  onEventClick,
}: {
  currentDate: Date
  events: ScheduleEventDto[]
  onEventClick: (event: ScheduleEventDto) => void
}) {
  const days = eachDayOfInterval({
    start: startOfWeek(currentDate),
    end: endOfWeek(currentDate),
  })

  return (
    <div className="overflow-auto border-t">
      <div className="grid min-w-[960px] grid-cols-[90px_repeat(7,1fr)]">
        <div className="border-b p-3 text-sm text-muted-foreground">GMT+7</div>
        {days.map((day) => (
          <div key={day.toISOString()} className="border-b p-3 text-center text-sm">
            <span className={isSameDay(day, new Date()) ? "font-semibold" : ""}>
              {format(day, "EEE d")}
            </span>
          </div>
        ))}
        <div className="border-b p-3 text-sm text-muted-foreground">All day</div>
        {days.map((day) => (
          <div key={`all-${day.toISOString()}`} className="min-h-16 border-b border-l p-2">
            {events
              .filter((event) => event.allDay && eventTouchesDay(event, day))
              .map((event) => (
                <TimelineEvent key={event.id} event={event} onEventClick={onEventClick} />
              ))}
          </div>
        ))}
        {hourRows.map((hour) => (
          <Fragment key={`week-hour-${hour}`}>
            <div
              className="min-h-20 border-b p-3 text-sm text-muted-foreground"
            >
              {hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
            </div>
            {days.map((day) => (
              <div
                key={`${day.toISOString()}-${hour}`}
                className="min-h-20 border-b border-l p-1"
              >
                {events
                  .filter((event) => {
                    const start = parseISO(event.startAt)
                    return !event.allDay && isSameDay(start, day) && start.getHours() === hour
                  })
                  .map((event) => (
                    <TimelineEvent key={event.id} event={event} onEventClick={onEventClick} />
                  ))}
              </div>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  )
}

function DayView({
  currentDate,
  events,
  onEventClick,
}: {
  currentDate: Date
  events: ScheduleEventDto[]
  onEventClick: (event: ScheduleEventDto) => void
}) {
  return (
    <div className="overflow-auto border-t">
      <div className="grid min-w-[760px] grid-cols-[90px_1fr]">
        {hourRows.map((hour) => (
          <Fragment key={`day-hour-row-${hour}`}>
            <div
              className="min-h-20 border-b p-3 text-sm text-muted-foreground"
            >
              {hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
            </div>
            <div key={`day-events-${hour}`} className="min-h-20 border-b border-l p-1">
              {events
                .filter((event) => {
                  const start = parseISO(event.startAt)
                  return !event.allDay && isSameDay(start, currentDate) && start.getHours() === hour
                })
                .map((event) => (
                  <TimelineEvent key={event.id} event={event} onEventClick={onEventClick} />
                ))}
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  )
}

function AgendaView({
  currentDate,
  events,
  onEventClick,
}: {
  currentDate: Date
  events: ScheduleEventDto[]
  onEventClick: (event: ScheduleEventDto) => void
}) {
  const days = eachDayOfInterval({
    start: startOfDay(currentDate),
    end: addDays(startOfDay(currentDate), 14),
  })

  return (
    <div className="flex flex-col gap-6 border-t p-4">
      {days.map((day) => {
        const dayEvents = events.filter((event) => eventTouchesDay(event, day))

        if (!dayEvents.length) {
          return null
        }

        return (
          <div key={day.toISOString()} className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium uppercase">
                {format(day, "d MMM, EEEE", { locale: vi })}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
            {dayEvents.map((event) => (
              <button
                key={event.id}
                type="button"
                className={cn("rounded p-3 text-left", eventColorClasses[event.color])}
                onClick={() => onEventClick(event)}
              >
                <div className="flex items-center gap-2 font-medium">
                  <EmployeeScheduleAvatar event={event} />
                  {event.employeeName}
                </div>
                <div className="text-sm opacity-80">
                  {formatEmployeeRole(event.employeeRole)}
                </div>
                <div className="text-sm opacity-80">
                  {formatTimeRange(event)} · {event.branchName}
                </div>
              </button>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export default function EmployeeSchedulePage() {
  const { data: eventsData } = useScheduleEvents()
  const { data: employeesData } = useEmployees()
  const { data: branchesData } = useBranches()
  const [view, setView] = useState<ScheduleView>("month")
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [branchFilter, setBranchFilter] = useState("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEventDto | null>(null)
  const events = useMemo(() => eventsData?.data ?? [], [eventsData?.data])
  const employees = employeesData?.data ?? []
  const branches = branchesData?.data ?? []
  const filteredEvents = useMemo(
    () =>
      branchFilter === "all"
        ? events
        : events.filter((event) => event.branchId === branchFilter),
    [branchFilter, events],
  )

  function goToday() {
    setCurrentDate(new Date())
  }

  function goPrevious() {
    setCurrentDate((date) =>
      view === "month"
        ? subMonths(date, 1)
        : view === "week" || view === "agenda"
          ? subWeeks(date, 1)
          : subDays(date, 1),
    )
  }

  function goNext() {
    setCurrentDate((date) =>
      view === "month"
        ? addMonths(date, 1)
        : view === "week" || view === "agenda"
          ? addWeeks(date, 1)
          : addDays(date, 1),
    )
  }

  function openCreateDialog() {
    setSelectedEvent(null)
    setDialogOpen(true)
  }

  function openEditDialog(event: ScheduleEventDto) {
    setSelectedEvent(event)
    setDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Lịch làm việc</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý lịch làm theo nhân viên và cửa hàng/kho.
        </p>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" onClick={goToday}>
                Today
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={goPrevious}>
                <ChevronLeftIcon />
                <span className="sr-only">Trước</span>
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={goNext}>
                <ChevronRightIcon />
                <span className="sr-only">Sau</span>
              </Button>
              <h2 className="text-xl font-semibold">{formatTitle(currentDate, view)}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Select value={branchFilter} onValueChange={setBranchFilter}>
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="Tất cả cửa hàng/kho" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Tất cả cửa hàng/kho</SelectItem>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline">
                    {viewLabels[view]}
                    <ChevronDownIcon data-icon="inline-end" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                  {Object.entries(viewLabels).map(([value, label]) => (
                    <DropdownMenuItem
                      key={value}
                      onSelect={() => setView(value as ScheduleView)}
                    >
                      {label}
                      <DropdownMenuShortcut>
                        {viewShortcuts[value as ScheduleView]}
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button type="button" onClick={openCreateDialog}>
                <PlusIcon data-icon="inline-start" />
                Tạo lịch
              </Button>
            </div>
          </div>

          {view === "month" ? (
            <MonthView
              currentDate={currentDate}
              events={filteredEvents}
              onEventClick={openEditDialog}
            />
          ) : null}
          {view === "week" ? (
            <WeekView
              currentDate={currentDate}
              events={filteredEvents}
              onEventClick={openEditDialog}
            />
          ) : null}
          {view === "day" ? (
            <DayView
              currentDate={currentDate}
              events={filteredEvents}
              onEventClick={openEditDialog}
            />
          ) : null}
          {view === "agenda" ? (
            <AgendaView
              currentDate={currentDate}
              events={filteredEvents}
              onEventClick={openEditDialog}
            />
          ) : null}
        </CardContent>
      </Card>

      <ScheduleEventDialog
        open={dialogOpen}
        date={currentDate}
        event={selectedEvent}
        employees={employees}
        branches={branches}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setSelectedEvent(null)
          }
        }}
      />
    </div>
  )
}
