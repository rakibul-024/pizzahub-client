import type { MenuItem } from "@/lib/types"
import { MenuCard } from "@/components/menu-card"

export function MenuGrid({ items }: { items: MenuItem[] }) {
  return (
    <div className="menu-grid">
      {items.map((item) => <MenuCard item={item} key={item._id} />)}
    </div>
  )
}
