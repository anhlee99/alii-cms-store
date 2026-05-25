import { apiClient } from "@/services/api-client"
import { filesService } from "@/services/modules/files/files.service"
import type {
  EmployeeDto,
  EmployeeListResponse,
  EmployeePayload,
} from "@/types/employees"
import type { FileAsset } from "@/types/files"

type FakeEmployee = EmployeeDto & {
  password: string
}

let fakeEmployees: FakeEmployee[] = [
  {
    id: "emp_001",
    name: "Nguyen Minh Anh",
    phone: "0901234567",
    thumbId: "file_001",
    gender: "female",
    birthday: "1996-04-12",
    username: "minhanh",
    password: "demo1234",
    role: "cashier",
    status: "active",
    fileIds: [],
    createdAt: "2026-05-22T08:30:00.000Z",
  },
  {
    id: "emp_002",
    name: "Tran Bao Chau",
    phone: "0912345678",
    thumbId: "file_002",
    gender: "male",
    birthday: "1992-11-02",
    username: "baochau",
    password: "demo1234",
    role: "manager",
    status: "active",
    fileIds: [],
    createdAt: "2026-05-21T04:20:00.000Z",
  },
  {
    id: "emp_003",
    name: "Le Quoc Bao",
    phone: "0987654321",
    thumbId: "",
    gender: "other",
    birthday: "1998-08-18",
    username: "quocbao",
    password: "demo1234",
    role: "warehouse",
    status: "inactive",
    fileIds: [],
    createdAt: "2026-05-20T11:15:00.000Z",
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

async function enrichEmployee(employee: FakeEmployee): Promise<EmployeeDto> {
  const { data: files } = await filesService.listFiles()
  const thumb = files.find((file) => file.id === employee.thumbId) ?? null
  const employeeFiles = employee.fileIds
    .map((id) => files.find((file) => file.id === id))
    .filter((file): file is FileAsset => Boolean(file))
  const { password, ...safeEmployee } = employee
  void password

  return {
    ...safeEmployee,
    thumb,
    files: employeeFiles,
  }
}

function payloadToEmployee(
  payload: EmployeePayload,
  existing?: FakeEmployee,
): FakeEmployee {
  return {
    id: existing?.id ?? `emp_${crypto.randomUUID()}`,
    name: payload.name,
    phone: payload.phone,
    thumbId: payload.thumbId,
    gender: payload.gender,
    birthday: payload.birthday,
    username: payload.username,
    password: payload.password || existing?.password || "",
    role: payload.role,
    status: payload.status,
    fileIds: payload.fileIds,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  }
}

export const employeesService = {
  async listEmployees(): Promise<EmployeeListResponse> {
    if (shouldUseFakeApi()) {
      await wait(260)
      return {
        data: await Promise.all(fakeEmployees.map(enrichEmployee)),
      }
    }

    const response = await apiClient.get<EmployeeListResponse>("/employees")
    return response.data
  },

  async createEmployee(payload: EmployeePayload): Promise<EmployeeDto> {
    if (shouldUseFakeApi()) {
      await wait(420)
      const employee = payloadToEmployee(payload)
      fakeEmployees = [employee, ...fakeEmployees]
      return enrichEmployee(employee)
    }

    const response = await apiClient.post<EmployeeDto>("/employees", payload)
    return response.data
  },

  async updateEmployee(id: string, payload: EmployeePayload): Promise<EmployeeDto> {
    if (shouldUseFakeApi()) {
      await wait(420)
      const existing = fakeEmployees.find((employee) => employee.id === id)
      const employee = payloadToEmployee(payload, existing)

      fakeEmployees = fakeEmployees.map((item) =>
        item.id === id ? employee : item,
      )
      return enrichEmployee(employee)
    }

    const response = await apiClient.put<EmployeeDto>(`/employees/${id}`, payload)
    return response.data
  },
}
