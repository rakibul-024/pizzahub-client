"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { getUserRole } from "@/lib/types"
import { ArrowRight, Menu, Pizza, UserRound, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { ThemeToggle } from "@/components/theme-toggle"

export function SiteHeader() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const role = getUserRole(session?.user)
  const userName = session?.user.name?.split(" ")[0] ?? "Account"

  async function signOut() {
    const { error } = await authClient.signOut()
    if (error) {
      toast.error(error.message ?? "Could not sign out.")
      router.refresh()
      return
    }
    router.push("/")
    router.refresh()
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link aria-label="PizzaHub home" className="brand" href="/">
          <span className="brand-mark"><Pizza size={22} strokeWidth={2.2} /></span>
          <span className="brand-name">pizza<span>hub</span><small>NEIGHBORHOOD OVENS</small></span>
        </Link>
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`}>
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/menu" onClick={() => setMenuOpen(false)}>Browse menu</Link>
          {role && <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          {isPending ? (
            <span className="header-loading" aria-label="Checking your account" />
          ) : session ? (
            <>
              <Link className="profile-link" href="/profile">
                {session.user.image ? (
                  // Auth profile images are hosted by the user's identity provider.
                  <img alt="" className="avatar" src={session.user.image} />
                ) : <UserRound size={17} />}
                <span>{userName}</span>
              </Link>
              <button className="button button-outline button-small" onClick={signOut} type="button">Sign out</button>
            </>
          ) : (
            <>
              <Link className="button button-quiet button-small" href="/sign-in">Sign in</Link>
              <Link className="button button-primary button-small" href="/sign-up">Join free <ArrowRight size={15} /></Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
