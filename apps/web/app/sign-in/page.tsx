import { Suspense } from "react"
import SignInForm from "@/app/sign-in/sign-in-form"

export default function SignInPage() {
  return <Suspense fallback={<main className="page-loading"><span className="spinner" />Loading sign in…</main>}><SignInForm /></Suspense>
}
