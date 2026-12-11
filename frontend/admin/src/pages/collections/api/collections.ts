import { api } from "@/api/client"
import type {
  Collection,
  CreateCollectionPayload,
  ListCollectionsParams,
  ListCollectionsResponse,
  UpdateCollectionPayload,
} from "@/pages/collections/types"

export const collectionsApi = {
  list: (params?: ListCollectionsParams): Promise<ListCollectionsResponse> => {
    const page = params?.page ?? 1
    const pageSize = params?.pageSize ?? 10
    const query: Record<string, unknown> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
      q: params?.q,
      sort: params?.sort,
      brand_id: params?.brand_id,
    }
    if (params?.is_visible !== undefined) query.is_visible = params.is_visible
    return api.get<ListCollectionsResponse>("/collections", { params: query }).then((r) => r.data)
  },

  get: (collectionId: string): Promise<Collection> =>
    api.get<Collection>(`/collections/${collectionId}`).then((r) => r.data),

  create: (payload: CreateCollectionPayload): Promise<Collection> =>
    api.post<Collection>("/collections", payload).then((r) => r.data),

  update: (collectionId: string, payload: UpdateCollectionPayload): Promise<Collection> =>
    api.put<Collection>(`/collections/${collectionId}`, payload).then((r) => r.data),

  delete: (collectionId: string): Promise<void> =>
    api.delete(`/collections/${collectionId}`).then(() => undefined),

  addProduct: (collectionId: string, productId: string): Promise<void> =>
    api.post(`/collections/${collectionId}/products/${productId}`).then(() => undefined),

  removeProduct: (collectionId: string, productId: string): Promise<void> =>
    api.delete(`/collections/${collectionId}/products/${productId}`).then(() => undefined),
}
