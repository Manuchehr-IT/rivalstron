import { api } from "@/api/client"
import type { Brand, ListBrandsResponse } from "@/types/brand"

export const brandsApi = {
  list: (): Promise<ListBrandsResponse> =>
    api.get<ListBrandsResponse>("/brands", { params: { limit: 100 } }).then((r) => r.data),

  get: (brandId: string): Promise<Brand> => api.get<Brand>(`/brands/${brandId}`).then((r) => r.data),
}
