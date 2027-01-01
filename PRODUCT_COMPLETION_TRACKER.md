# Product Completion Tracker — Kilimo / Rillstone Labs

Master-directive tracker for taking the Kilimo platform (farmer app + ERP + marketing site) to release readiness. Updated each work cycle; evidence-linked, no completion claims without verification.

Last updated: 2027-01-01 · Active branch: `feat/erp-shell-boundary` (PR #226)

---

## 1. Product surfaces in scope

| Surface | Location | Stack | Status |
|---|---|---|---|
| Farmer mobile app (RillField) | `app/` (Expo RN, adaptive) | Expo Router, Zustand, Supabase | In production use; core flows verified |
| Enterprise ERP (FarmMantle) | `app/enterprise/` inside same Expo app | RN Web + `components/enterprise/` | Milestone 1+2 shipped on PR #226 |
| Marketing website | `website/` | Next.js | Audited; IA/SEO gaps fixed on PR #226; claims verified against code |
| IoT ingest | `supabase/functions/iot-ingest`, `lib/hardware/scaleDriver.ts` | Edge function + scale driver | Boundary exists; hardware path needs device verification |
| Paper Design brand kit | Paper MCP | — | Audit pending (see §6) |

## 2. Verified working (evidence)

- **Full test suite**: 85/85 Jest suites, 869/869 tests pass (2026-12-27).
- **Type check**: `tsc --noEmit` clean. **Lint**: ESLint clean on touched files.
- **Web export**: `expo export --platform web` builds and serves.
- **ERP product boundary** (PR #226): `EnterpriseShell` chrome, hydration/role gate (`AccessDenied` for non-org accounts), route map + `canAccessApproval`/`canPerformEnterpriseAction` mirroring RLS predicates, dense `EnterpriseDataTable` + filter inputs on all 10 list surfaces, ERP theme boundary (`EnterpriseThemeContext` → slate ops palette), Inter/tabular-nums type separation, bulk approve on approvals queue, persisted approvals store.
- **Responsive**: all 8 ERP routes `scrollWidth == viewport` at 390/768/1024/1280px.
- **Live-verified flows**: onboarding → demo bypass → consumer home → ERP; fast intake → weight-anomaly approval → persisted queue → bulk approve → DECIDED ledger; contract settlement modal → SETTLED (Jest).
- **Migrations**: 31 Supabase migrations; RLS real on all tables (per repo CLAUDE.md + prior audit).
- **Edge functions**: 17 deployed functions (verify-agro-id, mint-agro-id, sms-send, knowledge-submit/apply, iot-ingest, mobile-money-payout, pawapay-webhook, etc.).

## 3. Incomplete / PARTIAL

| Area | Gap | Blocker |
|---|---|---|
| ERP ops workflows (operations.tsx POs/batches/shifts, lots registry writes, payout dispatch) | Demo-store backed; writes require Supabase | **Needs Supabase env config** — not a code defect |
| Approvals persistence | Fixed on PR #226 (AsyncStorage) | — |
| Offline decision path | Fixed on PR #226 (local decide) | — |
| Marketing website (`website/`) | First pass done: added `/cropstall` product page, nav/footer IA fix, hero CTA fix, sitemap/robots/OG metadata. Remaining: OG image, FAQ, `metadataBase` domain finalization, possible `basePath` vs repo-name mismatch (`/kilimo-ai` vs `rillstone-labs`) | Domain + deploy verification |
| IoT scale hardware path | `scaleDriver.ts` + iot-ingest exist; no physical device verification | Needs hardware/Supabase |
| Paper Design brand kit | Not yet audited via Paper MCP | Next cycle |
| `PRODUCT_COMPLETION_TRACKER.md` | This file | — |

## 4. Technical debt / risks

- `index.tsx`/`operations.tsx` use own `isDesktop = width >= 860` instead of `useEnterpriseLayout` (works, inconsistent).
- RNW `TextInput` needs `minWidth: 0` for `flex:1` — fixed in shared factory; new inputs must follow.
- Expo notifications web warnings are pre-existing noise.
- Dependabot PRs open: #227 (hono 5 major), #228 (sentry), #229, #230 (typescript 7 major) — majors need review before merge.
- `website/` deploy workflow exists (`deploy-website.yml`); `SITE_BASE_PATH=/kilimo-ai` but repo is `rillstone-labs` — GitHub Pages project sites serve at `/<repo-name>/`, so the basePath may 404 assets unless Pages is configured differently. Verify before relying on deploy.

## 5. Release gates status (directive §15)

| Gate | Status | Evidence |
|---|---|---|
| Product — core workflows | PARTIAL | Farmer + intake/approval/contract flows verified; ops writes need Supabase |
| Architecture | PARTIAL | `docs/ARCHITECTURE.md` exists; ERP boundary documented in PR #226; ADRs partial |
| Backend | PARTIAL | Real edge functions + RLS; several ERP paths demo-backed pending Supabase config |
| Database | VERIFIED (schema) | 31 migrations, RLS policies real; applied-state should be re-verified via `supabase migration list` |
| Frontend | PARTIAL | ERP boundary done; consumer app untouched this cycle; website unaudited |
| Brand | PARTIAL | DESIGN.md + tokens exist (`#2E6B3C` primary); Paper kit audit pending |
| Design system | PARTIAL | Tokens + ERP theme profile; component extraction not formalized |
| Paper Design | NOT STARTED | Audit pending |
| Marketing | PARTIAL | Site audited; 3-product IA completed, SEO basics added; OG image + FAQ pending |
| Security | PARTIAL | RLS + role gates verified; secrets handling not re-audited this cycle |
| Quality | VERIFIED | 869 tests, tsc, lint, export all green |
| Performance | NOT ASSESSED | No perf budget work yet |
| Accessibility | PARTIAL | Bilingual EN/SW; no formal WCAG audit |
| Repository | PARTIAL | Docs extensive; tracker now added; PR template check pending |
| GitHub | IN PROGRESS | PR #226 open, 14 commits, awaiting human review |
| Deployment | PARTIAL | Web export verified locally; production deploy unverified |
| Early traction | PARTIAL | Demo mode + onboarding work; pilot materials not built |

## 6. Work queue (priority order)

1. **PR #226 review** — human review of ERP boundary (14 commits). Do not merge without approval.
2. **Paper Design brand-kit audit** (Paper MCP) → reconcile with `DESIGN.md` tokens.
3. ~~Marketing website audit~~ — first pass done on PR #226 (see §3). Follow-ups: OG image, FAQ, domain/basePath verification.
4. **Supabase config** — unblock ERP ops writes (user action: provide env/credentials).
5. **Impeccable/Unslop passes** on ERP + website surfaces (skills installed).
6. **Repo professionalization sweep** — `.env.example`, PR/issue templates, SECURITY/CHANGELOG currency.
7. **Docs consolidation** — ensure `docs/ARCHITECTURE.md`, `SYSTEM_DESIGN.md`, `DATABASE_DESIGN.md`, `API_REFERENCE.md`, `SECURITY.md`, `OPERATIONS.md` exist and are current.
8. **Dependabot triage** — evaluate #227–#230.

## 7. Session log

- 2026-12-26/27: ERP shell boundary, role gating, dense tables, filters, theme/type separation, bulk approvals, approvals persistence — all on PR #226, verified live + Jest.
- 2026-01-01: Marketing website audit + fixes on PR #226 — new `/cropstall` page, nav relabel (Lenders→Pricing, +Marketplace), hero "Get the app" now routes to /rillfield, footer product links, `sitemap.ts`/`robots.ts` (env-driven SITE_URL), layout openGraph/twitter/metadataBase, per-tier pricing CTAs, deploy workflow passes `NEXT_PUBLIC_SITE_URL`. Verified: `tsc` clean, `next build` 17 static routes incl. sitemap.xml + robots.txt. Claims cross-checked against code: CropStall = `app/soko/` marketplace (real), PawaPay orchestrator real, MFANO labeling policy consistent.
