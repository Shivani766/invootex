## Invootex backend planning decisions (MVP)

This document locks a few PRD ambiguities into concrete backend decisions so implementation stays consistent.

### Line items storage
- **Decision**: store `lineItems[]` embedded inside each `invoice` document.
- **Reason**: simplest MVP; avoids cross-collection consistency issues. We can normalize later if reporting needs emerge.

### Account lockout
- **Decision**: implement lockout on the `users` document using `failedLoginCount` + `lockUntil` (Date).
- **Reason**: TTL indexes aren’t a good fit for “unlock after X minutes” on an incrementing counter; `lockUntil` is deterministic and easy to enforce.

### Refresh token sessions
- **Decision**: store refresh tokens as **sessions** on the user (multi-device ready).
- **Shape**: `sessions: [{ _id, refreshTokenHash, createdAt, lastUsedAt, userAgent?, ip?, revokedAt? }]`
- **Reason**: avoids the single `refreshTokenHash` limitation and allows future “log out other devices”.

### Password reset flow
- **Decision**: use **tokenized reset link** (not OTP) for MVP.
- **Implementation**: generate a random token, store only a hash on the user with an expiry timestamp; email a link containing the raw token.
- **Reason**: fewer moving parts than OTP verification, good UX, and consistent with “don’t store secrets in plaintext”.

### Invoice number auto-increment
- **Decision**: use an atomic counter collection `invoice_counters` keyed by `{ userId, year }`.
- **Format**: `INV-YYYY-NNN` where `NNN` is a zero-padded sequence per user per year.
- **Reason**: avoids race conditions of “read max then +1”.

### Trash behavior
- **Decision**: soft-delete invoices with `isDeleted: true` and `deletedAt: now`, and expose explicit restore/permanent-delete endpoints.
- **No TTL**: no auto-expiration for MVP (PRD describes a “confirmation step”, not a timed recycle bin).

### PDF endpoint strategy
- **Decision**: implement `GET /api/v1/invoices/:id/pdf` contract now; for MVP it may return a `501 NOT_IMPLEMENTED` unless we decide server-side PDF is required.
- **Reason**: keeps API surface stable while allowing frontend-first PDF rendering initially.

