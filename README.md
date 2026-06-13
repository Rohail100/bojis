# Bojis — E-Commerce Storefront

A fully dynamic, database-driven e-commerce storefront with admin controls, multi-image support, and Cloudflare-powered storage.

Built with **Next.js 16** (App Router), **React 19**, **Tailwind CSS v4**, **Drizzle ORM**, and **Cloudflare D1 + R2**.

## Features

- **Public Storefront** — Landing page with hero banner, featured product display, category cards
- **Product Grid** — Category filtering via `?category=` query param, responsive card layout
- **Product Detail** — Image gallery (sidebar thumbnails on desktop, overlay on mobile), variant selector with price override, brand + category breadcrumb
- **Admin Panel** — Full CRUD for products, categories, and settings (protected by password auth)
- **Multi-Image Upload** — Upload, reorder, remove, and crop product images with orphan R2 key cleanup
- **Crop Modal** — Free-form drag-to-resize cropping via `react-image-crop`
- **Hero Banner** — Headline, subheadline, CTA, and social links (Facebook, Instagram, WhatsApp, UK WhatsApp) managed from admin
- **Dark Mode** — Toggle via `next-themes`
- **Responsive Design** — Mobile hamburger nav, adaptive product gallery, breakpoint-aware components
- **Product Variants** — Name + price per variant; variant price overrides base price when selected

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.2.6 (App Router) |
| UI Library | React 19.2.4 |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"`, no config file) |
| Database | Cloudflare D1 (SQLite via Drizzle ORM) |
| Storage | Cloudflare R2 (product/category images) |
| Auth | Built-in `crypto` — scrypt password hashing + HMAC cookie signing |
| Linting | ESLint v9 (flat config) |
| Deployment | `@opennextjs/cloudflare` |

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (included as a dev dependency)

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.local.example .env.local
   ```

3. **Create the local R2 bucket** (required for image uploads in dev)
   ```bash
   npx wrangler r2 bucket create bojis --local
   ```

4. **Generate an admin password hash**
   Create a temporary file `scripts/hash-password.mjs`:
   ```js
   import { hashPassword } from "../lib/admin";
   console.log(hashPassword(process.argv[2]));
   ```
   Run it:
   ```bash
   node scripts/hash-password.mjs your-password
   ```
   Copy the output to `ADMIN_PASSWORD_HASH` in `.env.local`, then delete the script.

5. **Create the local D1 database**
   ```bash
   npx wrangler d1 create bojis --local
   ```

6. **Run database migrations**
   ```bash
   npm run db:push
   ```

7. **Start the dev server**
   ```bash
   npm run dev
   ```

## Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Drizzle migration from schema |
| `npm run db:migrate:local` | Apply migrations to local D1 |
| `npm run db:migrate:remote` | Apply migrations to remote D1 |
| `npm run db:push` | Generate + apply migrations locally |
| `npm run preview` | Preview Cloudflare build locally |
| `npm run deploy` | Migrate remote D1 + build + deploy to Cloudflare |

Use **npm** (lockfile is `package-lock.json`).

## Project Structure

```
├── app/
│   ├── (public)/          # Public-facing pages (no URL prefix)
│   │   ├── layout.tsx     # Shared Nav + Footer wrapper
│   │   ├── page.tsx       # Landing: hero → categories → featured
│   │   ├── categories/    # All active categories grid
│   │   ├── products/      # Product grid with ?category= filter
│   │   └── products/[slug]/ # Single product detail
│   ├── admin/             # Admin section (no Nav/Footer)
│   │   ├── login/         # Admin password login
│   │   ├── page.tsx       # Dashboard
│   │   ├── products/      # CRUD products
│   │   ├── categories/    # CRUD categories
│   │   └── settings/      # Banner + social links management
│   └── api/images/[...key]/ # Image proxy route
├── actions/               # Server actions (products, categories, auth, settings, upload, delete-image)
├── components/            # Shared UI
│   ├── admin/             # Admin form components (product-form, category-form, crop-modal, ...)
│   ├── ui/                # Reusable primitives (card, product-image, icons/*)
│   └── ...                # nav, footer, hero-banner, category-card, product-gallery, variant-selector
├── contexts/              # React contexts (breakpoint-provider)
├── db/                    # Drizzle schema + client
├── hooks/                 # Custom hooks (use-is-mobile)
├── lib/                   # Utilities (r2, session, admin, settings)
├── migrations/            # Drizzle Kit / Wrangler SQL migrations
└── public/                # Static assets
```

## Architecture Highlights

- **D1 Client** — `getDb()` (sync, for dynamic routes + server actions) and `getDbAsync()` (async, for static/ISR routes), both cached via `react.cache()`.
- **Image Keys** — Stored as a JSON array in the `image_keys` column. A Drizzle `customType` (`jsonStringArray`) auto-parses to `string[]` on read and auto-stringifies on write. The first key (`imageKeys[0]`) serves as the thumbnail.
- **Image Cleanup** — `updateProduct` diffs old vs. new `imageKeys` arrays and deletes removed keys from R2. `deleteProduct` iterates and deletes all keys. Orphan keys are also cleaned up on form cancel/unmount via ref-based `useEffect` cleanup.
- **ProductImage** — Accepts a `fill` prop: `false` (default) → `object-contain` (square thumbnails), `true` → `object-fill` (banners).
- **Variants** — Stored in a separate `product_variants` table. Updated via delete-all + re-insert (no diffing). Name + price override the base price when selected.
- **Crop Modal** — Uses `react-image-crop` v11 for free-form drag-to-resize cropping. Rendered via `createPortal(document.body)` to escape CSS `backdrop-blur` containing blocks.
- **Breakpoint Detection** — Singleton `matchMedia` listener via `useSyncExternalStore`, exposed through a `BreakpointProvider` context. One listener shared across all consumers.
- **Settings** — Single-row `settings` table (id=1) with banner fields and social links. Uses `onConflictDoUpdate()` for atomic upsert.
- **Slug Generation** — `{brand}-{title}` pattern when brand is provided (`/products/slazenger-pro-x`).
- **Auth** — Single admin password, scrypt hashing, signed cookie session (`admin_session`) with 7-day expiry. `withAdmin()` guard redirects unauthenticated requests.

## Deployment

This project uses `@opennextjs/cloudflare` to run Next.js on Cloudflare Workers.

```bash
npm run deploy
```

Sets up:
- **D1 Database** — `bojis` (SQLite)
- **R2 Bucket** — `bojis` (image storage)
- **Worker** — `bojis` (Next.js app)
- **Images Binding** — Cloudflare Images

For custom image serving, set `NEXT_PUBLIC_ASSET_URL` in `.env.local` to point to your deployment (defaults to the `/api/images` proxy route).
