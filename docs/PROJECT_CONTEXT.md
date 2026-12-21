# PizzaHub Project Context

## Overview

PizzaHub is a responsive neighborhood pizza-discovery and ordering app. The client lives in this monorepo; the companion Express API is at `E:\projects\pizzahub-server`.

## Architecture

- Client: Next.js 16 App Router, React 19, TypeScript, Motion, Sonner, Better Auth client/JWT plugin.
- Server: Express 5, Better Auth with MongoDB adapter and JWT plugin, MongoDB driver 7, Zod validation, JOSE JWKS verification, Stripe subscriptions.
- Client requests the API origin in `NEXT_PUBLIC_API_URL`. Better Auth handles `/api/auth/*`; business endpoints are under `/api`.
- The API verifies bearer JWT signature, issuer, audience, and expiry, then loads current role/block/subscription data from MongoDB. Resource ownership is enforced on the server.

## Data and access

- Better Auth manages the singular `user`, `session`, `account`, `verification`, and JWT `jwks` collections.
- `menuItems` stores vendor-owned menu submissions; new entries are pending admin review.
- `orders` stores customer requests and a snapshot of the menu item price/details; pizza ordering does not charge a customer.
- `transactions` and `stripeEvents` record subscription checkout and idempotent webhook processing.
- Public registration allows only customer/vendor. Admin is assigned by the server's one-time `bootstrap-admin` command.
- Blocked users cannot sign in or use protected API endpoints. Vendor menu and order routes check ownership; admins moderate menus and block users.
- Premium is activated only after a Stripe webhook signature is verified.

## Important paths

- `apps/web/app/`: landing, auth, menu, dashboard, profile, and payment result routes.
- `apps/web/components/`: shared header/footer, menu cards, and client providers.
- `apps/web/lib/api.ts`: authenticated API request helper and menu queries.
- `apps/web/scripts/sync-public-env.mjs`: copies only browser-safe API and ImgBB values into the ignored Next.js env file.
- Companion server `src/auth.ts`, `src/routes/`, `src/middleware/`, and `src/database.ts`: auth config, API contract, authorization, and MongoDB setup.
- Companion server `README.md`: Bangla local setup, environment, admin bootstrap, API, and Stripe webhook instructions.

## Environment

Copy the client `.env.example` to its root `.env`; only `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_IMGBB_API_KEY` are copied into browser build configuration. Separately copy the server `.env.example` to `E:\projects\pizzahub-server\.env` and configure MongoDB, Better Auth, optional Google OAuth, and optional Stripe credentials. Never commit either `.env`.

## Progress and known limits

- The original visual direction is implemented with a distinct editorial/local-food marketplace design.
- Client lint, typecheck, and production build pass.
- Server typecheck, focused validation tests, production build, and production-dependency audit pass.
- Live API/database, Google OAuth, ImgBB upload, and Stripe webhook flows still require the user's own environment credentials and services for end-to-end testing.
- Client repository: `https://github.com/rakibul-024/pizzahub-client`. Server repository: `https://github.com/rakibul-024/pizzahub-server`; its implementation commits have been pushed to `main`.
- Production hosting and deployment are not configured. Next: rotate credentials that appeared in the shared screenshot, keep new secrets only in ignored `.env` files, then configure MongoDB and optional Google/ImgBB/Stripe services and run end-to-end tests.
