export interface StarterTemplate {
  id: string;
  name: string;
  framework: "static";
  description: string;
  badge: string;
  files: (projectName: string, slug: string) => Record<string, string>;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: "saas-landing",
    name: "SaaS Launch Page",
    framework: "static",
    description: "Crisp dark-mode product launch page with hero, feature grid, and waitlist form.",
    badge: "Popular",
    files: (projectName, slug) => ({
      "index.html": `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(projectName)} — Ship faster</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="nav">
    <div class="brand">${escapeHtml(projectName)}</div>
    <nav>
      <a href="#features">Features</a>
      <a href="#pricing">Pricing</a>
      <a href="#waitlist" class="btn-sm">Get Early Access</a>
    </nav>
  </header>
  <main>
    <section class="hero">
      <span class="pill">Deployed live on Slipway · /sites/${escapeHtml(slug)}</span>
      <h1>Build products users love, without cloud bloat.</h1>
      <p>${escapeHtml(projectName)} is live with instant preview URLs, predictable flat pricing, and zero-config SSL.</p>
      <form id="waitlist" class="waitlist">
        <input type="email" id="email" placeholder="you@company.com" required />
        <button type="submit">Join waitlist</button>
      </form>
      <p id="msg" class="msg"></p>
    </section>
    <section id="features" class="grid">
      <article class="card"><h3>Fast edge delivery</h3><p>Static assets served with clean caching headers worldwide.</p></article>
      <article class="card"><h3>Predictable pricing</h3><p>Flat monthly tiers with optional hard spending caps.</p></article>
      <article class="card"><h3>Instant rollbacks</h3><p>Promote any previous green deployment in one click.</p></article>
    </section>
    <section id="pricing" class="pricing">
      <h2>Simple pricing</h2>
      <div class="grid two">
        <article class="card"><h3>Starter</h3><div class="price">$0<span>/mo</span></div><p>Everything to validate and launch your MVP.</p></article>
        <article class="card featured"><h3>Pro</h3><div class="price">$19<span>/mo</span></div><p>Custom domains, analytics, and team access.</p></article>
      </div>
    </section>
  </main>
  <footer>Built &amp; deployed with Slipway · ${new Date().getFullYear()}</footer>
  <script src="app.js"></script>
</body>
</html>`,
      "styles.css": `*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,-apple-system,sans-serif;background:#09090b;color:#f4f4f5;line-height:1.6}
.nav{max-width:1040px;margin:0 auto;padding:20px 24px;display:flex;justify-content:space-between;align-items:center}
.brand{font-weight:700;letter-spacing:-.02em;font-size:1.1rem}
nav a{color:#a1a1aa;text-decoration:none;margin-left:20px;font-size:.92rem}nav a:hover{color:#fff}
.btn-sm{background:#fff;color:#09090b!important;padding:8px 14px;border-radius:8px;font-weight:600}
main{max-width:1040px;margin:0 auto;padding:48px 24px 80px}
.hero{text-align:center;padding:56px 0 64px}.pill{display:inline-block;padding:6px 14px;border-radius:999px;background:#18181b;border:1px solid #27272a;color:#34d399;font-size:.82rem;margin-bottom:20px;font-family:ui-monospace,monospace}
h1{font-size:clamp(2.2rem,5vw,3.6rem);line-height:1.08;letter-spacing:-.03em;margin:0 auto 18px;max-width:16ch}
.hero p{color:#a1a1aa;max-width:56ch;margin:0 auto 28px;font-size:1.1rem}
.waitlist{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
input{padding:12px 16px;border-radius:10px;border:1px solid #27272a;background:#18181b;color:#fff;min-width:260px;font-size:.95rem}
button{padding:12px 20px;border-radius:10px;border:0;background:#10b981;color:#052e16;font-weight:700;cursor:pointer;font-size:.95rem}
button:hover{background:#34d399}.msg{color:#34d399;font-size:.9rem;min-height:1.4em;margin-top:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;margin-top:24px}
.card{background:#111114;border:1px solid #27272a;border-radius:14px;padding:24px}
.card.featured{border-color:#10b981}.card h3{margin:0 0 8px}.card p{color:#a1a1aa;margin:0;font-size:.95rem}
.pricing{margin-top:72px;text-align:center}.price{font-size:2.4rem;font-weight:700;margin:8px 0}.price span{font-size:1rem;color:#a1a1aa;font-weight:400}
footer{text-align:center;color:#71717a;font-size:.85rem;padding:32px 24px;border-top:1px solid #18181b}`,
      "app.js": `document.getElementById('waitlist')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  document.getElementById('msg').textContent = 'Added ' + email + ' to the demo waitlist!';
  e.target.reset();
});`,
    }),
  },
  {
    id: "dev-portfolio",
    name: "Developer Portfolio",
    framework: "static",
    description: "Minimal typographic portfolio showcasing projects, writing, and contact links.",
    badge: "Minimal",
    files: (projectName) => ({
      "index.html": `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(projectName)} — Portfolio</title>
  <style>
    body{margin:0;background:#fafafa;color:#111;font-family:Inter,system-ui,sans-serif;line-height:1.65}
    .wrap{max-width:700px;margin:0 auto;padding:72px 24px}
    h1{font-size:2.2rem;letter-spacing:-.03em;margin:0 0 12px}
    .sub{color:#52525b;font-size:1.05rem;margin-bottom:40px}
    h2{font-size:.8rem;text-transform:uppercase;letter-spacing:.12em;color:#71717a;margin:40px 0 16px}
    .item{padding:16px 0;border-bottom:1px solid #e4e4e7;display:flex;justify-content:space-between;gap:16px}
    .item strong{display:block}.item span{color:#52525b;font-size:.92rem}
    .tag{font-family:ui-monospace,monospace;font-size:.78rem;color:#71717a;white-space:nowrap}
    footer{margin-top:56px;color:#71717a;font-size:.85rem}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>${escapeHtml(projectName)}</h1>
    <p class="sub">Independent engineer building sharp web tools, APIs, and developer products. Hosted on Slipway.</p>
    <h2>Selected Projects</h2>
    <div class="item"><div><strong>Pulse API</strong><span>Zero-dependency webhook debugger and replay proxy.</span></div><div class="tag">2026</div></div>
    <div class="item"><div><strong>Draftnote</strong><span>Local-first markdown notebook with instant sync.</span></div><div class="tag">2026</div></div>
    <div class="item"><div><strong>EdgeKit</strong><span>Tiny utilities for fast serverless deployments.</span></div><div class="tag">2025</div></div>
    <footer>Deployed automatically in under a second via Slipway.</footer>
  </div>
</body>
</html>`,
    }),
  },
  {
    id: "status-page",
    name: "Service Status Page",
    framework: "static",
    description: "Clean operational status dashboard for SaaS APIs, regions, and uptime.",
    badge: "Ops",
    files: (projectName) => ({
      "index.html": `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(projectName)} — System Status</title>
  <style>
    body{margin:0;background:#0b0f14;color:#e6edf3;font-family:Inter,system-ui,sans-serif}
    .wrap{max-width:760px;margin:0 auto;padding:56px 24px}
    .banner{background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.35);color:#6ee7b7;padding:18px 22px;border-radius:12px;font-weight:600;margin:24px 0 32px}
    .svc{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;background:#111722;border:1px solid #1f2937;border-radius:10px;margin-bottom:10px}
    .ok{color:#34d399;font-size:.88rem;font-family:ui-monospace,monospace}
    .bars{display:flex;gap:3px;margin-top:8px}.b{flex:1;height:20px;background:#10b981;border-radius:3px;opacity:.85}.b.w{background:#f59e0b}
    .card{background:#111722;border:1px solid #1f2937;border-radius:12px;padding:18px 20px;margin-top:24px}
    small{color:#8b949e}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>${escapeHtml(projectName)} Status</h1>
    <small>Live uptime snapshot · Hosted on Slipway</small>
    <div class="banner">All systems operational — 99.98% uptime (30 days)</div>
    <div class="svc"><div><strong>Core API</strong><br><small>us-east · eu-west</small></div><div class="ok">● Operational</div></div>
    <div class="svc"><div><strong>Build Pipeline</strong><br><small>Average build: 4.2s</small></div><div class="ok">● Operational</div></div>
    <div class="svc"><div><strong>Edge CDN &amp; SSL</strong><br><small>Automatic TLS active</small></div><div class="ok">● Operational</div></div>
    <div class="svc"><div><strong>Webhooks &amp; Logs</strong><br><small>Latency: 48ms p95</small></div><div class="ok">● Operational</div></div>
    <div class="card">
      <strong>30-day uptime</strong>
      <div class="bars">${Array.from({ length: 30 }, (_, i) => `<div class="b${i === 19 ? " w" : ""}" title="Day ${i + 1}"></div>`).join("")}</div>
    </div>
  </div>
</body>
</html>`,
    }),
  },
  {
    id: "docs-site",
    name: "Minimal Docs Site",
    framework: "static",
    description: "Fast documentation starter with sidebar navigation and code blocks.",
    badge: "Docs",
    files: (projectName) => ({
      "index.html": `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(projectName)} Docs</title>
  <style>
    *{box-sizing:border-box}body{margin:0;display:flex;min-height:100vh;background:#09090b;color:#f4f4f5;font-family:Inter,system-ui,sans-serif}
    aside{width:240px;border-right:1px solid #27272a;padding:28px 20px;flex-shrink:0}
    aside strong{display:block;margin-bottom:20px;font-size:1.05rem}
    aside a{display:block;color:#a1a1aa;text-decoration:none;padding:6px 0;font-size:.9rem}aside a:hover{color:#fff}
    main{padding:48px 56px;max-width:780px}
    pre{background:#18181b;border:1px solid #27272a;padding:16px;border-radius:10px;overflow:auto;color:#6ee7b7;font-size:.88rem}
    p{color:#a1a1aa;line-height:1.65}
    @media(max-width:700px){body{flex-direction:column}aside{width:100%;border-right:0;border-bottom:1px solid #27272a}main{padding:28px 20px}}
  </style>
</head>
<body>
  <aside>
    <strong>${escapeHtml(projectName)}</strong>
    <a href="#start">Quickstart</a>
    <a href="#deploy">Deploying</a>
    <a href="#env">Environment vars</a>
  </aside>
  <main>
    <h1 id="start">Quickstart</h1>
    <p>Welcome to the ${escapeHtml(projectName)} documentation. This site is statically generated and deployed on Slipway.</p>
    <h2 id="deploy">Deploy in one command</h2>
    <pre>npx github:pintusservices-tech/slipway deploy ./dist --project my-app</pre>
    <h2 id="env">Environment variables</h2>
    <p>Store encrypted secrets in your project dashboard and scope them to Production or Preview environments.</p>
  </main>
</body>
</html>`,
    }),
  },
];

export function getTemplate(id: string): StarterTemplate | undefined {
  return STARTER_TEMPLATES.find((t) => t.id === id);
}
