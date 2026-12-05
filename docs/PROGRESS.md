# Manage — Phase 0 Assessment & Implementation Plan

> Status: **All Phases (0–6) Complete — Manage Workspace Ready**

---

## 1. Repository Inspection Findings

| Dimension | Finding |
| :--- | :--- |
| **Framework** | Next.js `16.3.8` (`next`, `react` `19.2.8`, `react-dom` `19.2.8`) |
| **Router & Directory** | **App Router** under `src/app/` (using `@/*` -> `./src/*` path alias in `tsconfig.json`) |
| **TypeScript** | TypeScript `^5` with `"strict": true`, `"moduleResolution": "bundler"`, `"jsx": "react-jsx"`. `src/_legacy` is excluded in `tsconfig.json`. `npx tsc --noEmit` currently passes with **0 errors**. |
| **Styling** | Tailwind CSS `^4` via `@tailwindcss/postcss` (`postcss.config.mjs`). `src/app/globals.css` uses `@import "tailwindcss";` and sets global `html, body` styles (`#ffffff` background, `#111116` ink, `"Plakat", "vanga"` font family, `overflow-x: clip`, `#d92626` `::selection`), plus `src/app/layout.tsx` sets `bg-white text-black font-plakat antialiased` on `<body>`. |
| **Existing Dependencies** | `gsap` (`^3.15.0`), `@gsap/react`, `lenis`, `three`. **No** UI primitives, icon library, table, DnD, chart, PDF, email, validation, ORM, or auth libraries are installed yet. |
| **Existing Components & Data** | Public portfolio lives in `src/app/page.tsx`, `src/components/*` (`HeroPortfolio`, `Hero`, `AboutDrawer`, `CaseModal`, etc.), `src/content/*` (`profile.ts`, `projects.ts` — M. Nagaruthwik, Hyderabad; projects: Maéra Makeover & Academy, Okāsa Designs, Jeeva Multispeciality Hospital, One Prime Studio, Netha Silks & AgroMatrix), `src/data/*`, `src/lib/*`. Unused legacy files remain in `src/_legacy/*`. |
| **Auth & Database** | **None configured.** No `prisma/`, no `.env` or `.env.local`, and no `psql` binary detected on PATH. Node `v22.15.1` and npm `11.16.0` are installed. |
| **Next.js Config & Metadata** | `next.config.ts` sets `turbopack: { root: __dirname }` and `images` config. There is currently **no** `sitemap.ts`, `robots.ts`, `middleware.ts`, or `proxy.ts`. |
| **ESLint Status** | `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`. **Pre-existing failure:** running `npm run lint` today exits with code 1 due to **4 errors and 10 warnings** in pre-existing portfolio/legacy files (`src/components/AboutDrawer.tsx`, `src/components/PortfolioHero.tsx`, `src/lib/gsap.ts`, `src/_legacy/*`). |
| **Git Status** | Workspace is not currently initialized as a git repository (`.git` not found). |

---

## 2. Risks, Constraints & Decisions Required Before Phase 1

1. **Next.js 16 `proxy.ts` vs `middleware.ts` (`AGENTS.md` compliance):**
   - Per `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`, Next.js 16 deprecates `middleware.ts` in favor of `src/proxy.ts` (exporting `proxy()`).
   - **Plan:** Use `src/proxy.ts` to protect `/manage/:path*` (allowing `/manage/login` and public `/invoice/:token`), and enforce `X-Robots-Tag: noindex, nofollow, noarchive` on all `/manage` and `/invoice` responses. Full session & authorization checks will still run in Server Components and Server Actions (`requireOwner()`).

2. **Style & Font Isolation (`.manage` inside `src/app/layout.tsx`):**
   - `src/app/layout.tsx` owns `<html>` and `<body>` with `font-plakat` and `globals.css` applies `html, body { font-family: "Plakat"...; background-color: #ffffff; }` and `::selection { background-color: #d92626; }`.
   - Because we **cannot touch** `src/app/layout.tsx` or `src/app/globals.css` (Operating Rule 3), `src/app/manage/layout.tsx` will load `Inter` (or `Geist`) locally via `next/font/google` (CSS variable `--font-manage-sans`), apply `<div className="manage ...">` as a full-viewport isolated shell (`min-h-dvh bg-[#E4E4E1] text-[#252525]`), and import `src/app/manage/manage.css` where `.manage` explicitly resets font-family, colors, selection (`#252525`), focus ring (`2px solid #252525; outline-offset: 2px`), and custom tokens.
   - All portals/modals/popovers (Radix Dialog, Popover, DropdownMenu, Command `cmdk`) must render inside a `.manage` container (via Radix `Portal` `container` prop or wrapping portal content in `.manage`) so portfolio fonts/selection styles never leak into overlays.

3. **Pre-existing `npm run lint` Errors Outside `/manage`:**
   - Since Rule 3 prohibits editing public portfolio files, `npm run lint` (repo-wide) will continue to report the 4 pre-existing errors in `src/components/AboutDrawer.tsx`, `src/components/PortfolioHero.tsx`, and `src/lib/gsap.ts`.
   - **Plan:** After each phase, run `npx eslint src/app/manage src/lib/manage src/proxy.ts prisma` (strictly 0 errors/warnings on all Manage code) in addition to reporting full `npm run lint` status, plus `npx tsc --noEmit` and `npm run build`.

4. **Database Provisioning (PostgreSQL — Neon or Supabase):**
   - No `.env` or PostgreSQL instance is currently configured in the workspace.
   - **Required before Phase 1 migration/seed:** Provide `DATABASE_URL` (and `DIRECT_URL` if using pooled Neon/Supabase) plus `AUTH_SECRET`, `OWNER_EMAIL`, `OWNER_PASSWORD_HASH` (or seed bootstrap env vars) in `.env.local`.

