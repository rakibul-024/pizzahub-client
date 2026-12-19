import { Suspense } from "react"
import MenuBrowser from "@/app/menu/menu-browser"

export default function MenuPage() {
  return <Suspense fallback={<main className="page-loading"><span className="spinner" />Loading the menu…</main>}><MenuBrowser /></Suspense>
}
