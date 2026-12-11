import { useMutation, useQueryClient } from "@tanstack/react-query"
import { brandsApi } from "@/pages/brands/api/brands"

export function useUploadImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ brandId, file }: { brandId: string; file: File }) => brandsApi.uploadImage(brandId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
    },
  })
}
