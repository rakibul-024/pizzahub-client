import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"
import { formatPrice, imageUrl } from "@/lib/api"
import type { MenuItem } from "@/lib/types"
import { FavoriteButton } from "@/components/favorite-button"

export function MenuCard({ item }: { item: MenuItem }) {
  const src = imageUrl(item)
  return (
    <article className="menu-card">
      <Link
        aria-label={`View ${item.itemName}`}
        className="menu-card-image"
        href={`/menu/${encodeURIComponent(item._id)}`}
        style={src ? { backgroundImage: `url("${src.replaceAll('"', "%22")}")` } : undefined}
      >
        {!src && <span className="image-placeholder">Fresh from the oven</span>}
        <span className="category-chip">{item.category}</span>
      </Link>
      <FavoriteButton itemId={item._id} itemName={item.itemName} />
      <div className="menu-card-body">
        <div className="menu-card-title-row">
          <h3>{item.itemName}</h3>
          <strong>{formatPrice(item.price)}</strong>
        </div>
        <div className="menu-card-vendor">
          <span className="vendor-initial">{(item.vendor?.businessName ?? item.vendor?.name ?? "P")[0]}</span>
          <span className="vendor-name">{item.vendor?.businessName ?? item.vendor?.name ?? "Local pizzeria"}</span>
          {item.vendor?.isPremium && <span className="vendor-premium-badge">PREMIUM</span>}
          <span className="menu-location"><MapPin size={13} />{item.location}</span>
        </div>
        <Link className="menu-card-link" href={`/menu/${encodeURIComponent(item._id)}`}>
          View details <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  )
}
