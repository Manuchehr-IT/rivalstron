import { useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { authApi } from "@/api/auth"
import { clearAccessToken } from "@/lib/auth"

export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const logout = () => {
    // Best-effort — revoke_by_token on the backend is a no-op for an unknown/already-revoked
    // token, so a failed call here still shouldn't block signing out locally. refresh_token cookie
    // is attached automatically (withCredentials) — nothing for JS to read or pass explicitly.
    authApi.logout().catch(() => {})
    clearAccessToken()
    queryClient.clear()
    navigate("/signin", { replace: true })
  }

  return logout
}
