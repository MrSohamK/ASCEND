# Deployment

## Isolated Vercel walkthrough

Use a new Vercel project dedicated to ASCEND. Select the ascend-preview branch of MrSohamK/ASCEND, the repository root and Node 24. Use the Next.js framework preset. The committed vercel.json selects npm run build:preview and enables the hosted runtime. No service keys, database URL or payment integration are needed. Avoid linking any existing application or copying its environment variables.

The preview script creates a fresh 32-byte key before building. The key and db/001.sql must be included in the server functions for both the landing route and the API. The key is excluded from Git and must never be in public assets. In a prebuilt Vercel deployment, excluding that generated file from the function upload prevents startup. Deploy from a clean checkout. A rebuild invalidates prior preview sessions.

The build embeds the preview restriction so that a missing runtime variable cannot expose local fixture roles. The server also checks VERCEL and ASCEND_PREVIEW. There is no writable persistent database on Vercel. Never serve the local demo with an unrestricted network binding.

For a temporary deployment, Vercel CLI supports `vercel deploy --temporary` from a clean source tree. The generated private claim URL expires and must stay out of Git. Claim the deployment in the appropriate Vercel account before expiry. A claimed deployment and a Git-integrated project are separate concerns. For repeat deployments, connect the repository and select the branch in Vercel.

## Release checks

Run both test suites in README.md. Inspect the returned deployment URL without a staff session. Verify the hero, Explore demo, a saved goal after reload and a second clean browser context. Confirm direct staff mutations return 403. Check for mobile overflow and failed asset requests. If the host is blocked by a network policy, distinguish platform readiness from an HTTP verification.

Roll back by selecting the last tested member-only deployment in the dedicated project or redeploying its commit. Changes in browser storage may be reset.

## Environment variables

| Variable | Use |
| --- | --- |
| ASCEND_DB | Local SQLite path. Defaults to local/ascend.sqlite. |
| ASCEND_PREVIEW | Set to 1 for an isolated walkthrough. Use build:preview to create its key. |
| GEMINI_API_KEY | Optional, server only, local approved prompts. Leave empty for the default scripts. |
| GEMINI_MODEL | Optional Gemini model identifier. |
| PREVIEW_TEST | Selects hosted Playwright flows when set to 1. |

## Production

A real launch requires a new production architecture with durable PostgreSQL, managed authentication, private storage for sensitive mappings and credential reviews, backups, migration checks and shared rate limiting. Use separate secrets and staging. Do not reuse demo accounts or copy the local database. See SECURITY.md and ROADMAP.md.
