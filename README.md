# Slipway — Predictable Cloud Deployment Platform (MVP)

**Slipway** is a simpler, flat-priced alternative to Vercel for indie developers and startups. This repository contains the working MVP platform:

- **Marketing site (`/`)**: Positioning, interactive cost estimator comparing flat pricing vs. per-seat/overage cloud bills, transparent pricing tiers, and SQLite-backed waitlist.
- **Authentication (`/login`, `/signup`)**: Salted `scrypt` password hashing, HTTP-only session cookies, personal API tokens (`swp_...`), and a one-click **Demo Workspace**.
- **Dashboard (`/dashboard`)**: Project overview, usage strip, live status polling, and search.
- **Real Local Deploy Engine (`/dashboard/new`, `/api/projects/[id]/deploy`)**:
  - **Starter Templates** (offline instant deploys)
  - **Git Repository Import** (`git clone --depth 1`, auto-detects Next.js / Vite / Astro / React / Static, runs install & build with encrypted env vars)
  - **Static File Upload** (browser upload or CLI)
- **Live Hosting & Immutable Previews**:
  - Production URLs served at `/sites/<slug>`
  - Immutable preview URLs served at `/p/<deploymentId>`
  - **Instant one-click rollback / promote** to any previous `ready` deployment
- **Encrypted Environment Variables**: AES-256-GCM at rest, scoped to `all`, `production`, or `preview`.
- **Zero-Dependency CLI (`bin/slipway.mjs`)**: List projects, upload/deploy folders, and view logs.

> To rename the brand, edit [`src/lib/brand.ts`](src/lib/brand.ts) — all copy, pricing, and limits flow from that single file.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`:
- View the landing page and live seeded demo site at `/sites/acme-launch`.
- Open `/dashboard` and click **Launch Demo Workspace** (or sign up for your own account).
- Create a new project from a template, Git URL, or local static files.

## CLI Usage

1. Generate a personal API token in `/dashboard/settings`.
2. Deploy any static folder from your terminal:

```bash
export SLIPWAY_TOKEN=swp_your_token_here
node ./bin/slipway.mjs projects
node ./bin/slipway.mjs deploy ./dist --project acme-launch
node ./bin/slipway.mjs deploy ./dist --project acme-launch --env preview
node ./bin/slipway.mjs logs dep_xxxxxxxx
```

## Architecture

| Layer | Choice |
| --- | --- |
| Frontend & API | Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 |
| Database | Built-in `node:sqlite` (`DatabaseSync`, WAL mode) at `.slipway/slipway.db` |
| Secrets | AES-256-GCM encrypted in SQLite using `.slipway/secret.key` (or `SLIPWAY_SECRET`) |
| Artifacts | Stored on disk in `.slipway/deployments/<deploymentId>` |
| Serving | Safe path-checked route handlers at `/sites/[slug]` and `/p/[deploymentId]` |

## Security Note (MVP)

Local Git builds run directly in a child process on the host with timeouts and filtered environment variables. Static file serving enforces strict `path.resolve` prefix checks against path traversal. Before opening this up to untrusted public users, isolate the build worker using ephemeral Docker containers or Firecracker microVMs (see [`BUSINESS_PLAN.md`](BUSINESS_PLAN.md)).
