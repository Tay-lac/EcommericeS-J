# S&J Maker Co.

Storefront for S&J Maker Co., a family 3D printing studio in Las Cruces, New Mexico.
Headless Shopify: this Next.js site handles browsing, and Shopify handles checkout, payments,
inventory, discounts, shipping and local pickup.

**Status:** Phase 0 (foundations) and Phase 2 (homepage) on placeholder data. Product,
collection, cart and content pages come in later phases, so their links 404 for now.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Zod ·
Vitest · pnpm. Shopify Storefront API arrives in Phase 5.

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
│  ├─ brand/            # Logo, layer-line texture
│  ├─ layout/           # Header, MobileNav, Footer, NewsletterForm
│  ├─ home/             # Homepage sections
│  └─ product/          # ProductCard, ProductImage
├─ lib/
│  ├─ commerce/         # Our own Product/Collection types + data providers
│  │  ├─ index.ts       # The only door pages use; picks the provider from env
│  │  └─ mock/          # Placeholder catalog (until Phase 5)
│  ├─ content/          # Non-commerce content (placeholder reviews)
│  ├─ env.ts            # Validates env vars at startup (server-only)
│  └─ utils.ts          # cn(), formatMoney()
├─ config/site.ts       # Business name, nav, socials, policies
└─ styles/globals.css   # Design tokens (Tailwind v4 @theme)
public/images/          # Logo files and placeholder art
tests/unit/             # Vitest
```

The rule: **routes are thin, components are dumb, `lib/` holds the logic.**

## Environment variables

See `.env.example`. Secrets live in `.env.local` (git-ignored) and in Vercel's dashboard,
never in code. Anything prefixed `NEXT_PUBLIC_` ships to browsers, so the Shopify token never
gets that prefix. `src/lib/env.ts` validates everything at startup.

## Placeholder content

Product names, prices, images and reviews are stand-ins. Search for `PLACEHOLDER` to find them.
The logo is a stand-in until the family supplies a final version.
