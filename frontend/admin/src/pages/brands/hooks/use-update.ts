import { useMutation, useQueryClient } from "@tanstack/react-query"
import { brandsApi } from "@/pages/brands/api/brands"
import type { UpdateBrandPayload } from "@/pages/brands/types"

export function useUpdate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBrandPayload }) =>
      brandsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
    },
  })
}
