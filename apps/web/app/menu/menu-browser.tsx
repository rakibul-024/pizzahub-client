"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { ArrowUpDown, Search, SlidersHorizontal, X } from "lucide-react"
import { getMenuItems } from "@/lib/api"
import type { MenuItem } from "@/lib/types"
import { MenuGrid } from "@/components/menu-grid"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

const categories = ["Classic Pizzas", "Vegetarian Pizzas", "Meat Lovers", "Specialty / Gourmet Pizzas", "Sides & Appetizers", "Beverages & Desserts"]

export default function MenuPage() {
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get("search") ?? "")
  const [category, setCategory] = useState(searchParams.get("category") ?? "")
  const [location, setLocation] = useState("")
  const [sort, setSort] = useState<"price_asc" | "price_desc" | "">("")
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadMenu = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await getMenuItems({ search, category, location, sort: sort || undefined })
      setItems(result.items)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load the menu.")
    } finally {
      setLoading(false)
    }
  }, [category, location, search, sort])

  useEffect(() => { void loadMenu() }, [loadMenu])

  function clearFilters() {
    setSearch("")
    setCategory("")
    setLocation("")
    setSort("")
  }

  return (
    <>
      <SiteHeader />
      <main className="menu-page">
        <section className="menu-page-heading">
          <span className="eyebrow">MADE BY YOUR NEIGHBORS</span>
          <h1>Find your next <em>favorite.</em></h1>
          <p>Independent ovens, local ingredients, and very good reasons to stay in.</p>
        </section>
        <section aria-label="Search and filter menu" className="menu-toolbar">
          <label className="search-field"><Search size={18} /><input onChange={(event) => setSearch(event.target.value)} placeholder="Search pizzas, sides, and more..." value={search} /><kbd>⌘ K</kbd></label>
          <label className="select-field"><SlidersHorizontal size={16} /><select aria-label="Filter by category" onChange={(event) => setCategory(event.target.value)} value={category}><option value="">All categories</option>{categories.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label className="location-field"><input aria-label="Filter by location" onChange={(event) => setLocation(event.target.value)} placeholder="City or neighborhood" value={location} /></label>
          <label className="select-field"><ArrowUpDown size={16} /><select aria-label="Sort by price" onChange={(event) => setSort(event.target.value as typeof sort)} value={sort}><option value="">Sort by</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label>
        </section>
        <section className="menu-results">
          <div className="results-meta"><span>{loading ? "Finding the good stuff…" : `${items.length} neighborhood ${items.length === 1 ? "favorite" : "favorites"}`}</span>{(search || category || location || sort) && <button className="clear-filters" onClick={clearFilters} type="button">Clear filters <X size={14} /></button>}</div>
          {loading ? <div className="loading-grid" aria-label="Loading menu"><span /><span /><span /></div>
            : error ? <div className="inline-error" role="alert">{error}<p>Check that the API service is running and its URL is configured.</p><button className="button button-outline" onClick={() => void loadMenu()} type="button">Try again</button></div>
              : items.length ? <MenuGrid items={items} />
                : <div className="empty-state"><Search size={23} /><strong>No slices found just yet.</strong><span>Try another search or clear your filters.</span><button className="button button-outline" onClick={clearFilters} type="button">Clear filters</button></div>}
        </section>
        <p className="menu-signin-note">Want to order? <Link href="/sign-in">Sign in</Link> or <Link href="/sign-up">create a free account</Link>.</p>
      </main>
      <SiteFooter />
    </>
  )
}
