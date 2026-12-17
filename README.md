# Secret Santa

Create a gift exchange, share an invite code, and draw names privately. Nobody gets themselves, and not even the organizer can see the full list.

**Live app:** add your Vercel URL here

## Features
- Private random draw (tested derangement)
- Invite codes and three wishlist links per person
- Hashed passwords, signed HTTP-only session cookies

## Stack
Next.js (App Router), TypeScript, Drizzle ORM, Turso (libSQL), Tailwind CSS

## Run locally
```bash
npm install
cp .env.example .env    # set TURSO_DATABASE_URL=file:local.db and a SESSION_SECRET (32+ chars)
npm run db:migrate
npm run dev
```

Deploying: see [DEPLOYMENT.md](DEPLOYMENT.md). Portfolio page: `docs/index.html`.

## License
MIT