5. **Packages Beyond the Allowlist (Need Confirmation per Rule 5):**
   - Core stack required by Rule 4: `prisma`, `@prisma/client`, `next-auth@beta` (Auth.js v5), `zod`.
   - Allowlist libraries (Rule 5): `@radix-ui/react-*` (shadcn-style primitives), `lucide-react`, `@tanstack/react-table`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `date-fns`, `recharts`, `cmdk`, `@react-pdf/renderer`, `resend`, `framer-motion`.
   - **Needs confirmation:**
     - **TOTP 2FA & Password Hashing:** We can implement RFC 6238 TOTP + QR SVG and `scrypt` password hashing using Node.js built-in `crypto` (zero extra deps), OR install `otpauth` / `bcryptjs` / `qrcode`. Node `crypto` keeps dependencies strictly within the allowlist; let us know if you prefer `otpauth` + `bcryptjs`.
     - **Unit Tests:** Node `v22.15.1` supports `node --test` natively without installing `vitest`, OR we can install `vitest` as a `devDependency`. Please confirm preference (`node --test` vs `vitest`).
     - **Tailwind helper:** `clsx` / `tailwind-merge` — we can write a 6-line `cn()` helper with zero extra deps.

6. **Public Tokenized Invoice Route (`/invoice/[token]` vs `/manage/invoice/[token]`):**
   - Module 6 specifies `/invoice/[token]`. Placing it at `src/app/invoice/[token]/page.tsx` (with its own `.manage` wrapper, `robots: { index: false, follow: false }`, and no portfolio layout CSS) matches the exact URL while keeping portfolio pages untouched. Confirm if `/invoice/[token]` at root is preferred over `/manage/invoice/[token]`.

7. **Design Detail Alignment (`4/5` KPI tiles & compact buttons):**
   - All KPI/stat tiles and dashboard summary cards will enforce `aspect-[4/5]` (with responsive grid alignment so cards keep clean proportions on desktop/tablet and adapt cleanly on mobile).
   - Buttons will use compact low padding (`px-2.5 py-1` / `h-7` for standard controls, `h-7 w-7` for icon buttons, `px-2 py-0.5` for inline/micro actions) while retaining the exact color, `8px` radius, `13px` medium type, `#252525` ink, and `120ms` hover spec.

---

## 3. Database Architecture (Prisma + PostgreSQL)

All IDs use `@id @default(cuid())`. Monetary values are stored as integer **minor units** (`Int`, e.g., paise/cents) + `currency` ISO code (`"INR"` default). Totals, tax, and balances are always computed server-side. Soft delete (`deletedAt DateTime?`) on `Client`, `Project`, `Invoice`.

**Models:**
- `User` (single owner: email, passwordHash, name, totpSecretEncrypted, totpEnabled, recoveryCodesHash)
- `Session` / `AuthAttempt` (active session tracking for Settings -> Security + login rate limiting)
- `BusinessProfile` (business name, owner name, email, phone, address, logoUrl, gstin, pan, defaultCurrency, invoicePrefix, invoiceNextSeq, defaultTerms, defaultNotes, bankDetailsJson, upiId, lateFeePercent, gstEnabled, tdsEnabled, tdsPercent, reminderConfigJson, razorpayEnabled)
- `Client` (name, company, email, phone, address, gstin, currency, paymentTermsDays, source, leadStage enum `[LEAD, CONTACTED, PROPOSAL_SENT, NEGOTIATION, WON, LOST]`, status, notes, nextFollowUpAt, `deletedAt`)
- `Contact` (clientId, name, role, email, phone, isPrimary)
- `Tag` & `ClientTag` / `TaskTag`
- `Project` (clientId, name, code, type, stage enum `[DISCOVERY, PROPOSAL, CONTRACT, KICKOFF, DESIGN, DEVELOPMENT, REVIEW, LAUNCH, MAINTENANCE]`, status enum `[ACTIVE, PAUSED, COMPLETED, ARCHIVED]`, priority, billingType enum `[FIXED, HOURLY, RETAINER]`, budgetMinor, hourlyRateMinor, currency, color, startDate, deadline, repoUrl, liveUrl, techStack[], `deletedAt`)
- `ProjectStageLog` (projectId, fromStage, toStage, note, createdAt)
- `Milestone` (projectId, title, description, dueDate, amountMinor, status enum `[PENDING, IN_PROGRESS, COMPLETED, INVOICED]`, orderIndex, invoiceItemId?)
- `ChecklistItem` (projectId, title, category, completed, linkedTaskId?, orderIndex)
- `ScopeChange` (projectId, title, description, amountMinor, status enum `[PROPOSED, APPROVED, INVOICED, REJECTED]`, invoiceItemId?)
- `Task` (projectId, title, description, status enum `[BACKLOG, TODO, IN_PROGRESS, IN_REVIEW, DONE]`, priority enum `[LOW, MEDIUM, HIGH, URGENT]`, dueDate, estimateMinutes, recurrence enum `[NONE, WEEKLY, MONTHLY]`, orderIndex, completedAt)
- `Subtask` (taskId, title, completed, orderIndex)
- `TimeEntry` (projectId, taskId?, description, startedAt, endedAt?, durationMinutes, billable, hourlyRateMinor?, invoiced)
- `CalendarEvent` (projectId?, clientId?, title, type enum `[MEETING, DEADLINE, MILESTONE, INVOICE_DUE, FOLLOW_UP, PERSONAL]`, startsAt, endsAt, allDay, locationOrLink, notes)
- `Invoice` (clientId, projectId?, number, kind enum `[INVOICE, QUOTE]`, status enum `[DRAFT, SENT, VIEWED, PARTIALLY_PAID, PAID, OVERDUE, VOID]`, issueDate, dueDate, currency, subtotalMinor, discountMinor, taxMode enum `[NONE, CGST_SGST, IGST]`, taxMinor, tdsMinor, totalMinor, paidMinor, balanceMinor, notes, terms, bankSnapshotJson, publicToken, viewedAt, viewCount, sentAt, voidedAt, voidReason, recurrence enum `[NONE, MONTHLY, QUARTERLY]`, version, parentInvoiceId?, `deletedAt`)
- `InvoiceItem` (invoiceId, description, hsnSac, quantity, unitRateMinor, taxRateBps, discountMinor, lineTotalMinor, sourceType, sourceId, orderIndex)
- `InvoiceVersion` (invoiceId, version, snapshotJson, reason, createdAt)
- `Payment` (clientId?, amountMinor, currency, paidAt, method enum `[UPI, BANK_TRANSFER, CARD, CASH, RAZORPAY]`, reference, notes, receiptUrl, unallocatedMinor)
- `PaymentAllocation` (paymentId, invoiceId, amountMinor, createdAt)
- `Expense` (projectId?, date, category, vendor, description, amountMinor, taxMinor, currency, receiptUrl)
- `Template` (kind enum `[PROPOSAL, CONTRACT, INVOICE_NOTE, EMAIL_REMINDER, CHECKLIST, TASK_SET]`, name, subject?, bodyOrJson)
- `FileLink` (clientId?, projectId?, name, provider enum `[DRIVE, FIGMA, GITHUB, NOTION, OTHER]`, url, notes)
- `Note` (clientId?, projectId?, title, content, pinned)
- `Comment` (entityType, entityId, body, createdAt)
- `ActivityLog` (entityType, entityId, action, summary, metaJson, createdAt)
- `Notification` (type, title, body, entityType?, entityId?, linkHref?, readAt, snoozedUntil, createdAt)
- `Reminder` (entityType, entityId, dueAt, title, completedAt)

