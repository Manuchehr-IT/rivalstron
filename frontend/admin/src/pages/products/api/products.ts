import { api } from "@/api/client"
import type {
  CreateProductPayload,
  ListProductsParams,
  ListProductsResponse,
  Product,
  UpdateProductPayload,
} from "@/pages/products/types"

export const productsApi = {
  list: (params?: ListProductsParams): Promise<ListProductsResponse> => {
    const page = params?.page ?? 1
    const pageSize = params?.pageSize ?? 10
    const query: Record<string, unknown> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
      q: params?.q,
      sort: params?.sort,
      brand_id: params?.brand_id,
      collection_id: params?.collection_id,
    }
    if (params?.is_visible !== undefined) query.is_visible = params.is_visible
    return api.get<ListProductsResponse>("/products", { params: query }).then((r) => r.data)
  },

  get: (productId: string): Promise<Product> =>
    api.get<Product>(`/products/${productId}`).then((r) => r.data),

  create: (payload: CreateProductPayload): Promise<Product> =>
    api.post<Product>("/products", payload).then((r) => r.data),

  update: (productId: string, payload: UpdateProductPayload): Promise<Product> =>
    api.put<Product>(`/products/${productId}`, payload).then((r) => r.data),

  delete: (productId: string): Promise<void> =>
    api.delete(`/products/${productId}`).then(() => undefined),

  uploadImage: (productId: string, file: File, alt?: string): Promise<Product> => {
    const formData = new FormData()
    formData.append("file", file)
    if (alt) formData.append("alt", alt)
    return api
      .post<Product>(`/products/${productId}/images`, formData, {
        headers: { "Content-Type": undefined },
      })
      .then((r) => r.data)
  },

  reorderImages: (productId: string, imageIds: string[]): Promise<Product> =>
    api.put<Product>(`/products/${productId}/images/order`, { image_ids: imageIds }).then((r) => r.data),

  removeImage: (productId: string, imageId: string): Promise<void> =>
    api.delete(`/products/${productId}/images/${imageId}`).then(() => undefined),
}
