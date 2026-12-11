import { useEffect, useRef } from "react"
import type { FieldErrors, FieldValues } from "react-hook-form"

/** react-hook-form зовёт это при неуспешной клиентской валидации вместо onSubmit — доскролливает
 * и фокусирует первое невалидное поле. Форма оборачивает каждое проверяемое поле в
 * `<div id={`field-${name}`}>`, где `name` — ключ из zod-схемы (например "name", "brand_id"). */
export function scrollToFirstError<T extends FieldValues>(errors: FieldErrors<T>): void {
  const first = Object.keys(errors)[0]
  if (!first) return
  const el = document.getElementById(`field-${first}`)
  if (!el) return
  el.scrollIntoView({ behavior: "smooth", block: "center" })
  el.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true })
}

/** Для ошибки, пришедшей с сервера уже после клиентской валидации (конфликт имени и т.п.) —
 * она не привязана к конкретному полю, поэтому доскролливаем к самому сообщению об ошибке. */
export function useScrollIntoViewOnChange(value: string | null) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (value) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [value])
  return ref
}
