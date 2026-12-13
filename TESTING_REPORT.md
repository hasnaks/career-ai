# CareerAI — Testing Report (Member 4)

Date: 13 December 2026
Branch: `feature/frontend` (commit `2bf6d66`)
Database: MongoDB Atlas, cluster `Cluster0` (`cluster0.csayaop.mongodb.net`)
Databases used: `careerai` (demo data), `careerai_test` (API tests), `careerai_qa` (manual QA, emptied after the run)

## 1. Summary

| Area | Result |
|---|---|
| Automated backend tests | 44 / 44 pass (19 API + 25 AI service) against Atlas |
| Manual API checks | 27 / 27 pass |
| Frontend production build | Pass (12.3 s) |
| Student login and dashboard in the browser | Pass, data from Atlas |
| Admin console in the browser | Pass, data from Atlas |
| Console and network errors in the browser | None seen |
| Bugs found | 1 (fixed and pushed) |

The demo database was left as seeded: 25 users, 56 analyses, 12 feedback, 117 activities.

## 2. MongoDB connection

- The API connects with `MONGODB_URI` from `server/.env` and logs
  `[db] connected to ac-...mongodb.net/careerai`.
- Data written through the API appears in the Atlas database. Counts after seeding:
  `users 25, analyses 56, resumes 56, careerroles 5, roadmaps 13, categories 4, resources 6, feedbacks 12, activities 117`.
- Duplicate check: unique email index on `users` rejects a second account with the same email (409).
- A wrong database host fails fast with `[start] failed: connect ECONNREFUSED ...` and does not start the API.
- A missing `JWT_SECRET` stops startup with `[start] JWT_SECRET is not set...`.

## 3. Persistence tests (27 checks, all pass)

Run against a separate QA database through the API:

1. Register a new student — 201, token returned, role is always `student`.
2. Duplicate email — 409.
3. Login with the right and the wrong password — 200 and 401.
4. Change password — 200, the new password logs in, the old one fails.
5. Upload a PDF resume — 201, text extracted (529 characters in the QA sample).
6. Generate an analysis — 201, score 67, 12 skills, `analysisSource: "rules"`.
7. Latest result and history contain the new analysis after a second request.
8. Skill gap — 200, match and missing skills returned.
9. Career recommendations — 5 roles, ranked by match from high to low.
10. Roadmap progress — PATCH 200, the same progress and topic state on the next GET.
11. Feedback — 201, visible in the admin list, status update works.
12. Admin can deactivate a student (login then blocked with 403) and reactivate the account.
13. Refresh and re-login — all saved data is still returned.

## 4. Authentication and security

| Check | Result |
|---|---|
| Register, login, logout | Pass |
| Wrong password and unknown email | 401 with the same message (no account leak) |
| Missing token | 401 |
| Forged token | 401 |
| Expired token (signed with a past expiry) | 401 |
| Student token on admin routes | 403 |
| User A reads user B's analysis | 403 |
| Password hash in API response | Not present |
| Admin and student login are separate | Admin login rejects a student account |
| Helmet headers | `x-content-type-options`, `x-frame-options` set; CSP disabled on purpose |

## 5. Error handling

| Case | Result |
|---|---|
| Empty file upload | 400 |
| Text file instead of PDF | 400 with a message that asks for a PDF |
| Invalid JSON body | 400 |
| Missing or invalid fields | 422 with a field-by-field message |
| Unknown route | 404 |
| Invalid analysis id | 400 |
| AI provider failure, invalid JSON, timeout, missing key | Falls back to rules; 25 AI tests cover these cases |
| Database connection failure | Server stops with a clear message, no crash loop |

## 6. AI features

Both modes were tested.

Rules mode: with `AI_ENABLED=false` all four features use the rules engine and label the result as
rules-based in `analysisSource` and `analysisNotice`.

AI mode (added 13 December 2026): Google Gemini free tier, `gemini-3.5-flash-lite`, through the
OpenAI-compatible endpoint at `https://generativelanguage.googleapis.com/v1beta/openai`. With a live
key, all four features returned `ai` labels on the QA database:
`analysisSource: ai`, `gapAnalysisSource: ai`, `recommendationSource: ai`,
`learningRecommendationsSource: ai`. Analysis took 2.4 to 6.0 s; the other three took 1 to 4 s.

The free tier sometimes answers 503 (busy) or 429 (per-minute limit). In those runs one feature fell
back to rules for that request, with the `rules` label and the notice shown in the UI. This is the
intended behaviour, not a failure.

Failure path: with `AI_ENABLED=true` and a dead `AI_API_BASE_URL` (`http://127.0.0.1:9/v1`), all four
features returned the rule-based result and the notice "AI analysis failed. Rule-based analysis was
used instead."

AI service tests: 22 / 22 pass, including valid structured output accepted, unknown roles or skills
rejected, invalid JSON falls back, provider error falls back, timeout falls back, missing key does
not call the provider, and career scores are not changed by AI text.

Reliability work in commit `b1ed984`: one retry for 429/5xx and for answers that fail the safety
checks, and a skill-gap hint that lists skill names the model must not mention.

## 7. Frontend and backend integration

- `GET /api/health` returns 200.
- Student login in the browser: `POST /api/auth/login` 200, then the dashboard loads the latest
  analysis, roles, catalogue, roadmap and history from `http://127.0.0.1:5000/api`.
  Dashboard shows 73/100, 10 skills, 39% roadmap, and the role matches (66%, 61%, 39%).
- Admin login in the browser: `/admin` shows "Live data" with 24 students, 16 active, 56 resumes,
  40 recommendations and 12 feedback entries from Atlas.
- No console errors and no failed requests in either session.
- `npm run build` passes. The only warning is the bundle size (about 1.25 MB, 357 kB gzip).

## 8. Bug found and fixed

**API tests failed against Atlas (error 8000).**
The tests dropped the `careerai_test` database. An Atlas database user with the read-and-write role
can drop collections but not a database, so the cleanup failed and every API test failed.
Fix: the tests now delete the documents in each collection instead of dropping the database.
This works on local MongoDB and on Atlas. Commit `2bf6d66`, README updated.

## 9. Remaining issues and limits

1. AI depends on the provider tier. On the Gemini free tier, busy periods (503) and per-minute
   limits (429) make a request fall back to rules; the label and notice stay correct. A paid tier
   removes most of these errors.
2. Uploaded PDFs are saved on the server disk (`server/uploads`), not in Atlas. A hosted deployment
   needs object storage or a persistent volume.
3. No refresh tokens, no password reset by email, and no login rate limit.
4. Admin tables still filter and page in the browser. The API supports `search`, `status`, `page`
   and `limit`.
5. The admin overview "Average session" metric is not tracked and shows `—`.
6. Two-factor authentication in admin settings is a preview only.
7. Network Access on the Atlas cluster uses `0.0.0.0/0` for the demo. Remove it or narrow it after
   the demo.
8. `careerai_qa` stays in Atlas as an empty database. `careerai_test` is empty after each test run.

## 10. How to run

```bash
# API
cd server
npm install
npm run seed          # only when the Atlas database is empty
PORT=5000 node server.js

# Frontend
cd ..
npm install
npm run dev           # http://localhost:5173

# Tests (use a separate test database)
cd server
TEST_MONGODB_URI="$(grep '^MONGODB_URI=' .env | cut -d= -f2- | sed 's#/careerai?#/careerai_test?#')" npm test
```

Demo logins: `aarav.sharma@example.com` / `student123` and `admin@careerai.io` / `admin123`.

Do not commit `server/.env`. It holds the Atlas password and the JWT secret.
