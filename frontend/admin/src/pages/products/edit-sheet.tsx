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
import { ProductFormFields } from "@/pages/products/product-form"
import { LiveImagesEditor } from "@/pages/products/live-images-editor"
import { VariantsTableEditor } from "@/pages/products/variants-table-editor"
import { productSchema, type ProductFormValues } from "@/pages/products/schema"
import { useUpdate } from "@/pages/products/hooks/use-update"
import { EMPTY_VARIANTS_TABLE, pruneEmptyVariantRows, toVariantsTable, type Product, type VariantsTable } from "@/pages/products/types"

const CONFLICT_MESSAGE = "Товар с таким названием уже существует"

interface EditProductSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}

export function EditProductSheet({ open, onOpenChange, product }: EditProductSheetProps) {
  const update = useUpdate()
  const [error, setError] = useState<string | null>(null)
  const errorRef = useScrollIntoViewOnChange(error)
  const [variants, setVariants] = useState<VariantsTable>(EMPTY_VARIANTS_TABLE)

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      brand_id: "",
      name: "",
      short_description: "",
      long_description: "",
      is_visible: true,
    },
  })

  useEffect(() => {
    if (open && product) {
      form.reset({
        brand_id: product.brand_id,
        name: product.name,
        short_description: product.short_description ?? "",
        long_description: product.long_description ?? "",
        is_visible: product.is_visible,
      })
      setVariants(toVariantsTable(product.variants))
      setError(null)
    }
  }, [open, product, form])

  const handleSubmit = async (values: ProductFormValues) => {
    if (!product) return
    setError(null)
    try {
      await update.mutateAsync({
        id: product.id,
        payload: {
          brand_id: values.brand_id,
          name: values.name,
          short_description: values.short_description || null,
          long_description: values.long_description || null,
          variants: pruneEmptyVariantRows(variants),
          priority: product.priority,
          is_visible: values.is_visible,
        },
      })
      onOpenChange(false)
      toast.success(`Товар «${values.name}» обновлён`)
    } catch (err) {
      setError(getErrorMessage(err, { conflict: CONFLICT_MESSAGE }))
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:!max-w-md flex flex-col gap-0 p-0">
        <SheetHeader className="shrink-0 border-b px-6 py-4">
          <SheetTitle>Редактировать товар</SheetTitle>
          <SheetDescription>Марка товара после создания не меняется</SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
            <form id="edit-product-form" onSubmit={form.handleSubmit(handleSubmit, scrollToFirstError)}>
              <ProductFormFields />
            </form>
            <VariantsTableEditor value={variants} onChange={setVariants} />
            {product && <LiveImagesEditor productId={product.id} images={product.images} />}
            {error && <p ref={errorRef} className="text-sm text-destructive text-center">{error}</p>}
          </div>
        </FormProvider>

        <SheetFooter className="shrink-0 border-t px-6 py-4">
          <Button
            type="submit"
            form="edit-product-form"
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
