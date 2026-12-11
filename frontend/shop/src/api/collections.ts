import { api } from "@/api/client"
import type { ListCollectionsResponse } from "@/types/collection"

export const collectionsApi = {
  listByBrand: (brandId: string): Promise<ListCollectionsResponse> =>
    api
      .get<ListCollectionsResponse>("/collections", { params: { brand_id: brandId, limit: 100 } })
      .then((r) => r.data),
}
