import { authClient } from "@/lib/auth-client"
import type { MenuItem, MenuItemsResponse } from "@/lib/types"

const apiUrl = process.env.NEXT_PUBLIC_API_URL

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

type RequestOptions = RequestInit & { authenticated?: boolean }

export async function apiRequest<T>(
  path: string,
  { authenticated = false, headers, ...init }: RequestOptions = {},
): Promise<T> {
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.")

  const requestHeaders = new Headers(headers)
  requestHeaders.set("Accept", "application/json")
  if (init.body && !(init.body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json")
  }

  if (authenticated) {
    const { data, error } = await authClient.token()
    if (error || !data?.token) {
      throw new ApiError(error?.message ?? "Please sign in to continue.", 401)
    }
    requestHeaders.set("Authorization", `Bearer ${data.token}`)
  }

  const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api${path}`, {
    ...init,
    headers: requestHeaders,
    credentials: "include",
  })

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null)
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Request failed (${response.status}).`
    throw new ApiError(message, response.status)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export type MenuQuery = {
  search?: string
  category?: string
  location?: string
  sort?: "price_asc" | "price_desc"
  limit?: number
}

export async function getMenuItems(query: MenuQuery = {}) {
  const search = new URLSearchParams({ status: "approved", availability: "active" })
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value))
  })
  return apiRequest<MenuItemsResponse>(`/menu-items?${search.toString()}`)
}

export function getMenuItem(id: string) {
  return apiRequest<MenuItem>(`/menu-items/${encodeURIComponent(id)}`, { authenticated: true })
}

export function imageUrl(item: MenuItem) {
  return item.images[0] ?? ""
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}