# PizzaHub

PizzaHub is a responsive local-pizza discovery and ordering client built with Next.js App Router, React, TypeScript, Better Auth, Motion, and a warm neighborhood-kitchen visual system. Customers can browse approved menus, request delivery, and track orders; vendors can manage menus and subscriptions; administrators can review users and listings.

> **Backend:** The complete Express API is in the companion folder `E:\projects\pizzahub-server` (its setup steps are in that folder's README). The client never grants authorization; protected actions are verified by the API.

## Features

- Email/password and Google sign-in using the Better Auth client.
- Customer/vendor role selection at public registration; no public admin signup.
- Role-specific dashboards, profile editing, and protected page redirects.
- Public menu search, category/location filtering, and price sorting.
- Order requests with delivery date/address and vendor accept/reject actions.
- Vendor menu create/edit and secure API-proxied ImgBB image uploads, with admin approval flow.
- Saved pizzas for customers, Premium vendor badges/featured homepage placement, and optional dark mode.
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
2. Copy `.env.example` to `.env` at the repository root. Set the client values there; keep `.env` private.
3. Configure and run the API in `E:\projects\pizzahub-server` using its README.
4. Set `NEXT_PUBLIC_API_URL` in the root `.env`.
5. The web app's `predev`, `prebuild`, and `prestart` scripts copy only that API origin to the ignored `apps/web/.env.local`. Image-provider keys stay on the API server.
6. Install and start the web app:

   ```bash
   npm install
   npm run dev
   ```

7. Open the URL printed by Next.js (normally `http://localhost:3000`).

The Next.js config loads the root `.env` for this monorepo. Only `NEXT_PUBLIC_*` values are intentionally exposed to browser code. MongoDB, Better Auth, Google OAuth secrets, and Stripe secrets belong on the API server.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Client | Express API origin |
| `PORT` | Server | Express API port |
| `FRONTEND_URL` | Server | Exact allowed client origin |
| `BETTER_AUTH_SECRET` | Server | Better Auth signing/encryption secret |
| `BETTER_AUTH_URL` | Server | Public API/auth origin |
| `MONGODB_URL` | Server | MongoDB connection string |
| `MONGODB_DATABASE` | Server | MongoDB database name |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Server, optional | Google OAuth |
| `IMGBB_API_KEY` | Server, optional | Vendor menu image upload; never expose to browser code |
| `STRIPE_SECRET_KEY` | Server, optional | Stripe Checkout API |
| `STRIPE_WEBHOOK_SECRET` | Server, optional | Stripe webhook signature verification |
| `STRIPE_PREMIUM_PRICE_ID` | Server, optional | Active USD $29/month Premium price |

Only the API origin is public. Do not put secret keys behind a `NEXT_PUBLIC_` name. The current workspace `.env` is ignored by Git. Configure server-only ImgBB and Stripe credentials to enable those integrations.

## Express API contract used by this client

Use the Express origin in `NEXT_PUBLIC_API_URL`. Better Auth owns `/api/auth/*`; business endpoints are under `/api`. Return JSON errors as `{ "message": "..." }`. Public menu queries must return only approved, active items.

### Menu query parameters

`GET /api/menu-items?search=...&category=...&location=...&sort=price_asc&limit=6`

- `search`: partial item-name search
- `category`, `location`: exact or case-insensitive filters
- `sort`: `price_asc` or `price_desc`
- `limit`: optional result cap (for homepage featured items)
- Response: `{ "items": MenuItem[], "total": number }`
- `GET /api/menu-items/:id` requires a signed-in user and returns one approved, active item. Invalid/missing/unavailable IDs return 404.

### Protected resources

All private business requests include `Authorization: Bearer <Better Auth JWT>`. The implemented API verifies it against Better Auth's JWKS (signature, issuer, audience, and expiry), resolves the current user from the verified `sub`, and reads the user's current role/block state from MongoDB. Return 401 for a missing/invalid token and 403 for a valid user without the required role. Do not trust a submitted user ID or role.

| Method and path | Allowed role | Purpose |
| --- | --- | --- |
| `GET /api/dashboard/summary` | Customer, vendor, admin | Role-specific overview counts |
| `GET /api/dashboard/my-orders` | Customer | Customer's own orders |
| `GET /api/dashboard/my-menu` | Vendor | Vendor's own menu items |
| `GET /api/dashboard/customer-orders` | Vendor | Orders for that vendor's items |
| `GET /api/dashboard/users?search=...&role=...` | Admin | Search and filter user management list |
| `GET /api/dashboard/menu-items?search=...&status=...` | Admin | Search and filter menu moderation list |
| `GET /api/dashboard/transactions` | Admin | Read-only transactions |
| `POST /api/uploads/menu-image` | Vendor | Validate and proxy a JPEG/PNG/WebP upload to ImgBB |
| `PATCH /api/profile` | Signed-in user | Update name/avatar; vendors can update their business name |
| `GET /api/favorites` | Customer | List saved, available menu items |
| `POST/DELETE /api/favorites/:id` | Customer | Save or remove a menu item |
| `POST /api/menu-items` | Vendor | Create pending item; enforce Free plan limit and validate fields |
| `GET /api/vendor/menu-items/:id` | Owning vendor | Read own menu item for editing |
| `PUT /api/menu-items/:id` | Owning vendor | Edit own item and resubmit it for review |
| `PATCH/DELETE /api/menu-items/:id` | Owning vendor | Update availability or delete own item |
| `PATCH /api/menu-items/:id/status` | Admin | Approve/reject, deactivate, or reactivate an item |
| `DELETE /api/admin/menu-items/:id` | Admin | Remove an unsuitable item |
| `POST /api/orders` | Customer | Create an order from `itemId`, delivery date/address, and message |
| `PATCH /api/orders/:id/status` | Owning vendor | Accept/reject a pending order once |
| `PATCH /api/orders/:id/cancel` | Owning customer | Cancel a pending order |
| `PATCH /api/users/:id/block` | Admin | Block/unblock a user |
| `POST /api/payments/checkout-session` | Vendor | Create a Premium Stripe Checkout session; return `{ "url": "..." }` |

Dashboard list endpoints return `{ "items": [...] }`. Populate menu responses with vendor display information without exposing private fields. The implemented API enforces order ownership, server-side menu pricing, future delivery dates, own-item order restrictions, valid status transitions, and menu availability.

### Authentication, CORS, and role flow

1. Better Auth is mounted in Express at `/api/auth/*`; MongoDB, optional Google OAuth, JWT/JWKS, trusted frontend origin, and role/isBlocked fields are configured in the companion server.
2. CORS is restricted to the exact frontend origin with credentials and the `Authorization` header. Production cookies use secure cross-site settings.
3. Public signup must accept only `customer` or `vendor`; reject `admin` even if a client sends it. Assign admin roles out of band.
4. Use Better Auth's JWT plugin `/api/auth/token` and `/api/auth/jwks`. The client obtains a JWT for each protected API request; the API verifies it and then checks current user status/role and resource ownership.
5. Blocked accounts are rejected by the API even if a previously issued token is still valid.

### Orders and Stripe

- Pizza orders are requests; no customer Stripe payment flow is implemented.
- The server derives the vendor from the verified token, never from client-provided IDs.
- Transactions are created server-side. Premium activates only after the Stripe webhook signature is verified. The success URL is display-only, not proof of payment.
- Transaction records are read-only for admins; expired/canceled subscriptions are handled server-side.

## Repository links

- Client: https://github.com/rakibul-024/pizzahub-client
- Server: https://github.com/rakibul-024/pizzahub-server
- Live site: add the deployed frontend URL after API integration and production checks.

## GitHub safety

Never commit `.env`, `.env.local`, credentials, OAuth secrets, database URLs, or Stripe secret keys. Commit `.env.example` only. Rotate any credentials that have been shared outside the intended secret store.
