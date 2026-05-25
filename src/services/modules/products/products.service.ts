import { apiClient } from "@/services/api-client"
import { filesService } from "@/services/modules/files/files.service"
import type { FileAsset } from "@/types/files"
import type {
  ProductCategory,
  ProductCategoryListResponse,
  ProductCategoryPayload,
  ProductDto,
  ProductListResponse,
  ProductPayload,
  ProductVariantUnit,
} from "@/types/products"

let fakeCategories: ProductCategory[] = [
  {
    id: "cat_drinks",
    name: "Đồ uống",
    parentId: null,
    status: "active",
  },
  {
    id: "cat_food",
    name: "Đồ ăn",
    parentId: null,
    status: "active",
  },
  {
    id: "cat_topping",
    name: "Topping",
    parentId: null,
    status: "active",
  },
]

let fakeProducts: ProductDto[] = [
  {
    id: "prod_001",
    name: "Trà đào cam sả",
    vatRate: 10,
    thumbId: "file_001",
    galleryIds: ["file_001"],
    shortDescription: "Trà đào thơm nhẹ, hợp bán nhanh tại quầy.",
    longDescription: "Sản phẩm mock cho luồng quản lý sản phẩm Alii POS.",
    categoryIds: ["cat_drinks"],
    status: "active",
    createdAt: "2026-05-22T08:30:00.000Z",
    variant: {
      id: "variant_001",
      productId: "prod_001",
      name: "Ly tiêu chuẩn",
      skuCode: "TRA-DAO-001",
      thumbId: "file_001",
      galleryIds: ["file_001"],
      barcode: "893000000001",
      retailPrice: 45000,
      macCost: 18000,
      units: [
        {
          id: "unit_001_base",
          variantId: "variant_001",
          unitName: "Ly",
          isBase: true,
          convertRate: 1,
          retailPrice: 45000,
        },
        {
          id: "unit_001_jug",
          variantId: "variant_001",
          unitName: "Bình",
          isBase: false,
          convertRate: 4,
          retailPrice: 168000,
        },
      ],
      ingredients: [],
    },
  },
  {
    id: "prod_002",
    name: "Matcha latte",
    vatRate: 10,
    thumbId: "file_002",
    galleryIds: ["file_002"],
    shortDescription: "Matcha sữa béo nhẹ.",
    longDescription: "Sản phẩm mock có SKU và barcode để kiểm thử POS.",
    categoryIds: ["cat_drinks"],
    status: "draft",
    createdAt: "2026-05-21T04:20:00.000Z",
    variant: {
      id: "variant_002",
      productId: "prod_002",
      name: "Ly tiêu chuẩn",
      skuCode: "MATCHA-001",
      thumbId: "file_002",
      galleryIds: ["file_002"],
      barcode: "893000000002",
      retailPrice: 52000,
      macCost: 22000,
      units: [
        {
          id: "unit_002_base",
          variantId: "variant_002",
          unitName: "Ly",
          isBase: true,
          convertRate: 1,
          retailPrice: 52000,
        },
      ],
      ingredients: [],
    },
  },
  {
    id: "prod_003",
    name: "Bánh mì thịt",
    vatRate: 8,
    thumbId: "file_003",
    galleryIds: ["file_003"],
    shortDescription: "Bánh mì mặn bán theo phần.",
    longDescription: "Sản phẩm mock nhóm đồ ăn.",
    categoryIds: ["cat_food"],
    status: "active",
    createdAt: "2026-05-20T11:15:00.000Z",
    variant: {
      id: "variant_003",
      productId: "prod_003",
      name: "Phần tiêu chuẩn",
      skuCode: "BANH-MI-001",
      thumbId: "file_003",
      galleryIds: ["file_003"],
      barcode: "893000000003",
      retailPrice: 30000,
      macCost: 14000,
      units: [
        {
          id: "unit_003_base",
          variantId: "variant_003",
          unitName: "Phần",
          isBase: true,
          convertRate: 1,
          retailPrice: 30000,
        },
      ],
      ingredients: [],
    },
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

async function enrichProduct(product: ProductDto): Promise<ProductDto> {
  const { data: files } = await filesService.listFiles()
  const thumb = files.find((file) => file.id === product.thumbId) ?? null
  const gallery = product.galleryIds
    .map((id) => files.find((file) => file.id === id))
    .filter((file): file is FileAsset => Boolean(file))
  const categories = product.categoryIds
    .map((id) => fakeCategories.find((category) => category.id === id))
    .filter((category): category is ProductCategory => Boolean(category))

  return {
    ...product,
    thumb,
    gallery,
    categories,
  }
}

function payloadToProduct(payload: ProductPayload, id = `prod_${crypto.randomUUID()}`) {
  const variantId = id.startsWith("prod_")
    ? id.replace("prod_", "variant_")
    : `variant_${id}`
  const units = payload.variant.units.map((unit, index) => ({
    id: `${variantId}_unit_${index + 1}`,
    variantId,
    ...unit,
  }))
  const baseUnit = units.find((unit) => unit.isBase) ?? units[0]
  const ingredients = payload.variant.ingredients.map((ingredient, index) => {
    const ingredientProduct = fakeProducts.find(
      (product) => product.id === ingredient.ingredientProductId,
    )
    const ingredientUnit = ingredientProduct?.variant.units.find(
      (unit) => unit.id === ingredient.variantUnitId,
    )

    return {
      id: `${variantId}_ingredient_${index + 1}`,
      variantId,
      ingredientProductId: ingredient.ingredientProductId,
      ingredientProductName: ingredientProduct?.name ?? "Sản phẩm thành phần",
      variantUnitId: ingredient.variantUnitId,
      unitName: ingredientUnit?.unitName ?? "Đơn vị",
      quantity: ingredient.quantity,
    }
  })

  return {
    id,
    name: payload.name,
    vatRate: payload.vatRate,
    thumbId: payload.thumbId,
    galleryIds: payload.galleryIds,
    shortDescription: payload.shortDescription,
    longDescription: payload.longDescription,
    categoryIds: payload.categoryIds,
    status: payload.status,
    createdAt: new Date().toISOString(),
    variant: {
      id: variantId,
      productId: id,
      ...payload.variant,
      retailPrice: baseUnit?.retailPrice ?? payload.variant.retailPrice,
      units,
      ingredients,
    },
  } satisfies ProductDto
}

export const productsService = {
  async listProducts(): Promise<ProductListResponse> {
    if (shouldUseFakeApi()) {
      await wait(300)
      return {
        data: await Promise.all(fakeProducts.map(enrichProduct)),
      }
    }

    const response = await apiClient.get<ProductListResponse>("/products")
    return response.data
  },

  async listProductUnits(productId: string): Promise<{ data: ProductVariantUnit[] }> {
    if (shouldUseFakeApi()) {
      await wait(180)
      const product = fakeProducts.find((item) => item.id === productId)
      return { data: product?.variant.units ?? [] }
    }

    const response = await apiClient.get<{ data: ProductVariantUnit[] }>(
      `/products/${productId}/units`,
    )
    return response.data
  },

  async listCategories(): Promise<ProductCategoryListResponse> {
    if (shouldUseFakeApi()) {
      await wait(150)
      return { data: [...fakeCategories] }
    }

    const response = await apiClient.get<ProductCategoryListResponse>(
      "/categories",
    )
    return response.data
  },

  async createCategory(payload: ProductCategoryPayload): Promise<ProductCategory> {
    if (shouldUseFakeApi()) {
      await wait(280)
      const category: ProductCategory = {
        id: `cat_${crypto.randomUUID()}`,
        ...payload,
      }
      fakeCategories = [category, ...fakeCategories]
      return category
    }

    const response = await apiClient.post<ProductCategory>("/categories", payload)
    return response.data
  },

  async createProduct(payload: ProductPayload): Promise<ProductDto> {
    if (shouldUseFakeApi()) {
      await wait(450)
      const product = payloadToProduct(payload)
      fakeProducts = [product, ...fakeProducts]
      return enrichProduct(product)
    }

    const response = await apiClient.post<ProductDto>("/products", payload)
    return response.data
  },

  async updateProduct(id: string, payload: ProductPayload): Promise<ProductDto> {
    if (shouldUseFakeApi()) {
      await wait(450)
      const existing = fakeProducts.find((product) => product.id === id)
      const product = {
        ...payloadToProduct(payload, id),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      }

      fakeProducts = fakeProducts.map((item) => (item.id === id ? product : item))
      return enrichProduct(product)
    }

    const response = await apiClient.put<ProductDto>(`/products/${id}`, payload)
    return response.data
  },
}
