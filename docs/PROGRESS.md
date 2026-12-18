# Initial implementation

Implemented responsive navigation, theme persistence, welcome dialog, project cards, case studies, skills, conditional experience and contact links. Product Explorer copy references local commit 0c6d73a. The three screenshots come from its docs/images directory. No public checkout or verified live demo is linked.

TypeScript, ESLint, production generation and npm audit passed. Deployment pending owner approval.
Edge, Firefox and WebKit passed at 390, 820 and 1440 CSS pixels. Automated axe scans found no violations on the dark homepage and light case study. Both GitHub URLs returned HTTP 200. Physical devices and screen readers were not tested.

## Review follow-up · 2026-12-18

Reviewed main at fb6ed86 with the local navigation, email and carousel edits. Removed placeholder cards and retained the reusable carousel for multiple published projects. Fixed consecutive scroll targeting, history and interruption handling, mobile disclosure focus and mobile menu scroll displacement. Replaced Motion with CSS and a parser-time native dialog. Updated heading levels, route metadata and the three PNG dimensions.

Local production checks passed on Windows with Node 25.2.1. TypeScript, ESLint and Next.js build passed. npm audit reported zero vulnerabilities.

| Browser | 1440 px | 390 px | 820 px |
| --- | --- | --- | --- |
| Edge | Pass | Pass | Pass |
| Firefox | Pass | Pass | Pass |
| Playwright WebKit | Pass | Pass | Pass |

Each suite checked dialog dismissal and cleanup, blocked scripts, no-JS content, deep links, reduced motion, history, interruption, navigation selection, actual screenshot dimensions and rapid carousel movement. Mobile tests opened the disclosure before reading underline styles. axe reported no violations on /, /projects/product-explorer, /about, /contact and /projects across the nine combinations. No browser exceptions or hydration errors were reported.

Only Product Explorer is published. Multi-slide behavior used isolated numbered test slides. The tests used desktop browser engines with resized viewports. Physical devices, real Safari, screen readers and deployed social previews remain unverified. Node emitted a non-fatal module type detection warning when importing data/site.ts in tests. No deployment was performed.

## Independent review round 2 · 2026-12-18

- CR-003. The mobile disclosure closes on focus leaving the header or outside pointer down. Escape restores trigger focus. Tab and Shift+Tab follow document order. Regression checks cover the first destination after the header on /about, /contact, /projects and the 390 × 844 Product Explorer case study, including hit testing for obstruction.
- CR-013. Portraits retain their source dimensions. Each uses the available column width capped at the width corresponding to 540 CSS pixels of height. After decoding, both images measured within one CSS pixel of their targets (mobile web 249.5 × 540, Android 243 × 540) in all 27 browser, width and DPR combinations.
- CR-014. Each concurrent viewport suite owns its error list. Failures report engine, viewport, URL and details. A separate in-memory Edge probe injected one page exception at 390 × 900. Only that suite failed as intended. The 820 and 1440 controls passed.

On Windows with Node 25.2.1, typecheck, lint, production build and npm audit passed (zero reported vulnerabilities). All nine complete production runs passed across Edge, Firefox and Playwright WebKit at widths 1440, 390 and 820. Each run included DPR 1, 2 and 3 portrait checks. Node 24 was not rerun in this round. DPR emulation does not cover physical touch devices, Safari hardware or screen readers.

## GoSensei · 2026-12-18

Added GoSensei as the second project at /projects/go-learning-platform. The teaching workflow, rules engine, classroom revision checks and prototype limitations are based on the local go-learning-platform source and documentation. The 1280 × 992 study board image is an exact copy of docs/studio.png from that workspace. No public repository or live demo was verified. The portfolio tests now distinguish the production carousel from the isolated rapid-click fixture and check the real GoSensei slide and case study.

## Release candidate round 3 · 2026-12-18

Based on b71e774. CR-015 moves keyboard focus to the destination heading before the boundary control becomes disabled. Tab then reaches the visible case study. Tests use both directions on the real homepage and projects carousel, alongside the existing rapid-click fixture. CR-016 records the proposed Node 24 Amplify Gen 3 adapter architecture and release checks in [AWS.md](AWS.md).

On Windows, Node 24.24.0 and 25.2.1 both passed strict type checking, ESLint, npm audit (zero reported vulnerabilities) and production builds using the existing dependencies. All 18 combinations of Node version, Edge/Firefox/WebKit and 1440/390/820 widths passed, including 54 DPR checks. In a separate Edge negative control on each Node version, the injected exception failed only the 390px suite. Physical touch hardware was not tested.

AWS suitability was evaluated against the official documentation. Clean Linux installation, adapter execution, deployment headers, CSP enforcement, edge caching and preview behaviour remain unverified. No infrastructure, DNS or deployment changes were made.
