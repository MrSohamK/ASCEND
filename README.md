# ASCEND

Men helping men. Every aspect of your growth. One ecosystem.

This is a demo of a growth community for adults, with fictional member profiles, mentor sessions, courses, programmes and opportunities. Checkouts are simulations. No real jobs, payments, clinical services or live crisis monitoring are offered.

![Desktop member preview](docs/screenshots/landing.jpg)

## Try the local app

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run db:setup
npm run dev
```

Visit http://127.0.0.1:3000. Choose **Explore demo** to open Aditya’s dashboard. **Sign in** also offers one-click local accounts for a creator, professional educator, moderator and administrator. **Join for free** creates a persistent local test account. Use fictional details and a unique test password. End the session in Profile before switching accounts.

The local app is a single operator sandbox. Keep it on loopback because anyone who can open it can select a staff account. Local changes persist in `local/ascend.sqlite`. To start with a fresh database, set `ASCEND_DB` to a new file in `.env.local` and rerun setup. The initial migration seeds an empty database once. Open times are relative to the first seed.

## Walkthrough

- Pick interests in Profile and add a goal. See matching mentors, discussions and resources on Home.
- Join a space in Community, post a question, save it and reply. Local reports appear under Admin for the moderator and administrator.
- Find Arjun Rao under Mentors. Pick an open time and confirm the demo checkout. In My Growth, cancel an appointment or review the completed sample booking.
- Open a course sample, enrol and complete a lesson. Join a challenge and try a daily check-in. Bookmark a sample opening under Opportunities.
- Apply through Profile. Switch to Admin to review the application. Sign in again as the approved contributor to draft a listing and submit it for review. An administrator must approve it before it appears in the catalogue. Add times to approved workshops and sessions under Availability.
- Explore the eight AI Hub examples. They work offline from the provider. See [Security](docs/SECURITY.md) before considering the optional Gemini integration.

## Verification

Use system Chromium on Linux or install the Playwright browser with `npx playwright install chromium`. Run the two builds in the order shown. Each replaces the preceding Next.js output.

```sh
npm run lint
npm run typecheck
npm test
npm run db:setup
npm run build
npm run e2e
npm run build:preview
npm run e2e:preview
```

The Playwright suites launch the built server on loopback port 3123. To explore the member preview locally after the last build, run `ASCEND_PREVIEW=1 npm start`. A preview build always restricts accounts to the fictional member.

## Project guide

| Location | Contents |
| --- | --- |
| app | Next.js app router, JSON endpoint, layout and CSS |
| ui | Navigation, reusable controls, marketplace, community and dashboards |
| lib | Server rules, database queries, sessions, preview isolation and assistant adapters |
| db | SQLite migration, setup and seed data |
| public | Original generated demo imagery, converted to WebP |
| tests | Node integration tests and Playwright suites |
| docs | [Product](docs/PRD.md), [Architecture](docs/ARCHITECTURE.md), [Security](docs/SECURITY.md), [Deployment](docs/DEPLOYMENT.md), [Roadmap](docs/ROADMAP.md) and [screenshots](docs/screenshots) |

See [Build status](BUILD_STATUS.md) for verification and limits.
