import type { AxiosError } from "axios"
import { toast } from "sonner"
import { ValidationErrorToast } from "@/components/validation-error-toast"

type PydanticDetail = { msg: string; loc: (string | number)[]; ctx?: { error?: string } }
type ApiErrorBody = { detail?: string | PydanticDetail[] }

function parse422Message(detail: ApiErrorBody["detail"]): string {
	if (!detail) return ""
	if (typeof detail === "string") return detail
	if (!Array.isArray(detail)) return ""
	return detail
		.map((d) => (typeof d.ctx?.error === "string" ? d.ctx.error : null) ?? d.msg.replace(/^Value error,\s*/i, ""))
		.filter(Boolean)
		.join("\n")
}

/** Caps line count so the toast never grows taller than fits without needing scroll. */
function truncateLines(text: string, maxLines = 6): string {
	const lines = text.split("\n")
	if (lines.length <= maxLines) return text
	return `${lines.slice(0, maxLines).join("\n")}\n… (ещё ${lines.length - maxLines})`
}

/** Вызывается из axios-интерцептора — показывает тост для 422 (ошибки валидации Pydantic,
 * приходят как {detail: [...]}, не через ERROR_STATUS_MAP) и возвращает true, если обработал.
 * Доменные ошибки (BadRequestError/ConflictError/...) сюда не попадают — у них другой статус
 * и форма их достаёт через getErrorMessage (lib/api-error.ts). */
export function handle422(error: unknown): boolean {
	const res = (error as AxiosError<ApiErrorBody>)?.response
	if (res?.status !== 422) return false
	const message = truncateLines(parse422Message(res.data?.detail))
	if (!message) return false
	toast.custom(() => <ValidationErrorToast message={message} raw={res.data} />, { duration: Infinity })
	return true
}
