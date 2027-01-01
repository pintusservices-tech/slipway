/**
 * Slipway Public Landing Site & Waitlist — Bilingual (EN + ES)
 * Cloudflare Workers + D1
 * Public URL: https://slipway.slipway-cloud.workers.dev (EN) | /es (ES)
 */

const PUBLIC_URL = "https://slipway.slipway-cloud.workers.dev";
const DASHBOARD_URL = "https://slipway-dashboard.fly.dev/login?demo=1";
const SIGNUP_URL = "https://slipway-dashboard.fly.dev/signup";
const SHOWCASE_IMG = "https://raw.githubusercontent.com/pintusservices-tech/slipway/main/brand-assets/ph-slide-features.jpg";
const SUPPORT_EMAIL = "pintusservices@gmail.com";
const CUSTOMER_PORTAL_URL = "https://billing.stripe.com/p/login/4gM5kvcC47Nc5TM5iK0Ny00";
const BASE_WAITLIST_DISPLAY = 142;

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS, ...extraHeaders },
  });
}

function html(body, status = 200) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60", ...SECURITY_HEADERS },
  });
}

function renderStyles() {
  return `
    :root { --bg:#09090b; --surface:#111114; --border:#27272a; --text:#fafafa; --muted:#a1a1aa; --accent:#10b981; }
    * { box-sizing:border-box; } html { scroll-behavior:smooth; color-scheme:dark; }
    body { margin:0; font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.6; -webkit-font-smoothing:antialiased; }
    a { color:inherit; text-decoration:none; }
    .mono { font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace; }
    .grid-bg { background-image:linear-gradient(to right,rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.03) 1px,transparent 1px); background-size:48px 48px; }
    .container { max-width:1120px; margin:0 auto; padding:0 24px; }
    header { position:sticky; top:0; z-index:40; border-bottom:1px solid rgba(39,39,42,.75); background:rgba(9,9,11,.88); backdrop-filter:blur(12px); }
    .nav { display:flex; align-items:center; justify-content:space-between; padding:16px 0; gap:16px; }
    .brand { display:inline-flex; align-items:center; gap:10px; font-weight:600; font-size:1.1rem; letter-spacing:-.02em; }
    .logo { display:inline-flex; align-items:center; justify-content:center; width:32px; height:32px; border-radius:8px; background:var(--accent); color:#09090b; }
    nav.links { display:flex; align-items:center; gap:22px; font-size:.9rem; color:var(--muted); }
    nav.links a:hover { color:#fff; }
    .lang-pill { border:1px solid #3f3f46; border-radius:6px; padding:2px 8px; font-size:.75rem; color:#d4d4d8; }
    .btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:10px 18px; border-radius:10px; font-size:.9rem; font-weight:600; border:1px solid transparent; cursor:pointer; transition:.15s ease; }
    .btn-primary { background:var(--accent); color:#052e16; } .btn-primary:hover { background:#34d399; }
    .btn-white { background:#fff; color:#09090b; padding:8px 14px; font-size:.86rem; } .btn-white:hover { background:#e4e4e7; }
    .btn-ghost { border-color:#3f3f46; background:#18181b; color:#e4e4e7; } .btn-ghost:hover { background:#27272a; color:#fff; }
    .hero { text-align:center; padding:84px 0 92px; border-bottom:1px solid rgba(39,39,42,.75); position:relative; }
    .hero::before { content:""; position:absolute; inset:0 0 auto 0; height:280px; background:linear-gradient(to bottom,rgba(16,185,129,.12),transparent); pointer-events:none; }
    .pill { display:inline-flex; align-items:center; gap:8px; padding:5px 14px; border-radius:999px; border:1px solid rgba(16,185,129,.35); background:rgba(16,185,129,.1); color:#6ee7b7; font-size:.78rem; font-weight:500; margin-bottom:24px; }
    .dot { width:7px; height:7px; border-radius:999px; background:#34d399; }
    h1 { font-size:clamp(2.3rem,5.5vw,3.9rem); line-height:1.08; letter-spacing:-.035em; margin:0 auto; max-width:18ch; font-weight:600; }
    h1 span { color:#a1a1aa; }
    .lead { max-width:600px; margin:22px auto 0; color:var(--muted); font-size:1.08rem; }
    .actions { display:flex; flex-wrap:wrap; gap:12px; justify-content:center; margin-top:34px; }
    .terminal { max-width:740px; margin:52px auto 0; border:1px solid var(--border); border-radius:16px; background:#0d0d10; text-align:left; overflow:hidden; box-shadow:0 24px 80px rgba(0,0,0,.55); }
    .term-bar { display:flex; justify-content:space-between; align-items:center; padding:10px 16px; border-bottom:1px solid var(--border); background:rgba(24,24,27,.6); font-size:.75rem; color:#71717a; }
    .term-dots { display:flex; gap:6px; } .term-dots i { display:block; width:10px; height:10px; border-radius:999px; background:#3f3f46; }
    .term-body { margin:0; padding:20px 22px; font-size:.86rem; line-height:1.7; overflow-x:auto; color:#d4d4d8; }
    section.band { padding:78px 0; border-bottom:1px solid rgba(39,39,42,.75); }
    .eyebrow { font-size:.75rem; text-transform:uppercase; letter-spacing:.12em; color:#34d399; margin:0; }
    h2 { font-size:clamp(1.75rem,3.6vw,2.5rem); letter-spacing:-.03em; margin:10px 0 0; font-weight:600; }
    .sub { color:var(--muted); margin:12px 0 0; max-width:60ch; }
    .grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:18px; margin-top:36px; }
    .card { background:var(--surface); border:1px solid var(--border); border-radius:16px; padding:24px; }
    .card h3 { margin:12px 0 8px; font-size:1.05rem; } .card p { margin:0; font-size:.92rem; color:var(--muted); }
    .card.pop { border-color:rgba(16,185,129,.65); background:linear-gradient(to bottom,rgba(16,185,129,.08),var(--surface)); position:relative; }
    .badge { position:absolute; top:-12px; left:22px; background:var(--accent); color:#052e16; font-size:.72rem; font-weight:700; padding:3px 10px; border-radius:999px; }
    .price { font-size:2.5rem; font-weight:700; margin:18px 0 14px; letter-spacing:-.03em; } .price small { font-size:.9rem; font-weight:400; color:#71717a; }
    ul.checks { list-style:none; padding:0; margin:0 0 24px; display:grid; gap:10px; font-size:.9rem; color:#d4d4d8; }
    ul.checks li::before { content:"✓"; color:#34d399; font-weight:700; margin-right:10px; }
    .calc-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:28px; margin-top:26px; align-items:center; }
    .range-label { display:flex; justify-content:space-between; font-size:.9rem; margin-bottom:8px; }
    input[type=range] { width:100%; accent-color:#10b981; cursor:pointer; }
    .stat-pair { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
    .stat { border:1px solid var(--border); background:#18181b80; border-radius:14px; padding:18px; }
    .stat.good { border-color:rgba(16,185,129,.45); background:rgba(16,185,129,.06); } .stat .num { font-size:2rem; font-weight:700; margin-top:8px; }
    .cta-box { border:1px solid var(--border); border-radius:24px; background:linear-gradient(to bottom,rgba(24,24,27,.8),#0d0d10); padding:56px 24px; text-align:center; }
    .wl-form { max-width:580px; margin:28px auto 0; display:flex; flex-wrap:wrap; gap:10px; justify-content:center; }
    .wl-form input, .wl-form select { padding:12px 15px; border-radius:10px; border:1px solid var(--border); background:#18181b; color:#fff; font-size:.92rem; outline:none; }
    .wl-form input:focus, .wl-form select:focus { border-color:var(--accent); }
    .wl-form input[type=email] { flex:1 1 240px; }
    .wl-msg { margin-top:12px; font-size:.86rem; min-height:20px; color:#71717a; }
    .wl-msg.ok { color:#34d399; } .wl-msg.err { color:#fb7185; }
    footer { padding:34px 0; color:#71717a; font-size:.86rem; }
    .foot { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; } .foot a:hover { color:#e4e4e7; }
    @media(max-width:720px){ nav.links{display:none;} .hero{padding:64px 0;} .stat-pair{grid-template-columns:1fr;} }
  `;
}

