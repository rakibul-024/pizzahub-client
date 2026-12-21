"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, UserRound } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { apiRequest } from "@/lib/api"
import { getUserRole } from "@/lib/types"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [name, setName] = useState("")
  const [image, setImage] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [saving, setSaving] = useState(false)
  const role = getUserRole(session?.user)

  useEffect(() => {
    if (!isPending && !session) router.replace("/sign-in?next=%2Fprofile")
    if (session) {
      setName(session.user.name)
      setImage(session.user.image ?? "")
      setBusinessName("businessName" in session.user && typeof session.user.businessName === "string" ? session.user.businessName : "")
    }
  }, [isPending, router, session])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    const { error } = await authClient.updateUser({ name: name.trim(), image: image.trim() || undefined })
    if (error) {
      setSaving(false)
      toast.error(error.message ?? "Could not update your profile.")
      return
    }
    try {
      await apiRequest("/profile", {
        method: "PATCH",
        authenticated: true,
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
        }),
      })
    } catch (cause) {
      setSaving(false)
      toast.error(cause instanceof Error ? cause.message : "Could not update your profile.")
      return
    }
    setSaving(false)
    toast.success("Your profile has been updated.")
    router.refresh()
  }

  if (isPending || !session) return <><SiteHeader /><main className="page-loading"><span className="spinner" />Loading your profile…</main><SiteFooter /></>

  return (
    <>
      <SiteHeader />
      <main className="profile-page">
        <Link className="back-link dark-back-link" href="/dashboard"><ArrowLeft size={15} /> Back to your dashboard</Link>
        <section className="profile-card">
          <span className="auth-icon"><UserRound size={20} /></span>
          <span className="eyebrow">ACCOUNT SETTINGS</span>
          <h1>Your profile</h1>
          <p>Update how you appear to your neighborhood.</p>
          <form className="auth-form" onSubmit={submit}>
            <label>Full name<input autoComplete="name" onChange={(event) => setName(event.target.value)} required value={name} /></label>
            {role === "vendor" && <label>Pizzeria name<input maxLength={120} minLength={2} onChange={(event) => setBusinessName(event.target.value)} required value={businessName} /></label>}
            <label>Email address<input disabled value={session.user.email} /></label>
            <label>Profile image URL <span className="optional-label">Optional</span><input onChange={(event) => setImage(event.target.value)} placeholder="https://example.com/your-photo.jpg" type="url" value={image} /></label>
            <label>Account role<input disabled value={role ?? "Unavailable"} /></label>
            <small className="field-hint">Role and subscription plan can only be changed by an authorized server-side workflow.</small>
            <button className="button button-primary button-full" disabled={saving} type="submit">{saving ? "Saving profile…" : "Save changes"} {!saving && <ArrowRight size={16} />}</button>
          </form>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
