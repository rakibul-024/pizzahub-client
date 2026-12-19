import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function PaymentCancelPage() {
  return <><SiteHeader /><main className="payment-result"><span className="payment-result-icon canceled"><ArrowLeft size={26} /></span><span className="eyebrow">CHECKOUT CANCELED</span><h1>No worries.<br /><em>Take your time.</em></h1><p>Your subscription hasn’t changed. You can return to checkout whenever you’re ready.</p><Link className="button button-primary" href="/dashboard/subscription">Back to subscription</Link></main><SiteFooter /></>
}
