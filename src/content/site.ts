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
  body?: string[];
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
    kicker: "Side project · Juxeboxd · Flutter + GenAI",
    summary:
      "A social music-review app in Flutter whose “For You” feed learns each listener’s taste from what they write. It turns review text into OpenAI embeddings, scores candidates locally, reranks them with an LLM, and recalibrates itself from what users actually engage with.",
    year: "Aug 2024 – Apr 2026",
    role: "Solo — product, design, and engineering",
    stack: [
      "Flutter",
      "Dart",
      "Riverpod",
      "Firebase",
      "Firestore",
      "OpenAI embeddings",
      "GPT-4o mini",
      "Spotify API",
      "MusicBrainz",
      "GitHub Actions",
      "Claude Code",
    ],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/jukebox" }],
    highlight: "A 3-stage recommender: deterministic scoring, LLM reranking, and weights that recalibrate from real outcomes",
    cover: { alt: "AI Music Recs app screens", label: "AI Music Recs — app screens", ratio: 16 / 10 },
    sections: [
      {
        heading: "Overview",
        body: [
          "Juxeboxd is a social app for reviewing albums and songs. Listeners write reviews, follow friends, comment, build playlists (“crates”), and see their own listening analytics, including a genre breakdown and a review heatmap.",
          "The core is the “For You” feed. Instead of “people also liked” lists, it recommends based on what each person actually writes about music.",
        ],
        image: { alt: "Review feed and For You recommendation screens", label: "Review feed + For You screens", ratio: 16 / 9 },
      },
      {
        heading: "How the recommender works",
        body: [
          "The pipeline applies ideas from Trey Grainger’s AI-Powered Search. Cheap, deterministic scoring narrows the field, and the LLM only sees a short, high-quality list.",
        ],
        diagram: "music-pipeline",
        bullets: [
          "Signals: explicit reviews and ratings, plus implicit clicks, dismissals, searches, and views, batched and written to Firestore without blocking the UI.",
          "Taste vector: each review is embedded with text-embedding-3-large, and a user’s vector is the rating-weighted average of their review embeddings. It’s cached in Firestore and refreshed incrementally.",
          "Stage 1: local scoring weighted across genre (40%), artist (25%), album (10%), community rating (15%), and recency (10%, decaying over 90 days).",
          "Stage 2: drop reviews in genres the user dislikes and keep the top-scoring shortlist.",
          "Stage 3: GPT-4o mini reranks the shortlist, using the user’s own review text and taste profile as retrieved context to judge semantic fit rather than tag overlap.",
        ],
      },
      {
        heading: "Why embeddings",
        body: [
          "Keywords miss meaning. “Incredible energy, makes me want to dance” and “great workout vibe, perfect beats” describe the same taste but share no words. Embeddings capture that similarity, and at roughly 50 tokens per review, embedding a user’s full history costs fractions of a cent.",
        ],
      },
      {
        heading: "Learning from its own mistakes",
        body: [
          "Every recommendation shown is logged. When a user later reviews, clicks, or ignores it, the outcome is recorded as reviewed positively, reviewed negatively, clicked without review, or ignored. The app then recalibrates each signal’s weight by how often it actually predicted a positive outcome, a lightweight, client-side form of learning to rank.",
        ],
      },
      {
        heading: "Cost and reliability",
        bullets: [
          "Caching at every layer: a 15-minute results cache, taste profiles refreshed incrementally and at most every 7 days, and a local cache keyed to a signature of the user’s preferences.",
          "Embeddings are batched into single API calls and fall back from text-embedding-3-large to -small when needed.",
          "Very large histories are capped to recent reviews to keep analysis fast.",
        ],
      },
      {
        heading: "Building it with an AI agent",
        body: [
          "I built the app with Claude Code, guided by a project CLAUDE.md that encodes the rules an agent tends to break. For example, all screens must use one canonical review-card widget instead of re-inlining UI, and the auth-gating rules are spelled out for anonymous users. A separate design-system doc defines the visual language, an editorial “Digital Curator” look with strict token rules.",
          "Around that: Riverpod for state, unit, widget, and integration tests run in GitHub Actions, a pinned Flutter version, and automatic web deploys to Firebase Hosting. Sign-in supports Google and Apple. Spotify, MusicBrainz, Discogs, and Wikipedia provide music metadata.",
        ],
      },
    ],
  },
  {
    slug: "ai-dungeons-and-dragons",
    title: "AI Dungeons & Dragons",
    kicker: "Side project · C# + OpenAI",
    summary:
      "A procedurally generated console RPG. Dice rolls pick the setting, enemy, and objective from curated story banks, and a chained GPT conversation acting as dungeon master turns them into a unique adventure every run.",
    year: "Apr – Oct 2023",
    role: "Solo",
    stack: ["C#", ".NET 7", "OpenAI API", "GPT-3.5 Turbo", "Prompt chaining"],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/text-rpg-adventure" }],
    highlight: "Game rules stay in code; the model only narrates",
    cover: { alt: "AI Dungeons & Dragons gameplay in a terminal", label: "AI D&D — gameplay terminal", ratio: 16 / 10 },
    sections: [
      {
        heading: "Overview",
        body: [
          "One of my first LLM projects, built in 2023. You create a character with Health, Strength, Speed, Magic, and Luck stats, then play through a four-chapter adventure: an intro, encounters, an optional side quest, and a final battle. No two runs are the same.",
        ],
        image: { alt: "Sample play session", label: "Sample play session", ratio: 16 / 9 },
      },
      {
        heading: "How it works",
        body: [
          "Each chapter appends to a single chat conversation, so the model always has the full story so far. A system prompt casts it as the dungeon master.",
        ],
        diagram: "rpg-chain",
      },
      {
        heading: "Design decisions",
        bullets: [
          "Curated story banks of locations, enemy types, elements, objectives, NPCs, and combat verbs act as a small domain vocabulary. Dice rolls choose from them, so the model riffs on a coherent setup instead of inventing from nothing.",
          "Outcomes are decided in code. Stats and dice rolls determine whether a side quest succeeds, how much you heal, or whether you fall in battle. The model then narrates the result, so the story can’t contradict the game state.",
          "Some calls use low temperature and tight token limits to keep the prose short and on-script.",
        ],
      },
    ],
  },
  {
    slug: "fatfowl",
    title: "FatFowl",
    kicker: "Side project · Godot game",
    summary:
      "A hand-drawn, Greek-myth side-scroller built in Godot 4.5. You flap, dash, and shoot fire past Zeus’s fists, lightning storms, cyclopes, and harpies.",
    year: "Dec 2025 – Present",
    role: "Solo — art, animation, and code",
    stack: ["Godot 4.5", "GDScript", "Hand-drawn animation", "2D physics", "Parallax"],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/fatfowl" }],
    highlight: "About 480 hand-drawn frames and 60 GDScript files, all made solo",
    cover: {
      src: "/images/fatfowl-cover.jpg",
      alt: "FatFowl gameplay",
      label: "FatFowl — gameplay still",
      ratio: 16 / 10,
    },
    sections: [
      {
        heading: "Overview",
        body: [
          "You play a bird flying through an angry Zeus’s sky. Survive as long as you can by flapping against gravity, dashing, and shooting fire, while dodging his fists and finger gun, lightning bolts, cyclops eye beams, harpies, and a fireball-spitting snake boss.",
        ],
        image: {
          src: "/images/fatfowl-zeus-boss-fight.jpg",
          alt: "Gameplay with Zeus and lightning",
          label: "Gameplay — Zeus boss fight",
          ratio: 16 / 9,
        },
      },
      {
        heading: "Hand-drawn art",
        body: [
          "I drew every sprite and animation frame myself, about 480 of them, from the bird’s flight cycle to Zeus’s face and punch animations, coins, power-up gems, and the game-over scroll. Layered parallax backgrounds and clouds give the sky depth.",
        ],
        image: {
          src: "/images/fatfowl-handdrawn-character.jpg",
          alt: "Hand-drawn animation frames",
          label: "Animation frames / sprite sheet",
          ratio: 16 / 9,
        },
      },
      {
        heading: "Systems",
        bullets: [
          "Flight physics with clamped gravity and flap strength, plus a dash meter.",
          "A fire attack governed by heat and cooldown.",
          "Hearts with invincibility frames after a hit, and feathers as collectible lives.",
          "Power-ups that permanently raise max hearts and flap strength, cut fire cooldown, or add a torch for more firepower.",
          "Score pop-ups worth different points per enemy type, distance tracking, and end-of-run stats.",
          "Time-based spawners for lightning, clouds, and bosses, plus pause and music toggles.",
        ],
      },
      {
        heading: "Tuning",
        body: [
          "Most of the work after the core loop was balancing. I iterated on gravity, flight speed, enemy speed, spawn counts, and enemy variety, including an overhaul that made flight easier and added downward movement. I tested each change by playing.",
        ],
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
  { group: "Frontend & Mobile", items: ["React", "Next.js", "Redux", "React Native", "Flutter", "Provider", "Riverpod", "Electron", "Storybook"] },
  { group: "AI & LLM", items: ["Claude Code", "Cursor", "GitHub Copilot", "OpenAI API", "Embeddings", "RAG", "Prompt chaining"] },
  { group: "Testing & Tools", items: ["Jest", "React Testing Library", "TDD", "Kafka", "Firebase", "Git", "Figma"] },
];

/**
 * Design Background slider — one carousel, every slide shown at its own true
 * aspect ratio (not cropped to a shared ratio) so each piece displays in full.
 */
export const designWork: Img[] = [
  { src: "/images/illustration-01.jpg", alt: "Mondrian-style robot illustration, front view", label: "Illustration", ratio: 1000 / 1554 },
  { src: "/images/illustration-02.jpg", alt: "Four Mondrian-style robot variations", label: "Illustration", ratio: 1400 / 1127 },
  { src: "/images/illustration-03.jpg", alt: "Three flat-illustration character portraits", label: "Illustration", ratio: 2500 / 1325 },
  { src: "/images/illustration-04.jpg", alt: "Two flat-illustration character portraits", label: "Illustration", ratio: 2500 / 2496 },
  { src: "/images/illustration-05.gif", alt: "Animated African-pattern illustration", label: "Illustration", ratio: 400 / 720 },
  { src: "/images/illustration-06.jpg", alt: "Queen of Clubs and Queen of Spades playing-card illustrations", label: "Illustration", ratio: 1891 / 1492 },
  { src: "/images/illustration-07.jpg", alt: "Illustrated 52-card deck face cards", label: "Illustration", ratio: 1920 / 4170 },
  { src: "/images/illustration-08.jpg", alt: "Two Mondrian-style robots boxing", label: "Illustration", ratio: 871 / 658 },
  { src: "/images/illustration-09.jpg", alt: "Bride and groom illustration with candle flames", label: "Illustration", ratio: 1373 / 1535 },
  { src: "/images/illustration-10.jpg", alt: "Two kids with backpacks waving, illustrated", label: "Illustration", ratio: 1920 / 1920 },
  { src: "/images/illustration-11.png", alt: "Two illustrated roosters", label: "Illustration", ratio: 2500 / 1436 },
  { src: "/images/illustration-12.jpg", alt: "Illustrated scarlet macaw", label: "Illustration", ratio: 2500 / 3881 },
  { src: "/images/illustration-13.jpg", alt: "Portrait illustration titled My Friend Stanley Kubrick", label: "Illustration", ratio: 2500 / 3500 },
  { src: "/images/illustration-14.jpg", alt: "#SpeakEasy app illustration of a hand holding a phone", label: "Illustration", ratio: 1920 / 2449 },
  { src: "/images/illustration-15.jpg", alt: "Electric Zoo festival badge mockup with a painted-eye illustration", label: "Illustration", ratio: 2500 / 2525 },
  { src: "/images/design-typography.jpg", alt: "Geometric custom typeface, A to Z", label: "Typography", ratio: 1500 / 2439 },
  { src: "/images/design-logos.jpg", alt: "Logo design sheet", label: "Logos", ratio: 2000 / 1383 },
  { src: "/images/design-animation.gif", alt: "Hand-drawn ink animation, Eternal Youth", label: "Animation", ratio: 440 / 550 },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
