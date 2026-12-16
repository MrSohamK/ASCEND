# ASCEND build status

The member walkthrough and local role simulation were rebuilt on ascend-preview. The first verified Vercel package was built from 3ecca01. Its deployment was marked ready by Vercel. The managed workspace blocked a direct HTTP check of Vercel’s temporary host. Permanent ownership and the final public URL require claiming the deployment in Vercel. No secrets or claim links belong here.

## Implemented

- Responsive landing page, interest navigation, local adult registration and demo roles, onboarding and profiles.
- Personalised dashboard, saved resources, goals, course and challenge progress, booking history and review eligibility.
- Communities with public or anonymous posting, threads, reply links, editing, deletion, search, sorting, reactions and local moderation.
- Mentor and session discovery, storefronts, sample lessons, simulated free and paid checkout, creator availability and commissions, opportunity discovery, support directory and eight educational assistant demos.
- Contributor applications, credential review simulation, publication review, moderation states, accounts, categories, settings and audit records in the private local demo.
- Hosted member isolation, server-side access checks and a fixed-prompt optional Gemini adapter for private local use.

## Verification

| Check | Outcome |
| --- | --- |
| Node 24 with npm install and clean npm ci | Passed |
| SQLite setup, repeated migration and foreign key checks | Passed. 20 fictional experts, 50 listings, 30 posts, 50 comments |
| ESLint and strict TypeScript | Passed |
| Node unit and SQLite integration tests | 8 passed |
| Local build and Chromium workflows | Passed, 3 workflows |
| Member-only preview build and Chromium workflows | Passed, 3 workflows |
| Responsive checks | 13 member screens at widths of 390, 768 and 1440 pixels, no horizontal page overflow observed |

The initial reload test navigated away immediately after reload. It now waits for the saved marker and clicks the My Growth navigation link. All three preview tests passed twice in succession and again on the final preview build. The first Vercel upload omitted a required server file. The subsequent build includes the generated key in the two server function manifests and excludes it from static assets.

See [desktop](docs/screenshots/landing.jpg), [mobile](docs/screenshots/mobile.jpg), [dashboard](docs/screenshots/home.jpg), [mobile dashboard](docs/screenshots/mobile-home.jpg), [community](docs/screenshots/community.jpg) and [mentors](docs/screenshots/mentors.jpg). Screenshots were captured from the locally running deployment build, with fictional data.

## Limits and next steps

Hosted edits are private to the preview browser cookie and last at most one day or until the next build. Storage is limited and concurrent tabs can overwrite edits. Editors lock content with existing enrolments. Reload to see another local account’s changes. Demo schedules use IST and may run out of openings in long-lived local databases. No production database, real payment processor, staffed moderation, credential validation, video hosting or clinical services are connected. The optional live AI provider was not tested with credentials.

Next milestone is private multi-user staging with managed identity, PostgreSQL policies and concurrent booking tests. See [Roadmap](docs/ROADMAP.md).
