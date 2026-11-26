# Help at 2 A.M. — LPU Campus Emergency Help & Incident Reporting Platform

**Help at 2 A.M.** is a full-stack, mobile-first web application for students, visitors, and authorized staff at **Lovely Professional University (LPU), Phagwara, Punjab, India**. It provides fast access to verified campus emergency contacts, medical support, safety guidance, campus locations, incident reporting, and an administrative management portal.

> **Important:** Help at 2 A.M. complements campus emergency services and does not automatically dispatch responders unless officially integrated. In immediate emergencies in India, call **112**, Uni Health Centre (**01824-501227**), or LPU Security Control Room (**01824-444501**).

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** Next.js Route Handlers, Zod validation, `bcryptjs`
- **Database:** Prisma ORM (SQLite by default for local run; PostgreSQL schema provided at `prisma/schema.postgresql.prisma`)
- **Testing:** Vitest

---

## Setup & Deployment

### 1. Environment Variables
```bash
cp .env.example .env
```
Configure in `.env`:
- `DATABASE_URL`: SQLite (`file:./dev.db`) or PostgreSQL (`postgresql://...`)
- `AUTH_SECRET`: Strong random secret string (32+ characters)
- `APP_URL`: Public URL (`https://...` in production)
- `COOKIE_SECURE`: `"true"` when serving over HTTPS
- `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`: Initial Super Admin credentials for seeding
- Optional `SMTP_*` variables for email notifications

### 2. Database Setup & Seed
For local SQLite:
```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
```
For PostgreSQL production:
```bash
cp prisma/schema.postgresql.prisma prisma/schema.prisma
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

### 3. Build & Run
```bash
npm run build
npm run start
```
For development: `npm run dev`.

### 4. Tests
```bash
npm test
```

---

## Seeded Campus Data

The seed script populates publicly published LPU contact lines (Uni Health Centre `01824-501227` / `01824-444079`, Pharmacy `01824-444068`, Security Control Room `01824-444501`, CCTV Room `01824-444549`, Division of Student Welfare `01824-444234`, University Exchange `01824-517000`, Grievance Nodal Officer `01824-520150`), India `112`, key campus locations (Main Gates, Block 03 Uni Health Centre, Uni-Mall, BH/GH hostel zones, Academic Blocks), and marks block-specific warden extensions as `Awaiting verification` until verified by an administrator in `/admin/contacts`.

---

## Security Highlights

- Server-side RBAC on all `/admin/*`, `/dashboard/*`, and privileged `/api/*` routes.
- Public registration restricted to `STUDENT`, `STAFF`, and `VISITOR` (only `SUPER_ADMIN` can assign admin roles).
- DB-backed opaque session tokens (HMAC-SHA256 hashed) with HTTP-only `SameSite=Lax` cookies.
- Origin/Host validation, sliding-window rate limiting, magic-byte attachment verification (`storage/uploads/`), and audit logging (`AuditLog`).
