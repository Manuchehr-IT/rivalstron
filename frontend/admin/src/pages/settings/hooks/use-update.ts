import { useMutation, useQueryClient } from "@tanstack/react-query"
import { settingsApi } from "@/pages/settings/api/settings"
import type { UpdateSettingsPayload } from "@/pages/settings/types"

export function useUpdate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateSettingsPayload) => settingsApi.update(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] })
    },
  })
}
