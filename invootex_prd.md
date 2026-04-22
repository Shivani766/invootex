Invootex
Smart Invoicing. Zero Friction.
Product Requirements Document · v1.0 · April 2026
Full-Stack SaaS · Invoice Generator · MERN + Next.js
Primary
Highlight
Display font
#0D0618 — Deep Royal Dark
#A78BFA — Lavender Light
Accent
#7C3AED — Royal Purple
Surface
Fraunces
Body font
#F5F3FF — Ghost Lavender
DM Sans
Invootex
Product Requirements Document  ·  v1.0
1. Executive Summary
Invootex is a full-stack SaaS web application for freelancers, small businesses, and agencies to create,
customize, and manage professional invoices. It prioritizes speed, design quality, and simplicity — no bloat, no
learning curve.
Business model: Freemium — Free tier (permanent) and Pro at $6/month.
Goal
Target metric
Invoice creation speed
< 60 seconds from login to PDF
User retention
40% DAU/MAU at 3 months
Free → paid conversion
Performance
8%+ conversion rate
Lighthouse score ≥ 90 on all pages
2. Tech Stack
Frontend — www.invootex.com (Vercel)
Layer
Choice
Notes
Framework
Next.js (App Router)
React, TypeScript, SSR/SSG
Styling
Tailwind CSS + shadcn/ui
Customized to Invootex theme
Server state
TanStack Query
Caching, retries, invalidation
HTTP client
Axios
withCredentials + refresh interceptor
Forms
React Hook Form + Zod
Validated before submission
PDF client
@react-pdf/renderer
Or jsPDF + html2canvas
Signature
react-signature-canvas
Canvas draw + font-based
Animations
Framer Motion
Page transitions, micro-interactions
Deployment
Vercel
Backend — api.invootex.com (Render / Railway)
Layer
Choice
Env vars set in dashboard
Notes
Runtime
Node.js (Active LTS)
Verify at build time — never
hardcode
Framework
Express + TypeScript
Strict mode, verify latest stable
invootex.com
Page 2
Invootex
Product Requirements Document  ·  v1.0
Layer
Choice
Notes
Database
MongoDB Atlas
Cloud-hosted, IP allowlist required
ODM
Mongoose
Match driver / Atlas docs
Auth
Email/Password only
No OAuth in v1
JWT
jsonwebtoken
Access 15m (Bearer) + Refresh 7d
(cookie)
Validation
Zod
Every route body/query/params
Security
helmet + cors + rate-limit + mongo-sanitize
In middleware stack order
Password
bcryptjs (cost 10+)
Also used for hashed refresh
tokens
Email
Nodemailer (Resend/SendGrid)
Password reset, notifications
PDF server
Puppeteer or pdfkit
Server-side PDF generation
Logging
Winston
No passwords/tokens/PII in logs
Monitoring
Deployment
Sentry
Render / Railway
scrubSensitiveData in beforeSend
Env vars set in dashboard
Database Collections (MongoDB Atlas)
Collection
Key fields
users
_id, name, email, passwordHash, plan, signatureType, signatureData,
loginAttempts, lockUntil, refreshTokenHash, isDeleted
invoices
_id, userId, invoiceNumber, status, templateId, font, colorScheme, from{}, to{},
dates, lineItems[], currency, taxPercent, discount, totals, notes, signatureData,
isDeleted, deletedAt
line_items
templates
_id, invoiceId, description, qty, unitPrice, total
_id, name, previewUrl, availableOnPlan, defaultFont, defaultColorScheme
invootex.com
Page 3
Invootex
Product Requirements Document  ·  v1.0
3. Architecture Overview
Three-zone architecture: Frontend (Next.js on Vercel) communicates with Backend (Express on Render) via
REST API using JWT Bearer tokens. Backend connects to MongoDB Atlas using Mongoose ODM. The refresh
token is stored as an HttpOnly cookie; the access token lives in memory only on the frontend.
Zone
URL
Stack
MongoDB Atlas
(cloud)
Deployment
Frontend
www.invootex.com
Next.js · Tailwind · TanStack Query
Vercel
Backend API
api.invootex.com
Node.js · Express · TypeScript · Zod
Database
Token Strategy
Atlas cluster
MongoDB · Mongoose ODM
Render / Railway
• Access token: 15 minutes — sent in Authorization: Bearer header only, stored in memory (never
localStorage)
• Refresh token: 7 days — HttpOnly; Secure; SameSite=Strict cookie, hashed with bcrypt before DB storage
• Rotation: new refresh token on every /auth/refresh call; full revocation on token reuse (breach signal)
• Account lockout: 5 failed login attempts triggers 15-minute lock via TTL index on loginAttempts
Middleware Stack Order (app.ts)
Or
der
Middleware
Purpose
1
Sentry requestHandler()
Must be first — captures all request context
2
helmet()
Secure HTTP headers (CSP, XSS, clickjacking)
3
cors({ origin: list, credentials: true })
Explicit origin allowlist only — never *
4
express.json({ limit: '10kb' })
Body parsing + payload size limit
5
express-mongo-sanitize()
Strips $ and . — NoSQL injection prevention
6
morgan('dev')
HTTP logging (development only)
7
rateLimit (100 req/min on /api)
Global rate limit
8
rateLimit (10 req/min on /auth)
Strict auth route rate limit
9
routes
All /api/v1/* routes mounted
10
Sentry errorHandler()
Before custom error handler
11
invootex.com
errorHandler
Central error → standard JSON response (last)
Page 4
Invootex
Product Requirements Document  ·  v1.0
4. Two Zones — Public vs App
Every route in Invootex belongs to one of two zones. The distinction drives middleware, redirects, and access
control decisions.
Zone
Public zone
App zone
Access
No login required
Description
Marketing site + auth pages. Redirect authenticated users
away from /login and /register to /dashboard.
Login required
5. Pages & Routes
Public Zone — No login required
Route
Page
All product pages. RequireAuth wrapper redirects
unauthenticated users to /login, preserving the intended
destination in route state.
Key sections
/
Home
Header (nav + CTA) · Hero · Features grid (6 cards) · Pricing
teaser · Footer
/pricing
Pricing
Free vs Pro comparison table · Feature list · CTA
/about
About
Brand story · Mission
/contact
Contact us
Contact form: name, email, message + submit
/privacy
Privacy policy
Legal text · GDPR note
/login
Login
Email + password form · Forgot password link · Register link
/register
/forgot-password
Register
Forgot password
Name · Email · Password · Confirm password · Login link
Email input · Send OTP/reset link button
App Zone — Login required (redirect to /login if not authenticated)
Route
Page
Key sections / actions
/dashboard
Dashboard
Step 1: template · Step 2: form · Step 3: customize · Step
4: signature + save
Stats cards · Recent 5 invoices with status badges ·
Quick-create CTA · Trash shortcut
/invoices
Invoice list
Search · Filter tabs (All/Draft/Published/Archived) · Sort ·
Paginated table · Row actions
/invoices/create
invootex.com
Create invoice
Page 5
Invootex
Product Requirements Document  ·  v1.0
Route
Page
Key sections / actions
/invoices/[id]
Invoice detail
PDF preview · Download · Change status · Duplicate ·
Move to trash
/invoices/[id]/edit
Edit invoice
Same 4-step form pre-filled · Draft invoices only
/trash
/settings
Trash
Settings
Soft-deleted list · Restore · Permanent delete (type
DELETE to confirm)
Profile (name) · Signature (font or draw) · Plan (Free/Pro)
· Danger zone (delete account)
invootex.com
Page 6
Invootex
Product Requirements Document  ·  v1.0
6. Feature Specifications
6.1 Authentication
• Email + password signup and login — no OAuth or social login in v1
• Zod-validated fields: email format, password >= 8 characters
• Forgot password via email OTP reset (Nodemailer)
• Account lockout: 5 failed attempts → 15-minute lock (TTL index on loginAttempts)
• JWT access token (15m) in memory only; refresh token (7d) in HttpOnly cookie
• Refresh token rotation: new token on every /auth/refresh; reuse triggers full revocation
6.2 Dashboard
• Stats cards: total invoices, total billed amount, draft count, archived count
• Recent invoices: last 5 with invoice number, client name, amount, status badge, date
• Status badges: Draft (gray) · Published (purple) · Archived (amber)
• Quick-create button: prominent CTA linking to /invoices/create
• Trash shortcut: link to /trash
6.3 Invoice Creation — 4-Step Wizard
Ste
p
Name
Detail
1
Choose template
Grid of 3–6 templates (Classic, Modern, Minimal). Selected card gets purple
border glow.
2
Invoice details
Tab A: type name → cursive font preview. Tab B: draw on canvas. Save as
Draft or Publish.
Invoice no. (auto-incremented, editable) · Dates · From/To fields · Dynamic
line items · Currency · Tax % · Discount (flat or %) · Notes/Terms
3
4
Customize
Signature + save
Font picker (4 options) · Color scheme (6 presets) · Toggle: show/hide tax,
discount, notes
6.4 Invoice Number Auto-Increment
• On creation, backend fetches user's highest existing invoice number
• Auto-assigns INV-{YYYY}-{N+1} format, e.g. INV-2026-042
• User can override the auto-assigned number manually
6.5 Invoice Statuses
invootex.com
Page 7
Invootex
Product Requirements Document  ·  v1.0
Status
Color
Meaning
Draft
Gray
Created but not finalized. Editable.
Published
Purple
Finalized / ready to share with client.
Archived
6.6 Invoice Actions
Amber/Yellow
Closed / no longer active.
• Download PDF: client-side (@react-pdf/renderer) or server-side (Puppeteer/pdfkit)
• Duplicate: clone existing invoice as a new draft (new invoice number auto-assigned)
• Move to trash: soft-delete — sets isDeleted: true, deletedAt: now
• Change status: manual transition between Draft / Published / Archived
6.7 Trash
• Lists all soft-deleted invoices (isDeleted: true) for the current user
• 0-day recovery window — trash is a confirmation step, not a timed recovery bin
• Restore: sets isDeleted: false, status: 'draft'
• Delete permanently: requires user to type exactly DELETE in a confirmation field
6.8 Signature
• Option A — Font based: user types name; rendered in selected cursive font
• Option B — Draw on canvas: free-hand using react-signature-canvas
• Saved as base64 string in user profile and embedded in invoice PDF
6.9 Multi-Currency
• Dropdown with all ISO 4217 currencies (symbol + code)
• Amounts formatted per locale using Intl.NumberFormat
• Raw numbers stored in DB; currency stored as ISO code (USD, INR, EUR, etc.)
invootex.com
Page 8
Invootex
Product Requirements Document  ·  v1.0
7. Pricing
Feature
Free Forever
Pro — $6/month
Invoices per month
5
Unlimited
Templates
1 (Classic only)
All templates
PDF download
Yes
Yes
Custom signature
Yes
Yes
Multi-currency
Yes
Yes
Invoice history
Last 30 days
Full history
Trash / soft delete
Yes
Yes
Priority support
No
Remove Invootex branding
8. API Endpoint Summary
Auth — /api/v1/auth
Method
Endpoint
Auth
No
Yes
Yes
Description
POST
/register
No
Register new user, create profile
POST
/login
No
Return access token + set refresh cookie
POST
/refresh
Cookie
Rotate refresh token, return new access token
POST
/logout
Yes
Clear refresh cookie + invalidate DB token
POST
POST
/forgot-password
/reset-password
No
No
Send OTP/reset link email
Verify OTP + set new password
Users — /api/v1/users
Method
Endpoint
Auth
Description
GET
/me
Yes
Get current user profile
PATCH
/me
Yes
Update name or signature
DELETE /me
GET
/me/export
Yes
Yes
Soft-delete account (requires DELETE confirmation text)
GDPR data export
invootex.com
Page 9
Invootex
Invoices — /api/v1/invoices
Method
Endpoint
Product Requirements Document  ·  v1.0
Auth
Description
GET
/
Yes
List all invoices (paginated, filterable, sortable)
POST
/
Yes
Create new invoice
GET
/:id
Yes
Get single invoice (assertOwnership)
PATCH
/:id
Yes
Update invoice fields
PATCH
/:id/status
Yes
Change status (draft/published/archived)
DELETE /:id
Yes
Soft-delete — move to trash
GET
POST
/:id/pdf
/:id/duplicate
Yes
Yes
Download PDF
Duplicate as new draft
Trash — /api/v1/trash
Method
Endpoint
Auth
Description
GET
/
Yes
List all soft-deleted invoices
POST
/:id/restore
Yes
Restore invoice to Draft status
DELETE /:id
Yes
Templates — /api/v1/templates
Method
Endpoint
Auth
Permanently delete (requires DELETE confirmation)
Description
GET
/
Yes
invootex.com
List templates available for the user's plan
Page 10
Invootex
Product Requirements Document  ·  v1.0
9. Security Checklist
Backend
• All secrets in .env — zero secrets hardcoded in source; .env in .gitignore
• Zod env validation at startup — app crashes on bad config (never runs misconfigured)
• JWT_ACCESS_SECRET and JWT_REFRESH_SECRET are different, each >= 64 hex chars
• Access token short-lived (15m) in Authorization header only — never in URL
• Refresh token in HttpOnly; Secure; SameSite=Strict cookie, hashed with bcrypt before DB
• Refresh token rotation on every use; reuse triggers full revocation for that user
• crypto.timingSafeEqual() for all token comparisons — never ===
• Account lockout: 5 failed attempts → 15-min lock (TTL index on loginAttempts)
• assertOwnership() in every controller — always 404, never 403 (no resource existence leak)
• All MongoDB queries filter by userId — cross-user data access impossible
• helmet() — secure HTTP headers (CSP, XSS, clickjacking protection)
• cors() with explicit origin list from env — never * with credentials
• express-mongo-sanitize() — strips $ and . from body/query/params
• express-rate-limit: 100 req/min global, 10 req/min on auth routes
• express.json({ limit: '10kb' }) — prevents payload size attacks
• Soft-delete pattern (isDeleted + deletedAt) on invoices
• TTL indexes on ephemeral data (login attempt records, soft-deleted)
• Winston logs in production — no passwords, tokens, API keys, or raw PII
• Sentry with beforeSend scrubbing — sensitive data stripped before transmission
• GET /health (liveness) + GET /ready (readiness, Mongo connected)
• npm audit clean — zero high/critical vulnerabilities before every deploy
Frontend
• Access token stored in memory only (tokenStore.ts) — never localStorage or sessionStorage
• Refresh token is HttpOnly cookie — JavaScript cannot read it
• Single-flight refresh queue — no duplicate refresh calls on concurrent 401 responses
• On failed refresh: clear token store + redirect to /login (preserves intended destination)
• DOMPurify on any dangerouslySetInnerHTML usage (invoice notes)
• URL validation before href/src — only http: and https: schemes accepted
• All forms validated with React Hook Form + Zod before submission
• Error boundary at root level — catches all render errors gracefully
• No console.log of tokens, passwords, or sensitive data in production
• VITE_* env vars validated with Zod at build time — no runtime crashes
invootex.com
Page 11
Invootex
• npm audit clean before every deployment
invootex.com
Product Requirements Document  ·  v1.0
Page 12
Invootex
Product Requirements Document  ·  v1.0
10. Folder Structure
Frontend (Next.js App Router)
src/app/(marketing)/ — Home, About, Pricing, Contact, Privacy
src/app/(auth)/ — Login, Register, Forgot password
src/app/(app)/ — Dashboard, Invoices, Trash, Settings (all protected)
src/components/ui/ — shadcn/ui design system components
src/components/invoice/ — InvoiceForm, InvoicePreview, LineItems, SignaturePad
src/components/layout/ — Header, Footer, Sidebar, RequireAuth
src/lib/api/client.ts — Axios base instance + withCredentials + interceptors
src/lib/api/refreshClient.ts — Separate instance for refresh (no interceptors, no loop)
src/lib/auth/AuthProvider.tsx — Context: user, login, logout, session bootstrap
src/lib/auth/tokenStore.ts — In-memory token (never localStorage)
src/features/invoices/ — TanStack Query hooks, types, api.ts
src/features/templates/ — Template hooks and types
Backend (Express + TypeScript)
src/config/env.ts — Zod-validated env, crash on startup if misconfigured
src/config/db.ts — mongoose.connect + disconnect
src/app.ts — Express app: middleware stack + route mounts
src/server.ts — DB connect → listen
src/middleware/requireAuth.ts — JWT verify → attach req.user
src/middleware/validate.ts — Zod schema factory → 400 on failure
src/middleware/errorHandler.ts— Central error → standard JSON response
src/modules/auth/ — routes, controller, service, schema
src/modules/users/ — routes, controller, service, model, schema
src/modules/invoices/ — routes, controller, service, model, schema
src/modules/templates/ — routes, controller, service, model
src/modules/trash/ — routes, controller, service
src/services/email.service.ts — Nodemailer wrapper
src/services/pdf.service.ts — PDF generation service
src/utils/jwt.ts — signAccess, signRefresh, verify
src/utils/ownershipCheck.ts — assertOwnership helper (always 404)
src/utils/invoiceNumber.ts — Auto-increment logic
src/utils/tokenCompare.ts — crypto.timingSafeEqual wrapper
invootex.com
Page 13
Invootex
Product Requirements Document  ·  v1.0
11. MVP Launch Scope (v1.0)
Feature
v1.0
Email auth (register / login / logout / reset)
Yes
Dashboard with stats + recent invoices
Yes
Invoice creation — 4-step wizard
Yes
3 invoice templates (Classic, Modern, Minimal)
Yes
Invoice customization (font, color, currency, tax, discount)
Yes
Signature (font-based + canvas draw)
Yes
Auto-increment invoice number
Yes
Status management (Draft / Published / Archived)
Yes
PDF download
Yes
Invoice duplication
Yes
Soft-delete + trash (0-day recovery)
Yes
Pricing page (Free / $6 Pro)
Yes
Marketing one-pager (5 public pages)
Yes
Settings / profile page
Yes
Stripe payment integration (Pro plan)
v2
Team / multi-user workspace
v2
Client email delivery of invoice
v2
Invoice analytics / reporting
v2
OAuth / social login
12. Document Maintenance
v2
Update this PRD when: a new feature or page is added, pricing tiers change, auth strategy changes, a new
template is introduced, or API endpoints are added/modified.
• Security review triggers: any change to cookie domain/SameSite/Secure, CORS origin list, OAuth redirect
URLs, or new public (no-auth) endpoints
• Dependency safety: before every package.json edit, web-search each dependency for latest stable version
+ CVE advisories. Never hardcode version numbers from documentation.
invootex.com
Page 14
Invootex
Product Requirements Document  ·  v1.0
• Version rule: use ^ ranges in package.json for application deps; confirm with npm show version before
committing
Invootex PRD v1.0 · Full-Stack SaaS Invoice Generator · April 2026
invootex.com
Page 15