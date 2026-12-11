import { useMutation, useQueryClient } from "@tanstack/react-query"
import { settingsApi } from "@/pages/settings/api/settings"

export function useUploadSiteImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ slot, file }: { slot: string; file: File }) => settingsApi.uploadImage(slot, file),
    onSuccess: (settings) => queryClient.setQueryData(["settings"], settings),
  })
}

export function useRemoveSiteImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (slot: string) => settingsApi.removeImage(slot),
    onSuccess: (settings) => queryClient.setQueryData(["settings"], settings),
  })
}
