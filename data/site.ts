export const profile = {
  name: "Mohan Ni",
  role: "Full-Stack Developer",
  location: "Greater Toronto Area, Canada",
  github: "https://github.com/nemolaog",
  linkedin: "",
  email: "",
  resume: "",
};
export const experience: {
  role: string;
  company: string;
  dates: string;
  summary: string;
}[] = [];
export const nav = [
  "Home",
  "About",
  "Projects",
  "Skills",
  ...(experience.length ? ["Experience"] : []),
  "Contact",
];
export const skills = {
  Frontend: ["React", "TypeScript", "Tailwind CSS"],
  Backend: ["Node.js", "NestJS", "REST", "GraphQL"],
  Database: ["MongoDB", "Redis"],
  "Software Engineering": ["Git", "Zod", "Playwright"],
  DevOps: ["Docker", "GitHub Actions"],
  "AI Integration": [],
  "Mobile Development": ["Android", "Kotlin"],
};
export type Project = {
  slug: string;
  title: string;
  status: string;
  description: string;
  stack: string[];
  repo?: string;
  demo?: string;
  images: { src: string; alt: string }[];
  sections: Record<string, string>;
  flow?: string[];
  published: boolean;
};
export const projects: Project[] = [
  {
    published: true,
    slug: "product-explorer",
    title: "Product Explorer",
    status: "In development",
    description:
      "A commerce platform that shows shoppers why products are recommended and lets catalog editors change the relationships behind those suggestions.",
    stack: ["React", "TypeScript", "NestJS", "MongoDB", "Redis"],
    repo: profile.github + "/product-explorer",
    images: [
      {
        src: "/storefront.png",
        alt: "Product Explorer storefront with category shortcuts and featured products",
      },
      { src: "/detail.png", alt: "Product details on mobile web" },
      { src: "/android-basket.png", alt: "Shopping basket on Android" },
    ],
    flow: ["Web or Android", "NestJS API", "Catalog logic", "Storage adapter"],
    sections: {
      "Business problem":
        "When two products appear together, it can be hard to tell whether they share useful attributes or simply belong to the same broad category. This project started with the product knowledge requirements of an eBay engineering role.",
      "Development objectives":
        "Make recommendation logic visible to shoppers and give editors a way to test how catalog changes affect results.",
      "Core features":
        "The storefront supports product discovery, product details and a basket. Editors can change product attributes and links. Orders are simulated and no payments are processed.",
      "System architecture":
        "The React storefront and Android client share a NestJS API. The catalog exposes REST endpoints and a read-only GraphQL interface.",
      "Technical challenges":
        "A relationship edit can affect recommendations on other product pages. Cached results need to reflect those changes, including after a cache outage.",
      "Engineering decisions":
        "A storage adapter supports a lightweight local setup and a Docker Compose environment with MongoDB and Redis. This keeps the demo easy to run while allowing integration tests against real services.",
      Security:
        "The API checks roles, validates input with Zod and calculates order totals on the server.",
      "Testing strategy":
        "API tests cover server behaviour. Playwright exercises shopping flows, and Android basket tests cover cart logic.",
      Performance:
        "MongoDB indexes support lookups. Redis caches results and the application invalidates stale entries after edits.",
      "Lessons learned":
        "An editable product relationship makes a useful test case. Change one link, then check both the ranking and the explanation a shopper sees.",
      Roadmap:
        "Verify the SwiftUI prototype in Xcode. The current demo runs locally.",
    },
  },
].filter((p) => p.published);
