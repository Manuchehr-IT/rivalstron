import { useQuery } from "@tanstack/react-query"
import { brandsApi } from "@/pages/brands/api/brands"

/** Полный список марок для выпадающего списка в форме товара (без пагинации на UI). */
export function useBrandOptions() {
  return useQuery({
    queryKey: ["brands", "options"],
    queryFn: () => brandsApi.list({ pageSize: 1000, sort: "name" }),
    select: (data) => data.items,
  })
}
