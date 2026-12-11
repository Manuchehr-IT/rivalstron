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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { getErrorMessage } from "@/lib/api-error"
import { scrollToFirstError, useScrollIntoViewOnChange } from "@/lib/scroll-to-error"
import { CollectionFormFields } from "@/pages/collections/collection-form"
import { collectionSchema, type CollectionFormValues } from "@/pages/collections/schema"
import { useUpdate } from "@/pages/collections/hooks/use-update"
import type { Collection } from "@/pages/collections/types"

const CONFLICT_MESSAGE = "Коллекция с таким названием уже существует у этой марки"

interface EditCollectionSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  collection: Collection | null
}

export function EditCollectionSheet({ open, onOpenChange, collection }: EditCollectionSheetProps) {
  const update = useUpdate()
  const [error, setError] = useState<string | null>(null)
  const errorRef = useScrollIntoViewOnChange(error)
  // значения формы, ожидающие подтверждения смены марки (она очищает состав коллекции)
  const [pendingBrandChange, setPendingBrandChange] = useState<CollectionFormValues | null>(null)

  const form = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionSchema),
    defaultValues: { brand_id: "", name: "", is_visible: true },
  })

  useEffect(() => {
    if (open && collection) {
      form.reset({ brand_id: collection.brand_id, name: collection.name, is_visible: collection.is_visible })
      setError(null)
    }
  }, [open, collection, form])

  const handleSubmit = (values: CollectionFormValues) => {
    if (collection && values.brand_id !== collection.brand_id) {
      setPendingBrandChange(values)
      return
    }
    return save(values)
  }

  const save = async (values: CollectionFormValues) => {
    if (!collection) return
    setError(null)
    try {
      await update.mutateAsync({
        id: collection.id,
        payload: { brand_id: values.brand_id, name: values.name, priority: collection.priority, is_visible: values.is_visible },
      })
      onOpenChange(false)
      toast.success(`Коллекция «${values.name}» обновлена`)
    } catch (err) {
      setError(getErrorMessage(err, { conflict: CONFLICT_MESSAGE }))
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:!max-w-md flex flex-col gap-0 p-0">
        <SheetHeader className="shrink-0 border-b px-6 py-4">
          <SheetTitle>Редактировать коллекцию</SheetTitle>
          <SheetDescription>Измените данные коллекции</SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5">
            <form id="edit-collection-form" onSubmit={form.handleSubmit(handleSubmit, scrollToFirstError)}>
              <CollectionFormFields />
            </form>
            {error && <p ref={errorRef} className="text-sm text-destructive text-center pt-4">{error}</p>}
          </div>
        </FormProvider>

        <SheetFooter className="shrink-0 border-t px-6 py-4">
          <Button
            type="submit"
            form="edit-collection-form"
            size="lg"
            className="w-full"
            disabled={update.isPending}
          >
            {update.isPending ? "Сохранение..." : "Сохранить"}
          </Button>
        </SheetFooter>
      </SheetContent>

      <AlertDialog open={pendingBrandChange !== null} onOpenChange={(o) => !o && setPendingBrandChange(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Сменить марку коллекции?</AlertDialogTitle>
            <AlertDialogDescription>
              В коллекции могут быть только товары её марки, поэтому при смене марки из коллекции будут
              убраны все товары. Сами товары останутся в каталоге. Это действие необратимо.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const values = pendingBrandChange
                setPendingBrandChange(null)
                if (values) void save(values)
              }}
            >
              Сменить и очистить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Sheet>
  )
}
