# Portfolio architecture

The selected deployment target is [AWS Amplify Gen 3](AWS.md). The application keeps Next.js static routes, generated project pages and the image optimizer. Deployment configuration is deferred until hosting is authorized.

```mermaid
flowchart LR
  Data[data/site.ts] --> Published[Published records]
  Published --> Cards[Server-rendered articles]
  Published --> Slugs[Case study routes and metadata]
  Cards --> Single[Static card]
  Cards --> Multiple[Client carousel for multiple projects]
  Layout --> Intro[Native welcome dialog]
  Layout --> Header[Client navigation and theme]
  Layout --> Pages[Server-rendered pages]
```

Shared sections use H2 on the homepage and H1 on standalone routes. The projects section changes its card heading level accordingly. Case studies use intrinsic PNG dimensions with responsive image sizes. Each route supplies its own Open Graph title and description.

The carousel tracks an absolute destination index independently of intermediate scroll offsets. A second click advances from the requested index. Direct input releases the target. CSS snap positioning and reduced-motion media queries govern scrolling.

The header tracks a pending anchor during smooth scrolling and reads section positions after settling or interruption. Browser history restores the anchor position. The mobile disclosure precedes its links in DOM order and returns focus to the trigger on Escape.

The root layout renders a closed native dialog before the header. A static inline script runs during parsing on an eligible first home visit. Deep links, reduced motion, unavailable storage and disabled scripts leave the page accessible. The HTML dialog form and Escape work before hydration. CSS locks scrolling only while the dialog is open, so removal also releases the lock. CSS handles the entrance, text reveal and exit without Motion. An inline-script restriction would skip the intro unless the script is allowed by the site's CSP.

The local Button uses Radix Slot and CVA. The SVG endpoint projects a trefoil at build time. Fonts are local.