---

## 4. Exact File Plan (Phases 1 – 6)

### Shared Infrastructure (`src/lib/manage/`, `prisma/`, `src/proxy.ts`)
- `prisma/schema.prisma` — Full PostgreSQL schema + indexes
- `prisma/seed.ts` — Seed owner account, business profile, 4 realistic clients (drawn from portfolio domain: Maéra Luxury Group, Okāsa Architecture Studio, Jeeva Healthcare Ltd., Netha Heritage & AgroMatrix), 6 projects, milestones, checklists, tasks, time entries, 10 invoices across all statuses, payments, expenses, templates, and notifications
- `src/proxy.ts` — Route guard for `/manage/:path*` + `X-Robots-Tag: noindex, nofollow, noarchive` header injection
- `src/app/robots.ts` & `src/app/sitemap.ts` (only if needed to explicitly disallow `/manage` and `/invoice` — note: we will not modify existing portfolio pages; `robots.ts` disallows `/manage/` and `/invoice/` while allowing `/`)
- `src/lib/manage/db.ts` — Singleton `PrismaClient`
- `src/lib/manage/auth.ts` — Auth.js config, credentials verification, scrypt hashing, TOTP verification, session helpers (`getManageSession`, `requireOwner`), rate limiter
- `src/lib/manage/money.ts` — Integer minor-unit formatting (INR `₹` lakh/crore grouping + USD/EUR/GBP), tax (CGST/SGST/IGST), TDS, server-side invoice totals & balance calculator
- `src/lib/manage/invoice-logic.ts` — Invoice numbering sequence, status state-machine transitions, overdue detection, version snapshot helpers
- `src/lib/manage/validation.ts` — Shared Zod schemas for all Server Actions
- `src/lib/manage/activity.ts` — Activity log & notification emitter helpers
- `src/lib/manage/email.ts` — Resend client + email templates (invoice delivery with PDF, payment reminders)
- `src/lib/manage/pdf.tsx` — `@react-pdf/renderer` invoice/quote PDF template
- `tests/manage-billing.test.ts` — Unit tests for invoice totals, GST/TDS, numbering, state transitions, and payment allocation balance reconciliation

### Manage Shell & UI Kit (`src/app/manage/` & `src/components/manage/`)
- `src/app/manage/manage.css` — Scoped `.manage` design tokens, typography scale (`12/13/14/20/28/44`), status chip tints, hairline borders, compact button/table/card rules, focus rings, reduced-motion support
- `src/app/manage/layout.tsx` — Local `Inter` font loader, `noindex` metadata, `.manage` root wrapper, `ManageShell` (frame + sidebar + top bar + collapsible right panel + Cmd+K)
- `src/app/manage/login/page.tsx` & `src/app/manage/login/actions.ts` — Minimal calm single-owner sign-in + optional TOTP step
- `src/app/manage/error.tsx` & `src/app/manage/loading.tsx` — Error boundary + skeleton loader
- `src/components/manage/ui/*` — Restyled primitives (`Button`, `Badge`, `Card`, `KpiTile` [`aspect-[4/5]`], `Input`, `Select`, `Dialog`, `Dropdown`, `Tabs`, `Table`, `Skeleton`, `EmptyState`, `Stepper`, `AccordionChecklist`)
- `src/components/manage/shell/ManageShell.tsx` — Nora-inspired `20px` outer frame on `#E4E4E1` backdrop, mobile bottom tab bar
- `src/components/manage/shell/Sidebar.tsx` — 240px collapsible sidebar, "Manage" switcher, Cmd+K trigger, Overview, Inbox (badge), WORK (Clients, expandable Projects tree with status dots & connector line, Workflow, Calendar), MONEY (Invoices with overdue badge, Payments, Expenses), LIBRARY (Files, Templates, Reports), Settings, Profile, "Back to portfolio"
- `src/components/manage/shell/TopBar.tsx` — Back/forward, breadcrumb, floating view-switch pill slot, `+ New` dropdown, notification bell
- `src/components/manage/shell/RightPanel.tsx` — 320px collapsible contextual panel (comments, activity log, quick facts — never empty)
- `src/components/manage/shell/CommandPalette.tsx` — `cmdk` global search & actions

### Phase 1: Auth, Schema, Design Tokens, App Shell, Seed Data
- `prisma/schema.prisma`, `prisma/seed.ts`, `src/proxy.ts`, `src/app/robots.ts`
- `src/lib/manage/db.ts`, `src/lib/manage/auth.ts`, `src/lib/manage/money.ts`, `src/lib/manage/activity.ts`
- `src/app/manage/manage.css`, `src/app/manage/layout.tsx`, `src/app/manage/login/page.tsx`, `src/app/manage/page.tsx` (placeholder KPI shell), `src/app/manage/loading.tsx`, `src/app/manage/error.tsx`
- `src/components/manage/ui/*` & `src/components/manage/shell/*`

