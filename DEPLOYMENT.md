# Deployment

## Current: front-end prototype on GitHub Pages

The prototype is a single static file (`index.html`), hosted free with GitHub Pages.

1. Create a public GitHub repository named `brits-food-rescue`.
2. Upload `index.html` and the documentation files.
3. In the repository, open **Settings > Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the `main` branch and the `/ (root)` folder, then click **Save**.
5. After one or two minutes the site is live at `https://[your-github-username].github.io/brits-food-rescue/`.

**Issue resolved:** GitHub Pages needs the page to be named `index.html`. The original file name did not work until it was renamed.

## Not deployed yet

There is no backend or database to deploy. The planned production setup is:

- **Frontend:** React, built with `npm run build` and hosted on Vercel.
- **Backend:** NestJS, built with `nest build` and run as `node dist/main.js` on Render.
- **Database:** PostgreSQL with the PostGIS extension, with migrations applied in production using `npx prisma migrate deploy`.
- **Build step:** `npx prisma generate` must run before `nest build`.
- **Configuration:** set the frontend's API URL to the deployed backend, and restrict CORS on the backend to the deployed frontend's address.
