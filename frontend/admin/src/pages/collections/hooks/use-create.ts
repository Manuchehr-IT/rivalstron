import { useMutation, useQueryClient } from "@tanstack/react-query"
import { collectionsApi } from "@/pages/collections/api/collections"
import type { CreateCollectionPayload } from "@/pages/collections/types"

export function useCreate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCollectionPayload) => collectionsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] })
    },
  })
}
