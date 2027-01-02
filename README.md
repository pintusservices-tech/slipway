<div align="center">
  <img src="./brand-assets/slipway-logo.png" alt="Slipway Logo" width="88" height="88" />
  <h1>Slipway</h1>
  <p><strong>Flat-priced web app hosting with hard spending caps — zero $20/seat taxes, zero surprise cloud bills.</strong></p>

  <p>
    <a href="https://slipway.slipway-cloud.workers.dev"><img src="https://img.shields.io/badge/Landing-Live-10b981?style=for-the-badge" alt="Live Landing" /></a>
    <a href="https://slipway-dashboard.slipway-cloud.workers.dev"><img src="https://img.shields.io/badge/Dashboard-Live%20EU-0f172a?style=for-the-badge" alt="Live Dashboard" /></a>
    <a href="https://www.producthunt.com/products/slipway?launch=slipway"><img src="https://img.shields.io/badge/Product%20Hunt-Slipway-da552f?style=for-the-badge" alt="Product Hunt" /></a>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge" alt="MIT License" />
  </p>

  <p>
    <a href="https://slipway-dashboard.slipway-cloud.workers.dev/login"><strong>Open Live Dashboard</strong></a> ·
    <a href="https://slipway.slipway-cloud.workers.dev/#calculator">Cost Calculator</a> ·
    <a href="https://slipway.slipway-cloud.workers.dev/subscribe">Pricing (Code <code>FOUNDER50</code>)</a> ·
    <a href="https://slipway.slipway-cloud.workers.dev/es">Español</a>
  </p>
</div>

---

<p align="center">
  <img src="./brand-assets/ph-slide-pricing.jpg" alt="Slipway Flat Monthly Pricing vs Per-Seat Cloud" width="100%" />
</p>

<p align="center">
  <img src="./brand-assets/ph-slide-features.jpg" alt="Slipway CLI and Features" width="100%" />
</p>

## Why Slipway?

Small teams and web agencies love the 30-second deploy UX of modern frontend hosts — preview URLs, Git pushes, and instant rollbacks — but hate paying **$20/seat/month** plus unpredictable egress overages.

**Slipway** keeps the clean deployment workflow with **flat monthly pricing and hard spending caps**:

| Plan | Price | Included |
| :--- | :--- | :--- |
| **Hobby** | **$0** / forever | 3 active projects · 50 GB bandwidth · Preview URLs & 1-click rollbacks |
| **Indie** | **$9** / mo | 25 active projects · 500 GB bandwidth (hard cap) · Encrypted env vars |
| **Team Flat** | **$29** / mo flat | **Up to 10 seats included** · 100 active projects · 2 TB bandwidth · API tokens |

> **Founding Offer:** Use code **`FOUNDER50`** at [checkout](https://slipway.slipway-cloud.workers.dev/subscribe) for **50% off your first 3 months**.

---

## Core Features

- **Instant Previews & 1-Click Rollbacks** — Every deployment is immutable (`/p/:deploymentId` & `/sites/:slug`). Roll back production to any previous green build immediately.
- **AES-256-GCM Encrypted Env Vars** — Secrets are encrypted at rest with per-deployment scoping (`Production`, `Preview`, or `All`).
- **Zero-Dependency CLI (`bin/slipway.mjs`)** — Deploy directly from your terminal or CI/CD pipeline using scoped Personal Access Tokens.
- **Built-In SQLite (`node:sqlite`)** — Runs on Node 22 with WAL mode and zero external database boilerplate.
- **Production Stripe Integration** — Live Checkout links, Customer Self-Service Portal, and HMAC-SHA256 verified `/api/billing/webhook`.
- **Bilingual (EN + ES)** — Full English and Spanish landing, waitlist, cost calculator, and subscription flows.

---

## Quick Start (Local Development)

Requires **Node.js 22+** (for built-in `node:sqlite`).

```bash
git clone https://github.com/pintusservices-tech/slipway.git
cd slipway
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or click **Enter Demo** on `/login` for instant seeded projects).

### Deploy with the CLI

```bash
node bin/slipway.mjs deploy ./dist --project my-app --url https://slipway-dashboard.slipway-cloud.workers.dev
```

---

## Self-Hosting (Docker or Fly.io)

### Option 1: Docker Compose (VPS / Hetzner / Local)
```bash
cp .env.example .env
docker compose up -d --build
```

### Option 2: Fly.io (1 Command, Persistent `/data` Volume)
```bash
fly launch --no-deploy --copy-config --region fra
fly deploy
```

See [DEPLOY_DASHBOARD.md](./DEPLOY_DASHBOARD.md) for Stripe webhook setup and environment variables.

---

## Tech Stack

- **App & Dashboard:** Next.js 16 (App Router + Turbopack + Standalone), React 19, TypeScript, Tailwind CSS v4
- **Storage:** Node 22 built-in `node:sqlite` (WAL mode) + persistent `/data` volume
- **Edge Landing & Waitlist:** Cloudflare Workers + D1 (`cloudflare-worker/worker.js`)
- **Billing:** Stripe Subscriptions + Customer Portal + HMAC-SHA256 Webhooks

---

## Connect

- **Founder:** [Isaac Pintu](https://www.producthunt.com/@isaacpintu) · [X (@Isaac_Pintu)](https://x.com/Isaac_Pintu) · [DEV.to](https://dev.to/isaacpintu) · [LinkedIn](https://www.linkedin.com/in/isaac-pintu/)
- **Support / Migrations:** `pintusservices@gmail.com`

Released under the [MIT License](./LICENSE).