function logoSvg(size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l16-8"/><path d="M7 20l13-6.5"/><path d="M4 12l9-4.5"/></svg>`;
}

const COPY = {
  en: {
    lang: "en",
    switchHref: "/es",
    switchLabel: "ES",
    homeHref: "/",
    wlHref: "/waitlist",
    title: "Slipway — Deploy web apps fast. Flat pricing, zero surprise bills.",
    desc: "A simpler, predictable cloud deployment platform built for indie developers and fast-moving startups.",
    nav: { features: "Features", calc: "Compare Cost", pricing: "Pricing", wl: "Free Migration", dash: "Live Demo", cta: "Deploy Free →" },
    pill: "Live Now — Deploy Free in 30 Seconds · Hard Spending Caps",
    h1a: "Deploy web apps fast.",
    h1b: "Never fear a surprise cloud bill.",
    lead: "Slipway gives indie developers, startups, and agencies the instant Git-to-live workflow you love — with flat monthly pricing, hard spending caps, encrypted env vars, and one-click rollbacks.",
    heroSignup: "Deploy Free Now →",
    heroCta1: "Try Live Demo (No Signup)",
    heroCta2: "Estimate Savings",
    heroFormPlaceholder: "Work email for free 1-site migration + FOUNDER50 (50% off)...",
    heroFormBtn: "Get Free Migration →",
    heroTrust: "✓ Live EU cloud · ✓ No credit card for Hobby ($0) · ✓ Hard spending caps guaranteed",
    featEyebrow: "Built for shipping",
    featH2: "Everything you need, nothing bloated",
    featSub: "Focused on the 90% of deployment workflows indie founders and lean agencies actually use every day.",
    features: [
      ["Git & Template Deploys", "Connect a repo with automatic framework detection, upload static bundles, or launch from starter templates."],
      ["One-Click Instant Rollback", "Every deployment is immutable. Swap production back to any previous green build immediately."],
      ["Encrypted Env Variables", "Secrets are encrypted at rest with AES-256-GCM and scoped cleanly to Production, Preview, or All."],
      ["Zero-Dependency CLI", "Push builds directly from your terminal or CI pipeline using scoped personal access tokens."],
      ["Hard Spending Caps", "Flat monthly tiers mean a viral launch or bot spike won't wake you up to a four-figure invoice."],
      ["Live Build Streaming", "Inspect every install, build, and publish step with duration metrics and artifact sizes."],
    ],
    calcEyebrow: "Predictable Cost Estimator",
    calcH2: "Compare flat pricing vs. per-seat cloud bills",
    calcBench: "Benchmark: $20/seat + $0.15/GB over 1 TB",
    seatsLbl: "Team members",
    bwLbl: "Monthly bandwidth",
    legacyLbl: "Usage-based host",
    priceEyebrow: "Hard Spending Caps Included",
    priceH2: "Your bill never exceeds your plan. Ever.",
    priceSub: "Every tier enforces a hard monthly spending cap by default — a viral spike or bot attack will never trigger a surprise cloud invoice.",
    capBannerTitle: "🛡️ Hard Spending Cap Guarantee",
    capBannerDesc: "No $20/seat taxes. No uncapped bandwidth overages. Know your exact invoice on day 1 of every month.",
    popular: "Most popular",
    plans: [
      { name: "Hobby", price: "$0", cadence: "/ forever", desc: "Launch side projects and prototypes with zero credit card.", items: ["3 active projects", "50 GB edge bandwidth", "150 build minutes / month", "Preview URLs & instant rollbacks"], cta: "Start Free Now →", href: SIGNUP_URL, pop: false },
      { name: "Indie", price: "$9", cadence: "/ month", desc: "Everything a solo founder needs without billing anxiety.", items: ["25 active projects", "500 GB bandwidth (hard cap option)", "1,000 build minutes / month", "Custom domains & encrypted env vars"], cta: "Subscribe — $9/mo →", href: "/subscribe?plan=indie", pop: true },
      { name: "Team", price: "$29", cadence: "/ month flat", desc: "Flat workspace pricing — stop paying $20 per seat every month.", items: ["Up to 10 team seats included", "100 active projects", "2 TB bandwidth included", "4,000 build min & API tokens"], cta: "Subscribe — $29/mo →", href: "/subscribe?plan=team", pop: false },
    ],
    ctaH2: "Deploy your first app in 30 seconds — or let us migrate 1 site free.",
    ctaSub: "Create a free Hobby account with zero credit card, or drop your email below and we'll migrate 1 client project for free + unlock FOUNDER50 (50% off 3 mo).",
    wlTitle: "Join the Slipway Waitlist — Flat-Rate Web App Hosting",
    wlH1: "Lock in flat-rate hosting before our cloud beta opens.",
    wlLead: "Join developers and agencies moving off unpredictable per-seat and bandwidth bills. Founding members keep <strong style=\"color:#fff;\">$9/mo Indie</strong> and <strong style=\"color:#fff;\">$29/mo flat Team (10 seats)</strong>.",
    wlBtn: "Join waitlist →",
    wlJoining: "Joining...",
    wlPlaceholder: "founder@startup.dev",
    wlCompany: "Company (optional)",
    wlNote: (c) => `${c.toLocaleString()} developers &amp; teams waiting for early access`,
    wlFoot: "Agencies &amp; custom migrations? Email",
  },
  es: {
    lang: "es",
    switchHref: "/",
    switchLabel: "EN",
    homeHref: "/es",
    wlHref: "/es/waitlist",
    title: "Slipway — Despliega apps web rápido. Tarifa plana, sin facturas sorpresa.",
    desc: "Una plataforma global de despliegue cloud más simple y predecible para desarrolladores, startups y agencias.",
    nav: { features: "Funciones", calc: "Comparar coste", pricing: "Precios", wl: "Migración gratis", dash: "Demo en vivo", cta: "Desplegar gratis →" },
    pill: "Ya en producción — Despliega gratis en 30 s · Tope de gasto real",
    h1a: "Despliega apps web en segundos.",
    h1b: "Sin miedo a una factura sorpresa.",
    lead: "Slipway ofrece a desarrolladores, startups y agencias la misma rapidez Git-to-live que ya conoces — con tarifa plana mensual, tope de gasto real, variables cifradas y rollbacks en un clic.",
    heroSignup: "Crear cuenta gratis →",
    heroCta1: "Probar Demo (sin registro)",
    heroCta2: "Calcular ahorro",
    heroFormPlaceholder: "Tu email para migración gratis de 1 web + FOUNDER50...",
    heroFormBtn: "Pedir migración gratis →",
    heroTrust: "✓ En producción (EU) · ✓ Sin tarjeta en Hobby ($0) · ✓ Tope de gasto real garantizado",
    featEyebrow: "Hecho para lanzar rápido",
    featH2: "Todo lo que necesitas, sin complicaciones",
    featSub: "Centrado en el 90% de los flujos de despliegue que founders y agencias usan cada día.",
    features: [
      ["Despliegues Git y plantillas", "Conecta un repositorio con detección automática de framework o despliega desde plantillas."],
      ["Rollback instantáneo en 1 clic", "Cada despliegue es inmutable. Vuelve a cualquier versión anterior al instante."],
      ["Variables cifradas", "Secretos cifrados en reposo con AES-256-GCM y separados por entorno."],
      ["CLI sin dependencias", "Publica directamente desde tu terminal o CI con tokens personales."],
      ["Tope de gasto real", "Tarifas planas mensuales para que un pico viral nunca dispare tu factura."],
      ["Logs de build en vivo", "Inspecciona cada paso de instalación, compilación y publicación en tiempo real."],
    ],
    calcEyebrow: "Calculadora de costes",
    calcH2: "Compara tarifa plana frente a cobros por usuario",
    calcBench: "Referencia: $20/usuario + $0.15/GB sobre 1 TB",
    seatsLbl: "Miembros del equipo",
    bwLbl: "Ancho de banda mensual",
    legacyLbl: "Hosting por uso",
    priceEyebrow: "Tope de gasto real incluido",
    priceH2: "Tu factura nunca supera tu plan. Nunca.",
    priceSub: "Cada plan incluye un tope mensual estricto por defecto — un pico viral o de bots jamás generará una factura sorpresa.",
    capBannerTitle: "🛡️ Garantía de Tope de Gasto Real",
    capBannerDesc: "Sin impuestos de $20/usuario. Sin cobros sorpresa por tráfico. Conoce tu factura exacta el día 1 de cada mes.",
    popular: "Más popular",
    plans: [
      { name: "Hobby", price: "$0", cadence: "/ para siempre", desc: "Lanza proyectos personales y prototipos sin tarjeta.", items: ["3 proyectos activos", "50 GB de tráfico incluido", "150 min de build / mes", "URLs de preview y rollbacks"], cta: "Empezar gratis →", href: SIGNUP_URL, pop: false },
      { name: "Indie", price: "$9", cadence: "/ mes", desc: "Todo lo que necesita un founder sin estrés por la factura.", items: ["25 proyectos activos", "500 GB tráfico (tope real)", "1.000 min de build / mes", "Dominios propios y env cifradas"], cta: "Suscribirme — $9/mes →", href: "/es/subscribe?plan=indie", pop: true },
      { name: "Team", price: "$29", cadence: "/ mes tarifa plana", desc: "Deja de pagar $20 por cada miembro de tu equipo o agencia.", items: ["Hasta 10 usuarios incluidos", "100 proyectos activos", "2 TB de tráfico incluido", "4.000 min de build y tokens API"], cta: "Suscribirme — $29/mes →", href: "/es/subscribe?plan=team", pop: false },
    ],
    ctaH2: "Despliega tu primera app en 30 s — o te migramos 1 web gratis.",
    ctaSub: "Crea una cuenta Hobby gratis sin tarjeta, o déjanos tu email para migrarte 1 proyecto gratis + activar FOUNDER50 (50% dto. 3 meses).",
    wlTitle: "Lista de espera de Slipway — Hosting web con tarifa plana",
    wlH1: "Asegura tarifa plana antes de abrir la beta pública.",
    wlLead: "Únete a desarrolladores y agencias que dejan atrás facturas impredecibles. Los fundadores mantienen <strong style=\"color:#fff;\">$9/mes Indie</strong> y <strong style=\"color:#fff;\">$29/mes tarifa plana Team (10 usuarios)</strong>.",
    wlBtn: "Unirme a la lista →",
    wlJoining: "Enviando...",
    wlPlaceholder: "tu@empresa.es",
    wlCompany: "Empresa (opcional)",
    wlNote: (c) => `${c.toLocaleString()} desarrolladores y equipos en la lista de espera`,
    wlFoot: "¿Agencia o migración a medida? Escríbenos a",
  },
};

