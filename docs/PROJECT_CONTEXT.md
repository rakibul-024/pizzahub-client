# PizzaHub Project Context

## Project Overview

PizzaHub is a responsive marketplace for discovering independent neighborhood pizzerias, browsing their approved menus, and requesting pizza delivery. Customers place and track orders, vendors manage listings and subscriptions, and administrators moderate users and menus.

## Technology Stack

- Client: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shared shadcn/ui primitives, Motion, Sonner, Lucide.
- API: Node.js 20.9+, Express 5, TypeScript, Zod, MongoDB Node driver 7.
- Auth: Better Auth with MongoDB adapter and JWT plugin; JOSE verifies API JWTs against the Better Auth JWKS.
- Integrations: Google OAuth (optional), ImgBB vendor image uploads (optional), Stripe vendor subscriptions (optional).

## Project Architecture

- The client lives in this monorepo under `apps/web`; the companion API repository is `https://github.com/rakibul-024/pizzahub-server`.
- The browser calls the API at `NEXT_PUBLIC_API_URL`. Better Auth routes are mounted at `/api/auth/*`; business routes are under `/api`.
- The API validates bearer JWT signature, issuer, audience, and expiry, then loads the current role, block state, and subscription from MongoDB. Role and ownership checks stay server-side.
- Vendor menu images are uploaded through an authenticated API route. The ImgBB key stays on the server.
- Stripe Checkout creates a pending transaction. Premium access is activated only after a signature-verified webhook updates the user; the success page checks the API transaction status.

## Folder Structure

- `apps/web/app/`: landing page, auth, menu, dashboard, profile, payment, and global styles.
- `apps/web/components/`: shared header/footer, menu cards, theme toggle, and favorites provider.
- `apps/web/lib/`: Better Auth client, API helpers, and shared client types.
- `apps/web/scripts/sync-public-env.mjs`: copies only `NEXT_PUBLIC_API_URL` into the ignored Next.js local env file.
- `docs/PROJECT_CONTEXT.md`: current architecture, setup, progress, and handover notes.
- Companion server `src/auth.ts`, `src/routes/`, `src/middleware/`, `src/lib/`, `src/database.ts`: auth, API, authorization, validation, and Mongo setup.

## Database Design

- Better Auth uses the existing singular `user` collection plus its auth-managed `session`, `account`, `verification`, and JWT key collections. Keep the singular user collection to avoid orphaning existing sign-in records.
- `menuItems`: vendor-owned menu details, image URLs, availability, moderation status, and timestamps.
- `orders`: customer/vendor IDs, item and price snapshot, delivery date/address/message, status history, and a partial-unique active-order key preventing duplicate active orders for a customer/item/date.
- `transactions`: vendor ID, Stripe session/subscription IDs, plan, amount, currency, status, and timestamps.
- Favorites are stored as menu-item ID strings on the Better Auth user document; no extra business collection is added.

## Authentication & Authorization

- Email/password and optional Google OAuth use Better Auth.
- Public registration accepts customer or vendor roles only. Admins are assigned through the server's `bootstrap-admin` script.
- Protected client requests obtain a Better Auth JWT and send it as a bearer token. The API checks the JWT and current MongoDB account status on every request.
- Blocked users cannot sign in or use protected routes. Vendors can update their own listings/orders; customers can manage only their own favorites/orders; admins manage users and moderation.
- Role, subscription, payment status, menu price, and resource ownership are never accepted as authoritative client values.

## API Documentation

Business routes are rooted at `/api`; auth routes are rooted at `/api/auth`.

