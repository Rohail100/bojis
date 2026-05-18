<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Stack

- **Next.js 16.2.6** with App Router (`app/` directory)
- **React 19.2.4**
- **Tailwind CSS v4** — uses `@import "tailwindcss"` and `@theme inline` in `app/globals.css`. There is no `tailwind.config.js`. Do not use v3 `@tailwind` directives.
- **ESLint v9** with flat config (`eslint.config.mjs`), not `.eslintrc`
- **TypeScript** — path alias `@/*` maps to project root `./`
- **Mongoose** — MongoDB ODM, schemas in `models/`
- **Built-in `crypto`** — password hashing (scrypt) + cookie signing (HMAC). No auth library.

## Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

Use **npm** (lockfile is `package-lock.json`).

## Setup

1. Copy `.env.local.example` to `.env.local`
2. Set `MONGODB_URI` to your MongoDB Atlas connection string
3. Run `node scripts/hash-password.js` to generate admin password hash, paste result into `.env.local` as `ADMIN_PASSWORD_HASH`
4. Delete `scripts/hash-password.js` after setup for security

## Structure

- **`app/`** — Next.js App Router pages
  - `(public)/` — Route group for public-facing pages (no URL prefix)
    - `layout.tsx` — Shared Nav + Footer wrapper
    - `/` — Landing: hero → dynamic category cards → footer
    - `/products` — Product grid (supports `?category=` filter)
    - `/products/[slug]` — Single product detail
  - `admin/` — Admin section (no Nav/Footer)
    - `/admin/login` — Admin password login
    - `/admin` — Dashboard (protected)
    - `/admin/products` — CRUD products (protected)
- **`actions/`** — Server Actions (`products.ts`, `auth.ts`)
- **`components/`** — Shared UI (`nav.tsx`, `footer.tsx`, `ui/*`, `admin/*`)
- **`lib/`** — Utilities (`mongodb.ts`, `session.ts`, `admin.ts`)
- **`models/`** — Mongoose schemas (`Product.ts`)

## Architecture Notes

- All data pages use `export const dynamic = "force-dynamic"` — no static prerendering
- MongoDB connection is cached globally (`lib/mongodb.ts`) to reuse across server actions
- Product schema has no image fields — placeholders used in UI
- All product queries use `.lean()` for plain JS objects
- Admin auth: single password, signed cookie session (`admin_session`), 7-day expiry
- `withAdmin()` guard in `lib/admin.ts` — redirects to `/admin/login` if not authenticated
- Server Actions files must have `"use server"` at the top — do not add inline `"use server"` inside functions
- No test framework installed. No CI configured.
