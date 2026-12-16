# Development

Run npm ci. Use npm run dev for editing. Run npm run typecheck, npm run lint, npm audit and npm run build before release.

Start the production build with `npm start -- -p 3100`. In a second terminal run `npm test`. The suite defaults to installed Edge. BASE_URL overrides the address. Set BROWSER to firefox or webkit after running the corresponding Playwright browser install. Screenshots go to the temporary directory.

Edit data/site.ts to add project records with unique slugs. Put authentic screenshots under public and supply descriptive alt text. Keep published false until ready. Rebuild to generate routes. Add verified roles newest first. Empty categories and contact URLs stay hidden.
