import { Navigate, Outlet } from "react-router-dom"
import { useMe } from "@/hooks/auth/use-me"
import { FullPageLoader } from "@/components/layout"

export function ProtectedRoute() {
  const me = useMe()

  if (me.isLoading) {
    return <FullPageLoader />
  }

  if (me.isError || !me.data) {
    return <Navigate to="/signin" replace />
  }

  return <Outlet />
}
