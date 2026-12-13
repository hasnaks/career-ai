# CareerAI — Your Career Journey, Powered by AI

A student-facing career intelligence frontend: resume analysis, skill gap insight, ranked career
matches and a personalized learning roadmap. Built as a complete, responsive React application
with a premium SaaS dashboard, ready to connect to a Node.js / Express / MongoDB backend.

## Stack

- **React 18 + Vite** (JavaScript, no TypeScript)
- **Material UI v5** design system + custom CSS
- **React Router DOM** for all navigation
- **Axios** for API access (`src/services/api.js`)
- **Recharts** for analytics visuals
- **Lucide React** iconography

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev
```

Open the printed URL (defaults to http://localhost:5173).

```bash
npm run build     # production build
npm run preview   # serve the production build
```

## Routes

| Route | Page |
|---|---|
| `/` | Landing page — hero, features, how it works, CTA |
| `/login` | Student sign-in (separate from the admin sign-in) |
| `/dashboard` | Student dashboard — readiness, skills, roles, history |
| `/resume-upload` | Resume analyzer — drag & drop PDF upload |
| `/analysis` | Analysis results — score, skills, strengths, suggestions |
| `/skill-gap` | Skill gap analyzer — role comparison and focus skills |
| `/career-recommendations` | Ranked career cards with detail dialogs |
| `/learning-roadmap` | Timeline roadmap with progress check-off |
| `/admin/login` | Admin sign-in (role-based demo session) |
| `/admin` | Admin overview — platform metrics, growth and activity |
| `/admin/students` | Student management — search, status filter, pagination |
| `/admin/resume-analytics` | Resume analytics — upload volume, outcomes, skill gaps |
| `/admin/career-insights` | Career insights — recommended roles and interests |
| `/admin/platform-management` | Categories, roles, roadmaps and resources |
| `/admin/feedback` | Feedback, ratings and reported issues |
| `/admin/settings` | Admin profile, notifications and session security |

## Project structure

```
src/
  components/
    AppLayout.jsx        # Sidebar + topbar shell for app pages
    Navbar.jsx           # Landing navigation
    Sidebar.jsx          # Collapsible nav (drawer on mobile)
    Topbar.jsx           # Page title, notifications, profile menu
    Footer.jsx
    DashboardCard.jsx    # Shared card shell
    SkillCard.jsx        # Skill chip/card + level bar
    ResumeUploader.jsx   # Drag-and-drop PDF uploader
    LoadingSpinner.jsx   # Spinner and skeleton loaders
    ScoreRing.jsx        # Circular score gauge
    EmptyState.jsx
    Logo.jsx
  pages/                 # One file per route
  services/
    api.js               # Central Axios instance + endpoint functions
    careerService.js     # Mock/real switch used by pages
    mockData.js          # Clearly separated sample data
  context/
    CareerContext.jsx    # Shared analysis, skills, roadmap progress
  admin/
    components/          # AdminSidebar, AdminNavbar, StatCard, AdminTable, guards
    layouts/AdminLayout.jsx
    pages/               # One file per admin route
    context/AdminAuthContext.jsx
    services/            # adminService + adminMockData
    hooks/, utils/
  utils/
    matching.js          # Match scoring and formatting helpers
  theme.js               # Design tokens + MUI theme
  index.css              # Base styles, hero, dropzone, timeline
```

## Backend integration

The Express backend lives separately and is expected at `http://localhost:5000/api`.

Environment variables (copy `.env.example` to `.env`):

```
VITE_API_BASE_URL=http://127.0.0.1:5000/api
VITE_USE_MOCK=false
```

Prepared calls in `src/services/api.js`:

- `POST /resume/upload` — multipart form field `resume`
- `POST /resume/analyze` — `{ resumeId, fileName }`
- `POST /skills/gap` — `{ roleId, skills }`
- `POST /career/recommend` — `{ skills }`
- `GET /results/:id`
- `POST /admin/auth/login`, `GET /admin/overview`, `/admin/students`, `/admin/resume-analytics`,
  `/admin/career-insights`, `/admin/platform`, `/admin/feedback`, `PUT /admin/settings`

The default `.env` now sets `VITE_USE_MOCK=false`, so the app uses the real API. The mock switch is
still supported: set `VITE_USE_MOCK=true` to run the UI on the sample data in
`src/services/mockData.js` without a backend. Axios attaches the stored session token to every
request, using the student token for student routes and the admin token for `/admin` routes.

