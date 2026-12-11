import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productsApi } from "@/pages/products/api/products"

export function useUploadImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, file, alt }: { productId: string; file: File; alt?: string }) =>
      productsApi.uploadImage(productId, file, alt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}
