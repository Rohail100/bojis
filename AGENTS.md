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
- **Drizzle ORM** — SQLite via Cloudflare D1 (`db/schema.ts`)
- **Built-in `crypto`** — password hashing (scrypt) + cookie signing (HMAC). No auth library.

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

Use **npm** (lockfile is `package-lock.json`).

## Setup

1. Copy `.env.local.example` to `.env.local`
2. Set `ADMIN_PASSWORD_HASH` (run `node scripts/hash-password.js` to generate one, then delete the script)
3. Run `npm run db:push` to create local D1 tables

## Structure

- **`app/`** — Next.js App Router pages
  - `(public)/` — Route group for public-facing pages (no URL prefix)
    - `layout.tsx` — Shared Nav + Footer wrapper
    - `/` — Landing: hero → featured product → top 3 category cards → "All Categories" link (`revalidate = 3600`)
    - `/categories` — All active categories grid (`revalidate = 3600`)
    - `/products` — Product grid (supports `?category=` slug filter, `force-dynamic`)
    - `/products/[slug]` — Single product detail (`revalidate = 3600`)
  - `admin/` — Admin section (no Nav/Footer)
    - `/admin/login` — Admin password login
    - `/admin` — Dashboard (protected, has ThemeToggle)
    - `/admin/products` — CRUD products (protected)
    - `/admin/categories` — CRUD categories (protected)
    - `/admin/settings` — Banner + social links management (protected)
- **`actions/`** — Server Actions (`products.ts`, `categories.ts`, `auth.ts`, `settings.ts`, `upload.ts`, `delete-image.ts`)
- **`components/`** — Shared UI (`nav.tsx`, `footer.tsx`, `hero-banner.tsx`, `category-card.tsx`, `ui/*`, `admin/*`, `ui/icons/*`)
  - `components/ui/icons/` — Reusable SVG icon components (`facebook.tsx`, `instagram.tsx`, `whatsapp.tsx`, `home.tsx`)
- **`lib/`** — Utilities (`r2.ts`, `session.ts`, `admin.ts`, `settings.ts`)
- **`db/`** — Drizzle schema + client (`schema.ts`, `index.ts`)
- **`migrations/`** — Drizzle Kit / Wrangler SQL migrations

## Architecture Notes

- Public pages with `revalidate = 3600`; product grid stays `force-dynamic` for search. Admin pages all `force-dynamic`.
- `revalidatePath` in server actions busts cache on data changes (home, categories, product detail).
- D1 client via `getDb()` (sync, for dynamic routes + server actions) or `getDbAsync()` (async, for static/ISR routes) — both from `db/index.ts`.
- `Product.category` stores the **slug** string (not FK integer) — stable ref, fast queries, no joins.
- Category **slug is immutable** — `updateCategory` only updates `name`, `priority`, and optional `imageKey`.
- Category schema has optional `imageKey` field — eliminates per-card product DB lookup for category card images.
- Shared `components/category-card.tsx` accepts `slug`, `name`, `imageKey?` props; runs Drizzle `count()` internally.
- Product images stored as JSON array in `imageKeys` column (text, default `"[]"`). First image (`imageKeys[0]`) serves as thumbnail in cards/lists.
- `updateProduct` diffs old vs new `imageKeys` arrays and deletes removed keys from R2. `deleteProduct` iterates and deletes all keys from R2.
- All queries use Drizzle syntax (`db.select().from().where().get()`, etc.).
- Admin auth: single password, signed cookie session (`admin_session`), 7-day expiry.
- `withAdmin()` guard in `lib/admin.ts` — redirects to `/admin/login` if not authenticated.
- Server Action files must have `"use server"` at the top — do not add inline `"use server"` inside functions.
- Image upload in `actions/upload.ts` accepts a `prefix` form field (`"products"` or `"categories"`) for key path.
- `ProductImage` accepts `fill` prop (default `false`). `fill={true}` → `object-fill`, `fill={false}` → `object-contain`. Default `className="w-full aspect-square"`. Banner consumers pass explicit `fill`.
- `deleteImage` server action in `actions/delete-image.ts` — removes R2 object on form image discard.
- Admin category form (`components/admin/category-form.tsx`) is a client component with client-side compression + image upload.
- Crop modal (`components/admin/crop-modal.tsx`) uses `w-fit max-w-[calc(100vw-2rem)]` + `max-h-[85vh]` — widths to the image, capped at viewport minus margins.
- Settings stored in single-row `settings` table (id=1) with banner fields (headline, subheadline, ctaText/Link, imageKey) and social fields (socialFacebook/Instagram/Whatsapp/WhatsappUk, updatedAt).
- `react.cache()` in shared `lib/settings.ts` deduplicates DB calls across layout (footer) and page (hero banner) within one render pass.
- `onConflictDoUpdate()` for atomic single-query upsert in settings server action — no race conditions.
- Social links are optional; components use conditional rendering (`&&`) to hide empty sections.
- Currency displayed as `PKR` (Pakistani Rupee).
- UK WhatsApp (`socialWhatsappUk`) uses a "UK" badge overlay on the icon circle in both hero-banner and footer.
- Active link in `nav.tsx`: `usePathname()` + `isActive()` helper, applies teal + semibold styling.
- Boolean fields in SQLite are stored as `0`/`1` integers.
- ID type is auto-increment `integer` (not Mongo ObjectId).
- No test framework installed. No CI configured.