### Phase 2: Clients & Projects
- `src/app/manage/clients/page.tsx` — Pipeline Kanban board (`dnd-kit` optimistic drag) + TanStack Table toggle, "Won -> Create project?" prompt
- `src/app/manage/clients/[id]/page.tsx` — Tabs: Overview (LTV, balance, avg payment delay, follow-ups), Projects, Invoices, Payments, Files, Notes, Activity
- `src/app/manage/clients/actions.ts` — Zod-validated Server Actions
- `src/app/manage/projects/page.tsx` — Projects index + 3-step creation stepper
- `src/app/manage/projects/[id]/page.tsx` — Tabs: Overview (9-stage workflow bar, accordion setup checklist, profitability bar, scope-change log), Tasks, Milestones (1-click invoice generation), Calendar, Time, Invoices, Files, Notes, Activity
- `src/app/manage/projects/actions.ts` — Stage changes, milestones, checklists, scope changes
- `src/components/manage/clients/*` & `src/components/manage/projects/*`

### Phase 3: Workflow Board, Tasks & Time Tracking
- `src/app/manage/workflow/page.tsx` — Board (`Backlog`, `To do`, `In progress`, `In review`, `Done`), List view, `My Day` view, filters, recurring task support
- `src/app/manage/workflow/actions.ts` — Task CRUD, optimistic DnD reorder/move, subtasks, comments, timer start/stop/manual time entry
- `src/components/manage/workflow/*` — `WorkflowBoard.tsx`, `TaskDrawer.tsx`, `TaskTimer.tsx`, `MyDayView.tsx`

### Phase 4: Project-wise Calendar & Timeline
- `src/app/manage/calendar/page.tsx` — Floating view pill (`Month | Week | Agenda | Timeline`), left mini-calendar + project visibility checklist, project-colored Timeline rows with drag-to-reschedule milestones, ICS export
- `src/app/manage/calendar/actions.ts` — Event CRUD & milestone drag-reschedule
- `src/components/manage/calendar/*` — `CalendarWorkspace.tsx`, `ProjectTimeline.tsx`, `MonthWeekAgenda.tsx`, `EventModal.tsx`

### Phase 5: Invoices, PDF, Public Link, Email, Payments & Expenses
- `src/app/manage/invoices/page.tsx` — Invoices & Quotes list + overdue state refresh
- `src/app/manage/invoices/new/page.tsx` & `src/app/manage/invoices/[id]/page.tsx` — 4-step invoice/quote builder with live side-by-side PDF-style preview, milestone/time/scope-change importers, immutable sent revisions, void, duplicate, credit note, recurring retainer toggle
- `src/app/manage/invoices/actions.ts` — Totals engine, state transitions, Resend dispatch, reminder trigger
- `src/app/api/manage/invoices/[id]/pdf/route.ts` — Authenticated PDF download stream
- `src/app/invoice/[token]/page.tsx` — Public read-only tokenized invoice view with view tracking & PDF download
- `src/app/manage/payments/page.tsx` & `src/app/manage/payments/actions.ts` — Ledger table, receivables ageing (`0-30`, `31-60`, `61-90`, `90+`), upcoming expected, advance/unallocated payment allocation
- `src/app/manage/expenses/page.tsx` & `src/app/manage/expenses/actions.ts` — Expense CRUD linked to project profitability
- `src/components/manage/invoices/*`, `src/components/manage/payments/*`, `src/components/manage/expenses/*`
- `tests/manage-billing.test.ts` — Unit test suite

### Phase 6: Dashboard, Reports, Inbox, Files, Templates, Settings & Final QA
- `src/app/manage/page.tsx` — Full Dashboard (`4/5` big-numeral KPI tiles with linked drilldowns, Today card, 6-month Recharts revenue vs expenses, project health bars, pipeline snapshot, right-panel activity feed)
- `src/app/manage/inbox/page.tsx` & `actions.ts` — Unified notifications/reminders stream (mark read, snooze)
- `src/app/manage/files/page.tsx` & `actions.ts` — Client/project link library (Drive, Figma, GitHub)
- `src/app/manage/templates/page.tsx` & `actions.ts` — Proposal, contract, invoice note, email reminder, checklist, task-set templates (apply-to-project)
- `src/app/manage/reports/page.tsx` — Revenue, ageing, profitability, time, GST summary, pipeline conversion + CSV export routes
- `src/app/manage/settings/page.tsx` & `actions.ts` — Business profile, GST/TDS, numbering, payment/bank/UPI, email templates, stages/labels, currency, JSON+CSV full backup export, security (password, TOTP 2FA setup/disable, sessions), danger zone
- Final accessibility pass (keyboard nav, ARIA, contrast AA, focus rings), performance pass, and full test/typecheck/build/lint verification.

---

## 5. Progress Log

