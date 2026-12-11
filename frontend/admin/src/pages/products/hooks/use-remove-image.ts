import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productsApi } from "@/pages/products/api/products"

export function useRemoveImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, imageId }: { productId: string; imageId: string }) =>
      productsApi.removeImage(productId, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}
