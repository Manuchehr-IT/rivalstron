import { useMutation, useQueryClient } from "@tanstack/react-query"
import { collectionsApi } from "@/pages/collections/api/collections"

export function useDelete() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => collectionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] })
    },
  })
}
