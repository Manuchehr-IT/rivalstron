const ACCESS_TOKEN_KEY = "access_token"

let accessToken: string | null = localStorage.getItem(ACCESS_TOKEN_KEY)

export function getAccessToken() {
	return accessToken
}

export function setAccessToken(token: string) {
	accessToken = token
	localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

export function clearAccessToken() {
	accessToken = null
	localStorage.removeItem(ACCESS_TOKEN_KEY)
}

// Держит accessToken в памяти этой вкладки в синхроне, когда ДРУГАЯ вкладка обновляет или
// очищает токен — событие storage срабатывает только в остальных вкладках, не в той, что
// внесла изменение.
window.addEventListener("storage", (event) => {
	if (event.key === ACCESS_TOKEN_KEY) {
		accessToken = event.newValue
	}
})
