import { useQuery } from "@tanstack/react-query"
import { settingsApi } from "@/api/settings"
import { resolveStorageUrl } from "@/api/client"

export type SiteImageSlot =
  | "home_hero"
  | "home_showcase"
  | "home_seller"
  | "about_banner"
  | "about_shelves"
  | "about_color_matching"
  | "about_pickup"

/** Картинки страниц, заменяемые из админки (настройки → «Изображения»). Пока картинка не
 * загружена (или настройки ещё грузятся) возвращает null. */
export function useSiteImages() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })

  return (slot: SiteImageSlot): string | null => {
    if (!settings.data) return null
    return resolveStorageUrl(settings.data.images[slot])
  }
}
