import { useEffect, useState } from "react"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { getErrorMessage } from "@/lib/api-error"
import { scrollToFirstError, useScrollIntoViewOnChange } from "@/lib/scroll-to-error"
import { BrandFormFields } from "@/pages/brands/brand-form"
import { BrandImageEditor } from "@/pages/brands/brand-image-editor"
import { brandSchema, type BrandFormValues } from "@/pages/brands/schema"
import { useUpdate } from "@/pages/brands/hooks/use-update"
import type { Brand } from "@/pages/brands/types"

const CONFLICT_MESSAGE = "Марка с таким названием уже существует"

interface EditBrandSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  brand: Brand | null
}

export function EditBrandSheet({ open, onOpenChange, brand }: EditBrandSheetProps) {
  const update = useUpdate()
  const [error, setError] = useState<string | null>(null)
  const errorRef = useScrollIntoViewOnChange(error)

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: { name: "", description: "", is_visible: true },
  })

  useEffect(() => {
    if (open && brand) {
      form.reset({ name: brand.name, description: brand.description ?? "", is_visible: brand.is_visible })
      setError(null)
    }
  }, [open, brand, form])

  const handleSubmit = async (values: BrandFormValues) => {
    if (!brand) return
    setError(null)
    try {
      await update.mutateAsync({
        id: brand.id,
        payload: {
          name: values.name,
          description: values.description || null,
          priority: brand.priority,
          is_visible: values.is_visible,
        },
      })
      onOpenChange(false)
      toast.success(`Марка «${values.name}» обновлена`)
    } catch (err) {
      setError(getErrorMessage(err, { conflict: CONFLICT_MESSAGE }))
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:!max-w-md flex flex-col gap-0 p-0">
        <SheetHeader className="shrink-0 border-b px-6 py-4">
          <SheetTitle>Редактировать марку</SheetTitle>
          <SheetDescription>Изменения применятся к марке</SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
            <form id="edit-brand-form" onSubmit={form.handleSubmit(handleSubmit, scrollToFirstError)}>
              <BrandFormFields />
            </form>
            {error && <p ref={errorRef} className="text-sm text-destructive text-center">{error}</p>}
            {brand && <BrandImageEditor brandId={brand.id} imageUrl={brand.image_url} />}
          </div>
        </FormProvider>

        <SheetFooter className="shrink-0 border-t px-6 py-4">
          <Button
            type="submit"
            form="edit-brand-form"
            size="lg"
            className="w-full"
            disabled={update.isPending}
          >
            {update.isPending ? "Сохранение..." : "Сохранить"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
