# Pure Shade Blinds

A made-to-measure blinds and shutters website where customers build a shortlist and book a free in-home measure-and-quote appointment.

## Tech Stack

- **Monorepo:** pnpm workspaces, Node.js 20+, TypeScript 5.9
- **Deployment:** Cloudflare Workers serves the React app and `/api/*`
- **Data:** Cloudflare D1 (managed SQLite), with a checked-in migration and seeded catalogue
- **Validation:** Zod, `drizzle-zod`
- **API Codegen:** Orval (from OpenAPI spec)
- **Frontend:** React + Vite, Zustand (quote shortlist in `localStorage`), Tailwind CSS v4 + shadcn/ui (Radix UI)

---

## Quick Start

### Local mirror preview

From the repository root, start the local mirror with:

```bash
pnpm install
pnpm --filter @workspace/web dev:local
```

Open `http://127.0.0.1:5173/` for the website or `http://127.0.0.1:5173/admin` for admin. Sign in with the local-only username `admin` and password `7291` (or set `LOCAL_ADMIN_PASSWORD` before starting). This command includes the local preview API; **do not start `dev:api` for the mirror**. The preview listens on loopback and never connects to the production database for writes.

In the preview admin panel, choose **Refresh live public content** to copy products, gallery, and site settings. To copy private consultations, sign in to the live admin site, open **Consultations**, download `consultations.csv`, and import it in the local preview. The export includes private customer details and notes, so keep the file on your own computer. Local changes are stored in ignored `.local/preview-data.json`; refreshing or importing replaces the respective local copy. These actions are manual and do not poll Cloudflare.

For on-page editing, sign in at the admin hostname (or the local preview), choose **Open website to edit on the page**, then select **Edit this page**. Pencil buttons edit headings, page copy, product text, and gallery captions in place. Save updates the same records used by the existing admin editors. Product photos, gallery media, and the remaining settings stay available in the admin portal.

### Prerequisites

- **Node.js:** v20 or higher
- **pnpm:** `npm install -g pnpm`

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` for the Worker development environment. The local mirror command above uses its own loopback-only sign-in.

```bash
cp .env.example .env
```

### 3. Provision D1 & Configure Secrets

```bash
# Provision D1 Database
pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 login
pnpm --filter @workspace/api-server db:create

# Copy the returned database_id into apps/api/wrangler.jsonc, then run:
pnpm --filter @workspace/api-server db:migrate

# Set Cloudflare Secrets
pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 secret put CF_ACCESS_AUD
pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 secret put TURNSTILE_SECRET
pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 secret put RESEND_API_KEY
pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 secret put RESEND_FROM
pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 secret put BOOKING_NOTIFICATION_EMAIL
```

### 4. Run the Worker API and frontend locally

Open two terminal sessions (e.g. in IntelliJ or VS Code):

```bash
# Terminal 1 — Cloudflare Worker API (http://localhost:8787)
pnpm dev:api

# Terminal 2 — Web Frontend (http://localhost:5173)
pnpm dev:web
```

This is the separate Worker development setup. It uses a local D1 database and requires the Worker environment configured above. To apply migrations to that **local** database, run `pnpm --filter @workspace/api-server db:migrate:local`. The `db:migrate` script targets the production D1 database.

- **Storefront:** [http://localhost:5173](http://localhost:5173)
- **Admin Portal:** [http://localhost:5173/admin](http://localhost:5173/admin)

> **PowerShell Tip:** To start both servers in one command:
> ```powershell
> Start-Process -FilePath "pnpm.cmd" -ArgumentList "dev:api" -WorkingDirectory (Get-Location); pnpm dev:web
> ```

---

## Project Layout

```text
apps/
  api/             Cloudflare Worker API and D1 migrations
  web/             React + Vite storefront
packages/
  api-spec/        OpenAPI source of truth for routes and types
  api-client/      Generated React Query hooks
  api-contract/    Generated Zod schemas
  data/            Legacy local development data (not used in production)
tools/
  scripts/         Developer setup and seed utilities
  mockup/          Component preview utility
assets/
  source/          Original image assets
data/
  store.json       Automatically-created local catalogue and quote data
database/
  legacy/          Previous SQL seed material, kept only for reference
