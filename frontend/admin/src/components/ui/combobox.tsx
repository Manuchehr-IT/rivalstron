import { useState } from "react"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export interface ComboboxOption {
  value: string
  label: string
  /** Optional section marker: a divider (+ label, unless "") rendered above this option whenever
   * `group` differs from the previous option's — e.g. "Недавние" then "" for a plain unlabeled
   * divider before the rest. Leave `group` unset (on every option) for a flat list with no
   * dividers at all, the default for every other Combobox user (timezone/country pickers, ...). */
  group?: string
}

interface ComboboxProps {
  value: string
  onChange: (value: string) => void
  options: ComboboxOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  loading?: boolean
  /** Controlled search query, paired with onQueryChange — for server-side filtering (e.g. city search by country). Omit both to filter `options` by label locally. */
  query?: string
  onQueryChange?: (q: string) => void
  /** Lets the user pick their typed text even when it matches nothing in `options` (e.g. a city missing from the dataset). */
  allowCustomValue?: boolean
  className?: string
  id?: string
  ariaInvalid?: boolean
}

export function Combobox({
  value, onChange, options, placeholder, searchPlaceholder = "Поиск...", emptyText = "Ничего не найдено",
  disabled, loading, query, onQueryChange, allowCustomValue, className, id, ariaInvalid,
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [internalQuery, setInternalQuery] = useState("")
  const isControlledQuery = query !== undefined && onQueryChange !== undefined
  const q = isControlledQuery ? query : internalQuery
  const setQ = isControlledQuery ? onQueryChange : setInternalQuery

  const filtered = isControlledQuery
    ? options
    : options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()))

  const selected = options.find((o) => o.value === value)
  const displayLabel = selected?.label ?? value

  const handleSelect = (v: string) => {
    onChange(v)
    setQ("")
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQ("") }}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          className={cn(
            "flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none transition-colors disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <span className="truncate">{value ? displayLabel : placeholder}</span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) gap-0 p-0" align="start">
        <div className="border-b p-1.5">
          <Input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-8"
          />
        </div>
        {/* min-h-0: PopoverContent is a flex column (see ui/popover.tsx) — without it, a flex
            item's default min-height:auto lets this list grow past max-h-64 instead of clipping
            and scrolling. overscroll-contain: keeps wheel scroll from chaining to an outer
            scrollable container (a Dialog/Sheet body) once this list hits its own top/bottom.
            onWheel: when this Combobox opens inside a Dialog/Sheet, Radix's body-scroll-lock
            (react-remove-scroll) calls preventDefault() on wheel events for anything it doesn't
            recognize as one of its own managed scroll targets — that blocks the browser's native
            scroll here even though the scrollbar itself still renders (confirmed: list is
            visibly scrollable, wheel/drag just does nothing). Scrolling scrollTop manually in the
            React handler bypasses that block entirely, since only the native default action was
            suppressed, not the synthetic event itself — the standard workaround for a
            Popover/Select scroll area nested inside a Radix Dialog. */}
        <div
          className="max-h-64 min-h-0 overflow-y-auto overscroll-contain p-1"
          onWheel={(e) => { e.currentTarget.scrollTop += e.deltaY }}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Загрузка...
            </div>
          ) : filtered.length === 0 ? (
            allowCustomValue && q.trim() ? (
              <button
                type="button"
                onClick={() => handleSelect(q.trim())}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              >
                Использовать «{q.trim()}»
              </button>
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">{emptyText}</p>
            )
          ) : (
            filtered.map((o, i) => {
              const showDivider = o.group !== undefined && o.group !== filtered[i - 1]?.group
              return (
                <div key={o.value}>
                  {showDivider && (
                    <div className={cn("px-2 pb-1 text-[11px] font-medium text-muted-foreground", i > 0 && "mt-1 border-t pt-1.5")}>
                      {o.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelect(o.value)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                  >
                    <Check className={cn("h-3.5 w-3.5 shrink-0", o.value === value ? "opacity-100" : "opacity-0")} />
                    <span className="truncate">{o.label}</span>
                  </button>
                </div>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
