# ASCEND engineering guide

- Use Node 24 and npm. Keep the lockfile in sync and TypeScript strict. Format with Prettier.
- Keep the demo fully usable without credentials. Treat hosted deployments as isolated member previews. Never expose the role picker or a local test database outside loopback.
- Validate every mutation on the server. Confirm ownership and role inside a transaction. Keep private author mappings out of projections and logs. Regression test guest, owner, other member and staff views.
- Keep sample people, opportunities and payments fictional. No real credentials, client secrets, regulated bookings, open messaging, crisis bots or claims of clinical outcomes.
- Preserve user work. Use branches and reviewable changes. Avoid force pushes and direct merges to main.
- Run the verification commands in README.md, inspect desktop and mobile when UI changes, and record the result in BUILD_STATUS.md. Keep database files, keys, cookies and deployment credentials outside Git.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
