# DECISIONS.md — VAUREL AURA

## Architectural & Design Decisions

### ADR-001: Color Token Reconciliation (`ref/DESIGN.md` vs `ref/PROJECT_OVERVIEW.md`)
- **Context:** `ref/DESIGN.md` specifies `--bg-obsidian: #0F0F11`, `--bg-ivory: #FAF8F5`, and `--accent-gold: #C9A66B`, whereas `ref/PROJECT_OVERVIEW.md` and the master prompt mention `#0B0B0B`, `#F8F5F0`, and `#C9A86A`.
- **Decision:** Lock primary CSS variables (`--bg-obsidian`, `--bg-ivory`, `--accent-gold`) to `ref/DESIGN.md` (`#0F0F11`, `#FAF8F5`, `#C9A66B`) as the primary UI/UX design system, while also exposing `obsidian.deep` (`#0B0B0B`) and `gold.brand` (`#C9A86A`) in `tailwind.config.js` so both palettes remain available via semantic tokens.

### ADR-002: Tailwind CSS v3.4.17 with `tailwind.config.js`
- **Context:** `ref/DESIGN.md` recommends defining all color tokens and font families directly in `tailwind.config.js` and CSS variables.
- **Decision:** Use Tailwind CSS v3.4.17 with `tailwind.config.js` + `postcss.config.js` rather than Tailwind v4 CSS-only config, ensuring full compatibility with standard Tailwind plugins and explicit theme token definitions.

### ADR-003: Supabase Graceful Fallback Before `.env` Provisioning
- **Context:** In Phase 1, the developer may run `npm run dev` or `npm run build` before creating `.env` with live Supabase credentials.
- **Decision:** `src/lib/supabase.js` exports `isSupabaseConfigured` and initializes `createClient` with safe placeholder strings when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are absent, logging a warning rather than throwing a runtime crash. `AuthContext` checks `isSupabaseConfigured` before querying `profiles`.

### ADR-004: Safe `VITE_APP_URL` Handling
- **Context:** Master constraints prohibit hardcoding `localhost` URLs in application source code.
- **Decision:** `src/config/constants.js` reads `import.meta.env.VITE_APP_URL || ''`. Any auth redirect or invoice/share URL builder in Phases 2–5 will derive its origin from `import.meta.env.VITE_APP_URL || window.location.origin`.

### ADR-005: Planned Modular Directory Layout
- **Decision:** Group feature modules into `src/components/storefront`, `src/components/admin`, `src/components/staff`, `src/components/common`, `src/services`, and `src/hooks` to enforce strict separation between UI presentation and Supabase data access.
