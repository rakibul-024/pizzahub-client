"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, ClipboardList, CreditCard, Pizza, ShoppingBag, Users } from "lucide-react"
import { apiRequest } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { getUserRole, type UserRole } from "@/lib/types"

type Summary = Record<string, number | string | null>

const statKeys: Record<UserRole, { key: string; label: string; icon: typeof Pizza }[]> = {
  customer: [
    { key: "totalOrders", label: "Total orders", icon: ShoppingBag },
    { key: "pendingOrders", label: "Pending", icon: ClipboardList },
    { key: "acceptedOrders", label: "Accepted", icon: Pizza },
    { key: "rejectedOrders", label: "Rejected", icon: CreditCard },
  ],
  vendor: [
    { key: "totalMenuItems", label: "Menu items", icon: Pizza },
    { key: "activeMenuItems", label: "Active items", icon: ClipboardList },
    { key: "pendingOrders", label: "Pending orders", icon: ShoppingBag },
    { key: "acceptedOrders", label: "Accepted orders", icon: CreditCard },
  ],
  admin: [
    { key: "totalUsers", label: "Registered users", icon: Users },
    { key: "totalVendors", label: "Vendors", icon: Pizza },
    { key: "totalCustomers", label: "Customers", icon: Users },
    { key: "totalMenuItems", label: "Menu items", icon: ShoppingBag },
    { key: "pendingMenuItems", label: "Items to review", icon: ClipboardList },
    { key: "totalTransactions", label: "Transactions", icon: CreditCard },
  ],
}

export default function DashboardHome() {
  const { data: session } = authClient.useSession()
  const role = getUserRole(session?.user)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!role) return
    apiRequest<Summary>("/dashboard/summary", { authenticated: true })
      .then(setSummary)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load dashboard data."))
  }, [role])

  return (
    <>
      <div className="dashboard-page-heading"><div><span className="eyebrow">{role ? `${role.toUpperCase()} DASHBOARD` : "PIZZAHUB DASHBOARD"}</span><h1>Your overview</h1><p>Here’s what’s happening with your PizzaHub account.</p></div></div>
      {error ? <div className="inline-error" role="alert">{error}<p>Dashboard statistics are provided by the API.</p></div> : !summary ? <div className="loading-grid dashboard-loading"><span /><span /><span /></div> : (
        <div className="stats-grid">{role && statKeys[role].map(({ key, label, icon: Icon }) => <article className="stat-card" key={key}><span className="stat-icon"><Icon size={19} /></span><span>{label}</span><strong>{summary[key] ?? "—"}</strong></article>)}</div>
      )}
      {role === "vendor" && <div className="dashboard-promo"><div><span className="eyebrow">GROW YOUR PIZZERIA</span><h2>More room for your best sellers.</h2><p>Upgrade to Premium for unlimited active menu items and featured placement.</p></div><Link className="button button-primary" href="/dashboard/subscription">Explore Premium <ArrowRight size={16} /></Link></div>}
      <section className="dashboard-quick-links"><h2>Quick links</h2><div>{role === "customer" ? <Link href="/dashboard/my-orders">Track your orders <ArrowRight size={15} /></Link> : role === "vendor" ? <><Link href="/dashboard/add-menu-item">Add a menu item <ArrowRight size={15} /></Link><Link href="/dashboard/customer-orders">Manage orders <ArrowRight size={15} /></Link></> : <><Link href="/dashboard/menu-items">Review submitted items <ArrowRight size={15} /></Link><Link href="/dashboard/users">Manage users <ArrowRight size={15} /></>}</div></section>
    </>
  )
}