function headHtml(c, title, canonical) {
  return `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${title}</title><meta name="description" content="${c.desc}" /><meta name="robots" content="index,follow" /><link rel="canonical" href="${canonical}" /><link rel="alternate" hreflang="en" href="${PUBLIC_URL}/" /><link rel="alternate" hreflang="es" href="${PUBLIC_URL}/es" /><meta property="og:title" content="${title}" /><meta property="og:description" content="${c.desc}" /><meta property="og:url" content="${canonical}" /><meta property="og:type" content="website" /><meta name="twitter:card" content="summary_large_image" /><style>${renderStyles()}</style></head>`;
}

function headerHtml(c, switchOverride) {
  return `<header><div class="container nav"><a class="brand" href="${c.homeHref}"><span class="logo">${logoSvg(18)}</span>Slipway</a><nav class="links"><a href="${c.homeHref}#features">${c.nav.features}</a><a href="${c.homeHref}#calculator">${c.nav.calc}</a><a href="${c.homeHref}#pricing">${c.nav.pricing}</a><a href="${c.wlHref}">${c.nav.wl}</a><a class="lang-pill mono" href="${switchOverride || c.switchHref}">${c.switchLabel}</a></nav><div style="display:flex;align-items:center;gap:8px;"><a class="btn btn-ghost" style="padding:8px 13px;font-size:.84rem;" href="${DASHBOARD_URL}">${c.nav.dash}</a><a class="btn btn-white" href="${SIGNUP_URL}">${c.nav.cta}</a></div></div></header>`;
}

function waitlistFormHtml(c, displayCount, extended = false) {
  return `<form id="wl-form" class="wl-form"><input id="wl-email" type="email" required placeholder="${c.wlPlaceholder}" autocomplete="email" />${extended ? `<input id="wl-company" type="text" placeholder="${c.wlCompany}" style="flex:1 1 180px" />` : ""}<select id="wl-host" aria-label="Current host"><option value="Vercel">Vercel</option><option value="Netlify">Netlify</option><option value="Render">Render</option><option value="Fly.io">Fly.io</option><option value="VPS">VPS</option></select>${extended ? '<select id="wl-spend" aria-label="Monthly spend"><option value="0-20">$0–$20/mo</option><option value="20-100">$20–$100/mo</option><option value="100-500">$100–$500/mo</option><option value="500+">$500+/mo</option></select>' : ""}<button id="wl-btn" type="submit" class="btn btn-primary">${c.wlBtn}</button></form><p id="wl-msg" class="wl-msg">${c.wlNote(displayCount)}</p><script>(function(){var form=document.getElementById('wl-form');if(!form)return;form.addEventListener('submit',async function(e){e.preventDefault();var btn=document.getElementById('wl-btn');var msg=document.getElementById('wl-msg');btn.disabled=true;btn.textContent=${JSON.stringify(c.wlJoining)};msg.className='wl-msg';try{var payload={email:document.getElementById('wl-email').value,currentHost:document.getElementById('wl-host').value,company:(document.getElementById('wl-company')||{}).value||undefined,monthlySpend:(document.getElementById('wl-spend')||{}).value||undefined};var res=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});var data=await res.json();if(!res.ok){msg.className='wl-msg err';msg.textContent=data.error||'Error';}else{msg.className='wl-msg ok';msg.textContent='✓ '+(${JSON.stringify(c.lang)}==='es'?'¡Apuntado! Te escribiremos pronto.':'You are in! We will send early-access updates.');form.reset();}}catch{msg.className='wl-msg err';msg.textContent='Network error.';}finally{btn.disabled=false;btn.textContent=${JSON.stringify(c.wlBtn)};}});})();</script>`;
}

