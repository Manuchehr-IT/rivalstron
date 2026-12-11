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

export type ListBrandsResponse = {
  items: Brand[]
  count: number
}
