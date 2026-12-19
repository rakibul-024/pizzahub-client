"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, ArrowRight, Eye, EyeOff, Pizza } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { SiteHeader } from "@/components/site-header"

export default function SignInPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    const result = await authClient.signIn.email({
      email: email.trim(),
      password,
      callbackURL: searchParams.get("next") ?? "/dashboard",
    })
    setSubmitting(false)
    if (result.error) {
      toast.error(result.error.message ?? "We couldn’t sign you in. Check your details and try again.")
      return
    }
    toast.success("Welcome back! You’re signed in.")
    router.push(searchParams.get("next") ?? "/dashboard")
    router.refresh()
  }

  async function signInWithGoogle() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: searchParams.get("next") ?? "/dashboard",
    })
    if (error) toast.error(error.message ?? "Google sign-in is unavailable right now.")
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <div className="auth-aside">
          <Link className="back-link" href="/"><ArrowLeft size={15} /> Back to PizzaHub</Link>
          <div className="auth-aside-content"><span className="eyebrow">GOOD TO HAVE YOU BACK</span><h1>Your next<br /><em>great slice</em><br />is waiting.</h1><p>Local favorites, made fresh and delivered with a little extra love.</p><div className="auth-aside-rating">★★★★★ <span>4.9 from pizza people everywhere</span></div></div>
          <div className="auth-aside-bottom">LOCAL PIZZA. BIG LOVE.</div>
        </div>
        <section className="auth-form-wrap">
          <div className="auth-form-card">
            <span className="auth-icon"><Pizza size={21} /></span>
            <span className="eyebrow">WELCOME BACK</span>
            <h2>Sign in to PizzaHub</h2>
            <p className="auth-description">Your neighborhood favorites are just a few clicks away.</p>
            <button className="google-button" onClick={signInWithGoogle} type="button"><GoogleMark /> Continue with Google</button>
            <div className="form-divider"><span>or sign in with email</span></div>
            <form className="auth-form" onSubmit={submit}>
              <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></label>
              <label>Password<span className="password-wrap"><input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required type={showPassword ? "text" : "password"} value={password} /><button aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} type="button">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
              <button className="button button-primary button-full" disabled={submitting} type="submit">{submitting ? "Signing you in…" : "Sign in"} {!submitting && <ArrowRight size={16} />}</button>
            </form>
            <p className="auth-switch">New to PizzaHub? <Link href="/sign-up">Create an account</Link></p>
            <p className="auth-terms">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
          </div>
        </section>
      </main>
    </>
  )
}

function GoogleMark() {
  return <span aria-hidden="true" className="google-mark">G</span>
}
