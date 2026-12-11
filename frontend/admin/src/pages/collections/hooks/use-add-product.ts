import { useMutation, useQueryClient } from "@tanstack/react-query"
import { collectionsApi } from "@/pages/collections/api/collections"

export function useAddProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ collectionId, productId }: { collectionId: string; productId: string }) =>
      collectionsApi.addProduct(collectionId, productId),
    onSuccess: (_data, { collectionId }) => {
      queryClient.invalidateQueries({ queryKey: ["collections", collectionId, "products"] })
    },
  })
}
