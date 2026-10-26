/**
 * All site content lives here. Edit text, links and images in this file —
 * no component changes needed.
 *
 * IMAGES: every `image` field is optional. Leave it out (or set to undefined)
 * and the site renders a labeled placeholder. To swap in a real image, drop the
 * file in /public/images and set e.g. `image: "/images/jukebox-cover.jpg"`.
 */

export type Img = {
  /** Path under /public, e.g. "/images/jukebox-cover.jpg". Omit for a placeholder. */
  src?: string;
  alt: string;
  /** Shown on the placeholder so you know which image belongs where. */
  label: string;
  /** width / height, used for both the placeholder and the real image box. */
  ratio?: number;
};

export type Link = { label: string; href: string };

export type Section = {
  heading: string;
  body: string[];
  bullets?: string[];
  /** Name of a built-in diagram to render in this section. */
  diagram?: "flutter-migration" | "music-pipeline" | "rpg-chain";
  image?: Img;
};

export type Project = {
  slug: string;
  title: string;
  kicker: string; // short category line
  summary: string; // one-sentence description used on cards and meta
  /** Leave "" to hide. */
  year: string;
  role: string;
  stack: string[];
  links: Link[];
  cover: Img;
  highlight?: string; // a single headline result
  sections: Section[];
};

export const profile = {
  name: "Ramone Henry",
  title: "Software Engineer",
  location: "New York, NY",
  email: "ramoneh94@gmail.com",
  siteUrl: "https://www.ramonehenry.work",
  resume: "/Ramone_Henry_Resume.pdf",
  headline: "Frontend engineer building React, Flutter, and AI-powered products.",
  intro:
    "Six years shipping production software, backed by six years in UI/UX design. I build design systems, real-time interfaces, and fast cross-platform apps — and I use AI coding agents every day, with the judgment to know when they're wrong.",
  availability: "Open to frontend and product engineering roles.",
  links: {
    github: "https://github.com/rhenry7",
    linkedin: "https://www.linkedin.com/in/ramone-henry-28360a133/",
  },
};

export const projects: Project[] = [
  {
    slug: "flutter-pos-rewrite",
    title: "Rewriting a POS app from Electron to Flutter",
    kicker: "Little Caesars · Cross-platform",
    summary:
      "Leading a solo Flutter rewrite of a production Electron point-of-sale app, with up to 20x gains in startup time, memory usage, and app size.",
    year: "In progress",
    role: "Lead engineer (solo), partnering with architects and VPs",
    stack: ["Flutter", "Dart", "Provider", "Electron", "React", "Claude Code", "Cursor"],
    links: [],
    highlight: "Up to 20x improvement in startup time, memory usage, and app size",
    cover: { alt: "Abstract illustration of the POS rewrite", label: "POS rewrite — cover (no confidential screens)", ratio: 16 / 10 },
    sections: [
      {
        heading: "Context",
        body: [
          "Little Caesars runs a point-of-sale desktop app on hundreds of in-store terminals. I built and maintained it in Electron, React, Redux, and TypeScript, including a Kafka integration that syncs inventory, orders, and sales in real time.",
          "Electron ships a full Chromium runtime with every install. On store hardware, that cost shows up as slow startups, heavy memory use, and large installs.",
        ],
      },
      {
        heading: "What I'm doing",
        body: [
          "I'm leading the rewrite in Flutter as a solo engineer, working with software architects and VPs on the roadmap, technical strategy, and rollout plan.",
        ],
        bullets: [
          "Re-architected the app in Flutter/Dart, using Provider for state management.",
          "Used AI coding agents (Claude Code, Cursor) to port libraries and translate React components into Flutter widgets.",
          "Reviewed and corrected every generated change, checking it against production behavior to keep feature parity.",
        ],
      },
      {
        heading: "How AI fits into the workflow",
        body: [
          "Agents draft the port and I own the result. Each component goes through the same loop before it counts as done.",
        ],
        diagram: "flutter-migration",
      },
      {
        heading: "Results so far",
        body: [
          "The rewrite is still in active development. Compared with the Electron version, it shows up to 20x improvements in startup time, memory usage, and app size.",
          "Screens from this project are confidential, so this case study is text and diagrams only.",
        ],
      },
    ],
  },
  {
    slug: "ai-music-recs",
    title: "AI Music Recs",
    kicker: "Side project · Flutter + GenAI",
    summary:
      "Full-stack Flutter app that analyzes user reviews to deliver dynamic, taste-specific music recommendations via a RAG pipeline and multi-step prompt chaining across OpenAI models, with Claude for long-form writing.",
    year: "",
    role: "Solo — design and engineering",
    stack: ["Flutter", "Dart", "Firebase", "Firestore", "OpenAI API", "Claude API", "RAG", "Prompt chaining"],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/jukebox" }],
    cover: { alt: "AI Music Recs app screens", label: "AI Music Recs — app screens", ratio: 16 / 10 },
    sections: [
      {
        heading: "Overview",
        body: [
          "A full-stack Flutter app that analyzes what users write in their reviews and turns it into recommendations specific to their taste, rather than generic \"people also liked\" lists.",
        ],
        image: { alt: "Review and recommendation screens", label: "Review + recommendation screens", ratio: 16 / 9 },
      },
      {
        heading: "How it works",
        body: [
          "Recommendations come from a retrieval-augmented generation (RAG) pipeline and multi-step prompt chaining across OpenAI models. Claude handles the long-form writing.",
        ],
        diagram: "music-pipeline",
      },
      {
        heading: "Stack",
        body: ["Flutter on the client, Firebase and Firestore on the backend, and the OpenAI and Claude APIs for generation."],
      },
    ],
  },
  {
    slug: "ai-dungeons-and-dragons",
    title: "AI Dungeons & Dragons",
    kicker: "Side project · C# + GenAI",
    summary:
      "Procedurally generated text-based RPG that chains LLM prompts to produce coherent, stateful storylines, using OpenAI models for generation and Claude for narrative writing.",
    year: "",
    role: "Solo",
    stack: ["C#", ".NET", "OpenAI API", "Claude API", "Prompt chaining"],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/text-rpg-adventure" }],
    cover: { alt: "AI Dungeons & Dragons gameplay", label: "AI D&D — gameplay terminal", ratio: 16 / 10 },
    sections: [
      {
        heading: "Overview",
        body: [
          "A procedurally generated text-based RPG. Each turn chains LLM prompts so the story stays coherent and remembers what happened before.",
        ],
        image: { alt: "Sample play session", label: "Sample play session", ratio: 16 / 9 },
      },
      {
        heading: "How it works",
        body: ["OpenAI models handle generation and Claude handles narrative writing. Game state carries forward between turns."],
        diagram: "rpg-chain",
      },
    ],
  },
  {
    slug: "fatfowl",
    title: "FatFowl",
    kicker: "Side project · Game dev",
    summary: "A 2D game built in Godot with GDScript, featuring hand-drawn animations.",
    year: "",
    role: "Solo — art, animation, and code",
    stack: ["Godot", "GDScript", "Hand-drawn animation"],
    links: [], // e.g. [{ label: "Play", href: "https://..." }]
    cover: { alt: "FatFowl gameplay", label: "FatFowl — gameplay still", ratio: 16 / 10 },
    sections: [
      {
        heading: "Overview",
        body: [
          "A 2D game written in GDScript on the Godot engine. I drew every animation by hand, combining my illustration background with game programming.",
        ],
        image: { alt: "Hand-drawn animation frames", label: "Animation frames / sprite sheet", ratio: 16 / 9 },
      },
    ],
  },
];

