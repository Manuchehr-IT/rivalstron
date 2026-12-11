export type ProductImage = {
  id: string
  url: string
  alt: string | null
  sort_order: number
}

export type VariantRow = {
  id: string
  cells: Record<string, string>
}

export type VariantsTable = {
  columns: string[]
  rows: VariantRow[]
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

export type ListProductsResponse = {
  items: Product[]
  count: number
}
