# NEXORA

**NEXORA** connects verified industry companies with university student graduation project teams. Companies publish real-world challenges, student teams submit proposals (with optional private PDF attachments), companies evaluate proposals and offer sponsorship, and accepted offers launch milestone-tracked projects through completion and mutual reviews.

> **Quiz & Code Walkthrough:** Read [`STUDY_GUIDE.md`](./STUDY_GUIDE.md) for a 100% plain-English breakdown of every file, how it works, and why each technology and pattern was chosen over alternatives.
>
> **Live Static Demo (GitHub Pages):** https://ahmed-maged-mohamed.github.io/nexora/  
> *(GitHub Pages hosts static files only, so the live demo runs with `VITE_DEMO_MODE=true` using browser `localStorage` + fictional seed data. Run locally below for the real Node.js + Express + MySQL backend.)*

---

## Tech Stack (per SRS)

- **Frontend:** React 18 (Vite), Tailwind CSS, React Router (`client/`)
- **Backend:** Node.js 20+, Express, Zod, bcryptjs, JWT, Multer, Helmet (`server/`)
- **Database:** MySQL 8.0+ via Prisma ORM (`server/prisma/schema.prisma`, `docker-compose.yml`)

---

## Quick Start

### 1. Start MySQL 8.0
Using Docker Compose (recommended):
```bash
docker compose up -d
```
*(Or point `DATABASE_URL` in `.env` to any local MySQL 8.0 instance such as MySQL Server, XAMPP, or Laragon.)*

### 2. Configure Environment Variables
```bash
cp .env.example .env
```
Edit `.env` if your MySQL host/user/password differs.

### 3. Install Dependencies & Initialize Database
```bash
npm run install:all
npm run db:push
npm run db:seed
```

### 4. Run Development Servers
In terminal 1 (Backend on `http://localhost:4000`):
```bash
npm run dev:server
```
In terminal 2 (Frontend on `http://localhost:5173`):
```bash
npm run dev:client
```

### Fictional Demo Accounts (Password: `Password123!`)
| Role | Email | Notes |
|---|---|---|
| **Admin** | `admin@nexora.demo` | Internal admin (cannot be publicly registered) |
| **Company (Approved)** | `nimbus@company.demo` | Can publish challenges & sponsor projects |
| **Company (Pending)** | `pending@company.demo` | Waiting in Admin verification queue |
| **Student (Team Leader)** | `student@nexora.demo` | Leader of Team Nova (Fictional Demo) |
| **Student (Member)** | `member@nexora.demo` | Member of Team Nova (Fictional Demo) |

---

## Scripts

- `npm run lint` — Run ESLint on both `server/` and `client/`
- `npm test` — Run unit tests + MySQL `AC-01`–`AC-07` integration tests
- `npm run build` — Build the React frontend for production
