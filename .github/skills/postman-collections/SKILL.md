---
name: postman-collections
description: "Use when you want to generate, update, or maintain Postman collections for the invootex backend based on the current project routes and request schemas."
---

# Invootex Postman Collection Skill

Use this skill when you want to create or refresh workspace Postman collections for the invootex backend.

## When to use

- Generate or update Postman collections for `auth`, `health`, `dashboard`, `invoices`, `templates`, `trash`, and `users`
- Add example request bodies and auth headers for backend endpoints
- Sync Postman collections with the current backend routes

## What the skill does

1. Reads the current backend module routes and request schemas.
2. Builds category-based Postman collections for the `invootex` workspace.
3. Includes example request bodies for POST/PATCH endpoints.
4. Adds placeholder variables like `{{access_token}}`, `{{invoice_id}}`, and `{{item_id}}`.
5. Uses `http://localhost:5000` as the default base URL for generated requests.

## Endpoint mapping

- `auth` -> `/api/v1/auth/*`
- `health` -> `/`, `/api`, `/health`
- `dashboard` -> `/api/v1/dashboard/summary`
- `invoices` -> `/api/v1/invoices`, `/api/v1/invoices/:id`, `/api/v1/invoices/:id/status`, `/api/v1/invoices/:id/duplicate`, `/api/v1/invoices/:id/pdf`
- `templates` -> `/api/v1/templates`
- `trash` -> `/api/v1/trash`, `/api/v1/trash/:id/restore`, `/api/v1/trash/:id`
- `users` -> `/api/v1/users/me`, `/api/v1/users/me/export`

## How to execute

Ask the assistant one of the following:

- `Create or update Postman collections for invootex.`
- `Generate category-wise Postman collections for the backend.`
- `Sync the invootex Postman workspace collections with the backend routes.`

## Notes

- Ensure the Postman API key is available before running this workflow.
- Set `{{access_token}}` in Postman after logging in.
- Use `{{invoice_id}}` and `{{item_id}}` variables for route parameters.
