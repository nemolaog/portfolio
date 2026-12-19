# AWS release runbook

## Decision and scope

Use AWS Amplify Gen 3 with the managed Next.js adapter on Node 24. Next.js 16.5.2 in this release falls within the [recommended version range](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-supported-features.html). AWS documents support for Next Image optimization and framework header rules. The app generates static HTML and project paths at build time while retaining framework services for optimized images and navigation.

This is a proposed hosting configuration. No cloud environment, domain, credentials or adapter output is included. Obtain approval before downloading tools, connecting Git, creating resources, deploying, changing a plan or changing DNS. The first preview deployment creates AWS resources. Preview URLs may expose the site publicly even with a private source repository. See the [AWS deployment tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) and [migration guide](https://docs.aws.amazon.com/amplify/latest/userguide/migrate-app.html).

| Concern | Selected Amplify Gen 3 | Earlier Amplify Hosting |
| --- | --- | --- |
| Configuration | Root `amplify.jsonc`, `deploy` block | Console build settings or `amplify.yml` |
| Build | `npx @aws-amplifygen3/adapter-nextjs` | Typically `npm run build` for Next.js compute |
| Artifact | `output_directory` set to `.amplify` | `baseDirectory` set to `.next` for WEB_COMPUTE |
| Response headers | Next.js `headers()` | Console or `customHttp.yml` |

Use the [Gen 3 adapter guide](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html) for this project. Keep the existing Next.js configuration and local build script. Leave static export off. A future S3 and CloudFront design would need a separate decision on image transformation and route resolution.

## Git trigger controls

**Keep Git disconnected for the first preview.** Use one explicitly authorized CLI source deployment to `preview`. Approval to push source, prepare a preview, publish a specific production release or enable ongoing automation covers only the named action. A successful preview grants no additional permissions.

The [Gen 3 Next.js tutorial, steps 3–4](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) documents these defaults when connecting the repository with `main` as the production branch.

| Event | Default effect | Release control |
| --- | --- | --- |
| Push or merge to `main` | Amplify can build and deploy to `production` automatically. | Treat connection as production automation. Keep it off while each production release requires separate approval. Before any push, verify the live integration and CI settings. |
| Push to another branch | By default `preview` tracks the other branches and deploys pushes. | Limit tracked branches to the approved scope. |
| Update an open pull request from a tracked branch | A push and a pull request update can each start a preview build for the same commit. | Choose one trigger. For PR-only previews, disable preview push deployments and retain PR previews. |

If Git integration is separately approved, review the branch mappings, push and PR triggers, automatic promotion, external workflows and webhooks before allowing changes. For the PR-only option, AWS documents `aws amplifygen3 env edit --deploy-on-push disable --env preview`. This changes preview settings only and provides no protection for production. Avoid a second CLI or Actions deployment for the same event. Confirm one preview deployment per test SHA and no production deployment. Review [fork PR authorization](https://docs.aws.amazon.com/amplify/latest/userguide/pr-previews.html) before allowing external changes to build.

## Staged preparation

Approved application baseline: `6b9e0d5bb31722c48b978bdf0ebb249fbbe9fcda`. The steps below are a plan. Stop at any missing approval or failed check. Keep the evidence in a private release record, excluding credentials.

1. **Account and Region.** Have the owner identify the intended AWS account, operator profile and target Region. Confirm in the [Gen 3 console](https://us-east-2.console.aws.amazon.com/amplifygen3/home) that the service and selected plan are available in that Region for the account. The console link opens Ohio as a starting point. Record the confirmed Region explicitly and check applicable quotas. Do not infer availability from legacy Hosting endpoints or accept a fallback Region silently.
2. **Plan and spending.** Check [current allowances](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html), account eligibility and existing usage. Record the plan, approved monthly ceiling, usage thresholds, alert recipient and response owner. Review available spend limits and overage settings. Pause discretionary builds at the warning threshold. Obtain separate approval for any paid change. See [recovery and cost](#recovery-and-cost).
3. **CLI and permissions.** Check `aws --version` and `aws amplifygen3 help` for Gen 3 support in AWS CLI v2. If unavailable, stop before installation. With authorized credentials, run `aws sts get-caller-identity --profile "$PROFILE" --region "$REGION"` and match the account and role. Identity alone does not establish permissions. Have the account administrator verify [operator permissions](https://docs.aws.amazon.com/amplify/latest/userguide/security_iam_id-based-policy-examples.html) for the approved preview operation, including first-use role creation if required. Exclude production, billing and DNS changes. Use the verified profile and Region consistently.
4. **Local initialization.** After approval for local changes, start from a clean checkout and run `aws amplifygen3 local init` at the repository root. Inspect any prompts before proceeding. Stop if prompted to create resources, connect Git or add services. The [local initialization tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) separates this file-generation step from the first cloud deployment.
5. **Configuration review.** Run `git status --short`, inspect the entire new `amplify.jsonc` including app identity, and review `git diff -- .gitignore`. Check the [adapter settings](#adapter-and-artifact) and verify `git check-ignore -v .amplify/probe` matches `/.amplify/`. Reject unintended backend settings, secrets, dependency changes or application edits. Record the reviewed configuration diff and exact candidate revision separately from the approved application SHA.
6. **Linux baseline.** Perform [clean Linux verification](#clean-linux-verification) on the reviewed candidate using Node 24. Save the version, lockfile identity, route summary and test results. Stop on any unexpected source changes.
7. **Adapter readiness.** Review the managed build command and expected `.amplify` output below. The first actual managed build occurs during stage 8. Local adapter execution can download code and needs prior approval. A normal `.next` build alone cannot verify the adapter.
8. **Preview only.** Obtain explicit authorization for the account, Region, app, public exposure, charges and resource creation. From the reviewed clean source, the proposed command is `aws amplifygen3 deploy --env preview --profile "$PROFILE" --region "$REGION"`. The first deployment creates the app. Confirm the adapter build in the logs and record the deployment ID, exact visit URL, environment, time, source revision, adapter version and log location. Stop if the environment differs or the build fails. Do not connect Git.
9. **Delivery checks.** Verify the preview hostname, trusted certificate, HTTP-to-HTTPS redirect and absence of mixed content. Capture response headers for HTML, errors, fonts, optimized images and hashed assets. Follow [browser policy and caching](#browser-policy-and-caching) and compare repeated requests. Keep CSP diagnostic only.
10. **Preview and recovery review.** Complete [preview acceptance](#preview-acceptance) in Edge, Firefox and WebKit at 1440, 390 and 820 pixels. Record findings against the deployment ID. Confirm the rollback operator, permissions, target environment and retained known-good deployment ID. For a first release with no predecessor, record that instant rollback is unavailable and agree on a tested recovery build before any production decision. Stop after preview review. Production requires explicit approval for the exact candidate and environment. DNS and recurring automation require their own authorization.

## Clean Linux verification

For an authorized release, use a fresh case-sensitive Linux checkout at the reviewed SHA, with Node 24 and npm. Record the versions and run from the repository root. Keep development and platform-specific optional dependencies available. Never copy Windows node_modules or cached build folders into the build.

```sh
set -eu
git rev-parse HEAD
node --version
npm --version
npm ci
npm run typecheck
npm run lint
npm audit
npm run build
git diff --exit-code -- package.json package-lock.json
```

Check that the build summary includes the home and section pages, both generated project paths, the icon and the static SVG endpoint. Check filename case and Linux native bindings if an image or compiler fails. Run the [browser matrix](DEVELOPMENT.md) against a production server using the same revision. These checks validate the normal .next build only.

## Adapter and artifact

The [Gen 3 Next.js adapter configuration](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html) and [deployment tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) describe the following excerpt from `amplify.jsonc`. Keep the generated app identity and review the build tool version before release. The adapter command can fetch a package outside the npm lockfile. Capture its resolved version and build log for reproducibility.

```json
{
  "deploy": {
    "install": "npm ci",
    "build": "npx @aws-amplifygen3/adapter-nextjs",
    "output_directory": ".amplify"
  }
}
```

Review and version the generated configuration separately when approved. Exclude the generated .amplify directory from Git. In the managed build, verify a successful adapter build, the output directory and successful publication of routes and assets. Avoid a second Next build in the adapter command. No manual ZIP, custom bucket or extra CDN is needed.

No application environment variables are required. BASE_URL and BROWSER belong to the local test runner. Keep credentials out of source, browser bundles and environment files. The portfolio needs no runtime AWS keys, application service permissions, database or authentication. Use an authorized operator identity for deployment operations only.

## Preview acceptance

Use the deployment-specific preview URL and record the environment, source SHA, deployment ID and previous known-good production ID. Confirm that the preview contains only public material. Do not route every request to index.html.

1. Open and hard-refresh /, /about, /projects, /contact, /projects/product-explorer and /projects/go-learning-platform. Check the rendered heading, metadata and HTTP 200 for each. Verify a missing project returns the intended 404. Check /art.svg and /icon.svg for correct content types.
2. Open /#projects and /#skills directly. Fragments are browser-side. Check sticky-header alignment, selection and Back/Forward. In a fresh tab verify Skip, Escape and timeout unlock scrolling. Verify no replay on reload, no welcome on deep links or reduced motion, and readable content with scripts blocked.
3. Test both carousel directions with keyboard and pointer. At either keyboard boundary verify the visible project title receives focus and Tab reaches its case study. Verify mobile disclosure dismissal and focus visibility.
4. Inspect a real /_next/image request from each case in the network panel. Verify successful image responses, matching image types, responsive widths and undistorted portraits. Check fonts, theme persistence, hydration and console output. Use the local browser suite on trusted builds. Its script-injection fixture can be blocked by a preview CSP, so verify the real carousel on the preview without weakening policy.
5. Compare preview and production build identity and repeat these checks after any authorized production rollout. Stop on a failure.

## Browser policy and caching

Review headers on actual GET responses for HTML, images and hashed assets. For example, set PREVIEW to the approved preview origin and run `curl -sS -D - -o /dev/null "$PREVIEW/projects/go-learning-platform"`. Repeat for a missing route and a real hashed asset. The following are release recommendations, not currently enforced settings.

Use Next.js header rules for `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. Verify HTTPS before introducing HSTS. Avoid committing all subdomains or preloading a domain without a separate review.

Start CSP evaluation with a report-only header on preview and inspect browser violations. An initial diagnostic policy is:

```http
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

**Do not enforce this sample.** Independent Round 4 simulation found inline violations in Edge, Firefox and WebKit. The parser-time welcome script opens the native dialog before hydration. The next-themes initializer sets the initial theme. Next.js emits bootstrap and streamed React payload scripts. Blocking any of these can skip the welcome, flash the wrong theme or break hydration. Inspect inline style attributes too, including image sizing and carousel progress.

Before enforcement, inventory exact inline script bytes for every generated page, including error pages. Validate build-specific hashes against the delivered HTML, update them atomically with each release and verify policy size and all routes. Keep the policy report-only if complete coverage cannot be guaranteed. Avoid blanket script exceptions or fixed nonces. Per-request [Next.js nonces](https://nextjs.org/docs/app/guides/content-security-policy) require dynamic rendering and would change this architecture. See [CSP hash rules](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src).

Follow [Amplify edge caching](https://docs.aws.amazon.com/amplify/latest/userguide/caching.html). Preserve framework cache directives and Vary headers. Allow long lifetimes for fingerprinted /_next/static assets. Avoid immutable caching for HTML, route payloads or unversioned public images. Check optimized variants for different widths and repeat requests. After release and rollback, check for stale page data, wrong image variants and missing referenced chunks.

## Recovery and cost

If production fails, stop further releases and use the [Gen 3 rollback procedure](https://docs.aws.amazon.com/amplify/latest/userguide/instant-rollback.html) in the correct app and environment. Select the preceding successful deployment or promote a specific retained known-good ID in that environment. Verify the serving ID, deep links, images and scripts before resuming releases. If the deployment expired, rebuild the reviewed SHA and verify a fresh preview. Reconcile Git before the next automated release.

Review [plan allowances and spend limits](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) before approval. Track compute including builds and image optimization, CDN requests, transfer and any separate log charges. Check usage after preview builds and weekly after launch. Agree on early warning thresholds and a billing contact. If usage rises unexpectedly, inspect preview frequency, image variants and traffic before approving any plan change. Exhausted delivery allowances can interrupt service. Billing alerts alone do not guarantee availability.
