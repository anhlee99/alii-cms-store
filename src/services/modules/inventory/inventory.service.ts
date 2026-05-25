import { apiClient } from "@/services/api-client"
import { productsService } from "@/services/modules/products/products.service"
import type {
  Branch,
  BranchPayload,
  InventoryBalance,
  InventoryVoucherPayload,
  StockLedger,
  StockVoucher,
} from "@/types/inventory"

let fakeBranches: Branch[] = [
  {
    id: "branch_main",
    name: "Cửa hàng trung tâm",
    address: "12 Nguyễn Huệ, Quận 1",
    type: "store",
    status: "active",
  },
  {
    id: "branch_warehouse",
    name: "Kho tổng",
    address: "88 Xa lộ Hà Nội",
    type: "warehouse",
    status: "active",
  },
]

let fakeBalances: InventoryBalance[] = [
  {
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    productId: "prod_001",
    productName: "Trà đào cam sả",
    variantId: "variant_001",
    variantName: "Ly tiêu chuẩn",
    skuCode: "TRA-DAO-001",
    unitId: "unit_001_base",
    unitName: "Ly",
    quantity: 42,
    lastCheckedAt: "2026-05-24T08:15:00.000Z",
  },
  {
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    productId: "prod_002",
    productName: "Matcha latte",
    variantId: "variant_002",
    variantName: "Ly tiêu chuẩn",
    skuCode: "MATCHA-001",
    unitId: "unit_002_base",
    unitName: "Ly",
    quantity: 18,
    lastCheckedAt: "2026-05-24T08:20:00.000Z",
  },
  {
    branchId: "branch_warehouse",
    branchName: "Kho tổng",
    productId: "prod_003",
    productName: "Bánh mì thịt",
    variantId: "variant_003",
    variantName: "Phần tiêu chuẩn",
    skuCode: "BANH-MI-001",
    unitId: "unit_003_base",
    unitName: "Phần",
    quantity: 120,
    lastCheckedAt: "2026-05-24T07:45:00.000Z",
  },
]

let fakeVouchers: StockVoucher[] = [
  {
    id: "voucher_001",
    code: "IMP-240501",
    type: "in",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    totalQuantity: 50,
    attachmentFileIds: [],
    note: "Nhập tồn đầu kỳ",
    createdAt: "2026-05-20T03:00:00.000Z",
  },
  {
    id: "voucher_002",
    code: "ADJ-240503",
    type: "adjust",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    totalQuantity: 8,
    attachmentFileIds: [],
    note: "Điều chỉnh kiểm kê",
    createdAt: "2026-05-23T10:10:00.000Z",
  },
]

