import { useFormContext } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { BrandFormValues } from "@/pages/brands/schema"

export function BrandFormFields() {
  const form = useFormContext<BrandFormValues>()
  const errors = form.formState.errors

  return (
    <div className="space-y-4">
      <div className="space-y-1.5" id="field-name">
        <Label htmlFor="brand-name">Название</Label>
        <Input id="brand-name" autoFocus maxLength={64} {...form.register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="brand-description">Описание</Label>
        <Textarea id="brand-description" rows={3} {...form.register("description")} />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
      </div>
    </div>
  )
}
