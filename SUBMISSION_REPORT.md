# CareerAI — Submission Report

Date: 13 December 2026
Repository: `hasnaks/career-ai`, branch `feature/frontend`
Demo: React app at `http://127.0.0.1:5173`, API at `http://127.0.0.1:5000/api`, data in MongoDB Atlas

## 1. The problem

Students do not know why they are not ready for a job. They get a generic CV score from a website
and no clear next step. A student needs three answers:

1. What does my resume really say?
2. Which role fits me, and what am I missing for it?
3. What do I do this month?

## 2. The solution

CareerAI answers all three from the student's own PDF resume:

- **Resume analysis** — score, band, strengths, gaps, and evidence copied from the resume.
- **Skill gap** — the match for one chosen role, weighted by the role's requirements.
- **Career recommendations** — five ranked roles with a reason, a suitability note and next steps.
- **Learning roadmap** — a phased plan with topics, a project per phase and saved progress.

Two dashboards: a student workspace and an admin console with live aggregates, content management,
feedback handling and CSV export.

## 3. Why this is more than a demo

| Point | What we did |
|---|---|
| Real data, not mock | Every number comes from MongoDB Atlas. Scores and matches are calculated on the server. |
| The AI can be wrong, so we label it | Each result carries `analysisSource`, `gapAnalysisSource`, `recommendationSource` or `learningRecommendationsSource`. The value is `ai` or `rules`. A notice explains it in the UI. |
| The product still works without AI | If the key is missing, the provider is down, the answer times out, or the answer fails the safety checks, the API returns the rule-based result. The user never sees an error page. |
| The AI cannot invent facts | Every AI answer is checked on the server. Skill names must exist in the catalogue. Evidence must be copied from the resume text. Scores, matches and skill lists stay rule-based. Rejected answers are retried once, then replaced by the rules result. |
| Security is real | bcrypt password hashes, JWT, role reloaded from the database on every request, owner checks, PDF magic-byte check, CORS allowlist. |

## 4. Architecture

```
React 18 + Vite + MUI  →  Express REST API  →  MongoDB Atlas
                              │
                              └── optional AI provider (OpenAI-compatible chat completions)
```

- Frontend: React, Material UI, Recharts, Axios, role-guarded routes.
- Backend: Node.js, Express, Mongoose, JWT, multer, pdf text extraction.
- AI: provider-agnostic. OpenAI or Google Gemini, chosen with `AI_API_BASE_URL` and `AI_MODEL`.
- The key stays on the server. It is never sent to the browser.

## 5. AI integration today

Provider: Google Gemini free tier, `gemini-3.5-flash-lite`, through Gemini's OpenAI-compatible
endpoint. No code change was needed; only settings changed.

Observed on 13 December 2026:

| Feature | Label seen | Time |
|---|---|---|
| Resume analysis | `ai` | 2.4 to 6.0 s |
| Skill gap | `ai` | 1 to 4 s |
| Career recommendations | `ai` | 2 to 5 s |
| Learning plan | `ai` | 1 to 4 s |

The free tier sometimes answers 503 (busy) or 429 (limit). Then one feature falls back to rules for
that request, with the correct label and notice. This is intended behaviour. On a paid tier the same
code has far higher limits.

Fallback test with a dead provider address: all four features returned rule-based results and the
notice "AI analysis failed. Rule-based analysis was used instead."

## 6. Test evidence

| Check | Result |
|---|---|
| API tests against Atlas | 44 / 44 pass |
| AI service tests | 22 / 22 pass |
| Manual API checks | 27 / 27 pass |
| Frontend production build | pass |
| Student and admin browser sessions | pass, live Atlas data |
| Failure path (bad provider) | pass, honest `rules` labels |

## 7. Five-minute demo script

1. Sign in as the student. Show the dashboard: score, skills, role matches, history.
2. Upload a resume PDF. Show the score, the evidence and the "AI-assisted analysis" notice.
3. Open Skill gap. Choose Full Stack Developer. Show matched and missing skills.
4. Open Career recommendations. Show the ranking, reasons and next steps.
5. Open the roadmap. Tick one topic. Reload the page: progress is saved.
6. Sign in to admin. Show live totals, students and feedback.
7. Show the honesty control: point `AI_API_BASE_URL` at a dead address, run an analysis, show the
   `rules` label and the notice. Point it back.

## 8. Known limits

- Free-tier AI is slow at peak times and rate-limited. Paid tier fixes this.
- PDFs are stored on the server disk, not in object storage.
- No refresh tokens, password reset by email or login rate limit.
- Admin tables filter and page in the browser; the API already supports both on the server.
- Roadmap content comes from a curated topic and resource set, not a live course catalogue.

## 9. How to run

```bash
cd server && npm install && npm run seed && PORT=5000 node server.js
cd .. && npm install && npm run dev
```

Demo logins: `aarav.sharma@example.com` / `student123`, `admin@careerai.io` / `admin123`.

`server/.env` holds the database password, the JWT secret and the AI key. It is not committed.