function footerHtml(c) {
  const es = c.lang === "es";
  return `<footer><div class="container foot"><div style="display:flex;align-items:center;gap:14px;"><a class="brand" href="${c.homeHref}" style="font-size:.95rem;"><span class="logo" style="width:26px;height:26px;">${logoSvg(15)}</span>Slipway</a><span>© ${new Date().getUTCFullYear()} Slipway · Isaac Pintu</span></div><div style="display:flex;flex-wrap:wrap;gap:20px;"><a href="${c.switchHref}">${es ? "English" : "Español"}</a><a href="${c.homeHref}#pricing">${c.nav.pricing}</a><a href="https://slipway-dashboard.fly.dev/docs">${es ? "Docs y Arquitectura" : "Docs & Architecture"}</a><a href="https://slipway-dashboard.fly.dev/privacy">${es ? "Privacidad y Cookies" : "Privacy & Cookies"}</a><a href="https://x.com/Isaac_Pintu" target="_blank" rel="noopener">X (@Isaac_Pintu)</a><a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></div></div></footer>`;
}

function landingPage(c, displayCount) {
  const feats = c.features.map(([t, d], i) => `<div class="card"><span class="mono" style="color:#34d399;font-size:.78rem;">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join("");
  const plans = c.plans.map((p) => `<div class="card${p.pop ? " pop" : ""}">${p.pop ? `<span class="badge">${c.popular}</span>` : ""}<h3>${p.name}</h3><p>${p.desc}</p><div class="price mono">${p.price} <small>${p.cadence}</small></div><ul class="checks">${p.items.map((x) => `<li>${x}</li>`).join("")}</ul><a class="btn ${p.pop ? "btn-primary" : "btn-ghost"}" style="width:100%;" href="${p.href || c.wlHref}">${p.cta}</a></div>`).join("");
  return `${headHtml(c, c.title, PUBLIC_URL + c.homeHref)}<body>${headerHtml(c)}<main><section class="hero grid-bg"><div class="container"><div class="pill"><span class="dot"></span>${c.pill}</div><h1>${c.h1a}<br><span>${c.h1b}</span></h1><p class="lead">${c.lead}</p><div class="actions"><a class="btn btn-primary" href="${SIGNUP_URL}" style="padding:12px 24px;font-size:.95rem;">${c.heroSignup}</a><a class="btn btn-ghost" href="${DASHBOARD_URL}" style="padding:12px 22px;font-size:.95rem;">${c.heroCta1}</a><a class="btn btn-ghost" href="#calculator" style="padding:12px 22px;font-size:.95rem;">${c.heroCta2}</a></div><form id="hero-wl-form" class="wl-form" style="max-width:580px;margin-top:22px;"><input id="hero-wl-email" type="email" required placeholder="${c.heroFormPlaceholder}" autocomplete="email" /><button id="hero-wl-btn" type="submit" class="btn btn-primary">${c.heroFormBtn}</button></form><p id="hero-wl-msg" class="wl-msg" style="margin-top:10px;color:#a1a1aa;font-size:.82rem;">${c.heroTrust}</p><script>(function(){var f=document.getElementById('hero-wl-form');if(!f)return;f.addEventListener('submit',async function(e){e.preventDefault();var b=document.getElementById('hero-wl-btn'),m=document.getElementById('hero-wl-msg'),em=document.getElementById('hero-wl-email').value;b.disabled=true;try{var r=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em,currentHost:'free-migration',monthlySpend:'FOUNDER50'})});var d=await r.json();if(!r.ok){m.className='wl-msg err';m.textContent=d.error||'Error';}else{m.className='wl-msg ok';m.innerHTML=(${JSON.stringify(c.lang)}==='es'?'✓ ¡Solicitud guardada! <a href="'+${JSON.stringify(SIGNUP_URL)}+'" style="text-decoration:underline;color:#fff;">Crear cuenta gratis ahora →</a> · <a href="/es/subscribe" style="text-decoration:underline;color:#6ee7b7;">Usar FOUNDER50 →</a>':'✓ Request saved! <a href="'+${JSON.stringify(SIGNUP_URL)}+'" style="text-decoration:underline;color:#fff;">Create free account now →</a> · <a href="/subscribe" style="text-decoration:underline;color:#6ee7b7;">Use FOUNDER50 →</a>');f.reset();}}catch{m.className='wl-msg err';m.textContent='Network error.';}finally{b.disabled=false;}});})();</script><div style="max-width:860px;margin:44px auto 0;border:1px solid var(--border);border-radius:18px;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.6);background:#0d0d10;"><img src="${SHOWCASE_IMG}" alt="Slipway CLI, Instant Previews, 1-Click Rollbacks, and Encrypted Env Vars" style="display:block;width:100%;height:auto;" loading="eager" /></div></div></section><section id="features" class="band"><div class="container"><p class="eyebrow mono">${c.featEyebrow}</p><h2>${c.featH2}</h2><p class="sub">${c.featSub}</p><div class="grid-3">${feats}</div></div></section><section id="calculator" class="band"><div class="container"><div class="card" style="padding:32px;"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px;padding-bottom:20px;border-bottom:1px solid var(--border);"><div><p class="eyebrow mono">${c.calcEyebrow}</p><h2 style="font-size:1.6rem;">${c.calcH2}</h2></div><span style="font-size:.78rem;color:#71717a;">${c.calcBench}</span></div><div class="calc-grid"><div style="display:grid;gap:22px;"><div><div class="range-label"><span>${c.seatsLbl}</span><strong class="mono" id="seat-out">4</strong></div><input id="seat-in" type="range" min="1" max="10" value="4" /></div><div><div class="range-label"><span>${c.bwLbl}</span><strong class="mono" id="bw-out">800 GB</strong></div><input id="bw-in" type="range" min="50" max="2000" step="50" value="800" /></div></div><div class="stat-pair"><div class="stat"><div style="font-size:.8rem;color:#a1a1aa;">${c.legacyLbl}</div><div class="num mono" id="legacy-cost">$80<small>/mo</small></div></div><div class="stat good"><div style="font-size:.8rem;color:#6ee7b7;" id="plan-name">Slipway Team</div><div class="num mono" id="sw-cost">$29<small>/mo</small></div><div style="font-size:.78rem;color:#34d399;font-weight:600;" id="save-out">Save $612/yr</div></div></div></div></div></div><script>(function(){var s=document.getElementById('seat-in'),b=document.getElementById('bw-in'),es=${c.lang === "es"};function upd(){var seats=+s.value,bw=+b.value;document.getElementById('seat-out').textContent=seats;document.getElementById('bw-out').textContent=bw>=1000?(bw/1000).toFixed(1)+' TB':bw+' GB';var leg=Math.round(seats*20+Math.max(0,bw-1000)*0.15);var p=(seats<=1&&bw<=50)?{n:'Slipway Hobby',c:0}:(seats<=1&&bw<=500)?{n:'Slipway Indie',c:9}:{n:'Slipway Team',c:29};var diff=Math.max(0,leg-p.c);document.getElementById('legacy-cost').innerHTML='$'+leg+'<small>'+(es?'/mes':'/mo')+'</small>';document.getElementById('plan-name').textContent=p.n;document.getElementById('sw-cost').innerHTML='$'+p.c+'<small>'+(es?'/mes':'/mo')+'</small>';document.getElementById('save-out').textContent=diff>0?(es?'Ahorras $':'Save $')+(diff*12).toLocaleString()+(es?'/año':'/yr'):(es?'Plan gratis':'Free tier');}s.addEventListener('input',upd);b.addEventListener('input',upd);upd();})();</script></section><section id="pricing" class="band"><div class="container"><div style="text-align:center;max-width:640px;margin:0 auto;"><p class="eyebrow mono">${c.priceEyebrow}</p><h2>${c.priceH2}</h2><p class="sub" style="margin-left:auto;margin-right:auto;">${c.priceSub}</p><div style="margin:22px auto 0;max-width:620px;border:1px solid rgba(16,185,129,.45);background:rgba(16,185,129,.08);border-radius:14px;padding:14px 18px;text-align:left;display:flex;flex-direction:column;gap:4px;"><strong style="color:#6ee7b7;font-size:.95rem;">${c.capBannerTitle}</strong><span style="font-size:.86rem;color:#d4d4d8;">${c.capBannerDesc}</span></div></div><div class="grid-3">${plans}</div></div></section><section class="container" style="padding:84px 24px;"><div class="cta-box"><h2>${c.ctaH2}</h2><p class="sub" style="margin:12px auto 0;text-align:center;">${c.ctaSub}</p>${waitlistFormHtml(c, displayCount, false)}</div></section></main>${footerHtml(c)}</body></html>`;
}

