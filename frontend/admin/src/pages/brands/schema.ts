import { z } from "zod"

export const brandSchema = z.object({
  name: z.string().min(1, "Введите название").max(64, "Не более 64 символов"),
  description: z.string(),
  is_visible: z.boolean(),
})

export type BrandFormValues = z.infer<typeof brandSchema>
