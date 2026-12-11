import { useFormContext } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useBrandOptions } from "@/pages/products/hooks/use-brand-options"
import type { CollectionFormValues } from "@/pages/collections/schema"

export function CollectionFormFields() {
  const form = useFormContext<CollectionFormValues>()
  const errors = form.formState.errors
  const brandOptions = useBrandOptions()

  return (
    <div className="space-y-4">
      <div className="space-y-1.5" id="field-brand_id">
        <Label>Марка</Label>
        <Select
          value={form.watch("brand_id")}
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

      <div className="space-y-1.5" id="field-name">
        <Label htmlFor="collection-name">Название</Label>
        <Input id="collection-name" autoFocus maxLength={64} {...form.register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>
    </div>
  )
}
