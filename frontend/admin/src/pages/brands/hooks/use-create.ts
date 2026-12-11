import { useMutation, useQueryClient } from "@tanstack/react-query"
import { brandsApi } from "@/pages/brands/api/brands"
import type { CreateBrandPayload } from "@/pages/brands/types"

export function useCreate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateBrandPayload) => brandsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
    },
  })
}
