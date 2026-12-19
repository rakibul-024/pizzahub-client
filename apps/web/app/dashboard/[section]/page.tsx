"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Plus, RefreshCw, X } from "lucide-react"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { getUserRole, type UserRole } from "@/lib/types"

type Row = Record<string, unknown> & { _id?: string; id?: string }
type ListResponse = { items: Row[] }

const sections: Record<UserRole, string[]> = {
  customer: ["my-orders"],
  vendor: ["my-menu", "add-menu-item", "customer-orders", "subscription"],
  admin: ["users", "menu-items", "transactions"],
}

const labels: Record<string, string> = {
  "my-orders": "My orders",
  "my-menu": "My menu items",
  "add-menu-item": "Add menu item",
  "customer-orders": "Customer orders",
  subscription: "Subscription",
  users: "Manage users",
  "menu-items": "Manage menu items",
  transactions: "Transactions",
}

export default function DashboardSectionPage() {
  const params = useParams<{ section: string }>()
  const router = useRouter()
  const section = params.section
  const { data: session } = authClient.useSession()
  const role = getUserRole(session?.user)
  const [items, setItems] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await apiRequest<ListResponse>(`/dashboard/${section}`, { authenticated: true })
      setItems(result.items)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load this section.")
    } finally {
      setLoading(false)
    }
  }, [section])

  useEffect(() => {
    if (role && !sections[role].includes(section)) router.replace("/dashboard")
  }, [role, router, section])

  useEffect(() => {
    if (role && sections[role].includes(section) && section !== "add-menu-item" && section !== "subscription") void load()
    else setLoading(false)
  }, [load, role, section])

  const pageTitle = labels[section]
  if (!pageTitle || !role || !sections[role].includes(section)) return <div className="page-loading"><span className="spinner" />Loading your workspace…</div>

  if (section === "add-menu-item") return <AddMenuItem />
  if (section === "subscription") return <SubscriptionPage />

  async function runAction(row: Row, action: string) {
    const id = String(row._id ?? row.id ?? "")
    if (!id) {
      toast.error("This record is missing its ID.")
      return
    }
    try {
      if (section === "customer-orders" && action === "accept") await apiRequest(`/orders/${encodeURIComponent(id)}/status`, { method: "PATCH", authenticated: true, body: JSON.stringify({ status: "accepted" }) })
      else if (section === "customer-orders" && action === "reject") await apiRequest(`/orders/${encodeURIComponent(id)}/status`, { method: "PATCH", authenticated: true, body: JSON.stringify({ status: "rejected" }) })
      else if (section === "my-orders" && action === "cancel") await apiRequest(`/orders/${encodeURIComponent(id)}/cancel`, { method: "PATCH", authenticated: true })
      else if (section === "my-menu" && action === "delete") await apiRequest(`/menu-items/${encodeURIComponent(id)}`, { method: "DELETE", authenticated: true })
      else if (section === "my-menu" && action === "toggle") await apiRequest(`/menu-items/${encodeURIComponent(id)}`, { method: "PATCH", authenticated: true, body: JSON.stringify({ availability: row.availability === "active" ? "inactive" : "active" }) })
      else if (section === "menu-items" && (action === "approve" || action === "reject")) await apiRequest(`/menu-items/${encodeURIComponent(id)}/status`, { method: "PATCH", authenticated: true, body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" }) })
      else if (section === "users" && (action === "block" || action === "unblock")) await apiRequest(`/users/${encodeURIComponent(id)}/block`, { method: "PATCH", authenticated: true, body: JSON.stringify({ isBlocked: action === "block" }) })
      else return
      toast.success("Your change has been saved.")
      await load()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save your change.")
    }
  }

  return (
    <>
      <div className="dashboard-page-heading"><div><span className="eyebrow">{role.toUpperCase()} WORKSPACE</span><h1>{pageTitle}</h1><p>Manage your {pageTitle.toLowerCase()} and keep everything moving.</p></div><button className="button button-outline" onClick={() => void load()} type="button"><RefreshCw size={15} /> Refresh</button></div>
      {loading ? <div className="loading-grid dashboard-loading"><span /><span /><span /></div>
        : error ? <div className="inline-error" role="alert">{error}<button className="button button-outline" onClick={() => void load()} type="button">Try again</button></div>
          : items.length ? <DataTable items={items} section={section} onAction={runAction} />
            : <div className="empty-state dashboard-empty"><span className="dashboard-empty-mark">{section === "transactions" ? <Check size={22} /> : <Plus size={22} />}</span><strong>Nothing to show yet.</strong><span>When there’s activity here, it will appear in this list.</span>{section === "my-menu" && <Link className="button button-primary" href="/dashboard/add-menu-item">Add your first item <ArrowRight size={15} /></Link>}</div>}
    </>
  )
}

function DataTable({ items, section, onAction }: { items: Row[]; section: string; onAction: (row: Row, action: string) => Promise<void> }) {
  const columns = [...new Set(items.flatMap((item) => Object.keys(item).filter((key) => !["_id", "id", "__v"].includes(key))))].slice(0, 5)
  function actionsFor(item: Row): [string, string][] {
    const status = String(item.status ?? "")
    if (section === "customer-orders" && status === "pending") return [["accept", "Accept"], ["reject", "Reject"]]
    if (section === "my-orders" && status === "pending") return [["cancel", "Cancel"]]
    if (section === "my-menu") return [["toggle", item.availability === "active" ? "Pause" : "Activate"], ["delete", "Delete"]]
    if (section === "menu-items" && status === "pending") return [["approve", "Approve"], ["reject", "Reject"]]
    if (section === "users") return [[item.isBlocked ? "unblock" : "block", item.isBlocked ? "Unblock" : "Block"]]
    return []
  }
  return (
    <div className="table-scroll"><table className="dashboard-table"><thead><tr>{columns.map((key) => <th key={key}>{key.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</th>)}<th>Actions</th></tr></thead><tbody>{items.map((item, index) => <tr key={String(item._id ?? item.id ?? index)}>{columns.map((key) => <td key={key}>{formatCell(item[key])}</td>)}<td><div className="table-actions">{actionsFor(item).map(([action, label]) => <button className={action === "reject" || action === "delete" || action === "block" || action === "cancel" ? "table-action danger" : "table-action"} key={action} onClick={() => void onAction(item, action)} type="button">{action === "approve" || action === "accept" || action === "unblock" ? <Check size={13} /> : action === "reject" || action === "delete" || action === "block" || action === "cancel" ? <X size={13} /> : null}{label}</button>)}</div></td></tr>)}</tbody></table></div>
  )
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—"
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function AddMenuItem() {
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const image = values.get("image")
    if (!(image instanceof File) || image.size === 0) {
      toast.error("Choose an image file for your menu item.")
      return
    }
    if (!imgbbKey) {
      toast.error("Menu image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY.")
      return
    }
    setSubmitting(true)
    setUploading(true)
    try {
      const uploadData = new FormData()
      uploadData.set("image", image)
      const uploadResponse = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`, { method: "POST", body: uploadData })
      const uploadResult: unknown = await uploadResponse.json()
      if (!uploadResponse.ok || !uploadResult || typeof uploadResult !== "object" || !("data" in uploadResult) || !uploadResult.data || typeof uploadResult.data !== "object" || !("url" in uploadResult.data) || typeof uploadResult.data.url !== "string") {
        throw new Error("Image upload failed. Try another image.")
      }
      setUploading(false)
      await apiRequest("/menu-items", {
        method: "POST",
        authenticated: true,
        body: JSON.stringify({
          itemName: values.get("itemName"),
          category: values.get("category"),
          description: values.get("description"),
          price: Number(values.get("price")),
          location: values.get("location"),
          images: [uploadResult.data.url],
        }),
      })
      toast.success("Menu item submitted. It will appear after admin approval.")
      form.reset()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not add this menu item.")
    } finally {
      setSubmitting(false)
      setUploading(false)
    }
  }

  return (
    <>
      <div className="dashboard-page-heading"><div><span className="eyebrow">VENDOR WORKSPACE</span><h1>Add menu item</h1><p>Tell the neighborhood about a new favorite from your kitchen.</p></div></div>
      <form className="dashboard-form" onSubmit={submit}>
        <label>Item name<input maxLength={100} name="itemName" placeholder="e.g. Sunday Margherita" required /></label>
        <label>Category<select defaultValue="" name="category" required><option disabled value="">Choose a category</option><option>Classic Pizzas</option><option>Vegetarian Pizzas</option><option>Meat Lovers</option><option>Specialty / Gourmet Pizzas</option><option>Sides &amp; Appetizers</option><option>Beverages &amp; Desserts</option></select></label>
        <label className="wide-field">Description<textarea maxLength={1000} name="description" placeholder="What makes it special?" required rows={4} /></label>
        <label>Price (USD)<input min="0.01" name="price" placeholder="18.00" required step="0.01" type="number" /></label>
        <label>Location<input maxLength={120} name="location" placeholder="Neighborhood or city" required /></label>
        <label className="wide-field">Menu item image<input accept="image/*" name="image" required type="file" /><small className="field-hint">Image files are uploaded to ImgBB before the item is saved.</small></label>
        <div className="wide-field form-submit-row"><span>New items are pending until an administrator approves them.</span><button className="button button-primary" disabled={submitting} type="submit">{uploading ? "Uploading image…" : submitting ? "Saving item…" : "Submit for review"} <ArrowRight size={15} /></button></div>
      </form>
    </>
  )
}

function SubscriptionPage() {
  const [loading, setLoading] = useState(false)

  async function upgrade() {
    setLoading(true)
    try {
      const result = await apiRequest<{ url: string }>("/payments/checkout-session", { method: "POST", authenticated: true, body: JSON.stringify({ plan: "premium" }) })
      if (!result.url) throw new Error("The payment service did not return a checkout link.")
      window.location.assign(result.url)
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not start checkout.")
      setLoading(false)
    }
  }

  return (
    <>
      <div className="dashboard-page-heading"><div><span className="eyebrow">VENDOR WORKSPACE</span><h1>Subscription</h1><p>Choose the plan that fits your pizzeria.</p></div></div>
      <section className="plans-grid">
        <article className="plan-card"><span className="eyebrow">START HERE</span><h2>Free</h2><p className="plan-price">$0 <small>/ forever</small></p><ul><li>Up to 3 active menu items</li><li>Order management tools</li><li>Your own vendor dashboard</li></ul><span className="plan-current">Available to every vendor</span></article>
        <article className="plan-card premium-plan"><span className="eyebrow">FOR GROWING PIZZERIAS</span><h2>Premium</h2><p className="plan-price">$29 <small>/ month</small></p><ul><li>Unlimited active menu items</li><li>Featured homepage placement</li><li>Premium vendor badge</li><li>All Free plan features</li></ul><button className="button button-primary button-full" disabled={loading} onClick={upgrade} type="button">{loading ? "Preparing secure checkout…" : "Upgrade to Premium"} <ArrowRight size={15} /></button></article>
      </section>
      <p className="payment-note">Payments are securely processed by Stripe. Premium activates only after the server verifies the payment webhook.</p>
    </>
  )
}