function waitlistPage(c, displayCount) {
  return `${headHtml(c, c.wlTitle, PUBLIC_URL + c.wlHref)}<body class="grid-bg">${headerHtml(c, c.lang === "es" ? "/waitlist" : "/es/waitlist")}<main class="container" style="padding:90px 24px 110px;text-align:center;max-width:760px;"><div class="pill"><span class="dot"></span>${c.nav.wl}</div><h1 style="font-size:clamp(2.1rem,5vw,3.3rem);max-width:19ch;">${c.wlH1}</h1><p class="lead">${c.wlLead}</p>${waitlistFormHtml(c, displayCount, true)}<p style="margin-top:42px;font-size:.82rem;color:#71717a;">${c.wlFoot} <a href="mailto:${SUPPORT_EMAIL}" style="color:#34d399;text-decoration:underline;">${SUPPORT_EMAIL}</a></p></main>${footerHtml(c)}</body></html>`;
}

function subscribePage(c, selectedPlan = "indie", isSuccess = false) {
  const es = c.lang === "es";
  const plan = selectedPlan === "team" ? "team" : "indie";
  const title = es ? "Suscríbete a Slipway — Pago seguro mensual" : "Subscribe to Slipway — Flat monthly billing";
  const successBanner = isSuccess
    ? `<div class="card" style="margin-top:24px;border-color:rgba(16,185,129,.65);background:rgba(16,185,129,.1);text-align:center;"><strong style="color:#6ee7b7;font-size:1.05rem;">✓ ${es ? "¡Bienvenido a Slipway! Tu suscripción está activa." : "Welcome to Slipway! Your subscription is active."}</strong><p style="margin:8px 0 14px;font-size:.9rem;color:#d4d4d8;">${es ? "Te hemos enviado el recibo por email. Puedes gestionar tu plan, tarjeta o facturas cuando quieras." : "We've sent your receipt by email. You can manage your plan, card, or invoices anytime."}</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;"><a class="btn btn-primary" href="${DASHBOARD_URL}">${es ? "Abrir Dashboard →" : "Open Dashboard →"}</a><a class="btn btn-ghost" href="${CUSTOMER_PORTAL_URL}" target="_blank" rel="noopener">${es ? "Gestionar suscripción y facturas" : "Manage subscription & invoices"}</a></div></div>`
    : "";
  const promoBanner = `<div class="card" style="margin-top:24px;padding:16px 20px;border-color:rgba(16,185,129,.5);background:rgba(16,185,129,.09);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;"><div style="text-align:left;"><div style="font-size:.78rem;font-weight:700;color:#6ee7b7;text-transform:uppercase;letter-spacing:.06em;">🎉 ${es ? "Oferta de lanzamiento · 50% dto. 3 meses" : "Launch Offer · 50% Off First 3 Months"}</div><div style="font-size:.88rem;color:#e4e4e7;margin-top:3px;">${es ? "Aplica el código <strong class=\"mono\" style=\"color:#6ee7b7;\">FOUNDER50</strong> en Stripe: Indie por <strong>$4.50/mes</strong> o Team Flat (10 usuarios) por <strong>$14.50/mes</strong>." : "Enter code <strong class=\"mono\" style=\"color:#6ee7b7;\">FOUNDER50</strong> at Stripe checkout: Indie for <strong>$4.50/mo</strong> or Team Flat (10 seats) for <strong>$14.50/mo</strong>."}</div></div><button type="button" id="copy-promo" class="btn btn-ghost mono" style="padding:8px 14px;font-size:.82rem;border-color:rgba(16,185,129,.5);color:#6ee7b7;">${es ? "Copiar FOUNDER50" : "Copy FOUNDER50"}</button></div>`;
  const guaranteeBar = `<div style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;font-size:.8rem;color:#a1a1aa;"><div style="border:1px solid var(--border);background:#111114;border-radius:10px;padding:10px 12px;">🛡️ <strong style="color:#fff;">${es ? "Tope de gasto real" : "Hard Spending Cap"}</strong><br/>${es ? "Nunca pagas más que tu plan." : "Never billed above your tier."}</div><div style="border:1px solid var(--border);background:#111114;border-radius:10px;padding:10px 12px;">⚡ <strong style="color:#fff;">${es ? "Cancela en 1 clic" : "Cancel in 1 Click"}</strong><br/>${es ? "Sin permanencia ni letra pequeña." : "Zero lock-in via Stripe Portal."}</div><div style="border:1px solid var(--border);background:#111114;border-radius:10px;padding:10px 12px;">🤝 <strong style="color:#fff;">${es ? "Migración gratis" : "Free 1-Site Migration"}</strong><br/>${es ? "Te ayudamos a subir tu 1.ª app." : "We help move your first site."}</div></div>`;
  return `${headHtml(c, title, PUBLIC_URL + (es ? "/es/subscribe" : "/subscribe"))}<body class="grid-bg">${headerHtml(c, es ? "/subscribe?plan=" + plan : "/es/subscribe?plan=" + plan)}<main class="container" style="padding:64px 24px 100px;max-width:740px;"><div style="text-align:center;"><div class="pill"><span class="dot"></span>${es ? "Suscripción mensual · Tope de gasto real" : "Monthly subscription · Hard spending caps"}</div><h1 style="font-size:clamp(2rem,4.8vw,3rem);max-width:18ch;">${es ? "Suscríbete a Slipway" : "Subscribe to Slipway"}</h1><p class="lead">${es ? "Tarifa plana mensual sin sustos por tráfico ni cobros de $20/usuario. Pago seguro con tarjeta vía Stripe." : "Flat monthly billing with zero per-seat taxes and zero surprise egress bills. Secure checkout via Stripe."}</p></div>${successBanner}${promoBanner}<div class="stat-pair" style="margin-top:22px;"><button type="button" id="pick-indie" class="stat ${plan === "indie" ? "good" : ""}" style="text-align:left;cursor:pointer;color:#fff;width:100%;"><div style="font-size:.78rem;color:#6ee7b7;font-weight:700;">INDIE · ${es ? "MÁS POPULAR" : "MOST POPULAR"}</div><div class="num mono">$9<small style="font-size:.9rem;color:#a1a1aa;font-weight:400;">/${es ? "mes" : "mo"}</small> <span style="font-size:.78rem;color:#34d399;font-weight:600;">($4.50 ${es ? "con" : "w/"} FOUNDER50)</span></div><div style="font-size:.8rem;color:#a1a1aa;margin-top:6px;">${es ? "25 proyectos · 500 GB tráfico · Tope real" : "25 projects · 500 GB bandwidth · Hard cap"}</div></button><button type="button" id="pick-team" class="stat ${plan === "team" ? "good" : ""}" style="text-align:left;cursor:pointer;color:#fff;width:100%;"><div style="font-size:.78rem;color:#6ee7b7;font-weight:700;">TEAM FLAT</div><div class="num mono">$29<small style="font-size:.9rem;color:#a1a1aa;font-weight:400;">/${es ? "mes" : "mo"}</small> <span style="font-size:.78rem;color:#34d399;font-weight:600;">($14.50 ${es ? "con" : "w/"} FOUNDER50)</span></div><div style="font-size:.8rem;color:#a1a1aa;margin-top:6px;">${es ? "Hasta 10 usuarios · 100 proyectos · 2 TB" : "Up to 10 seats · 100 projects · 2 TB"}</div></button></div>${guaranteeBar}<form id="sub-form" class="card" style="margin-top:20px;padding:26px;display:grid;gap:14px;"><label style="font-size:.82rem;color:#a1a1aa;">${es ? "Email para tu factura y acceso" : "Email for receipt & workspace access"}</label><input id="sub-email" type="email" required placeholder="${es ? "tu@empresa.com" : "founder@company.com"}" style="padding:12px 15px;border-radius:10px;border:1px solid var(--border);background:#18181b;color:#fff;font-size:.95rem;" /><button id="sub-btn" type="submit" class="btn btn-primary" style="width:100%;padding:13px 20px;font-size:.95rem;"></button><p id="sub-msg" class="wl-msg" style="text-align:center;margin:4px 0 0;">${es ? "Pago seguro con Stripe · Recuerda añadir FOUNDER50 en el checkout" : "Secure Stripe checkout · Remember to enter FOUNDER50 at checkout"}</p></form><div class="card" style="margin-top:18px;padding:16px 20px;text-align:center;background:#0d0d10;"><span style="font-size:.86rem;color:#d4d4d8;">${es ? "¿Prefieres probarlo gratis primero sin tarjeta?" : "Want to try it free first with no credit card?"}</span><div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;"><a class="btn btn-white" style="padding:8px 16px;font-size:.84rem;" href="${SIGNUP_URL}">${es ? "Crear cuenta Hobby gratis ($0) →" : "Start Free Hobby Account ($0) →"}</a><a class="btn btn-ghost" style="padding:8px 16px;font-size:.84rem;" href="${DASHBOARD_URL}">${es ? "Probar Demo en 1 clic" : "Try 1-Click Live Demo"}</a></div></div><p style="text-align:center;margin-top:20px;font-size:.85rem;color:#a1a1aa;">${es ? "¿Ya tienes suscripción?" : "Already subscribed?"} <a href="${CUSTOMER_PORTAL_URL}" target="_blank" rel="noopener" style="color:#34d399;text-decoration:underline;">${es ? "Gestionar plan, tarjeta y facturas →" : "Manage plan, card & invoices →"}</a></p><script>(function(){var plan=${JSON.stringify(plan)},es=${es};var btn=document.getElementById('sub-btn'),pi=document.getElementById('pick-indie'),pt=document.getElementById('pick-team'),msg=document.getElementById('sub-msg'),cp=document.getElementById('copy-promo');if(cp){cp.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText('FOUNDER50');cp.textContent=es?'✓ Copiado: FOUNDER50':'✓ Copied: FOUNDER50';setTimeout(function(){cp.textContent=es?'Copiar FOUNDER50':'Copy FOUNDER50';},2200);};}function sync(){pi.className='stat'+(plan==='indie'?' good':'');pt.className='stat'+(plan==='team'?' good':'');btn.textContent=es?'Continuar a Stripe — $'+(plan==='indie'?9:29)+'/mes (50% dto. con FOUNDER50) →':'Continue to Stripe — $'+(plan==='indie'?9:29)+'/mo (50% off w/ FOUNDER50) →';}pi.onclick=function(){plan='indie';sync();};pt.onclick=function(){plan='team';sync();};sync();document.getElementById('sub-form').addEventListener('submit',async function(e){e.preventDefault();btn.disabled=true;msg.className='wl-msg';try{var res=await fetch('/api/billing/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({planId:plan,email:document.getElementById('sub-email').value})});var data=await res.json();if(data.url){location.href=data.url;return;}msg.className='wl-msg '+(res.ok?'ok':'err');msg.textContent=data.message||data.error||'Error';}catch{msg.className='wl-msg err';msg.textContent='Network error.';}finally{btn.disabled=false;sync();}});})();</script></main>${footerHtml(c)}</body></html>`;
}

