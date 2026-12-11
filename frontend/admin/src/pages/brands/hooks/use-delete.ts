import { useMutation, useQueryClient } from "@tanstack/react-query"
import { brandsApi } from "@/pages/brands/api/brands"

export function useDelete() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => brandsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
    },
  })
}
