import { api } from "@/api/client"
import type { ListProductsResponse, Product } from "@/types/product"

export const productsApi = {
  list: (params?: { brandId?: string; collectionId?: string }): Promise<ListProductsResponse> =>
    api
      .get<ListProductsResponse>("/products", {
        params: { brand_id: params?.brandId, collection_id: params?.collectionId, limit: 100 },
      })
      .then((r) => r.data),

  listByBrand: (brandId: string, collectionId?: string): Promise<ListProductsResponse> =>
    productsApi.list({ brandId, collectionId }),

  get: (productId: string): Promise<Product> => api.get<Product>(`/products/${productId}`).then((r) => r.data),
}
