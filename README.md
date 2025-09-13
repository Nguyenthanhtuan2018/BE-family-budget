# Family Budget Backend (Express + Postgres-ready)

This backend runs **with or without Postgres**. For production, use **Postgres** (Neon/Supabase).

## 1) Local Setup
```bash
npm install
cp .env.example .env
# edit .env → DATABASE_URL=postgres://... (Neon/Supabase)
npm run db:init        # create tables
npm run seed:admin     # create admin user from ADMIN_EMAIL/PASSWORD
npm start              # or npm run dev
```

### Test
```bash
curl http://localhost:3000/health
curl -X POST http://localhost:3000/api/transactions -H 'Content-Type: application/json' -d '{"type":"expense","amount":120000,"currency":"VND","occurred_at":"2025-09-13T09:10:00+07:00","note":"Banh mi"}'
curl http://localhost:3000/api/transactions
```

## 2) Create Postgres (Neon or Supabase)

### Neon (Free)
1. Go to neon.tech → Sign up → Create project.
2. Copy the **connection string** (`postgres://USER:PASSWORD@HOST:PORT/DBNAME`).
3. In `.env`, set:
```
DATABASE_URL=postgres://USER:PASSWORD@HOST:PORT/DBNAME
PGSSL=true
```
4. Init tables: `npm run db:init`  
5. Seed admin: `npm run seed:admin`

### Supabase (Free)
1. App.supabase.com → New project → Postgres password.  
2. Settings → Database → Connection string (Node).
3. Set `.env` as above → run `db:init` & `seed:admin`.

> **Security**: The sample uses `ADMIN_PASSWORD=123456` for convenience. **DO NOT** keep this in production.
> Change to a strong password immediately (at least 12 chars, mixed case, digits, symbols).

## 3) Deploy on Render
- Build: `npm install`
- Start: `npm start`
- Env:
  - `DATABASE_URL=postgres://...`
  - `PGSSL=true`
  - `CORS_ORIGIN=https://<your-fe>.pages.dev`
  - `ADMIN_EMAIL=...` (optional for seeding)
  - `ADMIN_PASSWORD=...` (optional for seeding)
- First deploy → open shell (or locally) to run:
  - `npm run db:init`
  - `npm run seed:admin`

## Tables
- `users(id, email UNIQUE, role, hashed_password, created_at)`
- `transactions(id, account_id, type, amount, currency, occurred_at, note, shared, splits)`
- `budgets(id, month, category_id, amount)`

The `seed:admin` script **hashes** the password using **bcryptjs** before storing. No plain-text password is saved.


## Auth (JWT)
- `POST /auth/login` with `{ "email": "...", "password": "..." }` returns `{ token, user }`.
- Set in `.env`:
```
JWT_SECRET=dev-secret-change-me   # change in production
JWT_EXPIRES=7d
```
- Example:
```bash
curl -X POST http://localhost:3000/auth/login -H 'Content-Type: application/json'   -d '{"email":"admin@example.com","password":"123456"}'
```
