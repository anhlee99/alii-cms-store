import { z } from "zod/v4"

export const productStatusSchema = z.enum(["active", "draft", "inactive"])

export const productFormSchema = z.object({
  name: z.string().min(2, "Tên sản phẩm cần ít nhất 2 ký tự."),
  vatRate: z.coerce.number().min(0, "VAT không hợp lệ.").max(100, "VAT không hợp lệ."),
  skuCode: z.string().min(2, "SKU cần ít nhất 2 ký tự."),
  barcode: z.string(),
  categoryIds: z.array(z.string()).min(1, "Vui lòng chọn ít nhất 1 danh mục."),
  thumbId: z.string().min(1, "Vui lòng chọn ảnh đại diện từ File Manager."),
  galleryIds: z.array(z.string()),
  shortDescription: z.string(),
  longDescription: z.string(),
  macCost: z.coerce.number().min(0, "Giá vốn không hợp lệ."),
  status: productStatusSchema,
  units: z
    .array(
      z.object({
        unitName: z.string().min(1, "Tên đơn vị không được trống."),
        isBase: z.boolean(),
        convertRate: z.coerce.number().min(0.0001, "Tỷ lệ quy đổi không hợp lệ."),
        retailPrice: z.coerce.number().min(0, "Giá bán không hợp lệ."),
      }),
    )
    .min(1, "Vui lòng thêm ít nhất 1 đơn vị."),
  ingredients: z.array(
    z.object({
      ingredientProductId: z.string().min(1, "Vui lòng chọn thành phần."),
      variantUnitId: z.string().min(1, "Vui lòng chọn đơn vị."),
      quantity: z.coerce.number().min(0.0001, "Số lượng không hợp lệ."),
    }),
  ),
}).refine((value) => value.units.filter((unit) => unit.isBase).length === 1, {
  message: "Sản phẩm cần đúng 1 đơn vị chuẩn.",
  path: ["units"],
})

export const fileAssetSchema = z.object({
  id: z.string(),
  batch: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
  fileType: z.string(),
  fileAlt: z.string(),
  ownId: z.string(),
  fullUrl: z.string(),
  createdAt: z.string(),
})

export const productCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  parentId: z.string().nullable(),
  status: z.enum(["active", "inactive"]),
})

export const productDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  vatRate: z.number(),
  thumbId: z.string(),
  galleryIds: z.array(z.string()),
  shortDescription: z.string(),
  longDescription: z.string(),
  categoryIds: z.array(z.string()),
  status: productStatusSchema,
  createdAt: z.string(),
  variant: z.object({
    id: z.string(),
    productId: z.string(),
    name: z.string(),
    skuCode: z.string(),
    thumbId: z.string(),
    galleryIds: z.array(z.string()),
    barcode: z.string(),
    retailPrice: z.number(),
    macCost: z.number(),
    units: z.array(
      z.object({
        id: z.string(),
        variantId: z.string(),
        unitName: z.string(),
        isBase: z.boolean(),
        convertRate: z.number(),
        retailPrice: z.number(),
      }),
    ),
    ingredients: z.array(
      z.object({
        id: z.string(),
        variantId: z.string(),
        ingredientProductId: z.string(),
        ingredientProductName: z.string(),
        variantUnitId: z.string(),
        unitName: z.string(),
        quantity: z.number(),
      }),
    ),
  }),
  thumb: fileAssetSchema.nullable().optional(),
  gallery: z.array(fileAssetSchema).optional(),
  categories: z.array(productCategorySchema).optional(),
})

export const productListResponseSchema = z.object({
  data: z.array(productDtoSchema),
})

export const fileListResponseSchema = z.object({
  data: z.array(fileAssetSchema),
})

export const productCategoryListResponseSchema = z.object({
  data: z.array(productCategorySchema),
})

export type ProductFormValues = z.infer<typeof productFormSchema>
