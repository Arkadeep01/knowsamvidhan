# KnowSamvidhan / Samvi

> **An interactive Constitution of India platform** — browse the constitutional text, ask an AI assistant grounded in constitutional data, take quizzes, track progress, and let admins manage content — all backed by a real cloud database.

**Repository:** `Arkadeep01/knowsamvidhan` · 
**Stack:** Next.js 16 + React 19 + TypeScript + Prisma on Turso · **AI:** Google Gemini ("Samvi")

---

## Table of contents

1. [What is this project?](#1-what-is-this-project)
2. [What can a user do?](#2-what-can-a-user-do)
3. [Tech stack (with icons)](#3-tech-stack-with-icons)
4. [Architecture & API design diagram](#4-architecture--api-design-diagram)
5. [How the implementation works](#5-how-the-implementation-works)
6. [Folder map](#6-folder-map)
7. [Data at a glance](#7-data-at-a-glance)
8. [How to use it — normal user](#8-how-to-use-it--normal-user)
9. [How to use it — admin](#9-how-to-use-it--admin)
10. [How to run it — developer](#10-how-to-run-it--developer)
11. [Environment variables](#11-environment-variables)
12. [Commands cheat sheet](#12-commands-cheat-sheet)
13. [Deployment notes](#13-deployment-notes)
14. [summary](#14-summary)

---

## 1. What is this project?

Most people find the Constitution of India hard to approach: it is long, legalistic, and scattered across many sources. **KnowSamvidhan** turns it into a guided learning product:

- 📖 **Read** the Preamble, 25 Parts, 504 Articles, 839 Clauses and 12 Schedules in a clean, numbered UI.
- 🧭 **Understand** amendments (106 of them) as a timeline with links to the Articles they change.
- 🤖 **Ask** "Samvi", an AI assistant that answers using a policy + semantic classification pipeline, Gemini generation, and citation verification.
- 🧠 **Test** yourself with level-based quizzes and saved attempts.
- 💬 **Give feedback**; the best comments appear as testimonials on the home page.
- 🛠️ **Administer** everything through protected admin screens.

The application is a **full-stack Next.js App Router project**. The UI is React/TypeScript, the API is a set of JSON route handlers under `app/api`, and persistence is **Prisma → libSQL adapter → Turso** cloud database.

A dedicated "Security dashboard" module was deliberately removed; only the **shared, application-wide** protections remain: JWT auth, sessions, RBAC, rate limiting, input sanitization and audit logging.

---

## 2. What can a user do?

| Feature | Route | What it does |
|---|---|---|
| 🏠 Home | `/` | Hero, verified Preamble snapshot, featured Articles, random Amendment cards, testimonials, footer stats. |
| 📜 Preamble | `/user_preamble` | Shows the verified Preamble text and "why it matters" notes. |
| 🧩 Parts | `/user_parts`, `/user_parts/[slug]` | Browse constitutional Parts and drill into each Part. |
| 📄 Articles | `/user_articles`, `/user_articles/[slug]` | Read Articles with official text, simple explanation, examples, tags, Clauses and amendment links. |
| 🗓️ Schedules | `/user_schedules`, `/user_schedules/[slug]` | Browse and read all 12 Schedules with enriched notes. |
| 📝 Amendments | `/user_amendments`, `/user_amendments/[slug]` | Chronological amendment timeline; detail view with related Articles and "other amendments". |
| 🧠 Quizzes | `/user_quiz` | Level-filtered quiz list, timed quiz screen, question navigator, submission, scored result with review. |
| 🤖 Samvi AI chat | `/user_chat` | Ask constitutional questions, get cited answers, browse/rename/restore conversations; guest mode supported. Conversation history is persisted. |
| 🔊 Text-to-speech | API `/api/tts` | Generates speech for AI answers (`wav` audio) via Gemini TTS. |
| 👤 Profile | `/user_profile` | User dashboard: profile, activity, quiz progress, feedback and admin overview. |
| 💬 Feedback | in `/user_chat` and `/feedback` admin view | Submit a 1–5 rating with an optional comment; registered users are attributed by their saved name. Public testimonials appear on the home page. |
| 🔐 Auth | `/signup`, `/user_login`, `/forgot-password`, `/reset-password` | Email/password sign-up with OTP verification, login, logout, password reset via emailed OTP/link. No OAuth/SSO is implemented. |

**Public vs protected:** the home page and public content APIs are open to everyone. The `user_*` screens (Preamble, Parts, Articles, Schedules, Amendments, Quiz, Chat, Profile), quiz attempts and all admin APIs require a logged-in session; most admin pages and every `/api/admin/*` endpoint additionally require `ADMIN` role. Role checks are enforced by `proxy.ts` and `lib/auth.ts`.

---

## 3. Tech stack (with icons)

3. Technologies Used

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,prisma,vercel,git,github" alt="Technology stack icons" />
</p>

Core Stack

<p>   <img src="https://img.shields.io/badge/NEXT.JS_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />   <img src="https://img.shields.io/badge/REACT_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />   <img src="https://img.shields.io/badge/TYPESCRIPT_5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />   <img src="https://img.shields.io/badge/TAILWIND_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" /> </p>

Database & ORM

<p>
  <img src="https://img.shields.io/badge/TURSO-4FF8D2?style=for-the-badge&logo=turso&logoColor=black" />
  <img src="https://img.shields.io/badge/LIBSQL-4B8BBE?style=for-the-badge&logo=sqlite&logoColor=white" />
  <img src="https://img.shields.io/badge/PRISMA_5.22-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
</p>

AI & Intelligence

<p>   <img src="https://img.shields.io/badge/GOOGLE_GEMINI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" />   <img src="https://img.shields.io/badge/SAMVI-AI_ASSISTANT-1A73E8?style=for-the-badge" /> </p>

Authentication & Security

<p>   <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />   <img src="https://img.shields.io/badge/BCRYPTJS-2C3E50?style=for-the-badge" />   <img src="https://img.shields.io/badge/DB--BACKED_SESSIONS-2563EB?style=for-the-badge" /> </p>

UI & Frontend

<p>   <img src="https://img.shields.io/badge/DM_SANS-444444?style=for-the-badge" />   <img src="https://img.shields.io/badge/PLAYFAIR_DISPLAY-444444?style=for-the-badge" />   <img src="https://img.shields.io/badge/GEORGIA_SERIF-444444?style=for-the-badge" />   <img src="https://img.shields.io/badge/RECHARTS-22B5BF?style=for-the-badge" />   <img src="https://img.shields.io/badge/FONTAWESOME-528DD7?style=for-the-badge&logo=fontawesome&logoColor=white" />   <img src="https://img.shields.io/badge/LUCIDE_ICONS-F7DF1E?style=for-the-badge" /> </p>

Email & Communication

<p>   <img src="https://img.shields.io/badge/RESEND-000000?style=for-the-badge&logo=resend&logoColor=white" /> </p>

Infrastructure & Deployment

<p>   <img src="https://img.shields.io/badge/VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white" />   <img src="https://img.shields.io/badge/NODE.JS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" /> </p>

Development & Quality

<p>   <img src="https://img.shields.io/badge/ESLINT_9-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" />   <img src="https://img.shields.io/badge/TYPESCRIPT_CHECK-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />   <img src="https://img.shields.io/badge/GIT-F05032?style=for-the-badge&logo=git&logoColor=white" />   <img src="https://img.shields.io/badge/GITHUB-181717?style=for-the-badge&logo=github&logoColor=white" />   <img src="https://img.shields.io/badge/NODE_TEST_RUNNER-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />   <img src="https://img.shields.io/badge/MERMAID-FF3670?style=for-the-badge&logo=mermaid&logoColor=white" /> </p>

---

## 4. Architecture & API design diagram

### 4.1 High-level request flow

```mermaid
flowchart LR
  U["👤 User / Browser<br/>(desktop + mobile)"] --> PX["🚪 proxy.ts<br/>auth, RBAC, security headers"]
  PX --> PAGES["⚛️ Next.js pages<br/>app/(user), app/(admin)"]
  PX --> API["🔌 REST API route handlers<br/>app/api/**/route.ts"]
  API --> SVC["🧩 Shared services<br/>auth · session · rate-limit · security · email · Samvi"]
  SVC --> PRISMA["🔷 Prisma Client<br/>@prisma/adapter-libsql"]
  PRISMA --> DB[("☁️ Turso / libSQL<br/>production database")]
  SVC --> GEMINI["🤖 Gemini API<br/>answers, classification, TTS"]
  SVC --> RESEND["📧 Resend<br/>OTP + reset emails"]
  SVC --> COOKIES["🍪 httpOnly JWT cookies<br/>access 15m / refresh 7d"]
```

### 4.2 API groups and methods

All endpoints return JSON. `GET` endpoints are mostly public; admin endpoints require an `ADMIN` session; user-data endpoints require a `USER` session.

| Group | Endpoints (method) | Purpose |
|---|---|---|
| 🔓 Public content | `GET /api/preamble`, `/api/parts`, `/api/parts/[slug]`, `/api/articles`, `/api/articles/[slug]`, `/api/featured_articles`, `/api/schedules`, `/api/schedules/[slug]`, `/api/amendments`, `/api/amendments/[slug]`, `/api/random_amendments` | Read-only constitutional content. Amendment detail accepts an ordinal slug such as `1st`. |
| 🔐 Auth | `POST /api/auth/register`, `POST /api/auth/register/verify`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/profile` | Sign-up + OTP verification, password login, session logout, current user. |
| 🔐 Admin auth | `POST /api/admin/login`, `/api/admin/logout`, `/api/admin/send-otp`, `/api/admin/forgot-password`, `/api/admin/verify-otp`, `/api/admin/reset-password` | Admin-only login/reset flows. |
| 🤖 AI / chat | `POST /api/chat`, `POST /api/tts`, `GET / POST /api/evaluate` | Samvi answers, speech, benchmark evaluation. |
| 💬 Conversations | `GET / POST /api/conversations`, `GET / DELETE / POST / PUT / PATCH /api/conversations/[id]`, `POST /api/conversations/[id]/messages`, `PATCH .../messages/[mid]`, `POST /api/conversations/migrate` | Persist, edit, rename, archive/restore, migrate chat history. |
| 🧠 Quizzes | `GET /api/quizzes`, `GET /api/quizzes/[id]`, `POST /api/quizzes/[id]/attempts`, `GET /api/quizzes/attempts`, `GET /api/quizzes/attempts/[id]` | Published quiz list, detail with questions/options, attempt submission and result history. |
| ⭐ Feedback | `POST /api/feedback`, `GET /api/feedback/public`, `GET /api/admin/feedback`, `PATCH /api/admin/feedback/[id]` | Submit feedback and show ranked public testimonials (top 3, rated first). |
| 🛠️ Admin CRUD | `GET|POST /api/admin/{articles,parts,clauses,schedules,amendments,quizzes,users}`; `[id]` routes support `PUT`/`DELETE` (some also `GET`), users also support `PATCH` | Content management APIs used by admin screens. |
| 📈 Analytics | `POST /api/analytics/page-view`, `GET /api/analytics`, `GET /api/audit_logs`, `GET|POST /api/alert_logs`, `GET /api/admin/dashboard/stats` | Page views, dashboards, audit and alert logs. |

### 4.3 Example: chat request lifecycle

```mermaid
sequenceDiagram
  participant U as 👤 User
  participant M as 🚪 proxy.ts
  participant C as 🤖 /api/chat
  participant S as 🧩 Samvi pipeline
  participant D as ☁️ Turso
  participant G as 🤖 Gemini

  U->>M: POST /api/chat (message, convId?)
  M->>C: verify session + role, add headers
  C->>C: sanitize input, apply rate limit
  C->>S: classify intent (policy + semantic)
  S->>G: generate grounded answer (primary/fallback model)
  G-->>S: answer + citations
  S->>S: verify citations, build metadata
  C->>D: persist user + assistant messages
  C-->>U: JSON answer + verification info
```

---

## 5. How the implementation works

### 5.1 Frontend
- Route groups keep URLs short: `app/(user)/...` → `/user_*`, `app/(admin)/...` → `/articles`, `/amendments`, etc.
- Almost all screens are **client components** that call the JSON API with `fetch(..., { cache: "no-store" })` where fresh data matters.
- Key data-driven screens implement **loading skeletons, empty states and error alerts** rather than crashing when data is unavailable.
- Global `components/PageViewTracker.tsx` records anonymous page views through `POST /api/analytics/page-view`.

### 5.2 Backend
- Each `app/api/**/route.ts` is a Next.js route handler with explicit `GET`/`POST`/`PUT`/`PATCH`/`DELETE` exports and `try/catch` JSON error responses (`400`, `401`, `403`, `404`, `500`).
- `lib/prisma.ts` creates one Prisma client using `PrismaLibSQL` and `@libsql/client`, pointed at the Turso URL/token from `.env`.
- `proxy.ts` is the middleware: it verifies JWTs from httpOnly cookies, protects admin/user routes, returns `401`/`403` or redirects to login, and adds security headers. Its matcher covers admin APIs, admin pages, analytics, content-management pages and all `user_*` routes.
- `lib/security.ts` + `lib/security-engine.ts` provide shared input sanitization, SQL/XSS detection, rate-limit integration and audit logging. They are **application-wide infrastructure**, not a separate security dashboard.
- `lib/rate-limit.ts` protects login endpoints and the API middleware against brute-force/abuse.
- `lib/email.ts` wraps Resend for OTP and password-reset emails.

### 5.3 Authentication model
1. User registers with name/email/password → password hashed with bcrypt (cost 10) and an **email OTP** is issued.
2. OTP verification activates the account. Login issues a 15-minute access token and a 7-day refresh token stored in **httpOnly, SameSite=Strict** cookies (`secure` in production).
3. A `Session` row (and refresh tokens) is written to the DB; logout revokes all sessions for that user.
4. Admin login additionally requires `role === "ADMIN"`; admin APIs call `getActiveAdminSession()` and re-check the DB role.
5. Guest chat works without an account; guest conversations are marked `isGuest`.

### 5.4 Samvi AI pipeline (`lib/samvi/*`)
1. `policyEngine.ts` — keyword/policy rules classify safe constitutional topics and detect bypass attempts.
2. `semanticClassifier.ts` — Gemini-based intent classification with a conservative fallback when uncertain.
3. `decisionEngine.ts` — combines both into a final allow/refuse decision.
4. `generation.ts` — Gemini generation with a primary model and fallback model, strict `SAMVI_SYSTEM_PROMPT`, and grounded constitutional context.
5. `lib/verification.ts` — verifies citations returned in the answer and attaches verification metadata shown in chat.
6. `app/api/evaluate` + `lib/goldenBenchmark.ts` + `lib/evaluationRunner.ts` — offline evaluation of answer quality against a 165-case benchmark.

### 5.5 Data population
Constitutional data is not mocked in the running app; it is ingested into Turso by idempotent scripts:
- `scripts/ingest-constitutional-data.mjs`, `scripts/build-constitutional-data.mjs`
- `scripts/backfill-constitutional-reconciliation.mjs`, `scripts/backfill-schedules.mjs`
- `scripts/ingest-amendments.mjs` + `scripts/backfill-amendment-articles.mjs`
- `scripts/seed-quizzes.mjs` (6 quizzes, 90 questions, 360 options)
- `scripts/apply-*.mjs` migration helpers for Turso (the project applies DDL through scripts rather than relying on Prisma's migration table).

### 5.6 Feedback & testimonials
`POST /api/feedback` stores `userId` for logged-in users and the rating/comment. `GET /api/feedback/public` resolves the display name from `User.name` (falling back to the submitted name), keeps every published record eligible, sorts by rating descending then newest first, and returns at most three testimonials. `lib/feedback-display.ts` centralizes name/comment selection and `components/TestimonialsSection.tsx` renders them on the home page.

---

## 6. Folder map

```text
app/
  (user)/            Public + logged-in user screens (home, chat, quiz, content, profile)
  (admin)/           Admin dashboards and content-management screens
  analytics/         Admin analytics pages
  api/               All JSON route handlers (see §4)
components/          Navbar, Footer, admin_sidebar, hero, testimonials, chat UI, tracker
lib/                 prisma, auth, session, security, rate-limit, email, samvi/, feedback-display, quiz-results
prisma/              schema.prisma + migrations/
data/                constitutional/, amendments/, quizzes.json (source data for scripts)
scripts/             ingest/backfill/migration/seed scripts
test/                Node test scripts
docs/                implementation audits
```

---

## 7. Data at a glance

| Entity | Records in the deployed DB |
|---|---|
| Parts / Articles / Clauses | 25 / 504 / 839 |
| Schedules | 12 |
| Amendments / Article links | 106 / 400 |
| Quizzes / Questions / Options | 6 / 90 / 360 |
| Users / Active sessions | 1 / 4 |
| Conversations / Messages | 4 / 18 |
| Feedback entries | 4 (3 attributed to a registered user) |
| Audit log entries | 143 |

---

## 8. How to use it — normal user

1. **Open the app** at the deployed domain (or `http://localhost:3000` locally). The home page introduces the Constitution and shows featured content and testimonials.
2. **Browse** using the top navigation: `Preamble → Parts → Articles → Schedules → Amendments`. Every listing has a detail page; amendment detail links to related Articles.
3. **Create an account** with **Sign up** → enter name, email and password → check your email for the OTP → verify. Already registered? Use **Login**.
4. **Chat with Samvi** at `/user_chat`: ask something like *"What does Article 14 guarantee?"*. Answers include citations and verification status. Your conversation is saved; you can rename, restore archived chats, or continue as a guest.
5. **Take a quiz** at `/user_quiz`: choose a level, press **Start Quiz**, answer questions (you can mark them for review), submit, then review your score and explanations. Results are saved to your profile.
6. **Check your profile** at `/user_profile` for activity and quiz progress.
7. **Give feedback** from the chat interface: rate 1–5 and optionally add a comment. High-rated comments appear as testimonials on the home page.
8. **Forgot password?** Use the login page's forgot-password flow; an OTP/reset email is sent through Resend.

---

## 9. How to use it — admin

1. Log in at `/admin-xyz` with an admin account (email + password, with OTP/reset support).
2. The **Admin Control Panel** (`/ad-dashboard`) shows platform statistics.
3. Use the **AdminSidebar** to manage:
   - Constitutional Parts, Articles, Clauses, Schedules and Amendments (create/edit/delete).
   - Quizzes and their questions; feedback moderation; users; settings.
   - Analytics: platform analytics, user analytics, audit logs and alert logs.
4. Admin APIs under `/api/admin/*` are protected by middleware and DB role checks; ordinary user sessions cannot access them.

---

## 10. How to run it — developer

### Prerequisites
- Node.js 20+ (Node 24 used in development), npm
- A **Turso** database (URL + auth token)
- Google Gemini API key, Resend API key + sender email
- JWT secrets

### Steps

```bash
git clone https://github.com/Arkadeep01/knowsamvidhan.git
cd knowsamvidhan
npm install
cp .env.example .env        # if a template is provided; otherwise create .env manually
npx prisma generate
npm run dev                 # http://localhost:3000
```

Create `.env` with the variables listed in §11. **Never commit `.env`** — it is git-ignored.

### First-time database setup (new/dev database)

```bash
npm run db:init:turso              # create schema from prisma/schema.prisma
npm run db:migrate:population      # baseline content population
npm run db:migrate:constitutional  # reconcile content/analytics structures
npm run db:backfill:constitutional
npm run db:backfill:schedules
npm run db:backfill:amendments
npm run db:seed:quizzes            # --apply seeds 6 quizzes
```

The removal helpers (`db:migrate:remove-amendment-why`, `db:migrate:remove-security-module`) were used to clean the existing production database; do not run them against a fresh database unless needed. They are dry-run by default and require `--apply` via their scripts.

### Production build

```bash
npm run build
npm start                 # or deploy the build to Vercel
```

### Tests & checks

```bash
npm run test:article-sort
npm run test:constitutional-data
npm run test:feedback-display
npm run test:feedback-api
npx tsc --noEmit
npm run lint
```

`npm run build` also runs TypeScript. The existing ESLint configuration reports a small number of pre-existing errors in legacy test/support files; application source itself type-checks and builds cleanly.

---

## 11. Environment variables

| Variable | Required | Used for |
|---|---|---|
| `DATABASE_URL`, `DATABASE_TOKEN` | ✅ | Turso/libSQL connection (`lib/prisma.ts`) |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | ✅ | Sign/verify access + refresh tokens (`lib/auth.ts`, `proxy.ts`) |
| `GEMINI_API_KEY` | ✅ for AI | Gemini generation, classification and TTS |
| `RESEND_API_KEY`, `EMAIL_FROM` | ✅ for email | OTP, verification and password-reset emails |
| `NEXT_PUBLIC_APP_URL` | ✅ in production | Base URL used to build password-reset links — **must be HTTPS** |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_REDIS_NAMESPACE`, `TRUST_PROXY` | optional | Present in local env; currently no code references |

No `.env.example` is committed yet; create `.env` from the table above. Set these in the hosting provider's environment settings for production.

---

## 12. Commands cheat sheet

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server with hot reload |
| `npm run build` | Production build (Turbopack) + TypeScript check |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run test:*` | Article sorting, constitutional data, feedback display/API tests |
| `npx prisma validate` / `npx prisma generate` | Validate schema / regenerate Prisma Client |
| `npm run db:init:turso` | Apply schema to an empty Turso DB |
| `npm run db:backfill:*`, `npm run db:seed:quizzes` | Populate constitutional data and quizzes |
| `npm run db:migrate:population`, `npm run db:migrate:constitutional` | Apply data/metadata migrations |

---

## 13. Deployment notes

- Deploy on **Vercel** (recommended by the original Next.js template) or any Node host running `npm run build && npm start`.
- Set all §11 variables in the host; use `https://<your-domain>` for `NEXT_PUBLIC_APP_URL`.
- Use `npm ci` for clean installs so dependencies match `package-lock.json`.
- Do **not** reset the production database; schema and data are already compatible with the current code.
- Monitor `console.error` output, configure SMTP/domain records for Resend, and enable database backups at the Turso level.
- No external error-monitoring service (Sentry/Datadog) or backup script is configured in the repository yet.

---

## 14. Summary

> "KnowSamvidhan is a full-stack Next.js application that makes the Constitution of India approachable. It has two areas: a public/user area and an admin area. The user area lets people browse the Preamble, Parts, Articles, Clauses, Schedules and all 106 amendments, take timed quizzes with saved results, and chat with an AI assistant called Samvi. Samvi is not a raw Gemini wrapper: it runs a policy engine plus a semantic classifier, a decision engine, grounded generation with a fallback model, and citation verification, and it persists conversations. Authentication uses email/password with OTP verification, JWT access/refresh cookies, bcrypt password hashing, DB-backed sessions, and role-based middleware; rate limiting and sanitization are shared app-wide. The backend is a set of REST route handlers under `app/api` using Prisma with the libSQL adapter against a Turso cloud database; population scripts seed verified constitutional data. The admin panel manages content, quizzes, feedback, users and analytics. I verified the project with a production build, TypeScript, Prisma generate, API smoke tests, auth/RBAC checks, data-integrity queries, and the Node test scripts."

**Key talking points:** App Router route groups, Prisma + libSQL adapter on Turso, custom migration scripts, JWT/session security, Samvi classification→generation→verification pipeline, quiz attempt storage, feedback ranking, and admin RBAC.
