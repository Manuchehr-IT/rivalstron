import { useMutation, useQueryClient } from "@tanstack/react-query"
import { collectionsApi } from "@/pages/collections/api/collections"

export function useRemoveProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ collectionId, productId }: { collectionId: string; productId: string }) =>
      collectionsApi.removeProduct(collectionId, productId),
    onSuccess: (_data, { collectionId }) => {
      queryClient.invalidateQueries({ queryKey: ["collections", collectionId, "products"] })
    },
  })
}
