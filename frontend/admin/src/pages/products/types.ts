export type ProductImage = {
  id: string
  url: string
  alt: string | null
  sort_order: number
}

export const MAX_PRODUCT_IMAGES = 10
export const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024

export type VariantRow = {
  id: string
  cells: Record<string, string>
}

export type VariantsTable = {
  columns: string[]
  rows: VariantRow[]
}

/** Убирает строки, где все ячейки пустые (или состоят из пробелов) — на сервер их отправлять незачем. */
export function pruneEmptyVariantRows(table: VariantsTable): VariantsTable {
  return {
    ...table,
    rows: table.rows.filter((row) => Object.values(row.cells).some((value) => value.trim() !== "")),
  }
}

export const EMPTY_VARIANTS_TABLE: VariantsTable = { columns: [], rows: [] }

/** Бэкенд хранит variants как произвольный JSONB (по умолчанию {}), поэтому форму данных нужно проверять на рантайме. */
export function toVariantsTable(raw: unknown): VariantsTable {
  const candidate = raw as Partial<VariantsTable> | null | undefined
  if (candidate && Array.isArray(candidate.columns) && Array.isArray(candidate.rows)) {
    return candidate as VariantsTable
  }
  return { columns: [], rows: [] }
}

export type Product = {
  id: string
  brand_id: string
  name: string
  short_description: string | null
  long_description: string | null
  variants: VariantsTable
  priority: number
  is_visible: boolean
  created_at: string
  updated_at: string
  images: ProductImage[]
}

export type ListProductsParams = {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  brand_id?: string
  collection_id?: string
  is_visible?: boolean
}

export type ListProductsResponse = {
  items: Product[]
  count: number
}

export type CreateProductPayload = {
  brand_id: string
  name: string
  short_description: string | null
  long_description: string | null
  variants: VariantsTable
  is_visible: boolean
}

export type UpdateProductPayload = {
  brand_id: string
  name: string
  short_description: string | null
  long_description: string | null
  variants: VariantsTable
  priority: number
  is_visible: boolean
}
