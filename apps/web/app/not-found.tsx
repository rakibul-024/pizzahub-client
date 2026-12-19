import Link from "next/link"
import { ArrowLeft, Pizza } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function NotFound() {
  return <><SiteHeader /><main className="not-found-page"><span className="not-found-icon"><Pizza size={28} /></span><span className="eyebrow">404 · THIS SLICE IS MISSING</span><h1>We took a wrong <em>turn.</em></h1><p>The page you’re looking for isn’t here. Let’s get you back to the good stuff.</p><Link className="button button-primary" href="/"><ArrowLeft size={15} /> Back to PizzaHub</Link></main><SiteFooter /></>
}
