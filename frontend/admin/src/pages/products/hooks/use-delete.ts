import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productsApi } from "@/pages/products/api/products"

export function useDelete() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}
