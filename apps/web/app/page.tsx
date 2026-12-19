"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, BadgeCheck, Clock3, HeartHandshake, MapPin, Pizza, Sparkles } from "lucide-react"
import { motion } from "motion/react"
import { getMenuItems } from "@/lib/api"
import type { MenuItem } from "@/lib/types"
import { MenuGrid } from "@/components/menu-grid"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

const categories = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
]

export default function HomePage() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getMenuItems({ limit: 6 })
      .then(({ items: foundItems }) => { if (active) setItems(foundItems) })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load featured pizzas.")
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={14} /> THE GOOD STUFF IS CLOSER THAN YOU THINK</span>
            <h1>Craving starts<br />here. <em>Local</em><br />ends at your door.</h1>
            <p>Find independent pizzerias around your block, meet the makers, and make tonight taste better.</p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" href="/menu">Explore the menu <ArrowRight size={17} /></Link>
              <Link className="hero-secondary-link" href="/sign-up?role=vendor">Own a pizzeria? <strong>Partner with us</strong></Link>
            </div>
            <div className="hero-social-proof">
              <div aria-hidden="true" className="avatar-stack"><span>M</span><span>A</span><span>J</span><b>+</b></div>
              <div><strong>★★★★★ <span>4.9</span></strong><small>Neighborhood-loved kitchens, all in one place</small></div>
            </div>
          </div>
          <div aria-label="Freshly baked neighborhood pizza" className="hero-art">
            <div className="hero-image" />
            <div className="hero-image-note"><span className="hero-note-icon"><Clock3 size={17} /></span><span><strong>Out of a nearby oven</strong><small>Made fresh for your table</small></span></div>
            <span aria-hidden="true" className="hero-stamp"><Pizza size={23} /><small>LOCAL<br />OVENS</small></span>
          </div>
        </section>

        <section aria-label="PizzaHub benefits" className="benefit-strip">
          <div><span className="benefit-icon"><Pizza size={18} /></span><strong>Made fresh, always</strong></div>
          <div><span className="benefit-icon"><MapPin size={18} /></span><strong>Local shops, real flavor</strong></div>
          <div><span className="benefit-icon"><Clock3 size={18} /></span><strong>At your door, on time</strong></div>
          <div><span className="benefit-icon"><HeartHandshake size={18} /></span><strong>Good food does good</strong></div>
        </section>

        <section className="section-wrap featured-section">
          <div className="section-heading">
            <div><span className="eyebrow">HAND-PICKED FOR YOUR NEXT CRAVING</span><h2>Good things from<br /><em>close to home.</em></h2></div>
            <Link className="text-link" href="/menu">Explore every menu <ArrowRight size={16} /></Link>
          </div>
          {loading ? <div className="loading-grid" aria-label="Loading featured pizzas"><span /><span /><span /></div>
            : error ? <div className="inline-error" role="status">{error} <Link href="/menu">Explore the menu</Link></div>
              : items.length ? <MenuGrid items={items} />
                : <div className="empty-state"><Pizza size={24} /><strong>The local ovens are warming up.</strong><span>There are no approved menu items to show yet.</span><Link className="text-link" href="/menu">Explore the menu <ArrowRight size={16} /></Link></div>}
        </section>

        <section className="section-wrap category-section">
          <div className="section-heading category-heading">
            <div><span className="eyebrow">A MENU FOR EVERY MOOD</span><h2>Follow the <em>craving.</em></h2></div>
            <p>Make it a classic, find a new favorite, or add something for the table.</p>
          </div>
          <div className="category-list">
            {categories.map((category, index) => (
              <Link href={`/menu?category=${encodeURIComponent(category)}`} key={category}>
                <span className="category-number">0{index + 1}</span><span>{category}</span><ArrowRight size={17} />
              </Link>
            ))}
          </div>
        </section>

        <section className="why-section">
          <div className="why-heading">
            <span className="eyebrow">A BETTER WAY TO EAT LOCAL</span>
            <h2>Big flavor.<br /><em>Small food miles.</em></h2>
            <p>Skip the chain reaction. PizzaHub connects you to the independent kitchens shaping your side of town.</p>
            <Link className="text-link" href="/menu">Meet the neighborhood kitchens <ArrowRight size={16} /></Link>
          </div>
          <div className="why-points">
            <article><span className="why-index">01</span><MapPin size={21} /><strong>Find your side-street gem</strong><p>Browse real menus from pizzerias around your neighborhood.</p></article>
            <article><span className="why-index">02</span><BadgeCheck size={21} /><strong>Know what’s on your plate</strong><p>Clear menus, local makers, and honest details before you order.</p></article>
            <article><span className="why-index">03</span><HeartHandshake size={21} /><strong>Keep good food close</strong><p>Every order helps independent kitchens keep doing what they love.</p></article>
          </div>
        </section>

        <section className="section-wrap steps-section">
          <div className="steps-heading"><span className="eyebrow">FROM FIRST CRAVING TO FIRST BITE</span><h2>Made easy, <em>made nearby.</em></h2></div>
          <div className="steps-grid">
            {[
              ["01", "Pick your neighborhood", "Search nearby menus and see what local kitchens are making."],
              ["02", "Choose your comfort", "Open a menu, set a delivery date, and leave a note for the kitchen."],
              ["03", "Let the oven do the rest", "The pizzeria confirms your request and gets your order moving."],
            ].map(([number, title, description], index) => (
              <motion.article initial={{ opacity: 0, y: 18 }} key={number} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.08 }}>
                <span className="step-number">{number}</span><span className="step-icon"><Pizza size={21} /></span><h3>{title}</h3><p>{description}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="partner-cta">
          <div><span className="eyebrow">FOR THE PEOPLE BEHIND THE OVEN</span><h2>Make room for<br />more regulars.</h2><p>Put your pizzeria in front of hungry neighbors who want to keep it local.</p></div>
          <div className="partner-actions"><Link className="button button-cream" href="/menu">I’m hungry <ArrowRight size={16} /></Link><Link className="button button-ghost-light" href="/sign-up?role=vendor">I’m a pizzeria</Link></div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
