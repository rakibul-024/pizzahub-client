"use client"

import { Heart } from "lucide-react"
import { useFavorites } from "@/components/favorites-context"

export function FavoriteButton({ itemId, itemName }: { itemId: string; itemName: string }) {
  const { favoriteIds, pendingId, toggleFavorite } = useFavorites()
  const saved = favoriteIds.includes(itemId)

  return (
    <button
      aria-label={saved ? `Remove ${itemName} from saved pizzas` : `Save ${itemName}`}
      aria-pressed={saved}
      className={`favorite-button${saved ? " is-saved" : ""}`}
      disabled={pendingId === itemId}
      onClick={() => void toggleFavorite(itemId)}
      title={saved ? "Remove from saved pizzas" : "Save this pizza"}
      type="button"
    >
      <Heart aria-hidden="true" fill={saved ? "currentColor" : "none"} size={18} />
    </button>
  )
}
