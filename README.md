# PizzaHub

PizzaHub is a responsive local-pizza discovery and ordering client built with Next.js App Router, React, TypeScript, Better Auth, Motion, and a warm neighborhood-kitchen visual system. Customers can browse approved menus, request delivery, and track orders; vendors can manage menus and subscriptions; administrators can review users and listings.

> **Backend status:** This repository contains the client only. Authentication, menu data, order actions, role checks, MongoDB, and Stripe Checkout require the Express API described below. The client does not grant authorization; every protected operation must be verified by the server.

## Features

- Email/password and Google sign-in using the Better Auth client.
- Customer/vendor role selection at public registration; no public admin signup.
- Role-specific dashboards, profile editing, and protected page redirects.
- Public menu search, category/location filtering, and price sorting.
- Order requests with delivery date/address and vendor accept/reject actions.
- Vendor menu submission with required ImgBB image upload and admin approval flow.
- Premium subscription checkout handoff; the browser never activates Premium.
- Responsive layouts, loading/empty/error states, toast feedback, and reduced-motion support.

## Technology

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4 and workspace shadcn/ui primitives
- Better Auth client with JWT plugin
- Motion and Sonner
- Lucide React icons

## Run locally

1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env` at the repository root and fill in the values. Keep `.env` private.
3. Configure and run the Express API at `NEXT_PUBLIC_API_URL` (default: `http://localhost:5000`).
4. Install and start the web app:

   ```bash
   npm install
   npm run dev
   ```

5. Open the URL printed by Next.js (normally `http://localhost:3000`).

The Next.js config loads the root `.env` for this monorepo. Only `NEXT_PUBLIC_*` values are intentionally exposed to browser code. MongoDB, Better Auth, Google OAuth secrets, and Stripe secrets belong on the API server.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Client | Express API origin |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Client | ImgBB image upload for vendor menu items; keep this key scoped/rotatable |
| `BETTER_AUTH_SECRET` | Server | Better Auth signing/encryption secret |
| `BETTER_AUTH_URL` | Server | Public API/auth origin |
| `MONGODB_URL` | Server | MongoDB connection string |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Server | Google OAuth |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Server, optional | GitHub OAuth if enabled |
| `STRIPE_SECRET_KEY` | Server | Stripe Checkout API |
| `STRIPE_WEBHOOK_SECRET` | Server | Stripe webhook signature verification |

`NEXT_PUBLIC_IMGBB_API_KEY` is a browser key by definition; do not put any other secret behind a `NEXT_PUBLIC_` name. The current workspace `.env` is ignored by Git. The supplied workspace currently has no ImgBB key value and no Stripe keys, so those features need credentials before they can run.

## Express API contract used by this client

Use the Express origin in `NEXT_PUBLIC_API_URL`. Better Auth owns `/api/auth/*`; business endpoints are under `/api`. Return JSON errors as `{ "message": "..." }`. Public menu queries must return only approved, active items.

### Menu query parameters

`GET /api/menu-items?status=approved&availability=active&search=...&category=...&location=...&sort=price_asc&limit=6`

- `search`: partial item-name search
- `category`, `location`: exact or case-insensitive filters
- `sort`: `price_asc` or `price_desc`
- `limit`: optional result cap (for homepage featured items)
- Response: `{ "items": MenuItem[], "total": number }`
- `GET /api/menu-items/:id` returns one approved, active item. Validate IDs and return 404 for missing/unavailable records.

### Protected resources

All private business requests include `Authorization: Bearer <Better Auth JWT>`. Verify it against Better Auth's JWKS (signature, issuer, audience, and expiry), resolve the current user from the verified `sub`, and read the user's current role/block state from the database. Return 401 for a missing/invalid token and 403 for a valid user without the required role. Do not trust a submitted user ID or role.

| Method and path | Allowed role | Purpose |
| --- | --- | --- |
| `GET /api/dashboard/summary` | Customer, vendor, admin | Role-specific overview counts |
| `GET /api/dashboard/my-orders` | Customer | Customer's own orders |
| `GET /api/dashboard/my-menu` | Vendor | Vendor's own menu items |
| `GET /api/dashboard/customer-orders` | Vendor | Orders for that vendor's items |
| `GET /api/dashboard/users` | Admin | User management list |
| `GET /api/dashboard/menu-items` | Admin | Menu review list |
| `GET /api/dashboard/transactions` | Admin | Read-only transactions |
| `POST /api/menu-items` | Vendor | Create pending item; enforce Free plan limit and validate fields |
| `PATCH/DELETE /api/menu-items/:id` | Owning vendor | Update availability or delete own item |
| `PATCH /api/menu-items/:id/status` | Admin | Approve/reject an item |
| `POST /api/orders` | Customer | Create an order from `itemId`, delivery date/address, and message |
| `PATCH /api/orders/:id/status` | Owning vendor | Accept/reject a pending order once |
| `PATCH /api/orders/:id/cancel` | Owning customer | Cancel a pending order |
| `PATCH /api/users/:id/block` | Admin | Block/unblock a user |
| `POST /api/payments/checkout-session` | Vendor | Create a Premium Stripe Checkout session; return `{ "url": "..." }` |

Dashboard list endpoints return `{ "items": [...] }`. Populate menu responses with vendor display information without exposing private fields. Prevent duplicate active orders for the same item/date, own-item orders, invalid status transitions, and changes to records owned by another user.

### Authentication, CORS, and role flow

1. Mount Better Auth in Express at `/api/auth/*`; configure MongoDB, Google OAuth, the JWT plugin, trusted frontend origins, role/isBlocked additional user fields, and session/JWT claims.
2. Configure CORS for the exact frontend origin with credentials and the `Authorization` header. Use secure cross-site cookies in production.
3. Public signup must accept only `customer` or `vendor`; reject `admin` even if a client sends it. Assign admin roles out of band.
4. Use Better Auth's JWT plugin `/api/auth/token` and `/api/auth/jwks`. The client obtains a JWT for each protected API request; the API verifies it and then checks current user status/role and resource ownership.
5. Blocked accounts must be rejected by the API even if a previously issued token is still valid.

### Orders and Stripe

- Pizza orders are requests; no customer Stripe payment flow is implemented.
- `POST /api/payments/checkout-session` must derive the vendor from the verified token, never from client-provided IDs.
- Create transactions server-side. Activate Premium only after verifying the Stripe webhook signature and the matching Checkout session. The success URL is display-only, not proof of payment.
- Keep transaction records read-only for admins and handle expired/canceled subscriptions server-side.

## Repository links

- Client: add the GitHub repository URL after configuring this checkout's Git remote.
- Server: add the separate server repository URL when it is available.
- Live site: add the deployed frontend URL after API integration and production checks.

## GitHub safety

Never commit `.env`, `.env.local`, credentials, OAuth secrets, database URLs, or Stripe secret keys. Commit `.env.example` only. Rotate any credentials that have been shared outside the intended secret store.