```

---

## Key Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev:api` | Start the Cloudflare Worker locally |
| `pnpm dev:web` | Start the Vite frontend development server |
| `pnpm --filter @workspace/web dev:local` | Start the standalone local mirror, including its preview API |
| `pnpm --filter @workspace/api-server db:migrate:local` | Apply D1 migrations locally |
| `pnpm --filter @workspace/api-server db:migrate` | Apply D1 migrations to production |
| `pnpm deploy` | Build and deploy the Worker plus static site |
| `pnpm typecheck` | Run full TypeScript type checking |
| `pnpm build` | Typecheck and build all packages |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks and types from OpenAPI spec |

---

## Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `CF_ACCESS_AUD` | **Yes** | Audience of the Cloudflare Access application protecting admin |
| `CF_ACCESS_TEAM_DOMAIN` | **Yes** | Cloudflare Access team domain, configured in Wrangler |
| `TURNSTILE_SECRET` | **Yes** | Server verification of booking security tokens |
| `RESEND_API_KEY`, `RESEND_FROM`, `BOOKING_NOTIFICATION_EMAIL` | **Yes** | Business booking email delivery |

---

## Architecture Notes

- **No Price Display:** By design (Hillarys-style "free home quote" model), prices are never displayed across the app.
- **Client-Side Shortlist:** Managed via Zustand with `localStorage` persistence; no server-side cart state required.
- **Admin Authentication:** Single shared password, authenticated via `POST /admin/login`, issuing short-lived JWT tokens.
- **Quote Requests:** Generated server-side only upon checkout/booking submission.

## Release and recovery

Before deployment, run `pnpm build`, `pnpm --filter @workspace/api-server exec tsx --test tests/worker.test.ts`, and `python apps/api/tests/migrations_test.py`.

Apply D1 migrations before deploying the matching Worker. Migration 0011 records previous client notes and up to 50 website settings revisions. These can be reviewed in admin, and website settings can be restored. Consultation deletion also removes its note history.

Migration 0010 queues a notification atomically for each new booking; existing consultations are not emailed again. The scheduled Worker checks every five minutes, leases each job, and retries up to eight times. Admin displays the latest 100 delivery statuses. Confirm all email secrets and the verified sender before release. Local mirror mode never sends notification emails.

Before a production migration, export D1 using `pnpm --filter @workspace/api-server exec pnpm dlx wrangler@4.172.1 d1 export aldergate --remote --output ../../.local/pre-release.sql`. Keep this private backup outside Git and restrict access. Practise restoration to a separate test database; do not overwrite production to test recovery. Retain a copy of gallery objects alongside database backups. A code rollback must remain compatible with the installed schema.

After deployment, check public pages, Access sign-in, anonymous rejection of private API routes, and the notification-status panel. Only submit an actual production test booking when its email and customer-data effects are intended. Monitor failed jobs and Worker errors.

The deployed API entry point is `apps/api/src/worker.ts`. The Express application in `apps/api/src/app.ts` is legacy and is not deployed by Wrangler.

Outstanding business decisions: privacy contact, lawful basis, retention criteria, opening days, minimum booking notice, maximum booking horizon, guarantees, and confirmed service boundaries. Publish these only after confirmation.

## Audit handover: 10 December 2026

Implemented: queued email delivery with bounded retries and admin status; server booking date and postcode checks; bounded JSON bodies; private API no-store headers and cross-origin write rejection; consultation pagination/search; calendar date filters; assigned follow-ups and overdue dashboard; protected and recoverable note drafts; concurrent-note edit checks; note history; website-settings revisions/restoration; larger window controls; nonblocking minimised cards; zoom and reduced-motion improvements; compact coverage disclosure; consultation FAQ; page-specific initial HTML metadata and 404 responses; automated Worker/database checks and CI.

Release prerequisite: authenticate Wrangler on this computer, verify the production migration list, export a private backup, apply migrations 0009 through 0012 as needed, and then deploy. Production state and real notification delivery have not been verified in this session. The local mirror does not send emails.

Remaining work requiring business/account evidence: confirm privacy identity/contact, lawful basis and retention; booking opening days, notice and horizon; exact travel boundary; real reviews, photos and guarantees; Cloudflare rate-limit settings and usage monitoring; Search Console; production recovery exercise and gallery backup policy.

Further product work from the audit: richer product comparisons, image variants based on measured loading results, and splitting the remaining legacy/Worker modules. These are not included in the current release. No claim of complete accessibility certification or a full penetration test is made.
