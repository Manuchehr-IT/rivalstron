import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react"

interface ValidationErrorToastProps {
  message: string
  raw: unknown
}

/**
 * Two separate things fight text selection here, both only while a Radix Dialog is open:
 *
 * 1. Sonner treats a pointerdown+drag anywhere on the toast as swipe-to-dismiss. Fixed by
 *    stopping that pointerdown from ever reaching Sonner's swipe handler (attached higher up
 *    on the toast root) when it starts on actual text — swiping still works everywhere else
 *    in the toast (title, padding).
 * 2. Radix's Dialog FocusScope immediately refocuses its own content the instant anything
 *    outside it receives focus — including the incidental focus shift a plain mousedown
 *    produces even on non-focusable text (mousedown on non-focusable content still moves
 *    activeElement to <body>, which fires `focusin` with target=body). That correction runs
 *    mid-gesture and aborts the browser's in-progress selection tracking. There's no public
 *    prop to exempt an element from Radix's trap, so this swallows just that one focusin —
 *    and only while a drag that started inside this toast is actually in flight, so a real
 *    outside click elsewhere still dismisses/refocuses as Radix intends.
 */
function useKeepSelectableWhileDragging() {
  const draggingRef = useRef(false)

  useEffect(() => {
    const onFocusInCapture = (event: FocusEvent) => {
      if (draggingRef.current) event.stopPropagation()
    }
    const endDrag = () => { draggingRef.current = false }
    document.addEventListener("focusin", onFocusInCapture, true)
    document.addEventListener("mouseup", endDrag)
    document.addEventListener("pointerup", endDrag)
    return () => {
      document.removeEventListener("focusin", onFocusInCapture, true)
      document.removeEventListener("mouseup", endDrag)
      document.removeEventListener("pointerup", endDrag)
    }
  }, [])

  return function keepSelectable(event: MouseEvent | PointerEvent) {
    event.stopPropagation()
    draggingRef.current = true
  }
}

/*
 * Radix's Dialog locks wheel/touch scroll to everything except its own content while open,
 * with no way for outside elements (like a Sonner toast) to opt back in — so a scrollable
 * <pre> inside a toast is unusable whenever a dialog happens to be open. Cap the length
 * instead of relying on scroll ever working.
 */
function truncateJson(raw: unknown, maxLen = 300): string {
  const full = JSON.stringify(raw, null, 2)
  if (full.length <= maxLen) return full
  return `${full.slice(0, maxLen)}\n… (ещё ${full.length - maxLen} символов)`
}

export function ValidationErrorToast({ message, raw }: ValidationErrorToastProps) {
  const [copied, setCopied] = useState(false)
  const keepSelectable = useKeepSelectableWhileDragging()

  const handleCopy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(raw, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="relative w-[356px] max-h-[70vh] overflow-hidden rounded-xl border bg-background p-4 shadow-lg text-sm space-y-2">
      <div className="absolute right-3 top-3">
        <button
          type="button"
          onClick={handleCopy}
          title="Скопировать JSON"
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
      </div>

      <p className="pr-8 font-medium text-destructive">Ошибка валидации</p>
      {message && (
        <p
          className="select-text whitespace-pre-wrap pr-8 font-semibold"
          onPointerDown={keepSelectable}
          onMouseDown={keepSelectable}
        >
          {message}
        </p>
      )}
      <pre
        className="select-text rounded-md bg-muted p-2 text-xs whitespace-pre-wrap break-all"
        onPointerDown={keepSelectable}
        onMouseDown={keepSelectable}
      >
        {truncateJson(raw)}
      </pre>
    </div>
  )
}
