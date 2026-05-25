import { apiClient } from "@/services/api-client"
import { filesService } from "@/services/modules/files/files.service"
import { inventoryService } from "@/services/modules/inventory/inventory.service"
import { productsService } from "@/services/modules/products/products.service"
import type {
  BankAccount,
  BankAccountListResponse,
  BankAccountPayload,
  ReceiptPrintSettings,
  ReceiptPrintSettingsPayload,
  TableMenu,
  TableMenuListResponse,
  TableMenuPayload,
} from "@/types/settings"

const bankNames: Record<string, string> = {
  vietcombank: "Vietcombank",
  techcombank: "Techcombank",
  mbbank: "MB Bank",
  acb: "ACB",
  bidv: "BIDV",
}

let fakeTableMenus: TableMenu[] = [
  {
    id: "menu_main",
    name: "Menu tại bàn - Trung tâm",
    branchIds: ["branch_main"],
    branchNames: ["Cửa hàng trung tâm"],
    items: [
      {
        id: "menu_main_item_1",
        productId: "prod_001",
        productName: "Trà đào cam sả",
        skuCode: "TRA-DAO-001",
        unitId: "unit_001_base",
        unitName: "Ly",
        defaultPrice: 45000,
        salePrice: 45000,
        position: 1,
      },
      {
        id: "menu_main_item_2",
        productId: "prod_002",
        productName: "Matcha latte",
        skuCode: "MATCHA-001",
        unitId: "unit_002_base",
        unitName: "Ly",
        defaultPrice: 52000,
        salePrice: 49000,
        position: 2,
      },
    ],
    createdAt: "2026-05-23T08:30:00.000Z",
  },
]

let fakeBankAccounts: BankAccount[] = [
  {
    id: "bank_account_001",
    bankCode: "vietcombank",
    bankName: "Vietcombank",
    accountNumber: "1020304050",
    accountOwner: "CONG TY ALII POS",
    status: "active",
    createdAt: "2026-05-22T08:30:00.000Z",
  },
]