- **Phase 0 (Completed):** Inspected `src/app`, `tsconfig.json`, `package.json`, `eslint.config.mjs`, `next.config.ts`, `src/app/globals.css`, `src/content/*`, and Next.js 16 `proxy.ts` documentation. Documented findings, risks, schema blueprint, and file plan in `docs/PROGRESS.md`.
- **Phase 1 (Completed):**
  - Installed `prisma@^6`, `@prisma/client@^6`, `next-auth@5.0.0-beta.32`, `zod`, `lucide-react`, `cmdk`, `framer-motion`, `date-fns`, and Radix primitives (`dialog`, `dropdown-menu`, `popover`, `tooltip`, `tabs`, `accordion`).
  - Added full PostgreSQL schema in `prisma/schema.prisma`, generated Prisma client, and authored idempotent `prisma/seed.ts` (4 clients, 6 projects, tasks, milestones, checklists, scope changes, 10 invoices across mixed statuses, payments, expenses, calendar events, templates, file links, activity logs, notifications).
  - Implemented Auth.js v5 single-owner credentials + optional TOTP 2FA + rate limiting + session revocation tracking (`src/lib/manage/auth.ts`, `src/lib/manage/crypto.ts`), Next.js 16 route protection & `X-Robots-Tag: noindex` (`src/proxy.ts`), and `src/app/robots.ts`.
  - Built scoped `.manage` design tokens (`src/app/manage/manage.css`), local `Inter` font layout (`src/app/manage/layout.tsx`), UI primitives (`Button` with compact `px`/`py`, `StatusChip`, `Card`, `4/5` `KpiTile`, `Input`, `EmptyState`, `Skeleton`, `PortalContainer`), full Nora-style 3-pane shell (`Sidebar` with expandable Projects tree + connector lines, `TopBar` with `+ New` & notifications, collapsible `RightPanel`, `cmdk` `CommandPalette`), `/manage/login`, and `/manage` Overview.
  - Added unit tests (`tests/manage-billing.test.ts` — 6/6 passing) for minor-unit invoice totals, CGST/SGST + TDS, numbering, state machine, and balance reconciliation.
  - **Verification:** `npx tsc --noEmit` (pass), Manage-scoped ESLint (0 errors, 0 warnings), `npm run test:manage` (6/6 pass), `npm run build` (pass). Database migrated via `npx prisma migrate dev --name init` (`prisma/migrations/20261202151532_init/migration.sql`) into isolated PostgreSQL schema `manage` (`?schema=manage` so existing `public` tables in Supabase stay untouched) and seeded (`npx prisma db seed`) with owner `nagaruthwikmerugu162@gmail.com`.
- **Shell & Subdomain Update (Completed):**
  - Added `manage.<domain>` subdomain routing in `src/proxy.ts` and `src/lib/manage/host.ts` (rewrites clean subdomain URLs `/`, `/clients`, `/projects`, `/login` to `/manage/*`, redirects `/manage/*` GETs on subdomain to clean paths, and computes root portfolio origin for "Back to portfolio").
  - Updated `ManageShell` and `manage.css` to edge-to-edge full-screen layout (`h-dvh w-full`) with zero outer gap and zero outer rounding.
- **Phase 2 (Completed):**
  - Installed `@tanstack/react-table@^8`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.
  - Built Clients module (`src/app/manage/clients/page.tsx`, `[id]/page.tsx`, `actions.ts`, `ClientsWorkspace.tsx`, `ClientFormDialog.tsx`, `ClientDetailView.tsx`): 6-stage optimistic Kanban board + sortable TanStack Table via TopBar floating view pill, "Won -> Create project?" prompt, `4/5` KPI tiles (LTV, Outstanding, Avg Payment Delay, Projects/Follow-up), multi-contact management, follow-up reminders, file links, notes, comments, and RightPanel context sync.
  - Built Projects module (`src/app/manage/projects/page.tsx`, `[id]/page.tsx`, `actions.ts`, `ProjectsWorkspace.tsx`, `ProjectCreateStepper.tsx`, `ProjectDetailView.tsx`): 3-step creation stepper, `4/5` project tiles + list toggle, 9-stage interactive workflow bar (`ProjectStageLog`), accordion setup checklist with linked workflow task creation, profitability bar, scope-change log, and milestones with 1-click draft invoice generation.
  - **Verification:** `npx tsc --noEmit` (pass), Manage-scoped ESLint (0 errors, 1 TanStack Table React Compiler warning), `npm run test:manage` (6/6 pass), `npm run build` (pass).
- **Phase 3 (Completed):**
  - Fixed `TopBarViewSwitcher` infinite render loop by switching to a DOM portal slot (`createPortal` via `viewSwitcherSlot` in `TopBar.tsx` / `RightPanelSync.tsx`).
  - Added Phase 3 Zod schemas (`src/lib/manage/validation.ts`) and Server Actions (`src/app/manage/workflow/actions.ts`): Task CRUD, optimistic drag-and-drop status moves, automatic recurring task rollover (`WEEKLY`/`MONTHLY` on completion), subtasks CRUD, single-active-timer enforcement (`startTaskTimerAction`, `stopTimerAction`), manual time entries, and task comments.
  - Built Workflow UI (`src/app/manage/workflow/page.tsx`, `WorkflowWorkspace.tsx`, `TaskDrawer.tsx`, `TaskCreateDialog.tsx`): 5-column Kanban board (`Backlog`, `To do`, `In progress`, `In review`, `Done`), compact List view, `My Day` view (Overdue, Due today, Recurring maintenance), project/priority/due filters, live ticking timer banner, and Project Detail `Tasks` & `Time` integration.
  - **Verification:** `npx tsc --noEmit` (pass), Manage-scoped ESLint (0 errors, 1 warning), `npm run test:manage` (6/6 pass), `npm run build` (pass).
- **Phase 5 (Completed):**
  - Installed `@react-pdf/renderer` and `resend`.
  - Built `@react-pdf/renderer` PDF generator (`src/lib/manage/pdf.tsx`), Resend email client (`src/lib/manage/email.ts`), authenticated & public PDF download routes (`src/app/api/manage/invoices/[id]/pdf/route.ts`, `src/app/api/invoice/[token]/pdf/route.ts`), and tokenized public invoice view with automatic first-view tracking & notification (`src/app/invoice/[token]/page.tsx`).
  - Built Invoices module (`src/app/manage/invoices/page.tsx`, `new/page.tsx`, `[id]/page.tsx`, `actions.ts`, `InvoiceBuilder.tsx`, `InvoicesList.tsx`, `InvoiceDetailView.tsx`): 4-step builder with live PDF-style preview, importers for Milestones / Tracked Time / Approved Scope Changes, GST (CGST+SGST / IGST) & TDS calculation, immutable sent-invoice revisions (`InvoiceVersion`), void (preserving number), duplicate, credit note, quote-to-invoice conversion, and email/reminder dispatch.
  - Built Payments module (`src/app/manage/payments/page.tsx`, `actions.ts`, `PaymentsWorkspace.tsx`): reconciled ledger, partial payments, receivables ageing (`0-30`, `31-60`, `61-90`, `90+`), upcoming expected payments, and advance/unallocated payment allocation.
  - Built Expenses module (`src/app/manage/expenses/page.tsx`, `actions.ts`, `ExpensesWorkspace.tsx`) linked to project profitability.
  - **Verification:** `npx tsc --noEmit` (pass), Manage-scoped ESLint (0 errors, 1 warning), `npm run test:manage` (7/7 pass), `npm run build` (pass).
