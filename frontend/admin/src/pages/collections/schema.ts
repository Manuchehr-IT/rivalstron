import { z } from "zod"

export const collectionSchema = z.object({
  brand_id: z.string().min(1, "Выберите марку"),
  name: z.string().min(1, "Введите название").max(64, "Не более 64 символов"),
  is_visible: z.boolean(),
})

export type CollectionFormValues = z.infer<typeof collectionSchema>