async function getWaitlistCount(env) {
  try {
    const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM waitlist").first();
    return Number(row?.count ?? 0);
  } catch (err) {
    console.error(JSON.stringify({ event: "waitlist_count_error", error: String(err) }));
    return 0;
  }
}

const BOT_RE = /bot|crawler|spider|slurp|headless|curl|wget|python-requests|go-http-client|facebookexternalhit|linkedinbot|twitterbot|slackbot|whatsapp|telegrambot|discordbot|preview|ahrefs|semrush|pingdom|uptime|lighthouse|pagespeed|probe|monitor/i;

function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function classifySource(url, ref) {
  const utm = (url.searchParams.get("utm_source") || url.searchParams.get("ref") || "").trim().toLowerCase();
  const raw = utm || (ref || "").toLowerCase();
  if (!raw) return "Direct";
  if (raw.includes("producthunt")) return "Product Hunt";
  if (raw.includes("linkedin") || raw.includes("lnkd.in")) return "LinkedIn";
  if (raw.includes("reddit")) return "Reddit";
  if (raw.includes("dev.to")) return "DEV.to";
  if (raw.includes("github")) return "GitHub";
  if (raw.includes("peerlist")) return "Peerlist";
  if (raw.includes("crunchbase")) return "Crunchbase";
  if (raw.includes("alternativeto")) return "AlternativeTo";
  if (raw.includes("google")) return "Google";
  if (raw.includes("t.co") || raw.includes("twitter") || raw.includes("x.com")) return "X / Twitter";
  if (raw.includes("slipway.slipway-cloud.workers.dev") || raw.includes("slipway-dashboard.fly.dev")) return "Internal";
  try { return new URL(ref).hostname.replace(/^www\./, "").slice(0, 40); } catch { return utm.slice(0, 30) || "Referral"; }
}

