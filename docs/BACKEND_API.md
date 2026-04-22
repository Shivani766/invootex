## Invootex API (v1)

Base path: `/api/v1`

### Response shape

Success:

```json
{ "success": true, "data": {} }
```

Error:

```json
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human readable" } }
```

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh` (uses HttpOnly refresh cookie)
- `POST /auth/logout`
- `POST /auth/forgot-password` (always returns success)
- `POST /auth/reset-password`

### Users
- `GET /users/me`
- `PATCH /users/me`
- `DELETE /users/me` (requires `{ "confirmText": "DELETE" }`)
- `GET /users/me/export`

### Dashboard
- `GET /dashboard/summary`

### Templates
- `GET /templates` (filtered by plan)

### Invoices
- `GET /invoices` (pagination: `page`, `limit`; optional `status`, `q`, `sort`)
- `POST /invoices`
- `GET /invoices/:id`
- `PATCH /invoices/:id` (draft-only edits)
- `PATCH /invoices/:id/status`
- `DELETE /invoices/:id` (soft delete)
- `POST /invoices/:id/duplicate`
- `GET /invoices/:id/pdf` (not implemented yet)

### Trash
- `GET /trash`
- `POST /trash/:id/restore`
- `DELETE /trash/:id` (requires `{ "confirmText": "DELETE" }`)

