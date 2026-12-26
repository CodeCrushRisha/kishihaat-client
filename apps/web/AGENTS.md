# KrishiHaat — Project Specification & Agent Rules

## 1. Project Overview
KrishiHaat is a Farm-to-Home Harvest Pre-Order Platform for Bangladesh.
- Verified farmer groups (Operators) sell upcoming harvests directly to city buyers before harvest.
- Buyers pre-order in kg and pay online via SSLCommerz.
- Admin manages crop master data, verifies operators, and monitors analytics.
- AI feature powered by Google Gemini (server-side only).

## 2. Tech Stack
- Client: Next.js (App Router, TypeScript, Tailwind CSS) inside `apps/web`, framer-motion, better-auth client, react-hot-toast.
- Server: Express (ESM, modular pattern) in `kishihaat-server`, Mongoose, better-auth (MongoDB adapter), sslcommerz-lts, @google/genai.
- Database: MongoDB Atlas (5 app collections: users, crops, batches, orders, payments).

## 3. Server Modular Pattern
Each module in `kishihaat-server/src/modules/<name>/` must have:
- `<name>.model.js`
- `<name>.service.js`
- `<name>.controller.js`
- `<name>.route.js`
Modules: user, crop, batch, order, payment, ai.
Shared: `src/lib/db.js` (connectDB), `src/lib/auth.js` (betterAuth), `src/app.js`, `src/index.js`.

## 4. Database Schema (5 Collections)
1. users (BetterAuth user collection + additionalFields):
   role: 'user' | 'operator' | 'admin' (default 'user', input: false)
   phone, district (64 BD districts), address, farmName (operators only), isVerified (boolean, default false, operators only)
2. crops:
   name (unique), category ('Fruit'|'Vegetable'|'Rice & Grain'|'Fish'|'Honey & Dairy'|'Spice'), image, season, description, isActive (default true)
3. batches:
   cropId (ref crops), cropName, category, title, description, image, district, harvestDate,
   totalKg, availableKg, pricePerKg, minOrderKg, deliveryCharge,
   status ('open'|'dispatched'|'delivered'|'cancelled', default 'open'),
   operatorName, operatorEmail, farmName
4. orders:
   batchId (ref batches), batchTitle, cropName, image, harvestDate, operatorEmail, farmName,
   buyerName, buyerEmail, buyerPhone, deliveryAddress, deliveryDistrict,
   quantityKg, pricePerKg, deliveryCharge, totalAmount,
   status ('pending'|'confirmed'|'dispatched'|'delivered'|'failed'|'cancelled', default 'pending'),
   paymentStatus ('unpaid'|'paid'|'refund_pending', default 'unpaid'),
   tranId (unique)
5. payments:
   orderId, batchId, tranId, valId, amount, currency ('BDT'),
   status ('VALID'|'FAILED'|'CANCELLED'), cardType, buyerEmail, operatorEmail, cropName

## 5. Hard Business Rules (Server MUST enforce ALL)
1. Only operator with isVerified=true can create a batch; only from crop with isActive=true.
2. Buyer can order only from batch.status='open' AND harvestDate not passed.
3. quantityKg must be whole number, >= minOrderKg, <= availableKg.
4. totalAmount ALWAYS computed on server: quantityKg * pricePerKg + deliveryCharge. NEVER trust client.
5. availableKg decreases ONLY after SSLCommerz validation returns VALID.
6. Batch status transitions:
   open -> dispatched (confirmed orders -> dispatched)
   open -> cancelled (confirmed orders -> cancelled, paymentStatus='refund_pending')
   dispatched -> delivered (dispatched orders -> delivered)
   delivered/cancelled are FINAL.
7. Operator can edit batch only while status='open'; totalKg cannot go below kg already sold.
8. Batch can be deleted only if no confirmed orders exist.
9. Crop used by any batch cannot be deleted (set isActive=false instead).
10. Buyer sees only own orders; Operator sees only own batches + their orders.
11. Register: only 'user' or 'operator' accepted; anything else saved as 'user'. Admin cannot self-register.
12. Gemini API key stays server-side ONLY.

## 6. Auth & Security
- BetterAuth + MongoDB adapter. trustedOrigins = FRONTEND_URL.
- Server CORS: origin FRONTEND_URL, credentials true.
- All secrets in .env / .env.local (NEVER hardcode MongoDB URI, Gemini key, SSLCommerz password in source code).
- Password validation on register: min 6 chars, at least one uppercase and one lowercase.
- Google login gives 'user' role by default.

## 7. Payment (SSLCommerz)
- Use sslcommerz-lts. success_url / fail_url / cancel_url MUST point to deployed server (not localhost in production).
- On success: call SSLCommerz validate API first; if VALID, create payment doc, mark order confirmed/paid, decrement batch.availableKg.
- On fail/cancel: order failed, payment record FAILED/CANCELLED.

## 8. Pages & Routes (Client)
Public (main layout: Navbar + Footer):
- / (Home: hero, 6 latest open batches, How It Works 4 steps, extra section)
- /batches (all open batches grid, Sold Out badge, empty state)
- /batches/[id] (details, progress bar, pre-order form for buyers only)
- /about
- /login, /register (logged-in users go to own dashboard)
Payment: /payment/success, /payment/fail, /payment/cancel
Dashboard layout (collapsible sidebar + top bar, role-based menu):
- User: /dashboard/user, /dashboard/user/orders, /dashboard/user/payments
- Operator: /dashboard/operator, /dashboard/operator/add-batch, /dashboard/operator/my-batches, /dashboard/operator/my-batches/[id]
- Admin: /dashboard/admin, /dashboard/admin/crops, /dashboard/admin/users, /dashboard/admin/batches, /dashboard/admin/transactions
- Profile: /dashboard/profile
- 404 page for unknown routes.

Route protection:
- Logged-out user -> /login (preserve intended route).
- Wrong role -> own dashboard or Forbidden page.
- Logged-in user must NOT be redirected to /login on reload of private route.

## 9. Current Client State (from OpenCode scan)
- 14 TypeScript errors in apps/web (better-auth additionalFields typing, missing Tractor import in about/page.tsx, bad LucideIcon import in dashboard/shell.tsx, missing refund_pending in status-badge.tsx, string|undefined env errors in lib/actions/*).
- Leftover debug file: apps/web/type-probe.ts — DELETE it.
- Untracked, possibly finished files: login/register/about/ai/batches pages, payment flow, profile form, auth forms — review, fix, and commit with descriptive messages.
- Next: wire client pages to local Express/Mongo API in kishihaat-server.

## 10. Definition of Done (current sprint)
1. Delete apps/web/type-probe.ts.
2. Fix all 14 TypeScript errors; `npm run build` and `npm run typecheck` pass.
3. Commit untracked finished work with meaningful commit messages.
4. Connect client pages to local server API.
5. Keep commits small and descriptive (target: 20+ client commits, 12+ server commits overall).

## 11. Deployment Rules
- Frontend -> Vercel; Backend -> Vercel/Render; MongoDB -> Atlas.
- Add production domain to BetterAuth trustedOrigins and server CORS.
- SSLCommerz URLs point to deployed server, never localhost.
- No CORS / 404 / 504 errors; reload on any route must work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
