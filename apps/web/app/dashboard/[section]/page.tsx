"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Plus, RefreshCw, X } from "lucide-react"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { getUserRole, type UserRole } from "@/lib/types"
import { useFavorites } from "@/components/favorites-context"

type Row = Record<string, unknown> & { _id?: string; id?: string }
type ListResponse = { items: Row[] }

const sections: Record<UserRole, string[]> = {
  customer: ["my-orders", "favorites"],
  vendor: ["my-menu", "add-menu-item", "customer-orders", "subscription"],
  admin: ["users", "menu-items", "transactions"],
}

const labels: Record<string, string> = {
  "my-orders": "My orders",
  favorites: "Saved pizzas",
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
  const { toggleFavorite } = useFavorites()
  const role = getUserRole(session?.user)
  const [items, setItems] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const path = section === "favorites" ? "/favorites" : `/dashboard/${section}`
      const query = new URLSearchParams()
      if (search) query.set("search", search)
      if (filter) query.set(section === "users" ? "role" : "status", filter)
      const requestPath = query.size ? `${path}?${query.toString()}` : path
      const result = await apiRequest<ListResponse>(requestPath, { authenticated: true })
      setItems(result.items)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load this section.")
    } finally {
      setLoading(false)
    }
  }, [filter, search, section, toggleFavorite])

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
      else if (section === "my-menu" && action === "edit") {
        router.push(`/dashboard/add-menu-item?edit=${encodeURIComponent(id)}`)
        return
      }
      else if (section === "my-menu" && action === "delete") await apiRequest(`/menu-items/${encodeURIComponent(id)}`, { method: "DELETE", authenticated: true })
      else if (section === "my-menu" && action === "toggle") await apiRequest(`/menu-items/${encodeURIComponent(id)}`, { method: "PATCH", authenticated: true, body: JSON.stringify({ availability: row.availability === "active" ? "inactive" : "active" }) })
      else if (section === "favorites" && action === "remove") await toggleFavorite(id)
      else if (section === "menu-items" && (action === "approve" || action === "reject")) await apiRequest(`/menu-items/${encodeURIComponent(id)}/status`, { method: "PATCH", authenticated: true, body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" }) })
      else if (section === "menu-items" && (action === "deactivate" || action === "reactivate")) await apiRequest(`/menu-items/${encodeURIComponent(id)}/status`, { method: "PATCH", authenticated: true, body: JSON.stringify({ status: action === "deactivate" ? "inactive" : "approved" }) })
      else if (section === "menu-items" && action === "delete") await apiRequest(`/admin/menu-items/${encodeURIComponent(id)}`, { method: "DELETE", authenticated: true })
      else if (section === "users" && (action === "block" || action === "unblock")) await apiRequest(`/users/${encodeURIComponent(id)}/block`, { method: "PATCH", authenticated: true, body: JSON.stringify({ isBlocked: action === "block" }) })
      else return
      if (section !== "favorites") toast.success("Your change has been saved.")
      await load()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save your change.")
    }
  }

  return (
    <>
      <div className="dashboard-page-heading"><div><span className="eyebrow">{role.toUpperCase()} WORKSPACE</span><h1>{pageTitle}</h1><p>Manage your {pageTitle.toLowerCase()} and keep everything moving.</p></div><button className="button button-outline" onClick={() => void load()} type="button"><RefreshCw size={15} /> Refresh</button></div>
      {(section === "users" || section === "menu-items") && <form className="dashboard-filter-bar" onSubmit={(event) => { event.preventDefault(); setSearch(searchDraft.trim()) }}><input aria-label="Search records" onChange={(event) => setSearchDraft(event.target.value)} placeholder={section === "users" ? "Search name or email" : "Search item, category, or location"} value={searchDraft} /><select aria-label={section === "users" ? "Filter by role" : "Filter by status"} onChange={(event) => setFilter(event.target.value)} value={filter}><option value="">{section === "users" ? "All roles" : "All statuses"}</option>{section === "users" ? <><option value="customer">Customers</option><option value="vendor">Vendors</option><option value="admin">Admins</option></> : <><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="inactive">Inactive</option></>}</select><button className="button button-primary" type="submit">Search</button></form>}
      {loading ? <div className="loading-grid dashboard-loading"><span /><span /><span /></div>
        : error ? <div className="inline-error" role="alert">{error}<button className="button button-outline" onClick={() => void load()} type="button">Try again</button></div>
          : items.length ? <DataTable items={items} section={section} onAction={runAction} />
            : <div className="empty-state dashboard-empty"><span className="dashboard-empty-mark">{section === "transactions" ? <Check size={22} /> : <Plus size={22} />}</span><strong>Nothing to show yet.</strong><span>When there’s activity here, it will appear in this list.</span>{section === "my-menu" && <Link className="button button-primary" href="/dashboard/add-menu-item">Add your first item <ArrowRight size={15} /></Link>}</div>}
    </>
  )
}

