export type Collection = {
  id: string
  brand_id: string
  name: string
  priority: number
  is_visible: boolean
  created_at: string
  updated_at: string
}

export type ListCollectionsResponse = {
  items: Collection[]
  count: number
}
