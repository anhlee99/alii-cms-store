export const swrKeys = {
  dashboard: {
    overview: (params: Record<string, unknown>) => ['dashboard', 'overview', params] as const,
  },
  auth: {
    me: '/auth/me',
  },
  products: {
    list: ['products', 'list'] as const,
    categories: ['products', 'categories'] as const,
    detail: (id: string) => `/products/${id}`,
  },
  files: {
    list: ['files', 'list'] as const,
  },
  branches: {
    list: ['branches', 'list'] as const,
  },
  employees: {
    list: ['employees', 'list'] as const,
    detail: (id: string) => `/employees/${id}`,
  },
  schedules: {
    list: ['schedules', 'list'] as const,
  },
  salesPoints: {
    rooms: ['sales-points', 'rooms'] as const,
    tables: ['sales-points', 'tables'] as const,
    shifts: ['sales-points', 'shifts'] as const,
    shiftDetail: (id: string) => ['sales-points', 'shifts', id] as const,
  },
  inventory: {
    balances: ['inventory', 'balances'] as const,
    ledgers: (variantId?: string) => ['inventory', 'ledgers', variantId ?? 'all'] as const,
    vouchers: ['inventory', 'vouchers'] as const,
  },
  orders: {
    list: (params: Record<string, unknown>) => ['orders', 'list', params] as const,
    detail: (id: string) => `/orders/${id}`,
  },
  customers: {
    list: (params: Record<string, unknown>) => ['customers', 'list', params] as const,
    detail: (id: string, params: Record<string, unknown>) =>
      ['customers', 'detail', id, params] as const,
  },
  settings: {
    tableMenus: ['settings', 'table-menus'] as const,
    bankAccounts: ['settings', 'bank-accounts'] as const,
    receiptPrinting: ['settings', 'receipt-printing'] as const,
  },
}
