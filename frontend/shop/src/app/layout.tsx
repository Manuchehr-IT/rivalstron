import { Outlet, ScrollRestoration } from "react-router-dom"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { isProductionHost } from "@/lib/seo"

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      {!isProductionHost() && <meta name="robots" content="noindex, nofollow" />}
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
