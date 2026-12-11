export type Collection = {
  id: string
  brand_id: string
  name: string
  priority: number
  is_visible: boolean
  created_at: string
  updated_at: string
}

export type ListCollectionsParams = {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  brand_id?: string
  is_visible?: boolean
}

export type ListCollectionsResponse = {
  items: Collection[]
  count: number
}

export type CreateCollectionPayload = {
  brand_id: string
  name: string
  is_visible: boolean
}

export type UpdateCollectionPayload = {
  brand_id: string
  name: string
  priority: number
  is_visible: boolean
}