- **Phase 6 (Completed):**
  - Installed `recharts`.
  - Built full Dashboard (`src/app/manage/page.tsx`, `src/components/manage/dashboard/RevenueExpensesChart.tsx`): `4/5` linked KPI tiles (Revenue this month + % delta, Outstanding, Overdue, Active projects), Today card (tasks due/overdue, meetings, invoices due, client follow-ups), 6-month Revenue vs Expenses chart, Project Health bars with next milestone & days left, and Pipeline snapshot.
  - Built Inbox (`src/app/manage/inbox/page.tsx`, `actions.ts`, `InboxWorkspace.tsx`), Files library (`src/app/manage/files/page.tsx`, `actions.ts`, `FilesWorkspace.tsx`), and Templates (`src/app/manage/templates/page.tsx`, `actions.ts`, `TemplatesWorkspace.tsx` with 1-click apply Checklist/Task Set to project).
  - Built Reports (`src/app/manage/reports/page.tsx`, `ReportsWorkspace.tsx`) and CSV export route (`src/app/api/manage/reports/csv/route.ts`) across revenue, profitability, ageing, time, GST/TDS tax, and pipeline conversion.
  - Built Settings (`src/app/manage/settings/page.tsx`, `actions.ts`, `SettingsWorkspace.tsx`) and Backup route (`src/app/api/manage/backup/route.ts`): business/GST/TDS/numbering defaults, bank/UPI & Razorpay flag, password change, RFC 6238 TOTP 2FA setup/recovery codes/disable, active session revocation, JSON+CSV full backup export, and Danger Zone cleanup.
  - Updated `CommandPalette.tsx` with Inbox, Files, Templates, and Reports navigation.
  - **Final Verification:** `npx tsc --noEmit` (pass, 0 errors), Manage-scoped ESLint (0 errors, 1 TanStack Table warning), `npm run test:manage` (7/7 pass), `npm run build` (pass, all 21 Manage/API/Public Invoice routes compiled).
- **Phase 4 (Completed):**
  - Added Calendar Zod schemas (`src/lib/manage/validation.ts`), Server Actions (`src/app/manage/calendar/actions.ts` — event CRUD + milestone drag-reschedule), and RFC 5545 `.ics` export endpoint (`src/app/api/manage/calendar/ics/route.ts`).
  - Built Calendar workspace (`src/app/manage/calendar/page.tsx`, `CalendarWorkspace.tsx`, `ProjectTimeline.tsx`, `EventDialog.tsx`): TopBar floating pill (`Month | Week | Agenda | Timeline`), left mini-calendar + project visibility checklist, project-colored Timeline with span bars and optimistic `dnd-kit` drag-to-reschedule milestones, unified feed across events/milestones/deadlines/invoice due dates/follow-ups/tasks, and subtle rose overdue chips.
  - **Verification:** `npx tsc --noEmit` (pass), Manage-scoped ESLint (0 errors, 1 warning), `npm run test:manage` (6/6 pass), `npm run build` (pass).
- **Phase 5 (Completed):**
  - Installed `@react-pdf/renderer` and `resend`.
  - Built `@react-pdf/renderer` PDF generator (`src/lib/manage/pdf.tsx`), Resend email client (`src/lib/manage/email.ts`), authenticated & public PDF download routes (`src/app/api/manage/invoices/[id]/pdf/route.ts`, `src/app/api/invoice/[token]/pdf/route.ts`), and tokenized public invoice view with automatic first-view tracking & notification (`src/app/invoice/[token]/page.tsx`).
  - Built Invoices module (`src/app/manage/invoices/page.tsx`, `new/page.tsx`, `[id]/page.tsx`, `actions.ts`, `InvoiceBuilder.tsx`, `InvoicesList.tsx`, `InvoiceDetailView.tsx`): 4-step builder with live PDF-style preview, importers for Milestones / Tracked Time / Approved Scope Changes, GST (CGST+SGST / IGST) & TDS calculation, immutable sent-invoice revisions (`InvoiceVersion`), void (preserving number), duplicate, credit note, quote-to-invoice conversion, and email/reminder dispatch.
  - Built Payments module (`src/app/manage/payments/page.tsx`, `actions.ts`, `PaymentsWorkspace.tsx`): reconciled ledger, partial payments, receivables ageing (`0-30`, `31-60`, `61-90`, `90+`), upcoming expected payments, and advance/unallocated payment allocation.
  - Built Expenses module (`src/app/manage/expenses/page.tsx`, `actions.ts`, `ExpensesWorkspace.tsx`) linked to project profitability.
  - **Verification:** `npx tsc --noEmit` (pass), Manage-scoped ESLint (0 errors, 1 warning), `npm run test:manage` (7/7 pass), `npm run build` (pass).
