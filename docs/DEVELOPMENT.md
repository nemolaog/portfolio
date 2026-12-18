# Development

Use Node 24 LTS and npm. Run `npm ci` and `npm run dev`. No runtime secrets or database are required.

## Release checks

Use Node 24 for AWS parity. See [AWS release checks](AWS.md) for the Linux build and the separate adapter output. Local browser tests use the Next.js production server.

Run `npm run typecheck`, `npm run lint`, `npm audit` and `npm run build`. Start the production server with `npm start -- -H 127.0.0.1 -p 3100`. Use a second PowerShell terminal for the browser matrix.

```powershell
npx playwright install firefox webkit
foreach ($engine in 'edge','firefox','webkit') {
  $env:BROWSER = $engine
  npm test
  if ($LASTEXITCODE) { throw "$engine failed" }
}
```

Edge must be installed locally. BASE_URL overrides http://127.0.0.1:3100. Each run uses isolated 1440, 390 and 820 pixel contexts. The suite runs axe on the home, case study and standalone pages. Page exceptions, console errors and hydration mismatch messages fail the run. Mobile underline assertions run with the menu open.

The published card count comes from data/site.ts. The test harness bundles the actual carousel with esbuild in memory and mounts numbered slides only inside Playwright after route checks. This exercises rapid clicks even with one published project. No fixture route or test data ships to visitors.

## Content

Edit data/site.ts. Use unique slugs, real screenshot dimensions, descriptive alt text and verified roles. Only published entries generate links and static params. Empty categories and contact URLs stay hidden. Rebuild after content changes. Keep unpublished assets outside public until ready.

Homepage screenshots use portfolio-ENGINE-WIDTH.png in the system temporary directory. Use the Next.js production server for these checks. Development overlays and hot reload can change focus or produce extra console messages.
