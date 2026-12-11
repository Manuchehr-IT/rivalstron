import { useQuery } from "@tanstack/react-query"
import { settingsApi } from "@/pages/settings/api/settings"

export function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })
}
