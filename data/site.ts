export const profile = {
  name: "Mohan Ni",
  role: "Full-Stack Developer",
  location: "Greater Toronto Area, Canada",
  github: "https://github.com/nemolaog",
  linkedin: "",
  email: "nemolaog@gmail.com",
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
  "Projects",
  "About",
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
  images: { src: string; width: number; height: number; alt: string }[];
  sections: Record<string, string>;
  flow?: string[];
  published: boolean;
};
const catalog: Project[] = [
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
        width: 1360,
        height: 1112,
        alt: "Product Explorer storefront with category shortcuts and featured products",
      },
      {
        src: "/detail.png",
        width: 390,
        height: 844,
        alt: "Product details on mobile web",
      },
      {
        src: "/android-basket.png",
        width: 1080,
        height: 2400,
        alt: "Shopping basket on Android",
      },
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
  {
    published: true,
    slug: "go-learning-platform",
    title: "GoSensei",
    status: "Prototype",
    description:
      "A teaching studio for the board game Go. Instructors can explore variations on a shared board, turn a position into a puzzle and review the moves students submit.",
    stack: ["React", "TypeScript", "NestJS", "Socket.IO", "PostgreSQL"],
    images: [
      {
        src: "/gosensei-studio.png",
        width: 1280,
        height: 992,
        alt: "GoSensei study board showing a 9×9 Go position, a marked white stone and teaching tools for an atari exercise",
      },
    ],
    flow: [
      "Teacher sets a position",
      "Student plays a sequence",
      "API checks the line",
      "Teacher reviews attempts",
    ],
    sections: {
      "Teaching a position":
        "In the example above, Black has to put the marked white group in atari, leaving it just one liberty. A teacher can try a move, return to the original position and explore a different reply without losing the first line.",
      "From study to practice":
        "The study board supports annotations and a subset of the Smart Game Format (SGF) for exchanging game records. In the exercise editor, instructors can define several winning sequences for a 9×9 position and assign the puzzle to a class.",
      "Shared rules":
        "A TypeScript package handles move legality, captures and scoring independently of the React SVG board. Both the study tools and the classroom server use the same rules when applying moves.",
      "Keeping the classroom in sync":
        "A student may play just as the teacher changes the board. Each Socket.IO command carries a revision number. When a command refers to an older position, the server sends the current state instead of applying the move to a different board.",
      "Recording attempts":
        "The NestJS API checks class membership and compares a submitted sequence with the authored solutions. Prisma stores the moves and result in PostgreSQL so the instructor can review the attempt later.",
      Testing:
        "The project includes unit tests for the rules engine and Playwright scenarios for game records, assignments and classroom synchronization. The classroom tests use two Socket.IO clients to exercise permissions and reconnects.",
      "Prototype limits":
        "The local demo uses synthetic accounts. Live rooms are held in memory and disappear when the server restarts. Students receive solution data for guided practice, so the prototype is unsuitable for graded exams.",
    },
  },
];

export const projects = catalog.filter((project) => project.published);
