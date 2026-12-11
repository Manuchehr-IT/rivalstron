import { useFormContext } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useBrandOptions } from "@/pages/products/hooks/use-brand-options"
import type { ProductFormValues } from "@/pages/products/schema"

export function ProductFormFields() {
  const form = useFormContext<ProductFormValues>()
  const errors = form.formState.errors

  const brandId = form.watch("brand_id")
  const brandOptions = useBrandOptions()

  return (
    <div className="space-y-4">
      <div className="space-y-1.5" id="field-name">
        <Label htmlFor="product-name">Название</Label>
        <Input id="product-name" autoFocus maxLength={64} {...form.register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5" id="field-brand_id">
        <Label>Марка</Label>
        <Select
          value={brandId}
          onValueChange={(v) => form.setValue("brand_id", v, { shouldDirty: true, shouldValidate: true })}
        >
          <SelectTrigger className="data-placeholder:text-foreground">
            <SelectValue placeholder="Выберите марку" />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {brandOptions.data?.length ? (
              brandOptions.data.map((brand) => (
                <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
              ))
            ) : (
              <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                Марки не найдены
              </div>
            )}
          </SelectContent>
        </Select>
        {errors.brand_id && <p className="text-xs text-destructive">{errors.brand_id.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="product-short-description">Краткое описание</Label>
        <Textarea id="product-short-description" rows={2} {...form.register("short_description")} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="product-long-description">Полное описание</Label>
        <Textarea id="product-long-description" rows={4} {...form.register("long_description")} />
      </div>
    </div>
  )
}
