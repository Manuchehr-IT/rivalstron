import { useMutation, useQueryClient } from "@tanstack/react-query"
import { brandsApi } from "@/pages/brands/api/brands"

export function useRemoveImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (brandId: string) => brandsApi.removeImage(brandId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
    },
  })
}
