import { api } from "@/api/client"
import type {
  Brand,
  CreateBrandPayload,
  ListBrandsParams,
  ListBrandsResponse,
  UpdateBrandPayload,
} from "@/pages/brands/types"

export const brandsApi = {
  list: (params?: ListBrandsParams): Promise<ListBrandsResponse> => {
    const page = params?.page ?? 1
    const pageSize = params?.pageSize ?? 10
    const query: Record<string, unknown> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
      q: params?.q,
      sort: params?.sort,
    }
    if (params?.is_visible !== undefined) query.is_visible = params.is_visible
    return api.get<ListBrandsResponse>("/brands", { params: query }).then((r) => r.data)
  },

  get: (brandId: string): Promise<Brand> =>
    api.get<Brand>(`/brands/${brandId}`).then((r) => r.data),

  create: (payload: CreateBrandPayload): Promise<Brand> =>
    api.post<Brand>("/brands", payload).then((r) => r.data),

  update: (brandId: string, payload: UpdateBrandPayload): Promise<Brand> =>
    api.put<Brand>(`/brands/${brandId}`, payload).then((r) => r.data),

  delete: (brandId: string): Promise<void> =>
    api.delete(`/brands/${brandId}`).then(() => undefined),

  uploadImage: (brandId: string, file: File): Promise<Brand> => {
    const formData = new FormData()
    formData.append("file", file)
    return api
      .put<Brand>(`/brands/${brandId}/image`, formData, {
        headers: { "Content-Type": undefined },
      })
      .then((r) => r.data)
  },

  removeImage: (brandId: string): Promise<void> =>
    api.delete(`/brands/${brandId}/image`).then(() => undefined),
}
