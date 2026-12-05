# Brits Food Rescue AI

*Good food should feed people, not dumping sites.*

Brits Food Rescue AI connects hotels, restaurants and supermarkets in Nairobi with verified organisations that feed vulnerable communities. Businesses post suitable surplus food, a trained verifier checks it is safe, and the system offers it to the best nearby organisation.

**Author:** Nancy Awuor Ouma
**Live prototype:** https://nancyawo-sys.github.io/brits-food-rescue/

## Project links

- **Live prototype:** https://nancyawo-sys.github.io/brits-food-rescue/
- **System design document:** [Read the design document](https://docs.google.com/document/d/1CSjFE4s0biAKvMXb7OvaxAHmv0pbGzapR2sWTX7eBlQ/edit?usp=sharing)
- **Pitch deck:** [View the slides](https://canva.link/89j1ptrwulbvelx)

## Project status

This repository currently contains a **clickable front-end prototype** and the project documentation. The working platform has not been built yet.

| Built | Not built yet |
|---|---|
| Problem, users, workflow and matching rules (design) | Backend and database |
| Database design | Login and role-based access |
| Clickable prototype with sample data | SMS notifications |
| | Automated tests |
| | Real partner organisations |

The organisations and businesses in the prototype are made up for demonstration. They are not real partners.

## Sustainable Development Goals

- **Main:** SDG 2, Zero Hunger
- **Supporting:** SDG 12, Responsible Consumption and Production; SDG 13, Climate Action

## Features (prototype)

- **Donor view:** post surplus food with quantity, pickup area and collection deadline.
- **Matching:** each verified organisation gets a score out of 100 from distance, capacity against portions, and transport. When food must go within two hours, distance counts for more. The score breakdown is shown.
- **Admin view:** a food-safety verifier approves or rejects each donation before any offer is sent, and verifies organisations.
- **Organisation view:** the matched organisation sees the offer, accepts or declines, and confirms collection. A declined offer moves to the next best match.
- **Impact view:** portions rescued, successful collections and organisations reached.

## Tech stack

**Prototype (current):** plain HTML, CSS and JavaScript in a single file. Data lives in the page and resets on reload.

**Planned platform:**

| Layer | Technology | Why |
|---|---|---|
| Frontend | React | Simple screens that work on phones in the browser |
| Backend | NestJS (TypeScript) | Modules and built-in role checks for three user types |
| Database | PostgreSQL with PostGIS | Distance queries to find nearby organisations |
| ORM | Prisma | Typed queries and one schema file |
| Notifications | Africa's Talking (SMS) | Many small organisations rely on SMS |
| Maps | OpenStreetMap with Leaflet | Free |
| Hosting | Vercel and Render | Low cost for a pilot |

## Run the prototype locally

1. Download or clone this repository.
2. Open `index.html` in a web browser. No installation is needed.

## Screenshots

*Add screenshots of the Donor, Admin, Organisation and Impact tabs here.*

## Roadmap

1. **Backend and database:** NestJS, PostgreSQL, Prisma, login for three roles, React interface.
2. **Donation management:** posting, safety approval, accept or decline, tracking.
3. **Matching and notifications:** PostGIS distance matching, SMS through Africa's Talking, offer timeout.
4. **Testing and deployment:** unit and end-to-end tests, sample-data testing, Nairobi pilot with about three food businesses and five verified organisations.

Future: machine learning to predict surplus, route optimisation, expansion beyond Nairobi.

## Sustainability

Beneficiaries never pay for donated food. Income is planned from business subscriptions, corporate social responsibility partnerships and grants.