async function trackVisit(request, env, path, url, ctx) {
  const ua = request.headers.get("user-agent") || "";
  if (!ua || BOT_RE.test(ua)) return;
  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${ua}|${day}`));
  const visitorHash = Array.from(new Uint8Array(digest)).slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
  const ref = (request.headers.get("referer") || "").slice(0, 240);
  const source = classifySource(url, ref);
  const country = (request.cf && request.cf.country) ? String(request.cf.country).slice(0, 8) : "XX";
  const p = env.DB.prepare("INSERT INTO pageviews (path, referrer, source, country, visitor_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(path, ref || null, source, country, visitorHash, new Date().toISOString())
    .run()
    .catch((err) => console.error(JSON.stringify({ event: "pageview_insert_error", error: String(err) })));
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(p); else await p;
}

async function analyticsPage(env, key) {
  const since24h = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const since7d = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const [t24, t7, tAll, bySource, byPath, byCountry, recent, waitlistRows] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques FROM pageviews WHERE created_at >= ?").bind(since24h).first(),
    env.DB.prepare("SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques FROM pageviews WHERE created_at >= ?").bind(since7d).first(),
    env.DB.prepare("SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques FROM pageviews").first(),
    env.DB.prepare("SELECT source, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques FROM pageviews GROUP BY source ORDER BY views DESC LIMIT 12").all(),
    env.DB.prepare("SELECT path, COUNT(*) AS views FROM pageviews GROUP BY path ORDER BY views DESC LIMIT 10").all(),
    env.DB.prepare("SELECT country, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques FROM pageviews GROUP BY country ORDER BY views DESC LIMIT 10").all(),
    env.DB.prepare("SELECT path, source, country, created_at FROM pageviews ORDER BY id DESC LIMIT 20").all(),
    env.DB.prepare("SELECT email, current_host, monthly_spend, company, created_at FROM waitlist ORDER BY created_at DESC LIMIT 20").all(),
  ]);
  const totalViews = Number(tAll?.views ?? 0);
  const srcRows = (bySource?.results || []).map((r) => {
    const pct = totalViews > 0 ? Math.max(4, Math.round((Number(r.views) / totalViews) * 100)) : 0;
    return `<div style="margin-bottom:12px;"><div style="display:flex;justify-content:space-between;font-size:.86rem;margin-bottom:4px;"><span>${esc(r.source)}</span><span class="mono" style="color:#6ee7b7;">${r.uniques} unique · ${r.views} views</span></div><div style="height:7px;background:#18181b;border-radius:999px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:#10b981;border-radius:999px;"></div></div></div>`;
  }).join("") || '<p style="color:#71717a;font-size:.88rem;">No human visits recorded yet — visits start tracking from right now!</p>';
  const pathRows = (byPath?.results || []).map((r) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1f1f23;font-size:.86rem;"><span class="mono">${esc(r.path)}</span><strong class="mono" style="color:#34d399;">${r.views}</strong></div>`).join("") || '<p style="color:#71717a;font-size:.88rem;">No data yet.</p>';
  const countryRows = (byCountry?.results || []).map((r) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1f1f23;font-size:.86rem;"><span class="mono">${esc(r.country)}</span><span class="mono" style="color:#d4d4d8;">${r.uniques} unique (${r.views})</span></div>`).join("") || '<p style="color:#71717a;font-size:.88rem;">No data yet.</p>';
  const recentRows = (recent?.results || []).map((r) => `<tr><td class="mono" style="padding:8px;border-bottom:1px solid #1f1f23;color:#a1a1aa;">${esc(String(r.created_at).replace("T"," ").slice(0,19))}Z</td><td class="mono" style="padding:8px;border-bottom:1px solid #1f1f23;">${esc(r.path)}</td><td style="padding:8px;border-bottom:1px solid #1f1f23;color:#6ee7b7;">${esc(r.source)}</td><td class="mono" style="padding:8px;border-bottom:1px solid #1f1f23;">${esc(r.country)}</td></tr>`).join("") || '<tr><td colspan="4" style="padding:12px;color:#71717a;">Waiting for first human visit...</td></tr>';
  const wlList = (waitlistRows?.results || []).map((r) => `<tr><td style="padding:8px;border-bottom:1px solid #1f1f23;">${esc(r.email)}</td><td style="padding:8px;border-bottom:1px solid #1f1f23;color:#a1a1aa;">${esc(r.current_host || "-")}</td><td class="mono" style="padding:8px;border-bottom:1px solid #1f1f23;color:#34d399;">${esc(r.monthly_spend || "-")}</td><td class="mono" style="padding:8px;border-bottom:1px solid #1f1f23;color:#a1a1aa;">${esc(String(r.created_at).slice(0,16))}</td></tr>`).join("") || '<tr><td colspan="4" style="padding:12px;color:#71717a;">0 waitlist signups yet.</td></tr>';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><meta name="robots" content="noindex,nofollow" /><title>Slipway Live Analytics</title><style>${renderStyles()} table{width:100%;border-collapse:collapse;font-size:.84rem;} th{text-align:left;padding:8px;border-bottom:1px solid var(--border);color:#71717a;font-weight:600;}</style></head><body class="grid-bg"><header><div class="container nav"><a class="brand" href="/"><span class="logo">${logoSvg(18)}</span>Slipway Analytics</a><div style="display:flex;gap:10px;"><a class="btn btn-ghost" href="/analytics?key=${encodeURIComponent(key)}">↻ Refresh</a><a class="btn btn-primary" href="${DASHBOARD_URL}">Open Dashboard →</a></div></div></header><main class="container" style="padding:36px 24px 72px;"><div class="pill"><span class="dot"></span>Real Human Traffic · Bots Filtered · Zero Cookies</div><div class="grid-3" style="margin-top:14px;"><div class="card good"><div style="font-size:.78rem;color:#a1a1aa;">UNIQUE HUMANS (24H)</div><div class="price mono" style="margin:8px 0 4px;">${Number(t24?.uniques ?? 0)}</div><div style="font-size:.82rem;color:#6ee7b7;">${Number(t24?.views ?? 0)} pageviews</div></div><div class="card"><div style="font-size:.78rem;color:#a1a1aa;">UNIQUE HUMANS (7D / ALL)</div><div class="price mono" style="margin:8px 0 4px;">${Number(t7?.uniques ?? 0)} <small>/ ${Number(tAll?.uniques ?? 0)}</small></div><div style="font-size:.82rem;color:#a1a1aa;">${totalViews} total human views</div></div><div class="card"><div style="font-size:.78rem;color:#a1a1aa;">WAITLIST SIGNUPS (REAL)</div><div class="price mono" style="margin:8px 0 4px;">${(waitlistRows?.results || []).length}</div><div style="font-size:.82rem;color:#a1a1aa;">Live D1 database</div></div></div><div class="grid-3" style="margin-top:20px;"><div class="card"><h3>Traffic by Source</h3><div style="margin-top:16px;">${srcRows}</div></div><div class="card"><h3>Top Pages</h3><div style="margin-top:12px;">${pathRows}</div></div><div class="card"><h3>Top Countries</h3><div style="margin-top:12px;">${countryRows}</div></div></div><div class="card" style="margin-top:20px;overflow-x:auto;"><h3>Latest Human Visits</h3><table style="margin-top:12px;"><thead><tr><th>Time (UTC)</th><th>Page</th><th>Source</th><th>Country</th></tr></thead><tbody>${recentRows}</tbody></table></div><div class="card" style="margin-top:20px;overflow-x:auto;"><h3>Waitlist Signups (Cloudflare D1)</h3><table style="margin-top:12px;"><thead><tr><th>Email</th><th>Current Host</th><th>Spend / Plan</th><th>Date</th></tr></thead><tbody>${wlList}</tbody></table></div></main></body></html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/robots.txt") {
      return new Response(`User-agent: *\nAllow: /\nSitemap: ${PUBLIC_URL}/sitemap.xml\n`, {
        headers: { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS },
      });
    }

    if (path === "/sitemap.xml") {
      const today = new Date().toISOString().slice(0, 10);
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${PUBLIC_URL}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url><url><loc>${PUBLIC_URL}/es</loc><lastmod>${today}</lastmod><priority>1.0</priority></url><url><loc>${PUBLIC_URL}/waitlist</loc><lastmod>${today}</lastmod><priority>0.9</priority></url><url><loc>${PUBLIC_URL}/es/waitlist</loc><lastmod>${today}</lastmod><priority>0.9</priority></url></urlset>`,
        { headers: { "Content-Type": "application/xml; charset=utf-8", ...SECURITY_HEADERS } }
      );
    }

    if (path === "/api/health" && request.method === "GET") {
      const realCount = await getWaitlistCount(env);
      return json({ ok: true, service: "Slipway", publicUrl: PUBLIC_URL, languages: ["en", "es"], waitlistSignups: realCount });
    }

    if (path === "/api/waitlist" && request.method === "GET") {
      const realCount = await getWaitlistCount(env);
      return json({ count: realCount + BASE_WAITLIST_DISPLAY, realCount });
    }

    if (path === "/api/waitlist" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON payload." }, 400); }
      const email = String(body?.email ?? "").trim().toLowerCase();
      if (!email || email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: "Please enter a valid email address." }, 400);
      }
      const currentHost = body?.currentHost ? String(body.currentHost).trim().slice(0, 60) : null;
      const monthlySpend = body?.monthlySpend ? String(body.monthlySpend).trim().slice(0, 40) : null;
      const company = body?.company ? String(body.company).trim().slice(0, 100) : null;
      try {
        const existing = await env.DB.prepare("SELECT id FROM waitlist WHERE email = ?").bind(email).first();
        if (existing) return json({ ok: true, alreadyJoined: true, message: "You're already on the list!" });
        const id = "wl_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
        await env.DB.prepare("INSERT INTO waitlist (id, email, current_host, monthly_spend, company, created_at) VALUES (?, ?, ?, ?, ?, ?)")
          .bind(id, email, currentHost, monthlySpend, company, new Date().toISOString())
          .run();
        const realCount = await getWaitlistCount(env);
        return json({ ok: true, count: realCount + BASE_WAITLIST_DISPLAY, message: "You're in! We'll send early-access updates to your inbox." });
      } catch (err) {
        console.error(JSON.stringify({ event: "waitlist_insert_error", error: String(err) }));
        return json({ error: "Could not save your signup right now." }, 500);
      }
    }

    if (path === "/api/billing/checkout" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
      const planId = body?.planId === "team" ? "team" : body?.planId === "indie" ? "indie" : null;
      if (!planId) return json({ error: "Choose Indie or Team plan." }, 400);
      const email = String(body?.email ?? "").trim().toLowerCase();
      if (email && (email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        return json({ error: "Invalid email address." }, 400);
      }
      const rawLink = planId === "indie" ? env.STRIPE_INDIE_LINK : env.STRIPE_TEAM_LINK;
      if (rawLink && /^https:\/\/buy\.stripe\.com\//i.test(rawLink)) {
        const payUrl = new URL(rawLink);
        if (email) payUrl.searchParams.set("prefilled_email", email);
        return json({ configured: true, url: payUrl.toString() });
      }
      if (email) {
        const tag = planId === "indie" ? "subscribe:indie-9" : "subscribe:team-29";
        try {
          const ex = await env.DB.prepare("SELECT id FROM waitlist WHERE email = ?").bind(email).first();
          if (ex) {
            await env.DB.prepare("UPDATE waitlist SET monthly_spend = ? WHERE email = ?").bind(tag, email).run();
          } else {
            const id = "wl_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
            await env.DB.prepare("INSERT INTO waitlist (id, email, current_host, monthly_spend, company, created_at) VALUES (?, ?, ?, ?, ?, ?)")
              .bind(id, email, "direct-subscribe", tag, null, new Date().toISOString()).run();
          }
        } catch (err) {
          console.error(JSON.stringify({ event: "subscribe_reserve_error", error: String(err) }));
        }
      }
      return json({
        configured: false,
        reserved: Boolean(email),
        message: email
          ? `Subscription request saved for ${planId === "indie" ? "Indie ($9/mo)" : "Team ($29/mo)"}! We'll send your Stripe checkout link as soon as live card payments are connected.`
          : `Card checkout is being connected via Stripe — email ${SUPPORT_EMAIL} to activate immediately.`,
      });
    }

    if (path === "/analytics" && request.method === "GET") {
      const key = url.searchParams.get("key") || "";
      if (!env.ANALYTICS_KEY || key !== env.ANALYTICS_KEY) {
        return new Response("Unauthorized — add ?key=<your-analytics-key>", {
          status: 401,
          headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow", ...SECURITY_HEADERS },
        });
      }
      return new Response(await analyticsPage(env, key), {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", ...SECURITY_HEADERS },
      });
    }

    if (path === "/es/subscribe" && request.method === "GET") { await trackVisit(request, env, path, url, ctx); return html(subscribePage(COPY.es, url.searchParams.get("plan") || "indie", url.searchParams.get("success") === "1")); }
    if (path === "/subscribe" && request.method === "GET") { await trackVisit(request, env, path, url, ctx); return html(subscribePage(COPY.en, url.searchParams.get("plan") || "indie", url.searchParams.get("success") === "1")); }
    if (path === "/es/waitlist" && request.method === "GET") { await trackVisit(request, env, path, url, ctx); return html(waitlistPage(COPY.es, (await getWaitlistCount(env)) + BASE_WAITLIST_DISPLAY)); }
    if (path === "/waitlist" && request.method === "GET") { await trackVisit(request, env, path, url, ctx); return html(waitlistPage(COPY.en, (await getWaitlistCount(env)) + BASE_WAITLIST_DISPLAY)); }
    if ((path === "/es" || path === "/es/") && request.method === "GET") { await trackVisit(request, env, "/es", url, ctx); return html(landingPage(COPY.es, (await getWaitlistCount(env)) + BASE_WAITLIST_DISPLAY)); }
    if ((path === "/" || path === "/index.html") && request.method === "GET") { await trackVisit(request, env, "/", url, ctx); return html(landingPage(COPY.en, (await getWaitlistCount(env)) + BASE_WAITLIST_DISPLAY)); }

    return new Response("Not Found", { status: 404, headers: SECURITY_HEADERS });
  },
};