- **Phase 6 (Completed):**
  - Installed `recharts`.
  - Built full Dashboard (`src/app/manage/page.tsx`, `src/components/manage/dashboard/RevenueExpensesChart.tsx`): `4/5` linked KPI tiles (Revenue this month + % delta, Outstanding, Overdue, Active projects), Today card (tasks due/overdue, meetings, invoices due, client follow-ups), 6-month Revenue vs Expenses chart, Project Health bars with next milestone & days left, and Pipeline snapshot.
  - Built Inbox (`src/app/manage/inbox/page.tsx`, `actions.ts`, `InboxWorkspace.tsx`), Files library (`src/app/manage/files/page.tsx`, `actions.ts`, `FilesWorkspace.tsx`), and Templates (`src/app/manage/templates/page.tsx`, `actions.ts`, `TemplatesWorkspace.tsx` with 1-click apply Checklist/Task Set to project).
  - Built Reports (`src/app/manage/reports/page.tsx`, `ReportsWorkspace.tsx`) and CSV export route (`src/app/api/manage/reports/csv/route.ts`) across revenue, profitability, ageing, time, GST/TDS tax, and pipeline conversion.
  - Built Settings (`src/app/manage/settings/page.tsx`, `actions.ts`, `SettingsWorkspace.tsx`) and Backup route (`src/app/api/manage/backup/route.ts`): business/GST/TDS/numbering defaults, bank/UPI & Razorpay flag, password change, RFC 6238 TOTP 2FA setup/recovery codes/disable, active session revocation, JSON+CSV full backup export, and Danger Zone cleanup.
  - **Final Verification:** `npx tsc --noEmit` (pass, 0 errors), Manage-scoped ESLint (0 errors, 1 TanStack Table warning), `npm run test:manage` (7/7 pass), `npm run build` (pass, all 21 Manage/API/Public Invoice routes compiled).
- **Portal Theme & Dashboard Redesign (Completed):**
  - Added calm Apple-like portal theme tokens (`--m-surface: #ffffff`, `--m-canvas: #f5f5f3`, `--m-ink: #252525`, `--m-hairline: #ebebea`, `--m-shadow-card`, `--m-shadow-elevated`) and `.manage-card-surface` / `.manage-pill-group` helpers in `src/app/manage/manage.css`.
  - Updated `Card`, `4/5` `KpiTile`, `StatusChip`, and `Button` (`src/components/manage/ui/*`) to `#FFFFFF` elevated surfaces (`rounded-[16px]`, `#EBEBE8` hairlines, subtle elevation) while preserving compact low-`px`/`py` buttons and `aspect-[4/5]` KPI tiles.
  - Refined shell chrome (`ManageShell.tsx`, `TopBar.tsx`, `Sidebar.tsx`, `RightPanel.tsx`) with `#F5F5F3` canvas, translucent `bg-white/85 backdrop-blur-md` top bar, spacious main canvas padding, and refined card/rail surfaces while keeping the full-screen edge-to-edge layout.
  - Redesigned Dashboard (`src/app/manage/page.tsx` and `src/components/manage/dashboard/RevenueExpensesChart.tsx`) with an airy editorial header, spacious `4/5` KPI grid, unboxed hairline-divided rows inside Today, Project Health, and Pipeline Snapshot cards, and minimal `#252525` + `#E3E3DE` bars.
- **Enterprise Overview Console Upgrade (Completed):**
  - Upgraded `KpiTile` (`src/components/manage/ui/Card.tsx`) with 6-bar monochrome sparklines, hover arrow indicator, and bottom micro-comparison rows while keeping `aspect-[4/5]`.
  - Built interactive client console modules under `src/components/manage/dashboard/`: `FinancialConsoleCard.tsx` (`Revenue & Spend` / `Net Cashflow` / `Ageing` tabs + `3M`/`6M` toggle), `ActionQueueCard.tsx` (`All`/`Tasks`/`Invoices`/`Clients`/`Meetings` filter pills), `DeliveryHealthCard.tsx` (`Active`/`At Risk`/`Milestones` tabs with budget, hours, and progress), and `PipelineClientsCard.tsx` (`Pipeline`/`Top Accounts` tabs with win rate).
  - Wired real PostgreSQL studio intelligence into `src/app/manage/page.tsx`, including the 4-metric Executive Pulse Strip (`Net Profit 6m`, `Collection Rate`, `Time Logged 7d`, `Active Contract Value`) and compact quick-action buttons.
- **Complete Portal Theme, GSAP Motion & Lenis Smooth Scroll Upgrade (Completed):**
  - Created `src/lib/manage/motion.ts` with GSAP (`CustomEase`, `ScrollTrigger`, `SplitText`, `useGSAP`), studio signature easing curves (`PRIME`, `PRIME_DURATION`, `MENU_EASE`, `CARD_EASE`, `MASK_EASE`), and `createManageLenis` smooth scroll helper.
  - Integrated Lenis smooth scrolling synced to `gsap.ticker` + `ScrollTrigger.update()` inside `ManageShell.tsx` and exposed `scrollToTarget` / `mainScrollEl` in `ManageShellContext.tsx`, plus floating bottom-right Quick Command pill (`⌘K`).
  - Expanded `.manage` portal theme in `src/app/manage/manage.css` and `src/components/manage/ui/Input.tsx` covering white-shade surfaces (`#FFFFFF`/`#FCFCFC`/`#F7F7F7`/`#F8F8F7`), emerald active accents (`#16A34A`), custom range sliders, radio options, checkboxes, toggle switches, thin scrollbars, and hairline raisers.
  - Built `OverviewExperience.tsx` featuring a Manifest-style centered greeting hero, interactive `Your checklist` spotlight cycler (`CARD_EASE`), left sticky Scrollspy rail with emerald indicators, collapsible `Needs attention` recessed-header accordion (`MASK_EASE`), `InfoHint` `(i)` icons, Executive Pulse Strip, `4/5` sparkline KPI tiles, Financial Console, Delivery & Stepper Milestones, and Pipeline/Accounts.
- **Enterprise Apple UI Pass (Completed):**
  - Added Apple-style recessed `SegmentedControl` (`src/components/manage/ui/SegmentedControl.tsx`) with pure-white floating active pills and ambient shadow.
  - Upgraded `Card`, `KpiTile`, `Button`, `StatusChip`, and frosted `TopBar` (`bg-white/80 backdrop-blur-xl`) with Apple hairline borders (`border-black/[0.07]`), `#1D1D1F` deep ink, inset specular highlights, and `rounded-[20px]` continuous surfaces.
  - Added Apple Enterprise inset-grouped tabular table headers and aligned columns across `Needs attention` (`OverviewExperience.tsx`), `Receivables Ageing` (`FinancialConsoleCard.tsx`), `Delivery & Milestones` (`DeliveryHealthCard.tsx`), and `Pipeline & Top Accounts` (`PipelineClientsCard.tsx`).
  - Kept the wide 2-pane desktop layout (`RightPanel` hidden by default until toggled in `ManageShellContext.tsx`), GSAP easing + Lenis smooth scrolling, and hidden scrollbars across `.manage`.
