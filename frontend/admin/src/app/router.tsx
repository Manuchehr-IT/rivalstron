import { createBrowserRouter, Navigate } from "react-router-dom"

import { SigninPage } from "@/pages/auth"
import { DashboardPage } from "@/pages/dashboard"
import { BrandsPage } from "@/pages/brands"
import { CollectionsPage, CollectionDetailPage } from "@/pages/collections"
import { ProductsPage } from "@/pages/products"
import { SettingsPage } from "@/pages/settings"

import { ProtectedRoute } from "@/components/protected-route"
import { PublicRoute } from "@/components/public-route"

import AppLayout from "./layout"

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      { path: "/signin", element: <SigninPage /> },
      { path: "*", element: <Navigate to="/signin" replace /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "/brands", element: <BrandsPage /> },
          { path: "/collections", element: <CollectionsPage /> },
          { path: "/collections/:collectionId", element: <CollectionDetailPage /> },
          { path: "/products", element: <ProductsPage /> },
          { path: "/settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
])
