"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { getUserRole } from "@/lib/types"

type FavoritesContextValue = {
  favoriteIds: string[]
  pendingId: string | null
  toggleFavorite: (itemId: string) => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { data: session, isPending: checkingSession } = authClient.useSession()
  const userId = session?.user.id
  const role = getUserRole(session?.user)
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])
  const [pendingId, setPendingId] = useState<string | null>(null)

  useEffect(() => {
    if (checkingSession || !userId || role !== "customer") {
      if (!checkingSession) setFavoriteIds([])
      return
    }

    let active = true
    apiRequest<{ items: { _id: string }[] }>("/favorites", { authenticated: true })
      .then(({ items }) => {
        if (active) setFavoriteIds(items.map((item) => item._id))
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.error(cause instanceof Error ? cause.message : "Could not load your saved pizzas.")
        }
      })

    return () => {
      active = false
    }
  }, [checkingSession, role, userId])

  const toggleFavorite = useCallback(async (itemId: string) => {
    if (!session) {
      router.push(`/sign-in?next=${encodeURIComponent("/menu")}`)
      return
    }
    if (role !== "customer") {
      toast.error("Saved pizzas are available on customer accounts.")
      return
    }

    const removing = favoriteIds.includes(itemId)
    setPendingId(itemId)
    try {
      await apiRequest(`/favorites/${encodeURIComponent(itemId)}`, {
        method: removing ? "DELETE" : "POST",
        authenticated: true,
      })
      setFavoriteIds((current) =>
        removing ? current.filter((id) => id !== itemId) : [...current, itemId],
      )
      toast.success(removing ? "Removed from your saved pizzas." : "Saved for your next pizza night.")
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update your saved pizzas.")
    } finally {
      setPendingId(null)
    }
  }, [favoriteIds, role, router, session])

  const value = useMemo(
    () => ({ favoriteIds, pendingId, toggleFavorite }),
    [favoriteIds, pendingId, toggleFavorite],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error("useFavorites must be used inside FavoritesProvider.")
  return context
}
