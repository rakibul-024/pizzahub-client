import { Suspense } from "react"
import SignUpForm from "@/app/sign-up/sign-up-form"

export default function SignUpPage() {
  return <Suspense fallback={<main className="page-loading"><span className="spinner" />Loading sign up…</main>}><SignUpForm /></Suspense>
}
