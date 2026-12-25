# Kawaii Dream Shop

Storefront for Kawaii Dream Shop, a family 3D printing studio in Las Cruces, New Mexico.
Headless Shopify: this Next.js site handles browsing, and Shopify handles checkout, payments,
inventory, discounts, shipping and local pickup.

**Status:** Phases 0 to 5 built. The site runs on the real Shopify catalog and cart when the
Shopify environment variables are set, and on a placeholder catalog when they aren't.
To connect the store, follow [docs/shopify-setup.md](docs/shopify-setup.md).

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Zod ·
Vitest · pnpm · Shopify Storefront API (products, collections, Cart API, hosted checkout).

## Getting started

```bash
corepack enable          # makes pnpm available (Node 20.9+)
pnpm install
cp .env.example .env.local
pnpm dev                 # http://localhost:3000
```

| Script           | What it does                                   |
| ---------------- | ---------------------------------------------- |
| `pnpm dev`       | Local dev server with hot reload               |
| `pnpm build`     | Production build (fails on type or env errors) |
| `pnpm lint`      | ESLint                                         |
| `pnpm typecheck` | TypeScript, including generated route types    |
| `pnpm test`      | Unit tests (Vitest)                            |
| `pnpm format`    | Prettier, with Tailwind class sorting          |

GitHub Actions runs format, lint, typecheck, tests and build on every pull request.

## Project structure

```
src/
├─ app/                 # Routes only: fetch data, arrange components
├─ components/
│  ├─ ui/               # Design-system primitives: Button, Container, Section, Swatches
│  ├─ brand/            # Logo (Kawaii Dream Shop badge), layer-line texture
│  ├─ layout/           # Header, MobileNav, Footer, NewsletterForm
│  ├─ home/             # Homepage sections
│  └─ product/          # ProductCard, ProductImage
├─ lib/
│  ├─ commerce/         # Our own Product/Collection types + data providers
│  │  ├─ index.ts       # The only door pages use; picks the provider from env, caches results
│  │  ├─ catalog.ts     # Search, filters, related products (shared by both providers)
│  │  ├─ shopify/       # Real store: GraphQL queries, client, mappers, provider
│  │  └─ mock/          # Placeholder catalog, used when Shopify isn't configured
│  ├─ content/          # Non-commerce content (placeholder reviews)
│  ├─ env.ts            # Validates env vars at startup (server-only)
│  └─ utils.ts          # cn(), formatMoney()
├─ config/site.ts       # Business name, nav, socials, policies
├─ config/catalog.ts    # Which Shopify products/collections show (CNC signs excluded)
└─ styles/globals.css   # Design tokens (Tailwind v4 @theme)
public/images/          # Logo files and placeholder art
tests/unit/             # Vitest
```

The rule: **routes are thin, components are dumb, `lib/` holds the logic.**

## Environment variables

See `.env.example`. Secrets live in `.env.local` (git-ignored) and in Vercel's dashboard,
never in code. Anything prefixed `NEXT_PUBLIC_` ships to browsers, so the Shopify token never
gets that prefix. `src/lib/env.ts` validates everything at startup.

## How the Shopify connection works

- **Products and collections** are read with the Storefront API and mapped into our own types
  (`src/lib/commerce/shopify/mappers.ts`), so components never see Shopify's raw shapes.
- **Caching:** results are cached with `"use cache"` for up to an hour, tagged `catalog`. A
  Shopify webhook (`/api/shopify/webhook`) clears the tag when a product changes.
- **Cart** uses Shopify's Cart API. Personalization travels as cart line attributes, so it shows
  on the order in Shopify admin. The cart ID lives in an httpOnly cookie.
- **Checkout** is Shopify's hosted page (`cart.checkoutUrl`): payments, tax, discount codes,
  shipping and local pickup all happen there.
- **CNC metal signs** are kept off this site by not publishing them to the Headless channel,
  with `src/config/catalog.ts` as a backup filter.

## Placeholder content

Product names, prices, images and reviews are stand-ins. Search for `PLACEHOLDER` to find them.
The logo is the family's Kawaii Dream Shop badge (`public/images/kawaii-dream-shop-logo.png`),
rendered by `src/components/brand/Logo.tsx`. The pink tokens in `globals.css` are sampled from it.
