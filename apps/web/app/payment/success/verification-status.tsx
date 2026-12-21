"use client"

import { useEffect, useState } from "react"
import { apiRequest } from "@/lib/api"

export function PaymentVerificationStatus() {
  const [message, setMessage] = useState("Checking the payment status with PizzaHub…")
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    let active = true
    const checkoutSessionId = new URLSearchParams(window.location.search).get("session_id") ?? ""
    if (!checkoutSessionId) {
      setMessage("A checkout reference was not provided. Check your subscription page or contact support.")
      return () => { active = false }
    }

    async function verify(attempt: number) {
      if (!active) return
      try {
        const result = await apiRequest<{ status: string }>(
          `/payments/checkout-session/${encodeURIComponent(checkoutSessionId)}`,
          { authenticated: true },
        )
        if (!active) return
        if (result.status === "paid") {
          setVerified(true)
          setMessage("Stripe confirmed your payment. Premium features are ready.")
        } else if (result.status === "expired") {
          setMessage("This checkout session expired before payment was confirmed. You can start a new checkout from your subscription page.")
        } else if (attempt < 5) {
          setMessage("Payment received. Waiting for Stripe’s secure confirmation…")
          window.setTimeout(() => void verify(attempt + 1), 2000)
        } else {
          setMessage("Payment is still being verified. Premium will activate automatically after Stripe confirms it.")
        }
      } catch {
        if (!active) return
        if (attempt < 5) {
          setMessage("Waiting for your account session and Stripe confirmation…")
          window.setTimeout(() => void verify(attempt + 1), 2000)
        } else {
          setMessage("Could not verify this checkout yet. Your account changes only after the server confirms the Stripe webhook.")
        }
      }
    }

    void verify(1)
    return () => { active = false }
  }, [])

  return <p aria-live="polite" className={verified ? "payment-status-confirmed" : ""}>{message}</p>
}
