import { createBrowserRouter } from "react-router-dom"

import { Layout } from "@/app/layout"
import { HomePage } from "@/pages/home"
import { AboutPage } from "@/pages/about"
import { BrandsPage } from "@/pages/brands"
import { BrandProductsPage } from "@/pages/brand-products"
import { ProductPage } from "@/pages/product"
import { ContactsPage } from "@/pages/contacts"
import { NotFoundPage } from "@/pages/not-found"

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/brands", element: <BrandsPage /> },
      { path: "/brands/:brandId", element: <BrandProductsPage /> },
      { path: "/products/:productId", element: <ProductPage /> },
      { path: "/contacts", element: <ContactsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
