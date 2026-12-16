# Project instructions

Communicate with Mohan in Chinese. Keep site copy, code, comments and documentation in English.
Preserve existing edits. Use Conventional Commits. Do not push, deploy or purchase services without authorization.
Keep TypeScript strict. Prefer Server Components and isolate browser state. Maintain keyboard access, responsive layouts and reduced motion.
Edit data/site.ts for public facts. Verify repository claims and screenshots. Use resume evidence for employment. Hide missing links, empty skills and unpublished work.
Run npm run typecheck, npm run lint, npm run build, npm audit and the documented browser suite after significant changes. Update docs with major decisions and test limits.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
