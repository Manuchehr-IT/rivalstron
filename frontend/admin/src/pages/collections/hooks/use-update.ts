import { useMutation, useQueryClient } from "@tanstack/react-query"
import { collectionsApi } from "@/pages/collections/api/collections"
import type { UpdateCollectionPayload } from "@/pages/collections/types"

export function useUpdate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCollectionPayload }) =>
      collectionsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] })
    },
  })
}
