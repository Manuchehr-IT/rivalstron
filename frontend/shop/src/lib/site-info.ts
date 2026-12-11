/** Статические данные магазина. Телефон/адрес/часы/соцсети больше не хардкодятся —
 * приходят из API (GET /settings), см. useQuery(["settings"], settingsApi.get). */

import { parsePhoneNumberFromString } from "libphonenumber-js"

export const SITE_NAME = "Rivalstron"

export type NavItem = { label: string; to: string; matchPrefixes?: string[] }

export const NAV_ITEMS: NavItem[] = [
  { label: "Главная", to: "/" },
  { label: "О компании", to: "/about" },
  { label: "Продукты", to: "/brands", matchPrefixes: ["/brands", "/products"] },
  { label: "Контакты", to: "/contacts" },
]

/** tel:-ссылка из отображаемого номера — хранить её отдельным полем избыточно и чревато
 * рассинхроном, поэтому выводим прямо из телефона, оставляя только цифры и ведущий "+". */
export function toPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}

/** Номер хранится с кодом страны (например "+966598931654"), код страны может меняться —
 * форматируем по нему автоматически, а не считаем формат фиксированным. */
export function formatPhoneDisplay(phone: string): string {
  const parsed = parsePhoneNumberFromString(phone)
  return parsed ? parsed.formatInternational() : phone
}
