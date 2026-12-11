import { api } from "@/api/client"
import type { Settings } from "@/types/settings"

export const settingsApi = {
  get: (): Promise<Settings> => api.get<Settings>("/settings").then((r) => r.data),
}
