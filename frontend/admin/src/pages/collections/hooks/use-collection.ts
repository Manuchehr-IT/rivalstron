import { useQuery } from "@tanstack/react-query"
import { collectionsApi } from "@/pages/collections/api/collections"

export function useCollection(collectionId: string | undefined) {
  return useQuery({
    queryKey: ["collections", collectionId],
    queryFn: () => collectionsApi.get(collectionId!),
    enabled: !!collectionId,
  })
}
