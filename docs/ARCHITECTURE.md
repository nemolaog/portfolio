# Architecture

```mermaid
flowchart LR
  Data[data/site.ts] --> Home
  Data --> Pages[Section routes]
  Data --> Cases[Static slug routes]
  Layout --> Header[Client navigation and theme]
  Layout --> Home
  Home --> Intro[Session dialog]
  Cases --> Images[Next Image]
```

Routes share server-rendered sections. The local shadcn-style Button uses Radix Slot and CVA for link composition. The static SVG endpoint projects a trefoil at build time. No client canvas or external font service is needed.

The homepage renders independently. A client layout effect skips the dialog for deep links, reduced motion or a recorded session. Escape, the skip button and the timer close the native dialog and record the visit. Storage failure leaves the site usable.
