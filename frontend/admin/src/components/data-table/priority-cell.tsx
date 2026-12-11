import { toast } from "sonner"
import { Input } from "@/components/ui/input"

const MIN_PRIORITY = 0
const MAX_PRIORITY = 999_999

interface PriorityCellProps {
  priority: number
  pending: boolean
  onChange: (priority: number) => void
}

export function PriorityCell({ priority, pending, onChange }: PriorityCellProps) {
  return (
    <Input
      // key сбрасывает несохранённый ввод и показывает актуальное значение после сохранения/отката.
      key={priority}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      defaultValue={priority}
      disabled={pending}
      className="h-7 w-24 text-center"
      aria-label="Приоритет"
      onClick={(e) => e.stopPropagation()}
      // type="number" всё равно пропускает "-", "." и "e" — фильтруем вручную до чистых цифр,
      // это надёжнее, чем блокировать отдельные клавиши (не ловит вставку/drag-n-drop).
      onChange={(e) => {
        const digitsOnly = e.target.value.replace(/[^0-9]/g, "")
        if (digitsOnly !== e.target.value) e.target.value = digitsOnly
      }}
      onBlur={(e) => {
        const digits = e.target.value.replace(/[^0-9]/g, "")
        const parsed = digits === "" ? priority : Number(digits)

        let next = parsed
        if (parsed < MIN_PRIORITY) {
          next = MIN_PRIORITY
          toast.error(`Приоритет не может быть меньше ${MIN_PRIORITY} — установлено ${MIN_PRIORITY}`)
        } else if (parsed > MAX_PRIORITY) {
          next = MAX_PRIORITY
          toast.error(`Приоритет не может быть больше ${MAX_PRIORITY} — установлено ${MAX_PRIORITY}`)
        }

        e.target.value = String(next)
        if (next !== priority) onChange(next)
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur()
      }}
    />
  )
}
