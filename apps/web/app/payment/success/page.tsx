import Link from "next/link"
import { BadgeCheck } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { PaymentVerificationStatus } from "./verification-status"

export default function PaymentSuccessPage() {
  return <><SiteHeader /><main className="payment-result"><span className="payment-result-icon success"><BadgeCheck size={30} /></span><span className="eyebrow">PAYMENT RECEIVED</span><h1>Thanks for supporting<br /><em>local pizza.</em></h1><PaymentVerificationStatus /><Link className="button button-primary" href="/dashboard">Back to dashboard</Link></main><SiteFooter /></>
}
