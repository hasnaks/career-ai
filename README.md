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
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK=true
```

Prepared calls in `src/services/api.js`:

- `POST /resume/upload` — multipart form field `resume`
- `POST /resume/analyze` — `{ resumeId, fileName }`
- `POST /skills/gap` — `{ roleId, skills }`
- `POST /career/recommend` — `{ skills }`
- `GET /results/:id`
- `POST /admin/auth/login`, `GET /admin/overview`, `/admin/students`, `/admin/resume-analytics`,
  `/admin/career-insights`, `/admin/platform`, `/admin/feedback`, `PUT /admin/settings`

While `VITE_USE_MOCK` is `true` (the default), `src/services/careerService.js` serves the sample
data in `src/services/mockData.js` with simulated latency. Set it to `false` once the API contract
is live; UI components consume the service layer and do not call Axios directly.

Expected result shape for analysis (already used by the UI): `score`, `scoreBand`, `summary`,
`keywordMatch`, `skills[]`, `categoryScores[]`, `strengths[]`, `improvements[]`, `suggestions[]`.
Adapt `careerService.js` if the backend field names differ — that is the only file that needs to change.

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

All scores, roles, roadmaps and history items are sample content, labelled as such in the UI. The
resume upload validates PDF type/size and simulates processing; no file leaves the browser.

## Notes

The previous EcoBin project that lived in this workspace is preserved untouched in
[`archive/ecobin`](archive/ecobin).
