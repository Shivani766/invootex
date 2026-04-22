## Invootex Backend (API)

### Requirements
- Node.js (Active LTS)
- MongoDB (local) or MongoDB Atlas

### Setup
1. Copy env template:
   - `backend/.env.example` → `backend/.env`
2. Set `MONGODB_URI`, JWT secrets, and `CORS_ORIGINS`.
3. For local MongoDB, use:
   - `MONGODB_URI=mongodb://localhost:27017/invootex`

### Run locally

```bash
npm install
npm run dev
```

### Common startup issues
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET too small`:
  - Use at least 64 characters each.
  - Generate quickly:
    - `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
- Mongo connection failure:
  - Make sure MongoDB is running locally or use a valid Atlas URI in `MONGODB_URI`.
  - Optional: keep `ALLOW_IN_MEMORY_DB_FALLBACK=true` in development to auto-start an in-memory MongoDB when primary DB is unreachable.

### Scripts
- `npm run dev`: run API with hot reload
- `npm run typecheck`: TypeScript typecheck
- `npm run build`: compile to `dist/`
- `npm start`: run compiled server
- `npm test`: run integration tests

### Endpoints (v1)
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `DELETE /api/v1/users/me`
- `GET /api/v1/users/me/export`
- `GET /api/v1/dashboard/summary`
- `GET /api/v1/templates`
- `GET /api/v1/invoices`
- `POST /api/v1/invoices`
- `GET /api/v1/invoices/:id`
- `PATCH /api/v1/invoices/:id`
- `PATCH /api/v1/invoices/:id/status`
- `DELETE /api/v1/invoices/:id` (soft delete)
- `POST /api/v1/invoices/:id/duplicate`
- `GET /api/v1/invoices/:id/pdf` (501 for now)
- `GET /api/v1/trash`
- `POST /api/v1/trash/:id/restore`
- `DELETE /api/v1/trash/:id` (requires `confirmText=DELETE`)

