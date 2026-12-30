# Deployment

## Live services

- **API:** https://brits-food-rescue.onrender.com/organisations (Render, free instance, region Ohio; returns organisations from the database)
- **Website:** https://nancyawo-sys.github.io/brits-food-rescue/ (GitHub Pages, static)
- **Live page:** https://nancyawo-sys.github.io/brits-food-rescue/live.html (calls the live API)
- **Prototype:** https://nancyawo-sys.github.io/brits-food-rescue/prototype.html (static demo, not connected to the API)

## Deploying the website to GitHub Pages

1. Keep the pages, including index.html and site.css, in the repository root, and pictures in the images folder.
2. In the repository, open Settings, then Pages.
3. Set Source to Deploy from a branch, branch main, folder / (root), and save.

| Setting | Value |
|---|---|
| Root Directory | api |
| Language | Node |
| Build Command | npm install --include=dev && npx prisma generate && npm run build |
| Start Command | node dist/main.js |
| Instance type | Free |

4. Under Environment Variables add:
   - DATABASE_URL: the Neon connection string (no quotes)
   - JWT_SECRET: a long random string, different from the one used locally
5. Save. Render builds and deploys. The app listens on the PORT variable that Render provides (see api/src/main.ts).

Database tables are created from the migrations in api/prisma/migrations. They were applied to the Neon database from the development machine with `npx prisma migrate dev`. For a fresh database, use `npx prisma migrate deploy`. Demo data comes from `node prisma/seed.js`.

The admin password is changed after seeding with `node set-admin-password.js`, which reads ADMIN_NEW_PASSWORD from the environment, so the live admin account does not use the demo password.

## Deploying the prototype to GitHub Pages

1. Name the file index.html and put it in the repository root.
2. In the repository, open Settings, then Pages.
3. Set Source to Deploy from a branch, branch main, folder / (root), and save.

## Problems met and how they were solved

| Problem | Cause | Fix |
|---|---|---|
| GitHub Pages showed 404 | The folder had been renamed to index.html instead of the file | Renamed the folder back and the file to index.html |
| Local server crashed with EADDRINUSE | Port 3000 was used by another program | Moved the app to port 3001 |
| prisma init created no schema or .env | npm installed an unfinished Prisma 8 release candidate | Installed Prisma 6 (stable) |
| P1001 Can't reach database server, in migrations and tests | The free Neon database sleeps when idle | Added wake.js, a connection retry in api/src/prisma/prisma.service.ts, and longer test timeouts |
| Render deploy crashed with JWT_SECRET is missing | The variable had not been saved on the service | Added JWT_SECRET under Environment on Render |
| Verify route returned 200 with no token | Controllers were not yet protected by the guards | Added the JWT and role guards, then re-tested 401 and 403 |
| Live request returned 401 Invalid or expired token | Most likely a token issued before the service restarted (not confirmed) | Logged in again; a fresh token returned the expected 403 |

## Known deployment limits

- The free Render instance sleeps after 15 minutes without requests and can take 50 seconds or more to wake.
- The free Neon database can be asleep on the first connection. The API retries up to five times at startup.
- CORS is open to all origins and should be restricted to the front end's address.
- The React front end is not built yet, so only the API is deployed.
