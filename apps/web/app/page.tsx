"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CookingPot,
  MapPin,
  Pizza,
  Search,
  Sparkles,
  Timer,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { getMenuItems } from "@/lib/api"
import type { MenuItem } from "@/lib/types"
import { MenuGrid } from "@/components/menu-grid"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

const categories = [
  { title: "Classics", category: "Classic Pizzas", number: "01", color: "coral" },
  { title: "Plant-powered", category: "Vegetarian Pizzas", number: "02", color: "sage" },
  { title: "The big hitters", category: "Meat Lovers", number: "03", color: "gold" },
  { title: "Chef's specials", category: "Specialty / Gourmet Pizzas", number: "04", color: "pink" },
  { title: "A little extra", category: "Sides & Appetizers", number: "05", color: "blue" },
  { title: "Save room", category: "Beverages & Desserts", number: "06", color: "cream" },
]

export default function HomePage() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [location, setLocation] = useState("")

  useEffect(() => {
    let active = true
    getMenuItems({ limit: 6, sort: "price_desc" })
      .then(({ items: foundItems }) => {
        if (active) setItems([...foundItems].sort((a, b) => Number(Boolean(b.vendor?.isPremium)) - Number(Boolean(a.vendor?.isPremium))))
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load the menu.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function searchNearby(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = new URLSearchParams()
    if (location.trim()) query.set("location", location.trim())
    router.push(`/menu${query.size ? `?${query.toString()}` : ""}`)
  }

  return (
    <>
      <SiteHeader />
      <main className="home-page">
        <section className="home-hero">
          <div className="home-hero-copy">
            <span className="home-kicker"><span /> INDEPENDENT PIZZERIAS, RIGHT AROUND THE CORNER</span>
            <h1>Good pizza.<br />No <em>long</em> journey.</h1>
            <p className="home-hero-description">
              Find a neighborhood oven, order something wonderful, and keep the good stuff close.
            </p>
            <form className="home-search" onSubmit={searchNearby}>
              <MapPin aria-hidden="true" size={19} />
              <label className="sr-only" htmlFor="nearby-location">Your neighborhood or city</label>
              <input
                autoComplete="address-level2"
                id="nearby-location"
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Neighborhood or city"
                value={location}
              />
              <button aria-label="Find nearby pizzerias" type="submit"><Search size={19} /></button>
            </form>
            <div className="home-hero-links">
              <Link className="button button-primary button-large" href="/menu">
                Find your next slice <ArrowRight size={17} />
              </Link>
              <Link className="home-partner-link" href="/sign-up?role=vendor">
                Run a local pizzeria? <span>Meet your neighbors <ArrowUpRight size={14} /></span>
              </Link>
            </div>
            <a className="home-scroll-link" href="#featured">
              MADE FRESH, FOUND NEARBY <ArrowDown size={14} />
            </a>
          </div>

          <div className="home-hero-visual">
            <div
              aria-label="A fresh pizza with bubbling cheese and basil"
              className="home-hero-photo"
              role="img"
            >
              <span className="home-photo-caption"><CookingPot size={17} /> FROM A REAL NEIGHBORHOOD OVEN</span>
            </div>
            <div className="home-hero-sticker"><Pizza size={24} /><span>THE<br />GOOD<br />SLICE</span></div>
            <div className="home-hero-note"><Timer size={17} /><span>Made to order.<br /><strong>Worth staying in for.</strong></span></div>
            <span aria-hidden="true" className="home-hero-orbit" />
          </div>
          <div aria-hidden="true" className="home-hero-index">PH / 01</div>
        </section>

        <div aria-label="PizzaHub values" className="home-ribbon">
          <span>REAL LOCAL OVENS</span><i>✳</i><span>MENUS MADE BY PEOPLE</span><i>✳</i>
          <span>GOOD FOOD, CLOSE BY</span><i>✳</i><span>REAL LOCAL OVENS</span>
        </div>

        <section className="home-featured section-wrap" id="featured">
          <div className="home-section-heading">
            <div>
              <span className="home-kicker"><span /> THE MENU, MADE NEAR YOU</span>
              <h2>Hot from the<br /><em>neighborhood.</em></h2>
            </div>
            <p>Every pie comes from a local kitchen. Browse what's cooking and find a new regular.</p>
            <Link className="home-text-link" href="/menu">See all menus <ArrowRight size={16} /></Link>
          </div>
          {loading ? (
            <div aria-label="Loading neighborhood pizzas" className="home-featured-loading">
              <span /><span /><span />
            </div>
          ) : error ? (
            <div className="home-data-state" role="status">
              <strong>Our neighborhood menu is taking a little break.</strong>
              <span>{error}</span>
              <Link className="button button-outline" href="/menu">Open the menu <ArrowRight size={15} /></Link>
            </div>
          ) : items.length ? (
            <MenuGrid items={items} />
          ) : (
            <div className="home-data-state">
              <strong>The ovens are warming up.</strong>
              <span>Approved local menus will show up here as soon as they're ready.</span>
              <Link className="button button-outline" href="/menu">Browse the menu <ArrowRight size={15} /></Link>
            </div>
          )}
        </section>

        <section className="home-categories">
          <div className="section-wrap">
            <div className="home-section-heading home-category-heading">
              <div>
                <span className="home-kicker"><span /> SIX WAYS TO SAY "THAT SOUNDS GOOD"</span>
                <h2>Pick your kind<br />of <em>comfort.</em></h2>
              </div>
              <p>Go classic, try something new, or order a little extra for the table.</p>
            </div>
            <div className="home-category-grid">
              {categories.map((category, index) => (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  key={category.category}
                  transition={{ duration: 0.35, delay: index * 0.045 }}
                  viewport={{ once: true, amount: 0.25 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                >
                  <Link
                    className={`home-category-card ${category.color}`}
                    href={`/menu?category=${encodeURIComponent(category.category)}`}
                  >
                    <span className="home-category-number">{category.number} / PIZZAHUB</span>
                    <span className="home-category-icon"><Pizza size={21} /></span>
                    <strong>{category.title}</strong>
                    <span className="home-category-name">{category.category}</span>
                    <span aria-hidden="true" className="home-category-arrow"><ArrowUpRight size={18} /></span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-why section-wrap">
          <div className="home-why-art">
            <div className="home-why-photo" role="img" aria-label="Pizza being prepared by a local pizzaiolo" />
            <span className="home-why-caption">GOOD FOOD HAS A HOME ADDRESS.</span>
            <span className="home-why-stamp"><Sparkles size={16} /> KEEP IT LOCAL</span>
          </div>
          <div className="home-why-copy">
            <span className="home-kicker"><span /> WHY PIZZAHUB?</span>
            <h2>More than a<br />box at the <em>door.</em></h2>
            <p>We're here for the independent kitchens, the family recipes, and the places that make a neighborhood feel like home.</p>
            <div className="home-why-points">
              <article><span>01</span><div><strong>Find your new regular</strong><p>Discover real menus from the people cooking around your corner.</p></div></article>
              <article><span>02</span><div><strong>Know who's making dinner</strong><p>See the pizzeria, the menu, and the details before you order.</p></div></article>
              <article><span>03</span><div><strong>Keep good food close</strong><p>Your order supports independent neighborhood kitchens.</p></div></article>
            </div>
            <Link className="home-text-link" href="/menu">Meet the local ovens <ArrowRight size={16} /></Link>
          </div>
        </section>

        <section className="home-how">
          <div className="section-wrap">
            <div className="home-section-heading">
              <div>
                <span className="home-kicker"><span /> FROM CRAVING TO FIRST BITE</span>
                <h2>Pizza night,<br /><em>sorted.</em></h2>
              </div>
              <p>No complicated plans. Just good local pizza, ordered in a few easy steps.</p>
            </div>
            <div className="home-how-grid">
              <article><span>01</span><Search size={22} /><h3>Find your neighborhood</h3><p>Search local menus by name, category, or location.</p></article>
              <article><span>02</span><Pizza size={22} /><h3>Pick your proper pizza</h3><p>Choose your favorite and send the kitchen your delivery details.</p></article>
              <article><span>03</span><Timer size={22} /><h3>Let the oven do the rest</h3><p>The pizzeria confirms your request and gets dinner moving.</p></article>
            </div>
          </div>
        </section>

        <section className="home-vendor-cta">
          <div className="home-vendor-mark"><Pizza size={28} /></div>
          <div>
            <span className="home-kicker">FOR THE PEOPLE BEHIND THE OVEN</span>
            <h2>Your kitchen's got <em>neighbors.</em></h2>
            <p>Put your pizzeria on the local menu. Make more regulars, one good pie at a time.</p>
          </div>
          <Link className="button button-dark" href="/sign-up?role=vendor">Bring your pizzeria <ArrowRight size={16} /></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
