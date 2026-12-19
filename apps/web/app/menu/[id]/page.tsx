"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Pizza } from "lucide-react"
import { toast } from "sonner"
import { apiRequest, formatPrice, getMenuItem, imageUrl } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import type { MenuItem } from "@/lib/types"
import { getUserRole } from "@/lib/types"

export default function MenuItemPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { data: session, isPending: checkingSession } = authClient.useSession()
  const role = getUserRole(session?.user)
  const [item, setItem] = useState<MenuItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (checkingSession) return
    if (!session) {
      router.replace(`/sign-in?next=${encodeURIComponent(`/menu/${id}`)}`)
      return
    }
    let active = true
    getMenuItem(id)
      .then((result) => { if (active) setItem(result) })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "This menu item could not be found.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [checkingSession, id, router, session])

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (role !== "customer") {
      toast.error("Only customer accounts can place orders.")
      return
    }
    const formData = new FormData(event.currentTarget)
    setSubmitting(true)
    try {
      await apiRequest("/orders", {
        method: "POST",
        authenticated: true,
        body: JSON.stringify({
          itemId: id,
          deliveryDate: formData.get("deliveryDate"),
          deliveryAddress: formData.get("deliveryAddress"),
          message: formData.get("message"),
        }),
      })
      toast.success("Your order request is on its way to the pizzeria.")
      router.push("/dashboard/my-orders")
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not place your order.")
    } finally {
      setSubmitting(false)
    }
  }

  if (checkingSession || loading) {
    return <><SiteHeader /><main className="page-loading"><span className="spinner" />Getting the details…</main><SiteFooter /></>
  }

  return (
    <>
      <SiteHeader />
      <main className="item-detail-page">
        <Link className="back-link dark-back-link" href="/menu"><ArrowLeft size={15} /> Back to the menu</Link>
        {error || !item ? (
          <div className="empty-state item-error"><Pizza size={25} /><strong>We couldn’t find that menu item.</strong><span>{error || "It may have been removed or is no longer available."}</span><Link className="button button-primary" href="/menu">Browse the menu</Link></div>
        ) : (
          <div className="item-detail-grid">
            <div className="item-detail-image" style={imageUrl(item) ? { backgroundImage: `url("${imageUrl(item).replaceAll('"', "%22")}")` } : undefined}>
              <span className="category-chip">{item.category}</span>
            </div>
            <section className="item-detail-copy">
              <span className="eyebrow">{item.vendor?.businessName ?? "MADE FRESH NEAR YOU"}</span>
              <h1>{item.itemName}</h1>
              <strong className="item-price">{formatPrice(item.price)}</strong>
              <p>{item.description}</p>
              <span className="item-location"><MapPin size={16} />{item.location}</span>
              <div className="order-panel">
                {role === "customer" ? (
                  <>
                    <h2>Make it a pizza night</h2>
                    <p>Pick a delivery date and tell the pizzeria where to bring it.</p>
                    <form className="auth-form order-form" onSubmit={submitOrder}>
                      <label>Delivery date<span className="input-icon"><CalendarDays size={16} /><input min={new Date().toISOString().slice(0, 10)} name="deliveryDate" required type="date" /></span></label>
                      <label>Delivery address<textarea maxLength={300} name="deliveryAddress" placeholder="Street address, city, and ZIP code" required rows={2} /></label>
                      <label>Special instructions <span className="optional-label">Optional</span><textarea maxLength={500} name="message" placeholder="Anything the pizzeria should know?" rows={2} /></label>
                      <button className="button button-primary button-full" disabled={submitting} type="submit">{submitting ? "Sending your order…" : "Request this order"} {!submitting && <ArrowRight size={16} />}</button>
                      <small className="field-hint">No pizza payment is collected here. The pizzeria will confirm your order.</small>
                    </form>
                  </>
                ) : role === "vendor" && item.vendorId === session?.user.id ? (
                  <div className="order-restriction"><strong>This is your menu item.</strong><span>You can’t place an order with your own pizzeria.</span></div>
                ) : role === "admin" ? (
                  <div className="order-restriction"><strong>Admin accounts can’t place customer orders.</strong><span>Switch to a customer account to request delivery.</span></div>
                ) : (
                  <div className="order-restriction"><strong>Customer ordering only</strong><span>Sign in with a customer account to request delivery.</span></div>
                )}
              </div>
              <p className="item-detail-note">Orders are subject to vendor confirmation. Subscription payments are handled separately.</p>
            </section>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