- Public menu: `GET /menu-items` accepts search/category/location/sort/limit and returns `{ items, total }`. `GET /menu-items/:id` requires a signed-in user.
- Profile/favorites: `PATCH /profile`, `GET /favorites`, `POST /favorites/:id`, `DELETE /favorites/:id`.
- Vendor images/menu: `POST /uploads/menu-image`, `POST /menu-items`, `GET /vendor/menu-items/:id`, `PUT /menu-items/:id`, `PATCH/DELETE /menu-items/:id`.
- Admin moderation: `PATCH /menu-items/:id/status`, `DELETE /admin/menu-items/:id`, `PATCH /users/:id/block`.
- Orders: `POST /orders`, `PATCH /orders/:id/status`, `PATCH /orders/:id/cancel`.
- Dashboards: `GET /dashboard/summary`; `GET /dashboard/:section` for role-authorized records. Admin users/menu lists accept search and role/status filters.
- Payments: `POST /payments/checkout-session`, `GET /payments/checkout-session/:id`, and signature-verified `POST /webhooks/stripe`.
- Errors use `{ "message": "..." }`. See the companion server README for the full endpoint/access table.

## Environment Configuration

Keep actual values in ignored `.env` files; commit only placeholders in `.env.example`.

- Client: `NEXT_PUBLIC_API_URL`.
- Server required: `PORT`, `FRONTEND_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` (32+ characters), `MONGODB_URL`, `MONGODB_DATABASE`.
- Optional providers: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `IMGBB_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PREMIUM_PRICE_ID`.

## Core Features

- Original responsive warm editorial design; public menu discovery, search, categories, location, and price sort.
- Authenticated order requests with vendor decisions and customer cancellation limited to pending orders.
- Vendor menu create/edit, server-proxied image upload, availability management, and admin review.
- Vendor Premium subscription, server-verified payment state, featured homepage ordering, and badge.
- Customer favorites stored on the auth user record; browser-persisted optional dark mode.
- Role-specific dashboards, admin search/filters, profile and vendor business-name editing.

## Setup & Execution

1. Use Node.js 20.9 or newer. Copy client `.env.example` to the client repository root `.env`; configure `NEXT_PUBLIC_API_URL`.
2. In `E:\projects\pizzahub-server`, copy `.env.example` to `.env`; configure MongoDB and Better Auth values. Add provider values only when enabling those integrations.
3. Start the server with `npm install` and `npm run dev`; check `/health`.
4. Start the client with `npm install` and `npm run dev`.
5. Client checks: `npm run lint`, `npm run typecheck`, `npm run build`. Server checks: `npm run typecheck`, `npm test`, `npm run build`.
6. Bootstrap an admin only after creating that account, using `npm run bootstrap-admin` and `ADMIN_BOOTSTRAP_EMAIL`.

## Deployment

No hosting platform, production URL, or deployment pipeline is configured. Production requires separate client/API origins, production environment secrets, MongoDB network access, exact CORS/trusted origins, HTTPS, and a configured Stripe webhook endpoint if subscriptions are enabled.

## Development Progress

- Implemented: client/server foundations, auth/roles, original home design, public menu, customer orders, vendor menus, admin moderation, subscription foundation, favorites, dark-mode toggle, profile editing, and server-side ImgBB upload route.
- Verified: client typecheck, lint, and production build pass; server typecheck, five focused tests, and production build pass.
- Not verified live: MongoDB/Auth/Google, ImgBB, and Stripe integrations. The server has no configured `.env` in this workspace; external service credentials are required.
- Known limitation: production hosting and live end-to-end testing are pending. The assignment's requested commit-count targets have not yet been reached.

## Important Decisions

- Keep Better Auth's current singular `user` collection to preserve existing auth records; use only the three business collections `menuItems`, `orders`, and `transactions`.
- Embed favorites on the user instead of creating another business collection.
- Keep ImgBB credentials on the API server and validate file type/size before forwarding uploads.
- Use a unique partial order key for race-safe duplicate active-order prevention.
- Treat the Stripe webhook, not the browser success redirect, as the source of truth for Premium access.

## Next Steps

1. Finish final API/client review and run both repositories' lint/typecheck/test/build commands.
2. Configure rotated credentials in ignored environment files and run live integration tests.
3. Check responsive flows and role-specific dashboard behavior on mobile and desktop.
4. Update/push meaningful feature commits to the configured client and server repositories; do not create empty commits to meet a count.
5. Select and configure production hosting, CORS/trusted origins, MongoDB access, and Stripe webhook secrets.
