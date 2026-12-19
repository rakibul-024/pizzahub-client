"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, ArrowRight, Eye, EyeOff, Pizza } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { SiteHeader } from "@/components/site-header"

export default function SignUpPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"customer" | "vendor">(searchParams.get("role") === "vendor" ? "vendor" : "customer")
  const [image, setImage] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      toast.error("Use at least 6 characters, including one uppercase and one lowercase letter.")
      return
    }
    setSubmitting(true)
    const result = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: image.trim() || undefined,
      callbackURL: "/dashboard",
      fetchOptions: { headers: { "x-user-role": role } },
    })
    setSubmitting(false)
    if (result.error) {
      toast.error(result.error.message ?? "We couldn’t create your account. Please try again.")
      return
    }
    toast.success("Your PizzaHub account is ready!")
    router.push("/dashboard")
    router.refresh()
  }

  async function signUpWithGoogle() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      additionalData: { role },
      fetchOptions: { headers: { "x-user-role": role } },
    })
    if (error) toast.error(error.message ?? "Google sign-up is unavailable right now.")
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-page signup-page">
        <div className="auth-aside">
          <Link className="back-link" href="/"><ArrowLeft size={15} /> Back to PizzaHub</Link>
          <div className="auth-aside-content"><span className="eyebrow">PULL UP A CHAIR</span><h1>Good things<br />happen over<br /><em>good pizza.</em></h1><p>Discover your neighborhood’s next great pizzeria—or bring your own to the table.</p><div className="auth-aside-rating">★★★★★ <span>Independent shops. One delicious place.</span></div></div>
          <div className="auth-aside-bottom">LOCAL PIZZA. BIG LOVE.</div>
        </div>
        <section className="auth-form-wrap">
          <div className="auth-form-card">
            <span className="auth-icon"><Pizza size={21} /></span>
            <span className="eyebrow">YOUR TABLE IS WAITING</span>
            <h2>Create your account</h2>
            <p className="auth-description">Join PizzaHub and find a new neighborhood favorite.</p>
            <fieldset className="role-picker"><legend>I’m joining as a...</legend><label className={role === "customer" ? "selected" : ""}><input checked={role === "customer"} name="role" onChange={() => setRole("customer")} type="radio" /><span>Hungry customer</span><small>Discover and order local pizza</small></label><label className={role === "vendor" ? "selected" : ""}><input checked={role === "vendor"} name="role" onChange={() => setRole("vendor")} type="radio" /><span>Pizzeria partner</span><small>Share your menu with the neighborhood</small></label></fieldset>
            <button className="google-button" onClick={signUpWithGoogle} type="button"><span aria-hidden="true" className="google-mark">G</span> Continue with Google</button>
            <div className="form-divider"><span>or use your email</span></div>
            <form className="auth-form" onSubmit={submit}>
              <label>Full name<input autoComplete="name" onChange={(event) => setName(event.target.value)} placeholder="Your name" required value={name} /></label>
              <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></label>
              <label>Password<span className="password-wrap"><input autoComplete="new-password" minLength={6} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" required type={showPassword ? "text" : "password"} value={password} /><button aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} type="button">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span><small className="field-hint">Include an uppercase and a lowercase letter.</small></label>
              <label>Profile image <span className="optional-label">Optional</span><input onChange={(event) => setImage(event.target.value)} placeholder="https://example.com/your-photo.jpg" type="url" value={image} /></label>
              <button className="button button-primary button-full" disabled={submitting} type="submit">{submitting ? "Creating your account…" : "Create account"} {!submitting && <ArrowRight size={16} />}</button>
            </form>
            <p className="auth-switch">Already have an account? <Link href="/sign-in">Sign in</Link></p>
            <p className="auth-terms">By joining, you agree to our Terms of Service and Privacy Policy.</p>
          </div>
        </section>
      </main>
    </>
  )
}
