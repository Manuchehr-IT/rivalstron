import { z } from "zod"

export const socialLinkSchema = z.object({
  name: z.string().min(1, "Введите название"),
  href: z.string().min(1, "Введите ссылку"),
})

const MAP_EMBED_PREFIX = "https://www.google.com/maps/embed"

/** Google Maps → «Поделиться» → «Встроить карту» даёт целый тег <iframe>, а не ссылку — берём из него src. */
export function extractMapEmbedUrl(raw: string): string {
  const value = raw.trim()
  if (!value) return ""
  const src = /<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i.exec(value)?.[1] ?? value
  return src.trim().replaceAll("&amp;", "&")
}

export const settingsSchema = z.object({
  phone: z.string().min(1, "Введите телефон"),
  email: z.email("Некорректный email").or(z.literal("")),
  address: z.string().min(1, "Введите адрес"),
  address_note: z.string(),
  map_embed_url: z.string().refine(
    (value) => !value.trim() || extractMapEmbedUrl(value).startsWith(MAP_EMBED_PREFIX),
    "Нужна ссылка из Google Maps → Поделиться → Встроить карту",
  ),
  socials: z.array(socialLinkSchema),
})

export type SettingsFormValues = z.infer<typeof settingsSchema>
