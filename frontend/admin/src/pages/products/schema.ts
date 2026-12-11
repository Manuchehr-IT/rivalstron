import { z } from "zod"

export const productSchema = z.object({
  brand_id: z.string().min(1, "Выберите марку"),
  name: z.string().min(1, "Введите название").max(64, "Не более 64 символов"),
  short_description: z.string(),
  long_description: z.string(),
  is_visible: z.boolean(),
})

export type ProductFormValues = z.infer<typeof productSchema>