let fakeLedgers: StockLedger[] = [
  {
    id: "ledger_001",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    productId: "prod_001",
    productName: "Trà đào cam sả",
    variantId: "variant_001",
    skuCode: "TRA-DAO-001",
    unitId: "unit_001_base",
    unitName: "Ly",
    type: "in",
    qtyChange: 50,
    balance: 50,
    refId: "IMP-240501",
    importPrice: 18000,
    createdAt: "2026-05-20T03:00:00.000Z",
  },
  {
    id: "ledger_002",
    branchId: "branch_main",
    branchName: "Cửa hàng trung tâm",
    productId: "prod_001",
    productName: "Trà đào cam sả",
    variantId: "variant_001",
    skuCode: "TRA-DAO-001",
    unitId: "unit_001_base",
    unitName: "Ly",
    type: "adjust",
    qtyChange: -8,
    balance: 42,
    refId: "ADJ-240503",
    createdAt: "2026-05-23T10:10:00.000Z",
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

function getBranch(branchId: string) {
  return fakeBranches.find((branch) => branch.id === branchId)
}

async function getProductLine(productId: string, variantId: string, unitId: string) {
  const { data: products } = await productsService.listProducts()
  const product = products.find((item) => item.id === productId)
  const unit = product?.variant.units.find((item) => item.id === unitId)

  return {
    productId,
    productName: product?.name ?? "Sản phẩm",
    variantId,
    variantName: product?.variant.name ?? "Biến thể",
    skuCode: product?.variant.skuCode ?? "-",
    unitId,
    unitName: unit?.unitName ?? "Đơn vị",
  }
}

function createVoucherCode(type: InventoryVoucherPayload["type"]) {
  const prefix =
    type === "in"
      ? "IMP"
      : type === "out"
        ? "OUT"
        : type === "transfer"
          ? "TRF"
          : "ADJ"
  return `${prefix}-${Date.now().toString().slice(-6)}`
}

function upsertBalance(
  branch: Branch,
  line: Awaited<ReturnType<typeof getProductLine>>,
  qtyChange: number,
) {
  const current = fakeBalances.find(
    (balance) =>
      balance.branchId === branch.id &&
      balance.variantId === line.variantId &&
      balance.unitId === line.unitId,
  )
  const nextQuantity = (current?.quantity ?? 0) + qtyChange

  if (current) {
    current.quantity = nextQuantity
    current.lastCheckedAt = new Date().toISOString()
    return current
  }

  const created: InventoryBalance = {
    branchId: branch.id,
    branchName: branch.name,
    productId: line.productId,
    productName: line.productName,
    variantId: line.variantId,
    variantName: line.variantName,
    skuCode: line.skuCode,
    unitId: line.unitId,
    unitName: line.unitName,
    quantity: nextQuantity,
    lastCheckedAt: new Date().toISOString(),
  }

  fakeBalances.unshift(created)
  return created
}

export const inventoryService = {
  async listBranches(): Promise<{ data: Branch[] }> {
    if (shouldUseFakeApi()) {
      await wait(180)
      return { data: [...fakeBranches] }
    }

    const response = await apiClient.get<{ data: Branch[] }>("/branches")
    return response.data
  },

  async createBranch(payload: BranchPayload): Promise<Branch> {
    if (shouldUseFakeApi()) {
      await wait(300)
      const branch: Branch = {
        id: `branch_${crypto.randomUUID()}`,
        ...payload,
      }
      fakeBranches = [branch, ...fakeBranches]
      return branch
    }

    const response = await apiClient.post<Branch>("/branches", payload)
    return response.data
  },

  async updateBranch(id: string, payload: BranchPayload): Promise<Branch> {
    if (shouldUseFakeApi()) {
      await wait(300)
      const branch: Branch = { id, ...payload }
      fakeBranches = fakeBranches.map((item) => (item.id === id ? branch : item))
      fakeBalances = fakeBalances.map((balance) =>
        balance.branchId === id ? { ...balance, branchName: branch.name } : balance,
      )
      fakeLedgers = fakeLedgers.map((ledger) =>
        ledger.branchId === id ? { ...ledger, branchName: branch.name } : ledger,
      )
      fakeVouchers = fakeVouchers.map((voucher) =>
        voucher.branchId === id
          ? { ...voucher, branchName: branch.name }
          : voucher.targetBranchId === id
            ? { ...voucher, targetBranchName: branch.name }
            : voucher,
      )
      return branch
    }

    const response = await apiClient.put<Branch>(`/branches/${id}`, payload)
    return response.data
  },

  async listBalances(): Promise<{ data: InventoryBalance[] }> {
    if (shouldUseFakeApi()) {
      await wait(220)
      return { data: [...fakeBalances] }
    }

    const response = await apiClient.get<{ data: InventoryBalance[] }>(
      "/inventories",
    )
    return response.data
  },

  async listLedgers(variantId?: string): Promise<{ data: StockLedger[] }> {
    if (shouldUseFakeApi()) {
      await wait(220)
      return {
        data: variantId
          ? fakeLedgers.filter((ledger) => ledger.variantId === variantId)
          : [...fakeLedgers],
      }
    }

    const response = await apiClient.get<{ data: StockLedger[] }>(
      "/stock-ledgers",
      {
        params: { variantId },
      },
    )
    return response.data
  },

  async listVouchers(): Promise<{ data: StockVoucher[] }> {
    if (shouldUseFakeApi()) {
      await wait(220)
      return { data: [...fakeVouchers] }
    }

    const response = await apiClient.get<{ data: StockVoucher[] }>(
      "/stock-vouchers",
    )
    return response.data
  },

  async createVoucher(payload: InventoryVoucherPayload): Promise<{ data: StockLedger[] }> {
    if (shouldUseFakeApi()) {
      await wait(450)
      const sourceBranch = getBranch(payload.branchId)
      const targetBranch = payload.targetBranchId
        ? getBranch(payload.targetBranchId)
        : undefined

      if (!sourceBranch) {
        throw new Error("Không tìm thấy cửa hàng/kho.")
      }

      const code = createVoucherCode(payload.type)
      const createdLedgers: StockLedger[] = []
      const createdAt = new Date().toISOString()

      for (const line of payload.lines) {
        const productLine = await getProductLine(
          line.productId,
          line.variantId,
          line.unitId,
        )
        const qtyChange =
          payload.type === "adjust"
            ? line.quantity
            : payload.type === "out"
              ? -Math.abs(line.quantity)
              : Math.abs(line.quantity)

        if (payload.type === "transfer") {
          if (!targetBranch) {
            throw new Error("Vui lòng chọn kho nhận.")
          }

          const sourceBalance = upsertBalance(sourceBranch, productLine, -qtyChange)
          const targetBalance = upsertBalance(targetBranch, productLine, qtyChange)

          createdLedgers.push(
            {
              id: `ledger_${crypto.randomUUID()}`,
              branchId: sourceBranch.id,
              branchName: sourceBranch.name,
              ...productLine,
              type: "transfer",
              qtyChange: -qtyChange,
              balance: sourceBalance.quantity,
              refId: code,
              createdAt,
            },
            {
              id: `ledger_${crypto.randomUUID()}`,
              branchId: targetBranch.id,
              branchName: targetBranch.name,
              ...productLine,
              type: "transfer",
              qtyChange,
              balance: targetBalance.quantity,
              refId: code,
              createdAt,
            },
          )
          continue
        }

        const balance = upsertBalance(sourceBranch, productLine, qtyChange)
        createdLedgers.push({
          id: `ledger_${crypto.randomUUID()}`,
          branchId: sourceBranch.id,
          branchName: sourceBranch.name,
          ...productLine,
          type: payload.type,
          qtyChange,
          balance: balance.quantity,
          refId: code,
          importPrice: payload.type === "in" ? line.importPrice : undefined,
          createdAt,
        })
      }

      fakeVouchers = [
        {
          id: `voucher_${crypto.randomUUID()}`,
          code,
          type: payload.type,
          branchId: sourceBranch.id,
          branchName: sourceBranch.name,
          targetBranchId: targetBranch?.id,
          targetBranchName: targetBranch?.name,
          totalQuantity: payload.lines.reduce(
            (total, line) => total + Math.abs(line.quantity),
            0,
          ),
          attachmentFileIds: payload.attachmentFileIds,
          note: payload.note,
          createdAt,
        },
        ...fakeVouchers,
      ]
      fakeLedgers = [...createdLedgers, ...fakeLedgers]
      return { data: createdLedgers }
    }

    const response = await apiClient.post<{ data: StockLedger[] }>(
      "/stock-vouchers",
      payload,
    )
    return response.data
  },
}
