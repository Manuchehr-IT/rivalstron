export type Brand = {
  id: string
  name: string
  description: string | null
  image_url: string | null
  priority: number
  is_visible: boolean
  created_at: string
  updated_at: string
}

export type ListBrandsParams = {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  is_visible?: boolean
}

export type ListBrandsResponse = {
  items: Brand[]
  count: number
}

export type CreateBrandPayload = {
  name: string
  description: string | null
  is_visible: boolean
}

export type UpdateBrandPayload = {
  name: string
  description: string | null
  priority: number
  is_visible: boolean
}