Expected result shape for analysis (already used by the UI): `score`, `scoreBand`, `summary`,
`keywordMatch`, `skills[]`, `categoryScores[]`, `strengths[]`, `improvements[]`, `suggestions[]`.

No API keys are stored in the frontend. `.env` files are ignored by git.

## Sign-in

There are two separate sign-in pages and two separate sessions:

| Role | Route | Demo email | Demo password |
|---|---|---|---|
| Student | `/login` | `aarav.sharma@example.com` | `student123` |
| Admin | `/admin/login` | `admin@careerai.io` | `admin123` |

Change the demo student account in `src/services/authService.js` (`demoStudentCredentials`).
Change the demo admin account in `src/admin/services/adminMockData.js` (`demoAdminCredentials`).

Each role has its own context and `localStorage` key:

- Student: `src/context/StudentAuthContext.jsx`, key `careerai:student-session`
- Admin: `src/admin/context/AdminAuthContext.jsx`, key `careerai:admin-session`

Student pages are guarded by `src/components/RequireStudent.jsx`. Admin pages are guarded by
`src/admin/components/RequireAdmin.jsx`. These guards only affect navigation; the Express API must
still check the role and session on every request.

## Admin dashboard

The admin console is a separate workspace under `/admin`. It reuses the shared theme, cards and
loading/empty/error states, but its own layout, sidebar and pages live in `src/admin`.

Demo admin credentials (mock mode only):

```
admin@careerai.io
admin123
```

The session is kept in `localStorage` under `careerai:admin-session`. `RequireAdmin` blocks the
admin routes on the client, but **this is not real security** — the Express API must check the
admin role and issue its own tokens before deployment. All admin figures are sample values.

## Demo data

With `VITE_USE_MOCK=false`, scores, roles, roadmaps and history come from MongoDB. The seed script
creates sample accounts and records for development. The resume upload sends the PDF to the API,
which stores it and extracts its text on the server. Set `VITE_USE_MOCK=true` to return to the
bundled sample data.

## Notes

The previous EcoBin project that lived in this workspace is preserved untouched in
[`archive/ecobin`](archive/ecobin).

---

# CareerAI backend (Phase 2)

The Express + MongoDB API lives in [`server/`](server). It serves real authentication, PDF
resume analysis, skill matching, career recommendations, roadmaps and admin data. The frontend
in `src/` is unchanged in this phase.

## What is real and what is not

| Area | Status |
|---|---|
| Student and admin auth, JWT, roles | Real. Passwords are hashed with bcrypt. Roles are read from MongoDB on every request. |
| PDF upload and text extraction | Real. Text-based PDFs only; scanned image PDFs are rejected with a clear message. |
| Resume analysis | **Rule-based**, not AI. Skills, structure, score and suggestions come from documented keyword and structure rules. The response includes `analysisSource: "rules"` and a notice. |
| AI analysis | Optional and **disabled by default**. Enable it with `AI_ENABLED` and `AI_API_KEY`. Any provider error (no credits, bad key, timeout, rate limit) returns the rules result with the `rules` label and a notice. |
| Skill gap and role matches | Real data from `careerRoles` and your skill list, using the same weighted formula as the frontend. |
| Roadmaps and progress | Stored per student in MongoDB. |
| Admin pages | Real aggregates from MongoDB. Student status, feedback status and password changes save to the database. |

## Setup

Requires Node 20+ and MongoDB 6+ (local or Atlas).

```bash
cd server
npm install
cp .env.example .env      # then edit values
npm run seed              # sample roles, roadmaps, resources and demo accounts
npm run dev               # http://127.0.0.1:5000/api
```

Local MongoDB without a service:

```bash
mkdir -p server/.data/mongo
"C:/Program Files/MongoDB/Server/8.0/bin/mongod.exe" \
  --dbpath "C:/career/career-ai/server/.data/mongo" \
  --bind_ip 127.0.0.1 --port 27017
```

For MongoDB Atlas, set `MONGODB_URI` in `server/.env` and leave the local server off.

### Switch from local MongoDB to Atlas

1. Sign in at https://cloud.mongodb.com and create a free M0 cluster.
2. **Database Access**: add a database user with a password.
3. **Network Access**: add your IP address. Use `0.0.0.0/0` only for short testing.
4. **Clusters → Connect → Drivers**: copy the `mongodb+srv://...` string and add the database
   name, for example `...mongodb.net/careerai`.
5. Open `server/.env` and set `MONGODB_URI=<that string>`. Keep this file out of git.
6. Run `cd server && npm run seed` to fill the cluster, then restart the API.

