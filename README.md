# Mohan Ni · Portfolio

Next.js App Router portfolio with static case studies, local fonts and a session-aware introduction.

Use Node 24 LTS and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. No environment variables, accounts or secrets are required.

For production, run `npm run build` then `npm start`.

## AWS deployment target

Use [AWS Amplify Gen 3 with the Next.js adapter](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html) on Node 24. Keep static generation and Next Image optimization. The local Next.js build produces `.next`. The Amplify adapter produces `.amplify` for deployment.

Follow the [AWS release runbook](docs/AWS.md) for clean Linux verification, preview checks and rollback. This repository has no active AWS deployment configuration and requires no runtime AWS credentials.

Keep the first preview manual. Connecting `main` as the production branch can deploy every push to production, including merges. Approve production releases and Git automation separately. See [Git trigger controls](docs/AWS.md#git-trigger-controls) before connecting the repository.

See [Development](docs/DEVELOPMENT.md), [Architecture](docs/ARCHITECTURE.md), [Progress](docs/PROGRESS.md) and [Roadmap](docs/ROADMAP.md).
[Desktop preview](docs/desktop.png) · [Mobile preview](docs/mobile.png)
