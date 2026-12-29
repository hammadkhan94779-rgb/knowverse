# Knowverse — The Universe of Human Knowledge

> Explore ideas. Discover connections. Understand the world.

Knowverse is a mobile-first, static-first interactive knowledge exploration platform built from the **Knowverse Master PRD & Development Specification v1.0**.

## What's Included

- **All 10 Active Knowledge Domains (36 Concepts, 54 Verified Relationships, 50 Tier A/B Sources)**:
  - Technology (18 concepts — complete computing, networking, security & AI vertical slice)
  - Mathematics (3), Science (2), Philosophy (2), Psychology (2), History (2), Geography (2), Economics (2), Nature (2), Art & Culture (1)
- **3 Curated Learning Paths**: *Understanding Artificial Intelligence*, *Foundations of Computing & the Web*, *How Complex Systems Work*
- **2 Chronological Timelines** with switcher and `dateKind` filter (`publication`, `standard`, `event`)
- **16 Sourced Knowledge Challenges** with difficulty filters, persisted mastery counts, and spaced-repetition **Review missed** mode
- **Deep Graph Tools (`/universe`)**:
  - Deterministic preset Cytoscape.js layout across all 10 domains (no continuous force simulation)
  - **Connect Two Ideas (Path Finder)**: BFS shortest verified relationship chain highlighted across the graph
  - **Clickable Edge Inspector**: view relationship type, explanation, and supporting primary sources
  - **Relationship-type filtering**, **1-hop / 2-hop Focus Mode**, **Session Exploration Trail** (save trail as collection), **Keyboard neighbor traversal (`←`/`→`)**, and accessible **List view** alternative
- **Rich Reading Experience (`/concepts/:slug`)**:
  - Plain-language & detailed explanations, reading progress bar, desktop/mobile TOC
  - **Original inline SVG diagrams** (TCP 3-way handshake, DNS lookup, TLS 1.3 handshake, Backpropagation flow, Transformer self-attention, Supply & Demand equilibrium, DNA base pairing)
  - **Interactive Glossary Strip** for key terms
  - **Private local Notes** editor + **Suggest a correction** editorial review draft builder (`draft → review → published`)
- **Local-First Collections (`/collections`)**: Bookmarks, collection CRUD, **JSON Export & Import/Merge**, **shareable `?list=` reading lists**, printable `@media print` styling, and transparent `CloudSyncAdapter` interface (`src/lib/storage/syncAdapter.ts`) for optional future sync
- **Production, SEO & PWA**:
  - Build-time SSR prerendering generating **61 static & dynamic HTML routes**, `sitemap.xml`, `robots.txt`, `404.html`
  - Build-time **Open Graph SVG cards** (`/og/<slug>.svg`) for every concept
  - **PWA manifest + offline-first service worker** (`public/manifest.webmanifest`, `public/sw.js`)
  - **i18n foundation** (`src/lib/i18n/strings.ts`) ready for future translations

## Scripts

```bash
npm run dev              # Start local Vite dev server
npm run validate:content # Run Zod & referential integrity audit on src/data/
npm run build            # Validate + build client + build SSR + prerender HTML, OG SVGs & sitemap
npm test                 # Run Vitest unit tests
npm run test:e2e         # Run Playwright E2E, responsive overflow, and axe-core checks
npm run lint             # Run oxlint
```
