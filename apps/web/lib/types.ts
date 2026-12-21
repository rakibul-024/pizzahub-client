export type UserRole = "customer" | "vendor" | "admin"

export type MenuItem = {
  _id: string
  itemName: string
  category: string
  description: string
  price: number
  location: string
  images: string[]
  vendorId: string
  vendor?: {
    name: string
    businessName?: string
    image?: string | null
    isPremium?: boolean
  }
}

export type MenuItemsResponse = {
  items: MenuItem[]
  total: number
}

export type AuthUser = {
  id: string
  name: string
  email: string
  image?: string | null
  role?: UserRole
  isBlocked?: boolean
}

export function isUserRole(value: unknown): value is UserRole {
  return value === "customer" || value === "vendor" || value === "admin"
}

export function getUserRole(user: unknown): UserRole | undefined {
  if (!user || typeof user !== "object" || !("role" in user)) return undefined
  return isUserRole(user.role) ? user.role : undefined
}

export function isBlockedUser(user: unknown): boolean {
  return Boolean(user && typeof user === "object" && "isBlocked" in user && user.isBlocked === true)
}