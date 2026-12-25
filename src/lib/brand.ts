/**
 * Single source of truth for brand identity.
 * Update this file to rename or rebrand the entire platform.
 */
export const BRAND = {
  name: "Slipway",
  slug: "slipway",
  domain: "slipway.dev",
  previewDomain: "slipway.app",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000",
  tagline: "Deploy web apps in seconds. Flat pricing, zero surprise bills.",
  shortPitch:
    "A simpler, predictable cloud deployment platform built for indie developers and fast-moving startups.",
  supportEmail: "pintusservices@gmail.com",
  githubUrl: "https://github.com/slipway-dev/slipway",
  plans: [
    {
      id: "hobby",
      name: "Hobby",
      price: 0,
      cadence: "forever",
      highlight: false,
      description: "Launch side projects, portfolios, and prototypes with zero credit card.",
      limits: {
        projects: 3,
        bandwidthGb: 50,
        buildMinutes: 150,
        seats: 1,
      },
      features: [
        "3 active projects",
        "50 GB edge bandwidth included",
        "150 build minutes / month",
        "Automatic preview URLs & SSL",
        "Instant one-click rollbacks",
        "CLI & Git deployments",
      ],
      cta: "Start free",
    },
    {
      id: "indie",
      name: "Indie",
      price: 9,
      cadence: "per month",
      highlight: true,
      description: "Everything a solo founder needs to ship production apps without billing anxiety.",
      limits: {
        projects: 25,
        bandwidthGb: 500,
        buildMinutes: 1000,
        seats: 1,
      },
      features: [
        "25 active projects",
        "500 GB bandwidth (hard cap option)",
        "1,000 build minutes / month",
        "Custom domains & wildcard SSL",
        "Encrypted environment variables",
        "Zero surprise overage charges",
      ],
      cta: "Launch Indie",
    },
    {
      id: "team",
      name: "Team",
      price: 29,
      cadence: "per month flat",
      highlight: false,
      description: "Flat workspace pricing for small teams — stop paying $20 per seat every month.",
      limits: {
        projects: 100,
        bandwidthGb: 2000,
        buildMinutes: 4000,
        seats: 10,
      },
      features: [
        "Up to 10 team seats included",
        "100 active projects",
        "2 TB bandwidth included",
        "4,000 build minutes / month",
        "Protected preview branches",
        "Audit logs & API access tokens",
      ],
      cta: "Start Team",
    },
  ],
} as const;

export type PlanId = (typeof BRAND.plans)[number]["id"];

export function getPlan(planId: string) {
  return BRAND.plans.find((p) => p.id === planId) ?? BRAND.plans[0];
}