export const experience = [
  {
    company: "Little Caesars Enterprises",
    role: "Software Engineer II",
    dates: "Oct 2021 – Present",
    points: [
      "Leading a solo Flutter rewrite of the Electron POS app, with up to 20x gains in startup, memory, and size.",
      "Built the production Electron/React/TypeScript POS used on hundreds of in-store terminals.",
      "Integrated a Kafka event stream for real-time inventory, order, and sales sync.",
    ],
  },
  {
    company: "Tuxt",
    role: "Software Engineer I (Contract)",
    dates: "May 2021 – Sep 2021",
    points: ["Architected a React/TypeScript design system with Chakra UI, Next.js, and Storybook, cutting team development time by 70%."],
  },
  {
    company: "PayPal",
    role: "UI Developer / Prototyper (Contract)",
    dates: "Oct 2020 – May 2021",
    points: ["Built high-fidelity prototypes and translated Figma designs into reusable web components."],
  },
  {
    company: "Freelance",
    role: "UI/UX Designer",
    dates: "Nov 2014 – Oct 2020",
    points: ["Designed UI/UX for brands including Viacom, CBS, and Macy's."],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Dart", "C#", "Python", "HTML", "CSS"] },
  { group: "Frontend & Mobile", items: ["React", "Next.js", "Redux", "React Native", "Flutter", "Provider", "Electron", "Storybook"] },
  { group: "AI & LLM", items: ["Claude Code", "Cursor", "GitHub Copilot", "OpenAI API", "Claude API", "RAG", "Prompt chaining"] },
  { group: "Testing & Tools", items: ["Jest", "React Testing Library", "TDD", "Kafka", "Firebase", "Git", "Figma"] },
];

/** Design Background grid — swap placeholders by adding `src`. */
export const designWork: Img[] = [
  { alt: "Typography work", label: "Typography", ratio: 4 / 5 },
  { alt: "Illustration work", label: "Illustration", ratio: 4 / 5 },
  { alt: "Logo design", label: "Logos", ratio: 4 / 5 },
  { alt: "Animation work", label: "Animation", ratio: 4 / 5 },
  { alt: "Painting", label: "Painting", ratio: 4 / 5 },
  { alt: "Mobile UX/UI design", label: "Mobile UX/UI", ratio: 4 / 5 },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
