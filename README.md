# Help at 2 A.M. — LPU Campus Emergency Help & Incident Reporting Platform

**Help at 2 A.M.** is a full-stack, mobile-first web application for students, visitors, and authorized staff at **Lovely Professional University (LPU), Phagwara, Punjab, India**. It provides fast access to verified campus emergency contacts, medical support, safety guidance, campus locations, incident reporting, and an administrative management portal.

> **Important:** Help at 2 A.M. complements campus emergency services and does not automatically dispatch responders unless officially integrated. In immediate emergencies in India, call **112**, Uni Health Centre (**01824-501227**), or LPU Security Control Room (**01824-444501**).

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** Next.js Route Handlers, Zod validation, `bcryptjs`
- **Database:** Prisma ORM — automatically uses **SQLite** locally (`file:./dev.db`) and **PostgreSQL** in production (`postgresql://...`) via `scripts/prepare-prisma.mjs`
- **Testing:** Vitest

---

## Deploying to Netlify via GitHub

Because Netlify functions are serverless and ephemeral, local SQLite files cannot persist in production. Use a hosted PostgreSQL database (such as **Netlify DB / Neon**, **Supabase**, or **Railway**):

1. **Push this repository to GitHub.**
2. **Import the repository in Netlify** (`Add new site` → `Import an existing project` → GitHub).
   - Build command: `npm run build` (auto-configured in `netlify.toml`)
   - Publish directory: `.next`
3. **Add Environment Variables in Netlify** (`Site configuration` → `Environment variables`):
   - `DATABASE_URL` = your PostgreSQL connection string (e.g. `postgresql://user:pass@host/db?sslmode=require`) — or connect **Netlify DB** (which sets `NETLIFY_DATABASE_URL` automatically).
   - `AUTH_SECRET` = a long random secret string (32+ characters).
   - `APP_URL` = your Netlify site URL (e.g. `https://your-site.netlify.app`).
   - `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` (optional, for the initial administrator account).
4. **Trigger a deploy** (`Deploys` → `Trigger deploy`).
   - During `npm run build` on Netlify, `scripts/prepare-prisma.mjs` automatically switches Prisma to PostgreSQL, generates the Linux Prisma Client (`rhel-openssl-3.0.x`), pushes the schema (`prisma db push`), and safely runs `prisma/seed.ts`.
   - Attachments up to 4 MB are stored directly in the PostgreSQL `ReportAttachment` table so uploads work reliably across serverless instances without local disk writes.

---

## Local Development Setup

```bash
cp .env.example .env
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build & Tests
```bash
npm test
npm run build
npm run start
```