- **Reusable UI Component Library & Tab Switch Redesign (Completed):**
  - Removed the floating `Quick Command ⌘K` pill from `ManageShell.tsx`.
  - Updated `SegmentedControl.tsx` (`"underline"` bottom-bar tab switcher as default + compact `"pill"` range variant) and `Tabs.tsx` to an editorial underline active-bar tab style.
  - Extracted Overview patterns into standalone reusable UI primitives under `src/components/manage/ui/`: `Table.tsx` (`EnterpriseTable`, `EnterpriseTableHead`, `EnterpriseTableBody`, `EnterpriseTableRow`, `EnterpriseTableEmpty`), `PrioritySpotlightCard.tsx`, `Card.tsx` (`RecessedCard`, `RecessedCardHeader`, `RecessedCardFooter`, `MetricStrip`, `MetricStripItem`, `SectionHeader`, `SectionRaiser`), `StatusChip.tsx` (`StatusDot`), and `src/components/manage/ui/index.ts`.
  - Refactored `OverviewExperience.tsx`, `FinancialConsoleCard.tsx`, `DeliveryHealthCard.tsx`, and `PipelineClientsCard.tsx` to consume these shared primitives.
- **Layered Rounded Shell Depth & GSAP Transitions (Completed):**
  - Updated `ManageShell.tsx`, `Sidebar.tsx`, `TopBar.tsx`, and `RightPanel.tsx` into floating `rounded-[18px]`/`rounded-[22px]` hardware surfaces over an `#EFEFF2` backdrop with multi-layer shadows, inset specular highlights, and frosted `TopBar` controls.
  - Replaced CSS snap/width transitions with GSAP `PRIME`, `MENU_EASE`, and `MASK_EASE` animations across desktop sidebar collapse/expand, projects tree accordion, mobile drawer open, RightPanel inspector slide, and route transitions.
- **Jeeva-Frontend Reception Navbar Card & GSAP Left Nav Pass (Reverted -> Compact Nav Card):**
  - Removed `.manage-dotgrid` canvas dots from `src/app/manage/manage.css` and `ManageShell.tsx`, restoring solid `#EFEFF2` outer tray and crisp white `rounded-[22px]` elevated app sheet.
  - Reverted `TopBar.tsx` back to the sleek frosted `h-[52px]` integrated header bar (`bg-white/85 backdrop-blur-xl border-b border-black/[0.06]`) without the reception card wrapper, `Find anyone…` box, or header avatar.
  - Updated `Sidebar.tsx` to a smaller compact `214px`/`56px` left rail housing the nav list inside a compact floating white card (`rounded-[14px]`, `h-7` rows, `h-[26px]` tree branches) animated with GSAP `MENU_EASE`, `PRIME`, and `MASK_EASE`, paired with a slim single-row profile footer.
- **GSAP Sliding Dock Tab Switcher & App-Wide Overview Component Unification (Completed):**
  - Redesigned `SegmentedControl.tsx` (`"dock"` default + optional `icon` prop) and `Tabs.tsx` (`TabsList` + `TabsTrigger`) as GSAP `PRIME`-animated floating card dock switchers (`rounded-[11px]` track with a sliding white indicator card).
  - Refactored `InboxWorkspace`, `ProjectsWorkspace`, `ClientsWorkspace`, `WorkflowWorkspace`, `CalendarWorkspace`, `InvoicesList`, `PaymentsWorkspace`, `ExpensesWorkspace`, `FilesWorkspace`, `TemplatesWorkspace`, `ReportsWorkspace`, `SettingsWorkspace`, `ClientDetailView`, `ProjectDetailView`, and `InvoiceDetailView` to consume Overview UI components (`SectionHeader`, `SectionRaiser`, `MetricStrip`, `KpiTile`, `RecessedCard`, `EnterpriseTable`, `SegmentedControl`, `StatusDot`, `StatusChip`, `Button`, `InfoHint`).
- **CRM Vanga Font Migration (Completed):**
  - Switched `--font-manage-sans` in `src/app/manage/layout.tsx` and `src/app/invoice/[token]/page.tsx` from Google `Inter` to self-hosted `Vanga.woff2` (`public/fonts/Vanga.woff2`) via Next.js `next/font/local`.
  - Updated `src/app/manage/manage.css` font stack and form/control `font-family: inherit` so the entire Manage CRM portal and public invoice views render in Vanga while keeping public portfolio pages untouched.
- **White Capsule Switch Tab Style Update (Completed):**
  - Replaced the grey dock container in `SegmentedControl.tsx` (`"capsule"` default) and `Tabs.tsx` (`TabsList` / `TabsTrigger`) with a crisp white hairline capsule (`bg-white border-black/[0.08] rounded-full`) and a GSAP `PRIME`-sliding solid obsidian `#1D1D1F` active pill with white labels and emerald active icons.

- **Hugeicons Icon System Replacement (Completed):**
  - Installed `@hugeicons/react` (`1.1.10`) and `@hugeicons/core-free-icons` (`4.4.0`).
  - Added unified Hugeicons React component barrel at `src/components/manage/ui/Icons.tsx` (re-exported via `src/components/manage/ui/index.ts`) wrapping stroke-rounded `*Icon` data elements via `<HugeiconsIcon />`.
  - Replaced all 38 `lucide-react` icon import sites across `src/components/manage/**`, `src/app/manage/**`, and `src/app/invoice/**` with `@/components/manage/ui/Icons` while keeping public portfolio files untouched.