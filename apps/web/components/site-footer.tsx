import Link from "next/link"
import { Pizza } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link aria-label="PizzaHub home" className="brand" href="/">
            <span className="brand-mark"><Pizza size={21} /></span>
            <span className="brand-name">pizza<span>hub</span><small>NEIGHBORHOOD OVENS</small></span>
          </Link>
          <p>Good pizza from good neighbors.<br />That’s the whole idea.</p>
        </div>
        <div className="footer-links">
          <strong>Explore</strong>
          <Link href="/">Home</Link>
          <Link href="/menu">Browse the menu</Link>
        </div>
        <div className="footer-links">
          <strong>For pizzerias</strong>
          <Link href="/sign-up?role=vendor">Partner with us</Link>
          <Link href="/sign-in">Vendor sign in</Link>
        </div>
        <div className="footer-links">
          <strong>Say hello</strong>
          <span>Brooklyn, New York</span>
          <div className="social-links">
            <a href="https://instagram.com" rel="noreferrer" target="_blank">Instagram</a>
            <a href="https://x.com" rel="noreferrer" target="_blank">X</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} PizzaHub. Made with a little extra cheese.</span>
        <span>Made nearby. Shared gladly.</span>
      </div>
    </footer>
  )
}
