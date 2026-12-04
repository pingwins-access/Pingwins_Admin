# PINGWINS Web Platform & Admin Portal

Single Next.js application serving both the public **PINGWINS** branding website (`pingwins.io`) and the authenticated **Admin Portal** (`admin.pingwins.io` or `/admin`).

## Domain & Subdomain Architecture

`src/proxy.js` inspects the incoming `Host` header:

- **`pingwins.io` / `www.pingwins.io` / `localhost:3000`**
  - `/` renders the dark-gold public **PINGWINS** product website (`src/app/page.jsx`) with mobile previews, workflow steps, and a contact inquiry form.
  - `/admin` and `/admin/*` open the authenticated Admin Portal.
- **`admin.pingwins.io` / `admin.localhost:3000`**
  - Requests to `/` rewrite directly to `/admin`, and subpaths (`/users`, `/orders`, `/certificates`, `/stickers`, `/galleries`, `/analytics`) rewrite to `/admin/*`.
  - **Authentication Gate (`src/components/AdminShell.jsx`)**: requires signing in with a Supabase account whose `public.users.role === 'Admin'` before any admin controls or records are exposed.

## Admin Portal Modules (`/admin/*`)

- **`/admin`** — Platform overview KPIs, recent certificates, and revenue splits.
- **`/admin/users`** — User directory, role assignment (`User`, `Business`, `Admin`), hardware `nfc_id` binding, and `sticker_count` allocation.
- **`/admin/orders`** — Hardware sticker & shipping fulfillment with USPS/UPS/FedEx tracking updates.
- **`/admin/certificates`** — Issued digital ownership certificates and search.
- **`/admin/stickers`** — Smart tag fleet registry and status telemetry.
- **`/admin/galleries`** — Connected galleries and 0.25% bonus revenue splits.
- **`/admin/analytics`** — Platform transaction volume and registry analytics.

## Deployment Notes (DNS / Reverse Proxy)

1. Point both `pingwins.io` and `admin.pingwins.io` (CNAME or A record) to this Next.js deployment.
2. Preserve the `Host` / `X-Forwarded-Host` header in your reverse proxy or hosting platform (Vercel / Cloudflare / Nginx) so `src/proxy.js` distinguishes `admin.pingwins.io` automatically.
3. Locally test subdomain routing using `http://admin.localhost:3000` (or `http://localhost:3000/admin`).

## Scripts

```bash
npm run dev    # Runs next dev --webpack -p 3000
npm run build  # Runs next build --webpack
npm run start  # Runs production server on port 3000
```
