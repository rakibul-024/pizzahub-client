"use client"

import { ThemeProvider } from "@/components/theme-provider"
import { FavoritesProvider } from "@/components/favorites-context"
import { Toaster } from "sonner"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <FavoritesProvider>
        {children}
        <Toaster position="top-right" richColors />
      </FavoritesProvider>
    </ThemeProvider>
  )
}