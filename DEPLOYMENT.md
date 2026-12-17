# Deployment Guide: Vercel Hobby + Turso Free

## 1. Create a Turso account and database
1. Sign up at https://turso.tech (GitHub login works).
2. Install the CLI: `curl -sSfL https://get.tur.so/install.sh | bash` (macOS: `brew install tursodatabase/tap/turso`).
3. `turso auth login`
4. `turso db create secret-santa`
5. Get the URL: `turso db show secret-santa --url` (looks like `libsql://secret-santa-<you>.turso.io`).

## 2. Generate the auth token
`turso db tokens create secret-santa`

Copy the token. Treat it like a password; never commit it.

## 3. Local environment variables
Copy `.env.example` to `.env.local` **and** `.env` (Drizzle scripts read `.env`):

```
TURSO_DATABASE_URL=libsql://secret-santa-<you>.turso.io
TURSO_AUTH_TOKEN=<token from step 2>
SESSION_SECRET=<output of: openssl rand -base64 48>
```

For purely local development you can use `TURSO_DATABASE_URL=file:local.db` with no token.
Production must use Turso. `.env*` files are git-ignored.

## 4. Run migrations (against Turso)
```
npm install
npm run db:migrate      # applies ./drizzle migrations to TURSO_DATABASE_URL
```
After changing `lib/db/schema.ts`: `npm run db:generate` then `npm run db:migrate`, and commit the new files in `drizzle/`.
`npm run db:seed` loads demo users (dev databases only; it refuses to run with NODE_ENV=production).

## 5. Push to GitHub
```
git init -b main && git add -A && git commit -m "Secret Santa"
gh repo create secret-santa --public --source=. --push   # or create the repo on github.com and push
```

## 6. Connect GitHub to Vercel
1. https://vercel.com → sign up with GitHub (Hobby plan).
2. **Add New → Project → Import** your `secret-santa` repo. Framework preset: Next.js (auto-detected).

## 7. Environment variables in Vercel
In the import screen (or **Settings → Environment Variables**), add for Production (and Preview if you like):

| Name | Value |
| --- | --- |
| `TURSO_DATABASE_URL` | your `libsql://…` URL |
| `TURSO_AUTH_TOKEN` | token from step 2 |
| `SESSION_SECRET` | the random 32+ char string |

None of these are prefixed `NEXT_PUBLIC_`, so they are never sent to the browser.

## 8. Deploy
Click **Deploy**. Every push to `main` redeploys. If you add env vars afterwards, redeploy.
Run migrations from your machine (step 4) before the first visit; Vercel functions do not run them.

## 9. Test production
1. Open the Vercel URL and create an account (this is the organizer).
2. Create an event with your three wishlist links. You appear in the participants list as "Organizer".
3. In a private window, create 2 more accounts, open `/join/<CODE>` and join with wishlist links.
4. As organizer, click **Run the draw**. A second click or second tab fails with "already done".
5. Every account (organizer included) sees exactly one recipient and their three links.
6. Confirm `GET /api/assignments/me?eventId=<id>` only ever returns the logged-in user's own recipient.

## Free-tier notes
No email service, scraping API, or other paid service is used. Invitations are codes/links. Traffic for a gift exchange is far below Turso Free and Vercel Hobby limits (check current quotas on their pricing pages).
