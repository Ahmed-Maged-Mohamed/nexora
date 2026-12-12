# NEXORA — Complete Code & Quiz Study Guide

Use this guide to understand **100% of the codebase**: what every file does, how requests flow end-to-end, and **why we chose every technology/pattern instead of alternatives**.

---

## 1. Big Picture: How a Request Travels Through NEXORA

```text
Browser (React SPA on :5173)
  │  fetch('/api/...', { credentials: 'include', headers: { 'X-CSRF-Token': ... } })
  ▼
Vite Dev Proxy  ──►  Express Server (:4000)
                       1. helmet()          → adds security HTTP headers
                       2. cors()            → allows only CLIENT_ORIGIN with cookies
                       3. cookieParser()    → parses HttpOnly JWT & CSRF cookies
                       4. rateLimit()       → blocks brute-force floods
                       5. verifyCsrf()      → checks X-CSRF-Token matches cookie on writes
                       6. Route middleware  → requireAuth (JWT + live DB suspended check)
                                              requireRole / requireApprovedCompany
                                              uploadPdfMiddleware (optional PDF)
                                              validate(zodSchema) (field validation)
                       7. Controller        → tiny wrapper: passes req data to service
                       8. Service           → enforces Business Rules, Table 23 State Machine,
                                              Prisma $transaction, creates Notifications
                       9. Prisma ORM        → runs parameterized SQL against MySQL 8.0
                      10. errorHandler()    → returns uniform { success: false, error: {...} }
```

Every JSON response follows the SRS §5.3 envelope:
- Success: `{ "success": true, "data": { ... } }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": { ... } } }`

---

## 2. "Why Did We Use This Instead of Alternatives?" (Top Quiz Questions)

### Frontend
1. **Why React + Vite instead of Next.js or plain HTML/JS?**
   - SRS §2.5 explicitly specifies React (Vite) + Tailwind CSS.
   - Vite builds a clean Single-Page App (SPA) talking to our Express REST API without Next.js's extra SSR/App Router server layer.
   - Compared to plain Vanilla JS, React keeps UI state (forms, modals, role menus, light/dark mode) declarative and prevents XSS automatically by escaping JSX text.
2. **Why Tailwind CSS instead of plain CSS or Bootstrap?**
   - Required by SRS §2.5. Utility classes keep styling directly next to markup, make responsive breakpoints (`375px`–`1440px`) trivial (`md:grid-cols-3`), and enable light/dark mode (`dark:` classes) in ~15 lines (`ThemeContext.jsx`).
3. **Why Context API (`AuthContext`, `ThemeContext`) instead of Redux?**
   - We only share two tiny global values (logged-in user + dark theme). Redux would add actions, slices, and boilerplate for zero benefit.
4. **Why a custom 30-line `SimpleChart.jsx` instead of Chart.js / Recharts?**
   - Dashboards (`FR-41`, `FR-43`) only need clean status/funnel bar charts. Writing it ourselves keeps bundle size tiny and means you can explain every line in your quiz.
5. **Why plain JavaScript instead of TypeScript?**
   - SRS does not require TypeScript. Plain JS cuts boilerplate, config files, and type annotations so the project stays small and readable.
6. **Why is `primary` a CSS variable (`rgb(var(--primary))`) instead of the SRS hex `#6366F1`?**
   - `#6366F1` on white measured **4.47:1**, just under the **WCAG AA minimum of 4.5:1** for normal text (`NFR-07`). `index.css` sets `--primary` to `#4F46E5` (6.3:1 on white) in light mode and `#818CF8` (6.0:1 on dark slate) inside `.dark`. One variable fixes every link, button and heading in both themes; the exact SRS color still lives in the logo.
7. **Why the native `<dialog>` element for `Modal` instead of a `<div>` overlay?**
   - `dialog.showModal()` gives focus trapping, a backdrop, the top layer, and **Escape to close** for free. A hand-made `<div role="dialog">` needs all of that written by hand (it had none of it before).
