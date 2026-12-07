# Nexora

Companies publish the real problems they face; students present solutions and win sponsorship
(internships, scholarships, prizes, research funding, job offers).

Written entirely in **HTML, CSS and JavaScript**, in three parts:

```
nexora/
├── frontend/            ← what the user sees (runs in the browser)
│   ├── index.html         page shell
│   ├── style.css          design
│   └── app.js             pages, forms, calls the backend API
├── backend/             ← the server (Node.js, JavaScript)
│   ├── server.js          web server: serves the frontend + the /api routes
│   ├── routes.js          the REST API and all permission rules
│   ├── db.js              connects to the database, loads demo data
│   ├── security.js        password hashing, session tokens
│   └── reset-db.js        wipes the database
├── database/            ← where the data lives (SQLite)
│   ├── schema.sql         tables: users, sessions, problems, submissions
│   ├── seed.js            demo data for a fresh database
│   └── nexora.db          the database file (created on first start)
└── package.json
```

No packages to install — it only uses what comes with Node.js.

## Run it

1. Install **Node.js 22.13 or newer** (<https://nodejs.org>).
2. In this folder run:

   ```
   npm start
   ```

3. Open <http://localhost:3000>.

Demo accounts (password `demo1234`): `student@demo.com`, `nimbus@demo.com`, `vertex@demo.com`.

To start over with a fresh database: stop the server, run `npm run reset-db`, start again.
To start with an empty database (no demo data), set `SEED_DEMO=false`.

## How the parts talk

```
Browser (frontend)  ──fetch /api/...──▶  Node.js server (backend)  ──SQL──▶  SQLite (database)
```

| Method | Path | Who | What |
|---|---|---|---|
| GET | `/api/state` | anyone | Problems, companies, counts — plus your own data when signed in |
| POST | `/api/auth/signup` | anyone | Create a company or student account |
| POST | `/api/auth/login` | anyone | Sign in (sets an HttpOnly session cookie) |
| POST | `/api/auth/logout` | signed in | Sign out |
| POST | `/api/problems` | company | Publish a problem |
| PUT | `/api/problems/:id` | owning company | Edit a problem |
| PATCH | `/api/problems/:id/status` | owning company | Open / close submissions |
| DELETE | `/api/problems/:id` | owning company | Delete a problem and its submissions |
| POST | `/api/problems/:id/submissions` | student | Submit a solution (open problems, once each) |
| DELETE | `/api/submissions/:id` | owning student | Withdraw while still under review |
| PATCH | `/api/submissions/:id/review` | owning company | Shortlist / sponsor / decline + feedback |

## Security built in

- Passwords hashed with scrypt; sessions are random tokens stored only as SHA-256 hashes.
- Session cookie is `HttpOnly` and `SameSite=Lax`; every write request must carry an
  `X-Requested-With` header (blocks cross-site form attacks).
- All permissions are checked on the server: a company can only change its own problems and
  review solutions to them; a student only sees their own submissions; a student's email is only
  shown to companies they applied to.
- Input is validated on the server (lengths, allowed values, dates, http/https links only);
  the frontend escapes everything it displays.
- Sign-in / sign-up attempts are rate-limited per IP; requests over 100 KB are rejected.

## Settings (environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Port to listen on |
| `HOST` | `127.0.0.1` | Use `0.0.0.0` to accept connections from other machines |
| `DB_PATH` | `database/nexora.db` | Where the database file lives |
| `SEED_DEMO` | `true` | Load demo data into an empty database |
| `COOKIE_SECURE` | `false` | Set `true` when served over HTTPS |

## Putting it online

Any host that runs Node.js and keeps files on disk works (a VPS, Render or Railway with a
persistent disk, etc.). Run `npm start` behind HTTPS with `HOST=0.0.0.0`, `COOKIE_SECURE=true`
and `SEED_DEMO=false`, and back up `database/nexora.db`.

Note: anyone can sign up as a "Company". Before a real launch you may want to verify companies
(e.g. require a company email domain or approve them manually).
