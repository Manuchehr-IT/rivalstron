import { api } from "@/api/client"
import type { Settings, UpdateSettingsPayload } from "@/pages/settings/types"

export const settingsApi = {
  get: (): Promise<Settings> => api.get<Settings>("/settings").then((r) => r.data),

  update: (payload: UpdateSettingsPayload): Promise<Settings> =>
    api.put<Settings>("/settings", payload).then((r) => r.data),

  uploadImage: (slot: string, file: File): Promise<Settings> => {
    const formData = new FormData()
    formData.append("file", file)
    return api
      .put<Settings>(`/settings/images/${slot}`, formData, { headers: { "Content-Type": undefined } })
      .then((r) => r.data)
  },

  removeImage: (slot: string): Promise<Settings> =>
    api.delete<Settings>(`/settings/images/${slot}`).then((r) => r.data),
}
