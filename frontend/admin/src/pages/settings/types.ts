export type SocialLink = {
  name: string
  href: string
}

export type Settings = {
  id: string
  phone: string
  email: string | null
  address: string
  address_note: string | null
  map_embed_url: string | null
  socials: SocialLink[]
  /** слот → url картинки; слота нет — картинка не загружена */
  images: Record<string, string>
  created_at: string
  updated_at: string
}

export type UpdateSettingsPayload = {
  phone: string
  email: string | null
  address: string
  address_note: string | null
  map_embed_url: string | null
  socials: SocialLink[]
}

export type SiteImageGroup = {
  title: string
  slots: { slot: string; label: string; hint: string; aspect: string; fallbackNote?: string }[]
}

/** Должен совпадать с SiteImageSlot на бэкенде (domain/settings/entities.py). */
export const SITE_IMAGE_GROUPS: SiteImageGroup[] = [
  {
    title: "Главная страница",
    slots: [
      {
        slot: "home_hero",
        label: "Баннер «Магазин красок и материалов»",
        hint: "Квадратное фото, на сайте обрезается в округлую форму",
        aspect: "aspect-square",
        fallbackNote: "Не загружено — на сайте серая заглушка",
      },
      {
        slot: "home_showcase",
        label: "«О нас» — фото ассортимента",
        hint: "Вертикальное фото (4:5)",
        aspect: "aspect-[4/5]",
        fallbackNote: "Не загружено — на сайте серая заглушка",
      },
      {
        slot: "home_seller",
        label: "«О нас» — фото продавца",
        hint: "Квадратное фото",
        aspect: "aspect-square",
        fallbackNote: "Не загружено — блок с фото на сайте скрыт",
      },
    ],
  },
  {
    title: "О компании",
    slots: [
      {
        slot: "about_banner",
        label: "Баннер «Магазин, с которым удобно работать»",
        hint: "Широкое фото (16:7)",
        aspect: "aspect-[16/7]",
        fallbackNote: "Не загружено — на сайте серая заглушка",
      },
      { slot: "about_shelves", label: "Стеллажи со складом", hint: "Квадратное фото", aspect: "aspect-square" },
      { slot: "about_color_matching", label: "Подбор цвета", hint: "Квадратное фото", aspect: "aspect-square" },
      { slot: "about_pickup", label: "Выдача заказа", hint: "Квадратное фото", aspect: "aspect-square" },
    ],
  },
]
