import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productsApi } from "@/pages/products/api/products"
import type { UpdateProductPayload } from "@/pages/products/types"

export function useUpdate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProductPayload }) =>
      productsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}
