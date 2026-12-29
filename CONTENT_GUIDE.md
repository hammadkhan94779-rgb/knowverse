# Content Authoring Guide

Every piece of public content in Knowverse lives under `src/data/` and is validated against Zod schemas and cross-reference rules in `src/lib/validation/schemas.ts`.

## Files

- `src/data/domains.json` — Knowledge domains, exact hex colors, Lucide icon names, and subdomains.
- `src/data/sources.json` — Verified source registry (Tier A primary papers/standards/docs, Tier B peer-reviewed reviews/textbooks/encyclopedias).
- `src/data/concepts.json` — Concept articles with plain-language beginner explanation, detailed explanation, examples, applications, historical context, tags, and source refs.
- `src/data/relationships.json` — First-class directional edges using one of the 9 PRD relationship types (`is-a-type-of`, `part-of`, `influences`, `depends-on`, `developed-from`, `related-to`, `applied-in`, `contrasts-with`, `shares-principle-with`).
- `src/data/learningPaths.json` — Curated ordered concept sequences.
- `src/data/timelines.json` — Chronological milestones with `dateKind` (`event` | `publication` | `standard` | `recognition`) and `dateConfidence` (`exact` | `approximate` | `range`).
- `src/data/challenges.json` — Untimed comprehension questions referencing published concepts and verified sources.

## Editorial Rules

1. Never fabricate citations, dates, quotations, statistics, or relationships.
2. Prefer Tier A (primary papers, RFCs, NIST/W3C standards, official docs) and Tier B (peer-reviewed reviews, university texts, Stanford Encyclopedia of Philosophy).
3. Record an `accessedAt` date and verify every external URL.
4. Keep `status` as `"draft"` or `"review"` until verified—only `"published"` entries appear in public routes, graphs, search, or sitemaps.
5. After editing any JSON file, run:

```bash
npm run validate:content
```

Build fails automatically if any ID/slug collides, a relationship endpoint is missing, a published relationship lacks sources, or a schema constraint fails.
