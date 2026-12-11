import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productsApi } from "@/pages/products/api/products"

export function useReorderImages() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, imageIds }: { productId: string; imageIds: string[] }) =>
      productsApi.reorderImages(productId, imageIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}