function DataTable({ items, section, onAction }: { items: Row[]; section: string; onAction: (row: Row, action: string) => Promise<void> }) {
  const available = new Set(items.flatMap((item) => Object.keys(item).filter((key) => !["_id", "id", "__v"].includes(key))))
  const preferred: Record<string, string[]> = {
    "my-orders": ["itemName", "images", "vendor", "price", "deliveryDate", "deliveryAddress", "status", "statusHistory"],
    "customer-orders": ["itemName", "images", "customer", "price", "deliveryDate", "deliveryAddress", "status", "statusHistory"],
    "my-menu": ["itemName", "category", "price", "availability", "status", "createdAt"],
    users: ["name", "email", "role", "isBlocked", "createdAt"],
    "menu-items": ["itemName", "category", "vendor", "price", "status", "availability", "createdAt"],
    transactions: ["vendor", "plan", "amount", "currency", "status", "createdAt"],
    favorites: ["itemName", "category", "price", "location", "vendor"],
  }
  const columns = (preferred[section] ?? [...available]).filter((key) => available.has(key)).slice(0, 9)
  function actionsFor(item: Row): [string, string][] {
    const status = String(item.status ?? "")
    if (section === "customer-orders" && status === "pending") return [["accept", "Accept"], ["reject", "Reject"]]
    if (section === "my-orders" && status === "pending") return [["cancel", "Cancel"]]
    if (section === "favorites") return [["remove", "Remove"]]
    if (section === "my-menu") return [["edit", "Edit"], ["toggle", item.availability === "active" ? "Pause" : "Activate"], ["delete", "Delete"]]
    if (section === "menu-items" && status === "pending") return [["approve", "Approve"], ["reject", "Reject"]]
    if (section === "menu-items" && status === "approved") return [["deactivate", "Deactivate"], ["delete", "Delete"]]
    if (section === "menu-items" && status === "inactive") return [["reactivate", "Reactivate"], ["delete", "Delete"]]
    if (section === "menu-items" && status === "rejected") return [["delete", "Delete"]]
    if (section === "users") return [[item.isBlocked ? "unblock" : "block", item.isBlocked ? "Unblock" : "Block"]]
    return []
  }
  return (
    <div className="table-scroll"><table className="dashboard-table"><thead><tr>{columns.map((key) => <th key={key}>{key.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</th>)}<th>Actions</th></tr></thead><tbody>{items.map((item, index) => <tr key={String(item._id ?? item.id ?? index)}>{columns.map((key) => <td key={key}>{renderCell(item[key], key)}</td>)}<td><div className="table-actions">{actionsFor(item).map(([action, label]) => <button className={action === "reject" || action === "delete" || action === "block" || action === "cancel" ? "table-action danger" : "table-action"} key={action} onClick={() => void onAction(item, action)} type="button">{action === "approve" || action === "accept" || action === "unblock" || action === "reactivate" ? <Check size={13} />     : action === "reject" || action === "delete" || action === "block" || action === "cancel" || action === "remove" ? <X size={13} /> : null}{label}</button>)}</div></td></tr>)}</tbody></table></div>
  )
}

function renderCell(value: unknown, key: string) {
  if (key === "images" && Array.isArray(value) && typeof value[0] === "string") {
    const imageUrl = value[0].replaceAll('"', "%22")
    return <span aria-label="Menu item photo" className="order-photo" role="img" style={{ backgroundImage: `url("${imageUrl}")` }} />
  }
  return formatCell(value, key)
}

function formatCell(value: unknown, key: string): string {
  if (value === null || value === undefined || value === "") return "—"
  if ((key === "price" || key === "amount") && typeof value === "number") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)
  }
  if (key === "images" && Array.isArray(value)) return value.length ? "Photo attached" : "—"
  if (key === "statusHistory" && Array.isArray(value)) {
    return value.map((entry) => {
      if (!entry || typeof entry !== "object" || !("status" in entry)) return ""
      const time = "at" in entry && typeof entry.at === "string"
        ? new Date(entry.at).toLocaleString()
        : ""
      return time ? `${String(entry.status)} (${time})` : String(entry.status)
    }).filter(Boolean).join(" → ") || "—"
  }
  if ((key === "createdAt" || key === "deliveryDate") && typeof value === "string") {
    if (key === "deliveryDate") {
      const localDate = new Date(`${value.slice(0, 10)}T12:00:00`)
      return Number.isNaN(localDate.getTime()) ? value : localDate.toLocaleDateString()
    }
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString()
    }
  }
  if (value instanceof Date) return value.toLocaleDateString()
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function AddMenuItem() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [editId, setEditId] = useState("")
  const [editingItem, setEditingItem] = useState<{
    _id: string
    itemName: string
    category: string
    description: string
    price: number
    location: string
    images: string[]
  } | null>(null)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    setEditId(new URLSearchParams(window.location.search).get("edit") ?? "")
  }, [])

  useEffect(() => {
    if (!editId) return
    let active = true
    setLoadError("")
    apiRequest<typeof editingItem>(`/vendor/menu-items/${encodeURIComponent(editId)}`, { authenticated: true })
      .then((item) => {
        if (active && item) setEditingItem(item)
      })
      .catch((cause: unknown) => {
        if (active) setLoadError(cause instanceof Error ? cause.message : "Could not load this menu item.")
      })
    return () => { active = false }
  }, [editId])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const fileValue = values.get("image")
    const selectedImage = fileValue instanceof File && fileValue.size > 0 ? fileValue : null
    const hasNewImage = selectedImage !== null
    if (!hasNewImage && !editingItem) {
      toast.error("Choose an image file for your menu item.")
      return
    }
    if (selectedImage && selectedImage.size > 5 * 1024 * 1024) {
      toast.error("Choose an image smaller than 5 MB.")
      return
    }
    if (selectedImage && !["image/jpeg", "image/png", "image/webp"].includes(selectedImage.type)) {
      toast.error("Choose a JPEG, PNG, or WebP image.")
      return
    }
    setSubmitting(true)
    if (hasNewImage) setUploading(true)
    try {
      let imageUrl = editingItem?.images[0] ?? ""
      if (selectedImage) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onerror = () => reject(new Error("Could not read the selected image."))
          reader.onload = () => {
            if (typeof reader.result !== "string") {
              reject(new Error("Could not read the selected image."))
              return
            }
            resolve(reader.result)
          }
          reader.readAsDataURL(selectedImage)
        })
        const uploadResult = await apiRequest<{ url: string }>("/uploads/menu-image", {
          method: "POST",
          authenticated: true,
          body: JSON.stringify({
            mimeType: selectedImage.type,
            image: dataUrl.split(",")[1],
          }),
        })
        imageUrl = uploadResult.url
        setUploading(false)
      }
      if (!imageUrl) throw new Error("Choose an image file for your menu item.")
      await apiRequest(editId ? `/menu-items/${encodeURIComponent(editId)}` : "/menu-items", {
        method: editId ? "PUT" : "POST",
        authenticated: true,
        body: JSON.stringify({
          itemName: values.get("itemName"),
          category: values.get("category"),
          description: values.get("description"),
          price: Number(values.get("price")),
          location: values.get("location"),
          images: [imageUrl],
        }),
      })
      toast.success(editId ? "Changes saved. The menu item is pending review again." : "Menu item submitted. It will appear after admin approval.")
      if (editId) {
        router.push("/dashboard/my-menu")
        return
      }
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
      <div className="dashboard-page-heading"><div><span className="eyebrow">VENDOR WORKSPACE</span><h1>{editId ? "Edit menu item" : "Add menu item"}</h1><p>Tell the neighborhood about a new favorite from your kitchen.</p></div></div>
      {editId && !editingItem ? loadError ? <div className="inline-error" role="alert">{loadError}<Link href="/dashboard/my-menu">Back to menu items</Link></div> : <div className="page-loading"><span className="spinner" />Loading menu item…</div> : <form className="dashboard-form" key={editingItem?._id ?? "new"} onSubmit={submit}>
        <label>Item name<input defaultValue={editingItem?.itemName} maxLength={100} name="itemName" placeholder="e.g. Sunday Margherita" required /></label>
        <label>Category<select defaultValue={editingItem?.category ?? ""} name="category" required><option disabled value="">Choose a category</option><option>Classic Pizzas</option><option>Vegetarian Pizzas</option><option>Meat Lovers</option><option>Specialty / Gourmet Pizzas</option><option>Sides &amp; Appetizers</option><option>Beverages &amp; Desserts</option></select></label>
        <label className="wide-field">Description<textarea defaultValue={editingItem?.description} maxLength={1000} name="description" placeholder="What makes it special?" required rows={4} /></label>
        <label>Price (USD)<input defaultValue={editingItem?.price} min="0.01" name="price" placeholder="18.00" required step="0.01" type="number" /></label>
        <label>Location<input defaultValue={editingItem?.location} maxLength={120} name="location" placeholder="Neighborhood or city" required /></label>
        <label className="wide-field">Menu item image<input accept="image/jpeg,image/png,image/webp" name="image" required={!editingItem} type="file" /><small className="field-hint">{editingItem ? "Leave empty to keep the current image. " : ""}JPEG, PNG, or WebP up to 5 MB. Uploads are securely sent through the PizzaHub API.</small></label>
        <div className="wide-field form-submit-row"><span>Changes need admin approval before they appear publicly.</span><button className="button button-primary" disabled={submitting} type="submit">{uploading ? "Uploading image…" : submitting ? "Saving item…" : editId ? "Save for review" : "Submit for review"} <ArrowRight size={15} /></button></div>
      </form>
      }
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
