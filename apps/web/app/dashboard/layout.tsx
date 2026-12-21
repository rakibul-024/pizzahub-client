"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { BarChart3, ClipboardList, CreditCard, LayoutDashboard, LogOut, Pizza, Settings, ShoppingBag, Users } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { getUserRole, isBlockedUser, type UserRole } from "@/lib/types"
import { toast } from "sonner"
import { ThemeToggle } from "@/components/theme-toggle"

const navigation: Record<UserRole, { label: string; href: string; icon: typeof LayoutDashboard }[]> = {
  customer: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My orders", href: "/dashboard/my-orders", icon: ShoppingBag },
    { label: "Saved pizzas", href: "/dashboard/favorites", icon: Pizza },
    { label: "Profile settings", href: "/profile", icon: Settings },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My menu items", href: "/dashboard/my-menu", icon: Pizza },
    { label: "Add menu item", href: "/dashboard/add-menu-item", icon: ClipboardList },
    { label: "Customer orders", href: "/dashboard/customer-orders", icon: ShoppingBag },
    { label: "Subscription", href: "/dashboard/subscription", icon: CreditCard },
    { label: "Profile settings", href: "/profile", icon: Settings },
  ],
  admin: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Manage users", href: "/dashboard/users", icon: Users },
    { label: "Manage menu items", href: "/dashboard/menu-items", icon: Pizza },
    { label: "Transactions", href: "/dashboard/transactions", icon: BarChart3 },
  ],
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const role = getUserRole(session?.user)

  useEffect(() => {
    if (!isPending && !session) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`)
  }, [isPending, pathname, router, session])

  if (isPending || !session) return <main className="page-loading"><span className="spinner" />Checking your account…</main>
  if (!role) return <main className="page-loading"><strong>Your account role could not be loaded.</strong><span>Contact support before opening dashboard features.</span></main>
  if (isBlockedUser(session.user)) return <main className="page-loading"><strong>This account is currently blocked.</strong><span>Contact support for help restoring access.</span></main>

  const links = navigation[role]
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link aria-label="PizzaHub home" className="brand dashboard-brand" href="/"><span className="brand-mark"><Pizza size={21} /></span><span className="brand-name">pizza<span>hub</span><small>YOUR PIZZA SPACE</small></span></Link>
        <span className="dashboard-role-label">{role} workspace</span>
        <nav className="dashboard-nav">
          {links.map(({ href, icon: Icon, label }) => <Link aria-current={pathname === href ? "page" : undefined} className={pathname === href ? "active" : ""} href={href} key={href}><Icon size={17} />{label}</Link>)}
        </nav>
        <div className="dashboard-user">
          <span className="dashboard-user-avatar">{session.user.name.slice(0, 1).toUpperCase()}</span>
          <span><strong>{session.user.name}</strong><small>{role}</small></span>
          <button aria-label="Sign out" onClick={() => void authClient.signOut().then(({ error }) => {
            if (error) {
              toast.error(error.message ?? "Could not sign out.")
              return
            }
            router.push("/")
            router.refresh()
          })} type="button"><LogOut size={16} /></button>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-topbar"><Link href="/menu">Browse menu</Link><span>Good food starts here, {session.user.name.split(" ")[0]}.</span><ThemeToggle /></header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  )
}
