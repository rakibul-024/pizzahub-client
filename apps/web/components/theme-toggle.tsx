"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const dark = resolvedTheme === "dark"

  return (
    <button
      aria-label={mounted ? `Switch to ${dark ? "light" : "dark"} mode` : "Color theme"}
      aria-pressed={mounted && dark}
      className="theme-toggle"
      disabled={!mounted}
      onClick={() => setTheme(dark ? "light" : "dark")}
      title={mounted ? `Switch to ${dark ? "light" : "dark"} mode` : undefined}
      type="button"
    >
      {mounted ? dark ? <Sun size={17} /> : <Moon size={17} /> : <span aria-hidden="true" />}
    </button>
  )
}
