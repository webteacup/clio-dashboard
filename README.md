# Clio Integration POC (Next.js)

Full-stack Clio OAuth integration with **Next.js** (App Router), **Axios**, and **Tailwind CSS**. The token exchange runs on the server so the client secret is never exposed and CORS is avoided.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Clio Developer Application**

   - Create an app at [Clio Developer Portal](https://developers.clio.com/apps).
   - Add **Redirect URI**: `http://127.0.0.1:3000/auth/callback` (must match exactly).

3. **Environment variables**

   Copy `.env.example` to `.env.local` and set:

   - `NEXT_PUBLIC_CLIO_CLIENT_ID` — Application Key
   - `NEXT_PUBLIC_CLIO_REDIRECT_URI` — `http://127.0.0.1:3000/auth/callback` (or your dev URL)
   - `CLIO_CLIENT_SECRET` — Application Secret (server-only; never sent to the browser)

## Run

```bash
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Click **Connect with Clio** to complete the OAuth flow.

## Flow

1. **Authorize** — User clicks “Connect with Clio” → server redirects to Clio → user approves → Clio redirects to `/auth/callback?code=...`.
2. **Token exchange** — Callback page sends `code` to **`/api/clio/token`** (Next.js API route). The route runs on the server, calls Clio’s `/oauth/token` with `client_secret`, and returns tokens. No CORS, secret stays on server.
3. **Storage** — Callback page stores tokens in `localStorage` and redirects to `/dashboard`.

Refs: [Clio Applications](https://docs.developers.clio.com/api-docs/clio-manage/applications/), [Clio Authorization](https://docs.developers.clio.com/api-docs/clio-manage/authorization/).