8. **Why `useId()` in `Input`, `Select` and `Textarea`?**
   - `<label htmlFor="x">` only connects to a field whose `id` is `"x"`. No page passed an `id`, so screen readers announced 80 fields with no name. `useId()` generates a unique id per field, fixing all of them in one place.
9. **Why are the challenge filters stored in the URL (`useSearchParams`) instead of `useState`?**
   - With `useState`, pressing Back from a challenge reset the search. In the URL (`#/challenges?q=react&sort=deadline`), filters survive Back, refresh, and shared links, and the code got shorter because the URL **is** the query string we send to `/api/challenges`.
10. **Why wait 300 ms before searching (debounce)?**
    - Without it, typing "anomaly" sends 7 API requests. A `setTimeout` that is cleared on every keystroke (the effect's cleanup function) sends one request after the user pauses.

### Backend
11. **Why Express instead of NestJS or Node's built-in `http` module?**
   - Required by SRS §2.5. NestJS adds decorators, classes, and DI containers (overkill here). Raw `http` requires manual routing, body parsing, and middleware wiring. Express gives a clean middleware pipeline in ~35 lines (`app.js`).
12. **Why separate `routes/`, `controllers/`, `services/`, `validators/`, `middleware/`?**
   - Explicitly required by `NFR-06` (Maintainability).
   - **Routes** map HTTP verbs + paths to middleware and controllers.
   - **Middleware** handles cross-cutting security (auth, CSRF, uploads, validation).
   - **Controllers** translate HTTP (`req.params`, `req.body`, `res.status`) without business rules.
   - **Services** hold all business rules, state transitions, and DB transactions—so they are easy to read and test.
   - **Validators** (`Zod`) validate input shapes before any DB code runs.
13. **Why Zod instead of manual `if` checks?**
   - One 5-line schema validates types, min/max lengths, emails, enums, and dates, and automatically formats `{ details: { field: "reason" } }` for inline UI errors (SRS §5.3).

### Database & ORM
14. **Why MySQL instead of MongoDB or SQLite?**
   - Required by SRS §2.4 & §7.1.
   - NEXORA has **17 tightly related tables** (`users → teams → proposals → sponsorships → projects → milestones → reviews`). Relational foreign keys, unique composite indexes (`@@unique([challengeId, teamId])`), and ACID transactions enforce data integrity at the database level—unlike MongoDB (no native multi-collection relational constraints) or SQLite (single-file DB not meant for concurrent multi-instance servers, `NFR-12`).
15. **Why Prisma ORM instead of raw `mysql2` SQL queries or Sequelize?**
    - Explicitly specified by SRS §1.6, §2.1, §5.2, §6.8.
    - All 17 tables live in one readable `schema.prisma`.
    - Prisma uses **parameterized queries automatically** (prevents SQL injection, `NFR-03`).
    - Multi-step atomic operations (`prisma.$transaction`) take 5 lines (`NFR-05`).

### Security
16. **Why `bcryptjs` (cost 10) instead of SHA-256 or MD5 for passwords?**
    - SHA-256/MD5 are fast hashes—an attacker with a leaked DB can brute-force billions of guesses per second. `bcrypt` is intentionally slow with a built-in per-password random salt (`NFR-01`).
17. **Why JWT in an `HttpOnly`, `SameSite=Lax` cookie instead of `localStorage` or server-memory sessions?**
    - **`localStorage`** is readable by JavaScript, so any XSS bug could steal the token. `HttpOnly` cookies cannot be read by JS (`NFR-01`).
    - **In-memory server sessions** break horizontal scaling (`NFR-12`: *"the API shall keep no session state in memory"*). Signed JWTs are stateless.
    - **Wait: if JWT is stateless, how do we block a suspended user immediately (`FR-09`, `BR-03`)?** Look at `server/src/middleware/auth.js`: on every protected request, `requireAuth` verifies the JWT **and** queries `prisma.user.findUnique(...)` to verify `user.status !== 'SUSPENDED'`.
18. **Why Double-Submit CSRF Token (`csrf.js`) if we already use `SameSite=Lax`?**
    - `NFR-02` explicitly requires CSRF token protection on state-changing requests. On load, the SPA calls `GET /api/auth/csrf`, which sets a `nexora_csrf` cookie and returns the token. On every `POST/PUT/PATCH/DELETE`, `api.js` sends `X-CSRF-Token`. An attacker on another site cannot read our cookie/header due to the Same-Origin Policy, and `crypto.timingSafeEqual` verifies both match.
19. **Why 4-layer PDF upload validation + private `server/uploads/` (`upload.js`)?**
    - Simply checking `.pdf` or `Content-Type` can be spoofed by renaming `virus.exe` to `virus.pdf`.
    - `saveValidatedPdf` checks **(1) `.pdf` extension**, **(2) `application/pdf` MIME**, **(3) `%PDF-` magic bytes** in the actual file header, and **(4) `<= 5 MB`** (`NFR-04`, `BR-14`).
    - Files are saved with random UUID names in `server/uploads/` which is **never** exposed via `express.static`. Downloads go through `GET /api/proposals/:id/attachments/:attachmentId`, which checks that the caller is the submitting team, challenge owner, or Admin (`FR-27`).

---

## 3. Exact File-by-File Map

### Backend (`server/`)
| File | What it does |
|---|---|
| `prisma/schema.prisma` | Defines all 17 MySQL tables, enums, foreign keys, and unique constraints (`BR-01`, `BR-06`, `BR-11`, `BR-15`). |
| `prisma/seed.js` | Inserts fictional demo accounts, categories, challenges, team, and an active project. Creates the internal Admin (`BR-02`). |
| `src/server.js` | Entry point: calls `createApp()` and starts listening on `PORT`. |
| `src/app.js` | Configures `helmet`, `cors`, `cookieParser`, `express.json`, `rateLimit`, `verifyCsrf`, mounts `/api`, and attaches `errorHandler`. |
| `src/config/env.js` | Loads `.env` variables with safe defaults. |
| `src/config/prisma.js` | Exports one shared `PrismaClient` instance. |
| `src/utils/errors.js` | `AppError` class, `asyncHandler` wrapper, and `ok()` response helper. |
| `src/utils/transitions.js` | **SRS Table 23 State Machine** (`ALLOWED_TRANSITIONS` + `assertTransition`) enforcing `BR-13`. |
| `src/middleware/auth.js` | Signs/clears `HttpOnly` JWT cookies, checks suspended status on every request (`FR-09`), enforces RBAC & approved-company guard (`BR-04`). |
| `src/middleware/csrf.js` | Issues and verifies double-submit CSRF tokens (`NFR-02`). |
| `src/middleware/upload.js` | `multer` memory buffer + 4-layer PDF validation + private disk write (`NFR-04`). |
| `src/middleware/validate.js` | Runs Zod schemas and formats field-level validation errors. |
| `src/middleware/errorHandler.js` | Converts `AppError`, `MulterError`, and Prisma errors (`P2002`, `P2025`) into uniform JSON without leaking secrets (`NFR-15`). |
| `src/validators/*.js` | Zod schemas for Auth/Profiles, Teams, Challenges/Categories, Proposals/Sponsorships/Projects/Milestones/Reviews, and Admin/Reports/Contact. |
| `src/services/auth.service.js` | Register (rejects duplicate email; hashes password), Login, Change Password, Update Student/Company Profiles. |
| `src/services/team.service.js` | Transactional team creation (`NFR-05`), invite by email, cancel invite, transactional accept/decline invite, remove non-leader member. |
| `src/services/challenge.service.js` | Paginated search/filter/sort (`FR-21`), visibility enforcement, company CRUD & Table 23 status transitions. |
| `src/services/proposal.service.js` | Leader-only submit (`BR-05`), unique `(challenge, team)` (`BR-06`), deadline/open check (`BR-07`), private PDF download auth (`FR-27`), withdraw, company evaluate (`BR-08`, `BR-10`). |
| `src/services/sponsorship.service.js` | Offer creation (`BR-12`), cancel, expiry check, and **transactional offer acceptance** that verifies no project exists, marks offer `ACCEPTED`, creates `ACTIVE` project, and notifies company (`FR-33`, `BR-11`, `NFR-05`). |
| `src/services/project.service.js` | Milestone CRUD, team submission, company approve/request revision, project completion (requires all milestones approved), and 1-per-participant reviews (`BR-15`). |
| `src/services/notification.service.js` | Creates in-app notifications (`FR-39`) and marks one/all read (`FR-40`). |
| `src/services/admin.service.js` | Live landing stats (`FR-02`), public companies (`FR-05`), contact form (`FR-03`), role dashboards (`FR-41`/`FR-43`), user suspension (`BR-16`), company verification with audit trail (`NFR-18`), challenge moderation, categories, reports. |
| `src/controllers/*.js` | Thin 3–5 line HTTP wrappers delegating to services. |
| `src/routes/*.js` | Maps every SRS Table 15 endpoint group under `/api`. |
| `tests/api.test.js` | Unit tests (state machine, PDF guard, CSRF, admin registration block) + full MySQL `AC-01`–`AC-07` workflow test. |

### Frontend (`client/src/`)
| File | What it does |
|---|---|
| `services/api.js` | Single `fetch` helper that fetches CSRF token once, sends cookies + `X-CSRF-Token`, handles JSON & `FormData`, and throws structured errors. If the server can't be reached at all, it throws a readable "Can't reach the NEXORA server" message instead of the browser's "Failed to fetch". |
| `services/demoApi.js` | Fake in-browser API used only by the GitHub Pages demo (`VITE_DEMO_MODE=true`): same endpoints, fictional data in `localStorage`. |
| `context/AuthContext.jsx` | Loads `/auth/me`, manages `user`, `login`, `register`, `logout`, and toast messages. |
| `context/ThemeContext.jsx` | Toggles `.dark` class on `<html>` and persists choice in `localStorage`. |
| `hooks/useAsync.js` | Reusable `loading`, `error`, and `fieldErrors` state helper. |
| `index.css` + `tailwind.config.js` | Define the `--primary` color per theme (passes WCAG AA contrast) and one visible `:focus-visible` outline for keyboard users. |
| `components/Layout.jsx` | Header with logo, desktop links for visitors, and a role-based sidebar for logged-in users. On phones one **Menu** button opens the same links as an overlay (closes on backdrop click, link click, or Escape). "Reset demo" asks for confirmation first. |
| `components/Logo.jsx` | The NEXORA logo as inline SVG (same drawing as `public/logo.svg`; `public/favicon.svg` is the browser tab icon). |
| `components/UI.jsx` | Shared `Card`, `Button`, `buttonClass()`, `Input`, `Textarea`, `Select`, `StatusBadge`, `DueDate`, `ErrorBanner`, `LoadError`, `EmptyState`, `Spinner`, `Modal` (native `<dialog>`), and `ConfirmDialog`. |
| `components/SimpleChart.jsx` | Clean CSS/Tailwind bar chart for live dashboards. |
| `components/ReportModal.jsx` | Popup form to report any challenge, proposal, company, or user (`FR-42`). |
| `pages/*.jsx` | 14 focused pages covering every visitor, student, company, and admin workflow. The main data pages (Landing, Dashboard, Challenges, Challenge detail, Companies, Teams, Proposals, Projects, Notifications) have three states: `Spinner` while loading, `LoadError` if the request failed, and an `EmptyState` only when the data really is empty. |

### UI patterns worth knowing
- **`buttonClass(variant)`**: returns the button's Tailwind classes, so a link can look like a button: `<Link to="/register" className={buttonClass()}>`. Putting a `<button>` inside an `<a>` is invalid HTML and gives keyboard users two stops for one action.
- **`DueDate`**: shows "Due in 60 days · 2/10/2027". The countdown is the number a graduating team plans around.
- **Load errors**: `.catch((err) => setLoadError(err.message))` next to the `.finally(...)` that stops the spinner. Without it, a failed request left the list empty and the page said "No challenges found", which was not true.
- **Landing page**: the hero shows a real open challenge from `/public/overview` instead of a decorative gradient; the live stats (`FR-02`) are one sentence; the FAQ uses native `<details>`/`<summary>`, so it opens and closes with no JavaScript.
- **Dashboard**: one next-step button per role (`NEXT_STEP`), and each number links to the page where you act on it (`METRIC_LINKS`).

### The logo
Two dark pillars are the **company** and the **student team**. The indigo bar between them is the **project** that joins them, in the SRS brand color `#6366F1`. Together they read as an **N**.

---

## 4. Likely Professor Quiz Questions (with Instant Answers)

1. **Q: How do you guarantee a team cannot submit a second proposal after withdrawing one (`BR-06`)?**
   - **A:** `proposals` has `@@unique([challengeId, teamId])` in `schema.prisma`, and withdrawing only updates `status = 'WITHDRAWN'` instead of deleting the row. So `proposal.service.js` (and MySQL's unique index) rejects any second submission with HTTP `409`.
2. **Q: How do you guarantee accepting a sponsorship offer cannot accidentally create two projects if clicked twice (`FR-33`, `BR-11`, `NFR-05`)?**
   - **A:** Two layers of defense: (1) `respondToOffer` runs inside `prisma.$transaction`, checking `offer.status === 'PENDING'` and `!offer.proposal.project` before inserting; (2) `projects` has `@unique` on both `proposalId` and `sponsorshipId` in MySQL, so even a race condition can never create two rows.
3. **Q: Why doesn't accepting a proposal create a project (`FR-30`, `BR-10`)?**
   - **A:** Because in `evaluateProposal` (`proposal.service.js`), setting `status = 'ACCEPTED'` only updates the proposal and notifies the team. A project is only created in `sponsorship.service.js` after the company sends an offer **and** the team leader accepts it.
4. **Q: How do you prove which administrator verified a company and when (`NFR-18`)?**
   - **A:** `company_profiles` has `verifiedAt` and `verifiedById` (foreign key to `users.id`). `admin.service.js`'s `verifyCompany()` sets both fields using `req.user.id` and `new Date()`.
5. **Q: What stops someone from registering as an Admin using Postman or `curl` (`BR-02`)?**
   - **A:** `auth.validator.js` restricts `role` to `z.enum(['STUDENT', 'COMPANY'])`. Any request with `role: 'ADMIN'` is rejected with `400 VALIDATION_ERROR` before reaching the database.
6. **Q: What stops an unverified company from creating a challenge directly via API (`BR-04`)?**
   - **A:** `POST /api/challenges` uses the `requireApprovedCompany` middleware (`auth.js`), which reads the company's live `verificationStatus` from MySQL and returns `403 COMPANY_NOT_APPROVED` unless it equals `'APPROVED'`.
7. **Q: What does the user see if the API server is down?**
   - **A:** `api.js` catches the failed `fetch` and throws "Can't reach the NEXORA server. Check your connection and try again." Each page's `.catch` stores that message in `loadError` and renders `<LoadError>`: the message plus a **Try again** button that reloads the page. The page never pretends the data is empty.
8. **Q: How is the frontend accessible (`NFR-07`)?**
   - **A:** Every form field has a connected label (`useId()` in `UI.jsx`); primary text passes WCAG AA 4.5:1 contrast in light and dark (`--primary` in `index.css`); every control shows a `:focus-visible` outline; dialogs use native `<dialog>` (focus trap + Escape); the phone menu has `aria-expanded` and closes on Escape; status badges show text, not just color.
9. **Q: Why does the challenge search still work after pressing Back?**
   - **A:** The filters live in the URL query string via `useSearchParams` (`ChallengesPage.jsx`). Back restores the previous URL, and the page reads its filters from it.
