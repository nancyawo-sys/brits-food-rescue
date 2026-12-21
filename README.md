# Brits Food Rescue AI

*Good food should feed people, not dumping sites.*

Brits Food Rescue AI connects hotels, restaurants and supermarkets in Nairobi with verified organisations that feed vulnerable communities. A business posts suitable surplus food, a trained verifier checks that it is safe, and the system offers it to the best nearby organisation.

**Author:** Nancy Awuor Ouma

## Links

- **Live API: Live API (returns the organisations from the database): https://brits-food-rescue.onrender.com/organisations
Live page (login, organisations and posting a donation, calling the live API): https://nancyawo-sys.github.io/brits-food-rescue/live.html
- **Front-end prototype (static demo):** https://nancyawo-sys.github.io/brits-food-rescue/
- **System design document:** https://docs.google.com/document/d/1CSjFE4s0biAKvMXb7OvaxAHmv0pbGzapR2sWTX7eBlQ/edit?usp=sharing
- **Pitch deck:** https://canva.link/89j1ptrwulbvelx
- **Deployment notes:** DEPLOYMENT.md
- **Contributions and AI use:** CONTRIBUTIONS.md

## Project status

| Built and working | Not built yet |
|---|---|
| NestJS backend deployed on Render | SMS notifications (Africa's Talking) |
| PostgreSQL database on Neon, six tables, created with Prisma migrations | PostGIS distance queries (distance is currently a straight-line calculation from latitude and longitude) |
| Register and login with JWT tokens | Automatic offer expiry (an offer moves on only when the organisation declines) |
| Role-based access: business, organisation and admin | Admin, offers and collection screens, and a full React front end (live.html already covers login, organisations and posting) |
| Donation flow: post, verify or reject, offer, accept or decline, collect | Machine learning for surplus prediction |
| Matching with a score out of 100 | Real partner organisations |
| Admin verification of organisations | |
| Unit tests (matching) and end-to-end tests (roles) | |

The organisations, businesses and accounts in the database are made up for demonstration. They are not real partners.

## Sustainable Development Goals

- **Main:** SDG 2, Zero Hunger
- **Supporting:** SDG 12, Responsible Consumption and Production; SDG 13, Climate Action

## How the flow works

1. A business posts surplus food (description, portions, hours to collect).
2. An admin (the food-safety verifier) approves or rejects it. Rejected food is never offered to anyone.
3. On approval, the system ranks the verified organisations and creates an offer for the best match.
4. The organisation accepts, or declines. A declined offer goes to the next-best organisation. If nobody is left, the donation is marked UNMATCHED.
5. After pickup, the organisation confirms collection and a collection record is saved.

## How matching works

Each verified organisation gets a score out of 100:

Score = Distance (35) + Capacity fit (30) + Transport (25) + Urgency (10)

If the food must be collected within 2 hours, distance counts for 45 points and the urgency part is dropped. Distance gives no points beyond 15 km. Organisations without transport get partial credit only if they are within 3 km. The weights are starting values, to be tuned with real pilot data. The logic is in api/src/matching/matching.ts.

## API endpoints

Base address: https://brits-food-rescue.onrender.com

| Method and path | Who can call it |
|---|---|
| POST /auth/register | Anyone (BUSINESS or ORGANISATION accounts) |
| POST /auth/login | Anyone |
| GET /organisations | Anyone |
| PATCH /organisations/:id/verify | Admin |
| POST /donations | Business |
| GET /donations | Admin |
| PATCH /donations/:id/verify | Admin |
| PATCH /donations/:id/reject | Admin |
| GET /offers | Organisation (sees only its own offers) or admin |
| PATCH /offers/:id/accept | Organisation that owns the offer |
| PATCH /offers/:id/decline | Organisation that owns the offer |
| PATCH /offers/:id/collect | Organisation that owns the offer |

Protected routes need the header Authorization: Bearer followed by the token returned by /auth/login. A missing or invalid token gets 401. The wrong role, or someone else's offer, gets 403.

## Demo accounts

These accounts use sample data and all share the password Password123!

- Business: hotel@brits.test
- Organisations: kibera@brits.test, mathare@brits.test, eastleigh@brits.test, kawangware@brits.test, embakasi@brits.test
- Admin: admin@brits.test. The admin password is private. Contact the author to try the admin routes.

## Tech stack

- **Backend:** NestJS with TypeScript
- **Database:** PostgreSQL on Neon, accessed with Prisma 6
- **Authentication:** JWT (@nestjs/jwt) and bcryptjs password hashing
- **Tests:** Jest and Supertest
- **Hosting:** Render (API), GitHub Pages (prototype)
- **Planned:** React front end, PostGIS, Africa's Talking SMS, OpenStreetMap with Leaflet

## Run it locally

1. Clone the repository and open the api folder.
2. Run `npm install`.
3. Create a file named api/.env with two lines: DATABASE_URL (a PostgreSQL connection string) and JWT_SECRET (a long random string). Never commit this file.
4. Run `npx prisma migrate deploy` to create the tables.
5. Run `node prisma/seed.js` to add the demo data.
6. Run `npm run start:dev`. The API listens on port 3001 unless PORT is set.

## Tests

- Unit tests of the matching logic: run `npx jest src/matching` (5 tests).
- End-to-end tests of login and roles: set the environment variable ADMIN_NEW_PASSWORD to the admin password, then run `npm run test:e2e` (7 tests including the scaffold test). They run against the real database, so it must be reachable. A free Neon database can be asleep on the first connection, and the helper script `node wake.js` wakes it first.

## Screenshots

**Live API returning the organisations from the database**

![Live API returning the organisations](docs/api-organisations.png)

**Unit and end-to-end tests passing**

![Tests passing](docs/tests-passing.png)

**Front-end prototype, Impact tab after a full donation**

![Front-end prototype](docs/prototype.png)

## Known limitations

- The free Render instance sleeps after 15 minutes without requests, so the first request afterwards can take 50 seconds or more. The free Neon database can also be asleep, and the API retries the connection a few times at startup.
- POST /donations takes the business from the login token, so a business can only post for itself.
- Input validation is basic, and there is no rate limiting.
- CORS currently allows any origin.
- The page live.html calls the live API for login, listing organisations and posting donations. Admin verification, offers and collection are not in the page yet, and the main prototype (index.html) is still static.

## Roadmap

1. Connect a React front end to the live API.
2. Add SMS notifications and offer expiry.
3. Add PostGIS distance matching.
4. Pilot in Nairobi with about 3 food businesses and 5 verified organisations.
5. Machine learning for surplus prediction, then route optimisation and expansion.

## Sustainability

Beneficiaries never pay for donated food. Income is planned from business subscriptions, corporate social responsibility partnerships and grants.