The URI contains the database password. Keep it on the server only. Do not put it in the
frontend and do not send it in chat. To run the tests against Atlas, pass a separate test database:
`TEST_MONGODB_URI="<uri>/careerai_test" npm test` (the test empties that database). An Atlas
user with the read-and-write role can empty collections, but Atlas does not allow it to drop a
database.

### Environment variables (`server/.env`)

| Name | Purpose |
|---|---|
| `PORT`, `HOST` | API port and bind address. A `PORT` already set in the shell wins over `.env`. |
| `CLIENT_ORIGIN` | Comma-separated browser origins for CORS. Any `localhost` port is also allowed. |
| `MONGODB_URI`, `MONGODB_DB` | Database connection. Empty URI means `mongodb://127.0.0.1:27017/careerai`. Set it to the Atlas `mongodb+srv://` string to use Atlas. |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing secret and lifetime (default 8h). The server refuses to start without a secret. |
| `SEED_STUDENT_EMAIL`, `SEED_STUDENT_PASSWORD`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Development accounts created by the seed script. Passwords are hashed before storage. |
| `MAX_RESUME_MB` | Upload limit (default 10 MB, matching the frontend). |
| `AI_ENABLED`, `AI_API_KEY`, `AI_MODEL`, `AI_API_BASE_URL`, `AI_TIMEOUT_MS` | Optional OpenAI-compatible AI provider. Keep disabled until a key exists. See [AI settings](#ai-settings) for OpenAI and Gemini values. |
| `SEED_RESET`, `SEED_FORCE_PASSWORD` | `SEED_RESET=true` wipes and rebuilds the sample data. `SEED_FORCE_PASSWORD=true` re-hashes the seed passwords. |

Never commit `server/.env`. Keys stay on the server.

### AI settings

The AI features call any provider that follows the OpenAI chat completions API. The provider only
adds explanations and text to the result. Scores and matches always come from the rules engine, so
the app works with AI off.

OpenAI:

```
AI_ENABLED=true
AI_API_KEY=sk-...
AI_API_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
AI_TIMEOUT_MS=20000
```

The OpenAI account needs credits. A key without credits answers `429 insufficient_quota`.

Google Gemini (free tier, OpenAI-compatible endpoint):

1. Create a key at https://aistudio.google.com/apikey.
2. Set these values in `server/.env` and restart the API. `gemini-2.5-flash` is deprecated
   since 1 December 2026, so use `gemini-3.5-flash-lite` instead.

```
AI_ENABLED=true
AI_API_KEY=your-gemini-key
AI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_MODEL=gemini-3.5-flash-lite
AI_TIMEOUT_MS=20000
```

`GET /api/health` shows `aiEnabled: true` when the switch is on and a key is set.

**Fallback to rules.** When the provider fails or has no credits, the request still succeeds. The
app returns the rules result and says so: `analysisSource: "rules"` with the notice "AI analysis
failed. Rule-based analysis was used instead." Skill gap and recommendations set
`gapAnalysisSource` and `recommendationSource` the same way. When the provider works, the labels
read `ai`. The labels always show which method made the text.

To test the failure path, set `AI_ENABLED=true` with a wrong `AI_API_BASE_URL` and run an analysis.
It must return a rules result and the fallback notice.

### Scripts

| Command | Action |
|---|---|
| `npm start` | Start the API. |
| `npm run dev` | Start with Node watch mode. |
| `npm run seed` | Upsert seed content. Add `SEED_RESET=true` to rebuild everything. |
| `npm test` | 19 API tests against a real MongoDB database named `careerai_test`. |

### Demo accounts

| Role | Email | Development password |
|---|---|---|
| Student | `aarav.sharma@example.com` | `student123` |
| Admin | `admin@careerai.io` | `admin123` |

These are development credentials from `.env`, not production secrets. The seed creates 24 students,
5 roles, 5 roadmap templates, 6 resources, 56 real analyses, 12 feedback items and an activity log.

## API reference

Base path: `http://127.0.0.1:5000/api`.

- Send `Authorization: Bearer <token>` on every protected route.
- Successful responses return the resource directly (no envelope).
- Errors return `{ "message": "...", "errors?: [{ field, message }] }` with 400, 401, 403, 404, 409, 422 or 500.
- Student routes use a student token. Admin routes return 403 for a student token.

### Auth

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/student/register` | `{ name, email, password, course?, university?, graduationYear?, targetRole? }` | 201. Adds a student only; any `role` in the body is ignored. |
| POST | `/auth/student/login` | `{ email, password }` | Returns token plus profile fields at the top level. |
| POST | `/auth/login` | Same | Alias used by the current frontend. |
| POST | `/auth/admin/login` | Same | Admin only. Alias of `/admin/auth/login`. |
| POST | `/admin/auth/login` | Same | Canonical admin sign-in. |
| GET | `/auth/me` | — | Token plus current profile and AI status. |
| POST | `/auth/logout` | — | Stateless; the client drops the token. |
| PUT | `/auth/password` | `{ currentPassword, newPassword }` | Hashes the new password. |

The login response contains `token`, `tokenType`, `expiresIn`, `user`, and the same profile fields
at the top level (`id`, `name`, `email`, `role`, `initials`, ...).

### Resume

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/resume/upload` | multipart, field `resume` | PDF only, 10 MB max, magic-byte check. Extracts text and returns `{ id, resumeId, fileName, fileSize, pages, textLength, status }` plus a short `preview`. 422 for scan-only PDFs. |
| POST | `/resume/analyze` | `{ resumeId, roleId?, targetRole? }` | 201 with the analysis object. Uses the rules engine, then optional AI. |
| GET | `/resume` | query `page`, `limit` | The student's uploads. |
| GET | `/resume/:id` | — | One upload plus its latest analysis. |
| DELETE | `/resume/:id` | — | Removes the file and its analyses. |

Analysis response (the shape `src/pages/Analysis.jsx` expects):

```json
{
  "id": "...", "fileName": "...pdf", "fileSize": 1178, "analyzedAt": "ISO date",
  "targetRole": "Full Stack Developer", "score": 67, "scoreBand": "Developing",
  "summary": "...",
  "keywordMatch": { "found": 7, "missing": 3 },
  "skills": [{ "name": "React", "level": 83, "category": "Frontend", "required": true }],
  "categoryScores": [{ "category": "Frontend", "score": 80 }],
  "strengths": [{ "title": "...", "detail": "..." }],
  "improvements": [{ "title": "...", "detail": "..." }],
  "suggestions": [{ "title": "...", "detail": "...", "impact": "High" }],
  "analysisSource": "rules",
  "analysisNotice": "Rule-based analysis... No AI model was used."
}
```

### Skills and careers

| Method | Path | Body | Notes |
|---|---|---|---|
| GET | `/skills/catalog` | — | Skill catalogue grouped by category. |
| POST | `/skills/gap` | `{ roleId: null, skills: [] }` | Returns `{ roles, catalog, skills }`. Used to load the role selector. |
| POST | `/skills/gap` | `{ roleId, skills }` | Returns `{ role, match, matchedSkills, missingSkills, missingDetails, explanations, roles }`. Empty `skills` uses the latest analysis. |
| GET | `/career/roles` | — | Published roles. |
| GET | `/career/role/:roleId` | — | One role with the current student's match. |
| POST | `/career/recommend` | `{ skills? }` | `{ recommendations, skillsUsed, method, notice }`, sorted by match. |
| GET | `/career/roadmap/:roleId` | — | Creates or returns the student's roadmap copy. |
| PATCH | `/career/roadmap/:roleId/progress` | `{ phaseId, topicName, done }` or `{ topics: [...] }` | Returns the updated roadmap. |
| GET | `/career/results/latest` | — | Latest analysis. |
| GET | `/career/results/history` | query `limit` | Analysis history list. |
| GET | `/results/:id` | — | One analysis, or a roadmap for `roadmap-<roleSlug>`. Owner or admin only. |

Roadmap shape: `{ id, roleId, role, totalWeeks, summary, phases[{ id, title, description, duration, level, topics[{ name, done }], resources[], project }], progress }`.

### Feedback

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/feedback` | `{ type, rating?, category?, message }` | Student feedback, rating or issue. |
| GET | `/feedback/mine` | — | The student's own entries. |

### Admin

Every route below needs an **admin** token.

| Method | Path | Notes |
|---|---|---|
| GET | `/admin/me` | Current admin profile. |
| GET | `/admin/overview` | `{ metrics, usage, userGrowth, resumeActivity, recentRegistrations, recentActivity, notifications }` from MongoDB. |
| GET | `/admin/students` | Query `search`, `status`, `page`, `limit`. Returns `{ students, total, page, pages, counts }`. No `page` returns all matching students. |
| GET | `/admin/students/:id` | Student detail with recent analyses. |
| PATCH/PUT | `/admin/students/:id/status` | `{ status: "active" \| "inactive" \| "pending" }`. |
| GET | `/admin/resume-analytics` | `{ totals, history, topSkills, commonGaps, scoreDistribution, activity }`. |
| GET | `/admin/career-insights` | `{ stats, topRoles, careerPaths, interests, missingSkills }`. |
| GET | `/admin/platform` (and `/platform-management`) | `{ categories, roles, roadmaps, resources }`. |
| POST | `/admin/platform/:entity` | Create content. `entity` is `categories`, `roles`, `roadmaps` or `resources`. |
| PUT/PATCH | `/admin/platform/:entity/:id` | Update or publish/unpublish. |
| DELETE | `/admin/platform/:entity/:id` | Delete content. |
| GET | `/admin/feedback` | Query `search`, `type`, `status`, `page`, `limit`. Returns `{ summary, items }`. |
| PATCH/PUT | `/admin/feedback/:id` | `{ status, adminNote? }`. Sets `resolvedAt` and the admin who resolved it. |
| GET | `/admin/settings` | Admin profile, notifications and security. |
| PUT | `/admin/settings` | `{ profile, notifications, security }`. Role cannot be changed. |
| POST | `/admin/settings/password` | `{ currentPassword, newPassword }`. |
| GET | `/admin/export/overview` | CSV download. |
| GET | `/admin/export/resume-analytics` | CSV download. |

## Data model

| Collection | Purpose | Notes |
|---|---|---|
| `users` | Students and admins | Unique lowercase email, bcrypt hash, role, status, profile, notification and security preferences. |
| `resumes` | Uploaded files | Owner reference, file metadata, extracted text, parse status. |
| `analyses` | Analysis results | Owner and resume references, target role, score, skills, suggestions, source (`rules`/`ai`), timestamps. |
| `careerroles` | Role catalogue | Unique slug, category, demand, weighted required skills, publish status. |
| `roadmaps` | Templates and student copies | `user: null` is the shared template; a student document stores progress. |
| `feedbacks` | Feedback, ratings and issues | Student reference, rating, status, resolver. |
| `categories`, `resources` | Admin content | Publish status and timestamps. |
| `activities` | Append-only event log | Powers the admin activity feed and recommendation counts. |

Indexes cover email, user plus date, role status, skill names, feedback status and activity date.

## Security

- bcrypt hashing (cost 12); passwords are never returned (`select: false`).
- JWT verified on every protected request; the user and role are reloaded from MongoDB.
- Admin middleware checks the database role, so a changed or forged client role does nothing.
- Inactive accounts get 403 on login and on later requests.
- Same error message for unknown email and wrong password.
- PDF type, PDF magic bytes, size and one-file limits; stored names are random and files are not publicly served.
- Input validation with express-validator; Mongoose schema validation.
- CORS allowlist, JSON body limit, generic 500 messages in production, no stack traces to clients.
- Owner checks on resumes, analyses and roadmaps.

## Tests

`npm test` runs 19 checks with a real MongoDB connection: registration, duplicate email, student and
admin login, invalid credentials, missing and forged tokens, student blocked from admin routes,
non-PDF rejection, PDF upload and extraction, analysis shape, ownership, skill gap, ranked
recommendations, roadmap progress persistence, admin overview/students/analytics, account
deactivation, feedback lifecycle, platform CRUD, settings and CSV export.

## Frontend integration (done)

The frontend now uses the real API by default:

1. `src/services/api.js` sends the stored student or admin JWT with each request.
2. Login responses store the token in `careerai:student-session` and `careerai:admin-session`.
3. `CareerContext` loads the latest analysis, skills, roles, catalogue, roadmap and history from MongoDB.
4. `SkillGap.jsx` uses the real role list and skill catalogue.
5. Student status, feedback status, admin settings and admin password now call the API and save.
6. Set `VITE_USE_MOCK=true` to return to sample data for UI work.

## Known gaps

- AI is off by default. The AI success path was checked with a free Gemini key on 13 December 2026:
  all four features returned `ai` labels. On the free tier, busy periods (503) and per-minute limits
  (429) still fall back to rules with the correct label and notice; a paid tier removes most of them.
- "Average session" is not tracked, so the admin overview shows `—` for it instead of a made-up number.
- Roadmap content is generated from curated topic and resource samples, not a live course catalogue.
- No refresh tokens, password reset email or rate limiting yet.
- Uploaded PDFs are stored on local disk; use object storage before deploying to multiple servers.
- Admin table search, filtering and pagination are still done in the browser. The API supports
  server-side search, filtering and pagination, but the pages do not send those parameters yet.