let fakeReceiptPrinting: ReceiptPrintSettingsPayload = {
  paperSize: "57mm",
  copies: 1,
  logoId: "",
  storeName: "Alii POS - Cửa hàng trung tâm",
  address: "88 Xã Đàn, Hà Nội",
  phone: "0901 234 567",
  footerMessage: "Cảm ơn quý khách và hẹn gặp lại!",
  showSku: true,
  showQrPayment: true,
  showCashier: true,
  bankAccountId: "bank_account_001",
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

async function payloadToTableMenu(
  payload: TableMenuPayload,
  id = `menu_${crypto.randomUUID()}`,
  createdAt = new Date().toISOString(),
): Promise<TableMenu> {
  const [{ data: branches }, { data: products }] = await Promise.all([
    inventoryService.listBranches(),
    productsService.listProducts(),
  ])

  return {
    id,
    name: payload.name,
    branchIds: payload.branchIds,
    branchNames: payload.branchIds
      .map((branchId) => branches.find((branch) => branch.id === branchId)?.name)
      .filter((name): name is string => Boolean(name)),
    items: [...payload.items]
      .sort((first, second) => first.position - second.position)
      .map((item, index) => {
        const product = products.find((entry) => entry.id === item.productId)
        const unit = product?.variant.units.find((entry) => entry.id === item.unitId)

        return {
          id: `${id}_item_${index + 1}`,
          productId: item.productId,
          productName: product?.name ?? "Sản phẩm",
          skuCode: product?.variant.skuCode ?? "",
          unitId: item.unitId,
          unitName: unit?.unitName ?? "Đơn vị",
          defaultPrice: unit?.retailPrice ?? 0,
          salePrice: item.salePrice,
          position: index + 1,
        }
      }),
    createdAt,
  }
}

async function enrichReceiptSettings(
  settings: ReceiptPrintSettingsPayload,
): Promise<ReceiptPrintSettings> {
  const { data: files } = await filesService.listFiles()

  return {
    ...settings,
    logo: files.find((file) => file.id === settings.logoId) ?? null,
  }
}

export const settingsService = {
  async listTableMenus(): Promise<TableMenuListResponse> {
    if (shouldUseFakeApi()) {
      await wait(260)
      return { data: [...fakeTableMenus] }
    }

    const response = await apiClient.get<TableMenuListResponse>(
      "/settings/table-menus",
    )
    return response.data
  },

  async createTableMenu(payload: TableMenuPayload): Promise<TableMenu> {
    if (shouldUseFakeApi()) {
      await wait(420)
      const menu = await payloadToTableMenu(payload)
      fakeTableMenus = [menu, ...fakeTableMenus]
      return menu
    }

    const response = await apiClient.post<TableMenu>(
      "/settings/table-menus",
      payload,
    )
    return response.data
  },

  async updateTableMenu(id: string, payload: TableMenuPayload): Promise<TableMenu> {
    if (shouldUseFakeApi()) {
      await wait(420)
      const existing = fakeTableMenus.find((menu) => menu.id === id)
      const menu = await payloadToTableMenu(payload, id, existing?.createdAt)
      fakeTableMenus = fakeTableMenus.map((entry) => (entry.id === id ? menu : entry))
      return menu
    }

    const response = await apiClient.put<TableMenu>(
      `/settings/table-menus/${id}`,
      payload,
    )
    return response.data
  },

  async listBankAccounts(): Promise<BankAccountListResponse> {
    if (shouldUseFakeApi()) {
      await wait(240)
      return { data: [...fakeBankAccounts] }
    }

    const response = await apiClient.get<BankAccountListResponse>(
      "/settings/bank-accounts",
    )
    return response.data
  },

  async createBankAccount(payload: BankAccountPayload): Promise<BankAccount> {
    if (shouldUseFakeApi()) {
      await wait(360)
      const account: BankAccount = {
        id: `bank_account_${crypto.randomUUID()}`,
        ...payload,
        bankName: bankNames[payload.bankCode] ?? payload.bankCode,
        createdAt: new Date().toISOString(),
      }
      fakeBankAccounts = [account, ...fakeBankAccounts]
      return account
    }

    const response = await apiClient.post<BankAccount>(
      "/settings/bank-accounts",
      payload,
    )
    return response.data
  },

  async updateBankAccount(
    id: string,
    payload: BankAccountPayload,
  ): Promise<BankAccount> {
    if (shouldUseFakeApi()) {
      await wait(360)
      const existing = fakeBankAccounts.find((account) => account.id === id)
      const account: BankAccount = {
        id,
        ...payload,
        bankName: bankNames[payload.bankCode] ?? payload.bankCode,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      }
      fakeBankAccounts = fakeBankAccounts.map((entry) =>
        entry.id === id ? account : entry,
      )
      return account
    }

    const response = await apiClient.put<BankAccount>(
      `/settings/bank-accounts/${id}`,
      payload,
    )
    return response.data
  },

  async getReceiptPrinting(): Promise<ReceiptPrintSettings> {
    if (shouldUseFakeApi()) {
      await wait(260)
      return enrichReceiptSettings(fakeReceiptPrinting)
    }

    const response = await apiClient.get<ReceiptPrintSettings>(
      "/settings/receipt-printing",
    )
    return response.data
  },

  async updateReceiptPrinting(
    payload: ReceiptPrintSettingsPayload,
  ): Promise<ReceiptPrintSettings> {
    if (shouldUseFakeApi()) {
      await wait(380)
      fakeReceiptPrinting = payload
      return enrichReceiptSettings(fakeReceiptPrinting)
    }

    const response = await apiClient.put<ReceiptPrintSettings>(
      "/settings/receipt-printing",
      payload,
    )
    return response.data
  },
}
