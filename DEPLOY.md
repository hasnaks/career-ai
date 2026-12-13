# Deploy CareerAI

Two services: the API (Node + Express) and the site (React build). MongoDB Atlas is already hosted.
Nothing in the code must change; only environment variables.

## What you need

- GitHub repository with this branch pushed.
- A Render account (API) and a Vercel account (site). Both have a free tier.
- Your Atlas connection string, `JWT_SECRET`, and the Gemini key.

## 1. API on Render

1. New → **Web Service** → connect the GitHub repo.
2. Root directory: `server`. Runtime: Node. Build command: `npm install`.
   Start command: `npm start`.
3. Add these environment variables:

```
NODE_ENV=production
HOST=0.0.0.0
PORT=10000
MONGODB_URI=<your Atlas string with /careerai>
MONGODB_DB=careerai
JWT_SECRET=<new long random string>
JWT_EXPIRES_IN=10h
CLIENT_ORIGIN=https://<your-site>.vercel.app
AI_ENABLED=true
AI_API_KEY=<your Gemini key>
AI_MODEL=gemini-3.5-flash-lite
AI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_TIMEOUT_MS=20000
```

`HOST=0.0.0.0` is required. The code binds `127.0.0.1` by default, which only works on your laptop.

4. Deploy. Open `https://<api-name>.onrender.com/api/health`. It must return
   `{"status":"ok",...,"aiEnabled":true}`.
5. In Atlas → **Network Access**, allow the host. `0.0.0.0/0` is the quick option for a hackathon.
   Narrow it after the event.

## 2. Site on Vercel

1. New Project → same repo. Framework: Vite. Root directory: the repo root.
2. Build command: `npm run build`. Output directory: `dist`.
3. Environment variable, set before the first build:

```
VITE_API_BASE_URL=https://<api-name>.onrender.com/api
```

Vite reads this at build time. If you change it, build again.
4. Deploy. Open the site, sign in, then open one page that calls the API.
5. Copy the site URL into `CLIENT_ORIGIN` on Render and redeploy the API. Without that, the browser
   blocks the API calls (CORS).

## 3. Checks after deploy

- `GET /api/health` → `aiEnabled: true`.
- Student login works in the browser.
- Resume upload, analysis, skill gap, recommendations and roadmap all return data.
- The AI badge shows "AI-assisted". If it shows rules-based, the provider was busy; try once more.
- Admin login shows "Live data".
- Browser console has no red errors.

## 4. Limits to state honestly

- Uploaded PDFs are saved on the host disk. They disappear when the service redeploys or restarts.
  Before a real launch, move uploads to object storage (for example S3 or GridFS).
- The free web tier sleeps after idle time. The first request then takes about 30 seconds.
- The free Gemini tier returns 503 or 429 when busy. The app then falls back to rules and says so.

## 5. Do not

- Do not commit `server/.env` or any key.
- Do not use the same `JWT_SECRET` that is in your local file for a public deployment.
- Do not point the public site at `http://127.0.0.1:5000`.
