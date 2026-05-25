"use client"

import { EditIcon, ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type {
  EmployeeDto,
  EmployeeGender,
  EmployeeRole,
  EmployeeStatus,
} from "@/types/employees"

type EmployeesDataTableProps = {
  employees: EmployeeDto[]
  loading: boolean
  onEdit: (employee: EmployeeDto) => void
}

export const employeeRoleLabels: Record<EmployeeRole, string> = {
  admin: "Quản trị",
  manager: "Quản lý",
  cashier: "Thu ngân",
  warehouse: "Kho",
  staff: "Nhân viên",
}

const genderLabels: Record<EmployeeGender, string> = {
  male: "Nam",
  female: "Nữ",
  other: "Khác",
}

const statusLabels: Record<EmployeeStatus, string> = {
  active: "Hoạt động",
  inactive: "Tạm ngưng",
}

const statusVariants: Record<
  EmployeeStatus,
  React.ComponentProps<typeof Badge>["variant"]
> = {
  active: "secondary",
  inactive: "outline",
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
  }).format(new Date(value))
}

export function EmployeesDataTable({
  employees,
  loading,
  onEdit,
}: EmployeesDataTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nhân viên</TableHead>
            <TableHead>Liên hệ</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Giới tính</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Ngày tạo</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={7}>
                  <Skeleton className="h-10 w-full" />
                </TableCell>
              </TableRow>
            ))
          ) : employees.length ? (
            employees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell>
                  <div className="flex min-w-64 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                      {employee.thumb?.fullUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={employee.thumb.fullUrl}
                          alt={employee.thumb.fileAlt}
                          className="size-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">{employee.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        @{employee.username}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{employee.phone}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(employee.birthday)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{employeeRoleLabels[employee.role]}</Badge>
                </TableCell>
                <TableCell>{genderLabels[employee.gender]}</TableCell>
                <TableCell>
                  <Badge variant={statusVariants[employee.status]}>
                    {statusLabels[employee.status]}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(employee.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" onClick={() => onEdit(employee)}>
                    <EditIcon data-icon="inline-start" />
                    Sửa
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={7}
                className="h-24 text-center text-muted-foreground"
              >
                Không tìm thấy nhân viên phù hợp.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
