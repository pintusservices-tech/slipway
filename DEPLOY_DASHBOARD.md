# Despliegue Real en Producción — Slipway Dashboard

Todo está preparado para desplegar el Dashboard real de **Slipway** (Next.js 16 + SQLite persistente + Stripe en vivo) en **menos de 5 minutos**.

---

## Opción A: Fly.io en Madrid (`mad`) — 1 comando (Recomendada)

1. Instala `flyctl` e inicia sesión (una sola vez):
   ```bash
   brew install flyctl
   fly auth login
   ```
2. Desde `/Users/isaacpintu/Desktop/Project`, despliega con volumen persistente `/data`:
   ```bash
   fly launch --no-deploy --copy-config --region mad
   fly deploy
   ```
3. Tu Dashboard quedará live con HTTPS automático en:
   `https://slipway-dashboard.fly.dev` (o el dominio propio que conectes con `fly certs add`).

---

## Opción B: Cualquier VPS Linux (Hetzner ~4 €/mes, DigitalOcean, etc.)

```bash
docker compose up -d --build
```
Pon Caddy o Nginx delante apuntando a `127.0.0.1:3000` para HTTPS automático. Todos los datos (SQLite `slipway.db`, `secret.key` y despliegues) se guardan en el volumen persistente `slipway_data` (`/data`).

---

## Conectar Webhook Real de Stripe (Actualización automática de planes)

Cuando tengas tu URL pública del Dashboard (ej. `https://slipway-dashboard.fly.dev`):
1. Ve a **Stripe Dashboard → Developers → Webhooks → + Add destination**:
   - **Endpoint URL:** `https://TU-DOMINIO/api/billing/webhook`
   - **Eventos:** `checkout.session.completed`, `customer.subscription.deleted`, `invoice.payment_failed`
2. Copia el **Signing secret (`whsec_...`)** y guárdalo como secreto:
   - En Fly.io: `fly secrets set STRIPE_WEBHOOK_SECRET=whsec_...`
   - En Docker/VPS: ponlo en `.env` y ejecuta `docker compose up -d`.

---

## Activar Alertas de Pago por Email en Stripe (1 clic)

Stripe protege las preferencias de notificación personal exclusivamente en su Dashboard (no existe endpoint en la API pública):
1. Abre directamente: https://dashboard.stripe.com/settings/user
2. Baja hasta **Communication preferences / Preferencias de comunicación**.
3. Activa **Successful payments (Pagos realizados con éxito)** y **Disputes (Disputas)**.
