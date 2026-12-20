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
  /** Path to an .mp4 under /public. When set, the viewer plays it and `src` is its poster frame. */
  video?: string;
};

export type Link = { label: string; href: string };

export type Section = {
  heading: string;
  body?: string[];
  bullets?: string[];
  /** Name of a built-in diagram to render in this section. */
  diagram?: "music-pipeline" | "rpg-chain" | "bmo-voice";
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
  /** Optional. A project with no images shows its text across the whole window. */
  cover?: Img;
  sections: Section[];
  /** Images for the viewer, in order. When set, used instead of the cover + section images. */
  gallery?: Img[];
  /** A few short tags shown as chips in the desktop hover preview, most relevant first. */
  tags?: string[];
  /** Set to true to keep the project in the Misc folder instead of on the desktop. */
  misc?: boolean;
};

export const profile = {
  name: "Ramone Henry",
  title: "Software Engineer",
  location: "New York, NY",
  email: "ramoneh94@gmail.com",
  siteUrl: "https://www.ramonehenry.work",
  headline: "Frontend engineer building React, Flutter, and AI-powered products.",
  firstName: "Ramone",
  intro:
    "I’m a software engineer with 6+ years of shipping production code and 6 years of UX/UI design experience. I work across frontend, full-stack, and mobile (React, TypeScript, Flutter, Dart) and specialize in turning designs into polished products, increasingly with AI and agentic engineering. Let’s get in touch!",
  /** "How I work" in the Welcome window. Every item is backed by the résumé. */
  skills: [
    "Frontend and cross-platform apps",
    "Design systems",
    "Prototyping",
    "UI/UX and visual design",
    "AI features with RAG and embeddings",
    "Performance tuning",
    "Testing and TDD",
  ],
  tools: [
    "React · Next.js · TypeScript",
    "Flutter · Dart",
    "React Native · Expo",
    "Figma · Illustrator",
    "Claude Code · Cursor",
    "Jest · Storybook",
    "Firebase · Kafka",
  ],
  links: {
    github: "https://github.com/rhenry7",
    linkedin: "https://www.linkedin.com/in/ramone-henry-28360a133/",
  },
};

export const projects: Project[] = [
  {
    slug: "bmo-assistant",
    misc: true,
    tags: ["Hardware", "3D Printing", "Voice UI", "Python"],
    title: "BMO The Robot: 3D Printed Robot Assistant",
    kicker: "Side project · Hardware, 3D printing, and software",
    summary:
      "A 3D-printed robot with an offline voice assistant that runs on a Raspberry Pi. It uses AI models on the Pi to hear and speak: neural speech recognition and a neural voice, with no cloud needed. A rule-based intent engine picks the answer, and an optional LLM takes open-ended questions. Its screen shows the time, live NYC train and bus arrivals, weather, and sports scores.",
    year: "Nov 2026 – Present",
    role: "Solo — hardware, 3D printing, and software",
    stack: [
      "Raspberry Pi 4",
      "Python",
      "whisper.cpp",
      "Piper TTS",
      "JavaScript canvas",
      "Chromium kiosk",
      "systemd",
      "WM8960 audio HAT",
      "Bambu Lab P2S",
      "Claude Code",
    ],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/bmo-assistant" }],
    gallery: [
      { src: "/images/bmo-demo-poster.jpg", video: "/images/bmo-demo.mp4", alt: "Demo video: BMO answering a spoken question, its face animating while it talks", label: "Demo video", ratio: 0.5625 },
      { src: "/images/bmo-01.jpg", alt: "The finished BMO on a windowsill, showing live G train and B38 bus arrivals and the weather on its screen", label: "Transit board", ratio: 0.75 },
      { src: "/images/bmo-02.jpg", alt: "The printed teal BMO shell with arms and legs, before the screen went in", label: "Printed shell", ratio: 0.75 },
      { src: "/images/bmo-03.jpg", alt: "Early prototype: the touchscreen showing BMO's smile, taped to a battery pack", label: "Face prototype", ratio: 0.75 },
      { src: "/images/bmo-04.jpg", alt: "Raspberry Pi 4 with a fan heatsink mounted on the back of the 4.3-inch touchscreen", label: "Pi on the screen", ratio: 0.75 },
      { src: "/images/bmo-05.jpg", alt: "The Pi and screen stack held in one hand", label: "Pi and screen stack", ratio: 0.75 },
      { src: "/images/bmo-06.jpg", alt: "Side view of the Pi stacked on the Waveshare 4.3-inch DSI touchscreen", label: "Side view of the stack", ratio: 1.3333 },
      { src: "/images/bmo-07.jpg", alt: "Two speakers wired to the WM8960 audio board, with jumper wires ready for the Pi", label: "Audio wiring", ratio: 1.3333 },
      { src: "/images/bmo-08.jpg", alt: "The front plate with BMO's face on screen, next to the audio board and speakers", label: "Face and wiring", ratio: 0.75 },
      { src: "/images/bmo-09.jpg", alt: "Looking into the open case with the screen seated in its frame", label: "Test fit in the case", ratio: 0.75 },
      { src: "/images/bmo-10.jpg", alt: "3D render of the case, open behind the screen, with a shallow frame near the front", label: "Render: case", ratio: 0.9212 },
      { src: "/images/bmo-11.jpg", alt: "3D render of the front plate from behind, with hooks that hold the screen", label: "Render: front plate", ratio: 0.9351 },
    ],
    sections: [
      {
        heading: "Overview",
        body: [
          "BMO is a desk robot I designed, printed, wired, and programmed. It runs on a Raspberry Pi 4 behind a 4.3-inch touchscreen inside a 3D-printed BMO body. You swipe between BMO’s face, the time and trains, sports, today, and settings. Ten seconds after the last touch it goes back to the face.",
          "Say “Hey BMO, when’s the next train?” and it answers out loud. The face shows what it’s doing (listening, thinking, speaking) without captions.",
        ],
      },
      {
        heading: "How the voice works",
        body: [
          "One small Python server feeds the board and runs the voice loop. Speech recognition and the voice both run on the Pi. Only open-ended lookups need the internet.",
        ],
        diagram: "bmo-voice",
      },
      {
        heading: "The model never supplies facts",
        body: [
          "My first voice build used a small on-device language model (Gemma 3 1B). It got weather and sports answers wrong, so I took it out. Now every question maps to one of 43 intents, and each answer is a template filled in from the same live data the board shows. Dates and times are worked out in code. Questions outside BMO’s world go to Wikipedia, or to Claude with web search if a key is set, within a strict time budget.",
        ],
      },
      {
        heading: "From 20 seconds to under 2",
        body: [
          "On 32-bit Raspberry Pi OS, speech recognition alone took 12–16 seconds per clip. These changes together brought the time to BMO’s first spoken word down to 1.8–5.1 seconds, measured on the Pi:",
        ],
        bullets: [
          "Reflashing to 64-bit.",
          "Greedy decoding and a short listening window.",
          "Keeping the Piper voice process loaded.",
          "Speaking the first part of an answer while the rest is still being made.",
          "Preparing common answers ahead of time.",
          "Lower CPU priority for Chromium and Piper, so speech recognition always gets the cores it needs. The face page also only redraws when something changes, which cut its CPU use by about 85%.",
        ],
      },
      {
        heading: "Hearing “Hey BMO” over a TV",
        bullets: [
          "The speech detector only learned the room’s noise during silence, which never comes with a TV on. It now learns the background all the time.",
          "Whisper writes “BMO” many ways, like “Hey, PMO”. An editable map of greetings and sound-alikes becomes one forgiving pattern. Replayed against 230 overheard lines, it woke on all 7 real questions and nothing else.",
        ],
      },
      {
        heading: "The body",
        body: [
          "The case is a remix of Popandsicle’s BMO model (CC BY-NC-SA), printed on a Bambu Lab P2S. The hard part was holding the screen and Pi. The case and front plate each fit the screen alone, but not all three together. Internal walls pushed the plate out.",
          "I moved the load to the front plate: hooks at the top, a lock tab, and a ledge under the heatsink. The case keeps only a shallow frame around the screen, which leaves room for the audio board, speaker, and cables. I checked the hooks with a simple stress simulation. Even with BMO lying on its back they hold with a safety factor over 20.",
        ],
      },
      {
        heading: "No soldering",
        body: [
          "Everything connects with plugs, jumper wires, and screws. The WM8960 audio board can’t stack on the Pi because the fan heatsink is in the way, so 11 jumper wires run pin to pin. Wi-Fi and SSH are set up on first boot, and one script deploys code over the network, so the case never has to come apart for an update.",
        ],
      },
      {
        heading: "How I worked",
        bullets: [
          "Logs first: the Pi writes its logs where I can read them on a Mac, and every fix started from them.",
          "Simulation before hardware: a model of the listening pipeline, using timings measured on the Pi, let me compare changes before deploying them.",
          "Parallel AI agents with cross-review: I split the optimization pass across Claude Code agents that reviewed each other’s work. The reviews caught real bugs, including a false wake on “IBM, oh well” and a deploy step that would have cut its own SSH connection.",
          "96 tests cover speech detection, wake words, answers, and the speaking pipeline.",
        ],
      },
      {
        heading: "Credits",
        body: [
          "Case remixed from Popandsicle’s BMO model (CC BY-NC-SA). Face artwork from the MIT-licensed be-more-agent project. BMO is a character from Adventure Time. This is a personal, non-commercial project.",
        ],
      },
    ],
  },
  {
    slug: "ai-music-recs",
    tags: ["Product Design", "AI Recs", "Flutter", "Mobile"],
    title: "FullStack Flutter Music Tracker",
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
    links: [
      { label: "Live app", href: "https://juxeboxd.web.app/" },
      { label: "GitHub", href: "https://github.com/rhenry7/jukebox" },
    ],
    cover: { alt: "Music tracker app screens", label: "Music tracker — app screens", ratio: 16 / 10 },
    gallery: [
      { src: "/images/music-iphones.jpg", alt: "Two iPhones on a light studio background: the Popular feed of song reviews, and the Add page with songs to review and suggested reviewers", label: "Popular feed and Add page", ratio: 1 },
      { src: "/images/music-iphones-2.jpg", alt: "Two iPhones: the For You feed, with a reason on each card such as Sounds like Oliver Tree, which you rated highly, and a profile with top tracks and the user's reviews", label: "For You feed and Profile", ratio: 1 },
      { src: "/images/music-iphones-3.jpg", alt: "Two iPhones: search results for One Love, with matching reviews, reviews that match the vibe, and songs to review; and writing a review with a star rating, tags, and review text", label: "Search and Write a review", ratio: 1 },
      { src: "/images/music-iphones-4.jpg", alt: "An iPhone showing Best New Music: album reviews from The Guardian, The Quietus, NME, Pitchfork, Stereogum, and Billboard", label: "Best New Music", ratio: 1 },
    ],
    sections: [
      {
        heading: "Overview",
        body: [
          "Juxeboxd is a social app for reviewing albums and songs. Listeners write reviews, follow friends, comment, build playlists (“crates”), and see their own listening analytics, including a genre breakdown and a review heatmap.",
          "The core is the “For You” feed. Instead of “people also liked” lists, it recommends based on what each person actually writes about music.",
        ],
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
    tags: ["LLM Prompting", "Game Design", "C#"],
    title: "AI Dungeons & Dragons",
    kicker: "Side project · C# + OpenAI",
    summary:
      "A procedurally generated console RPG. Dice rolls pick the setting, enemy, and objective from curated story banks, and a chained GPT conversation acting as dungeon master turns them into a unique adventure every run.",
    year: "Apr – Oct 2023",
    role: "Solo",
    stack: ["C#", ".NET 7", "OpenAI API", "GPT-3.5 Turbo", "Prompt chaining"],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/text-rpg-adventure" }],
    sections: [
      {
        heading: "Overview",
        body: [
          "One of my first LLM projects, built in 2023. You create a character with Health, Strength, Speed, Magic, and Luck stats, then play through a four-chapter adventure: an intro, encounters, an optional side quest, and a final battle. No two runs are the same.",
        ],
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
    misc: true,
    tags: ["Illustration", "Animation", "Game Design", "Godot"],
    title: "2D Game Development",
    kicker: "Side project · Godot game",
    summary:
      "A hand-drawn, Greek-myth side-scroller built in Godot 4.5. You flap, dash, and shoot fire past Zeus’s fists, lightning storms, cyclopes, and harpies.",
    year: "Dec 2025 – Present",
    role: "Solo — art, animation, and code",
    stack: ["Godot 4.5", "GDScript", "Hand-drawn animation", "2D physics", "Parallax"],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/fatfowl" }],
    cover: {
      src: "/images/fatfowl-cover.jpg",
      alt: "FatFowl gameplay",
      label: "FatFowl — gameplay still",
      ratio: 16 / 10,
    },
    gallery: [
      { src: "/images/fatfowl-01.jpg", alt: "Gameplay: the bird flies past Zeus's hand and two storm clouds", label: "Gameplay: Zeus's hand", ratio: 1.5598 },
      { src: "/images/fatfowl-02.jpg", alt: "Gameplay: dodging a laser beam and a lightning column", label: "Gameplay: laser and lightning", ratio: 1.5385 },
      { src: "/images/fatfowl-03.jpg", alt: "Gameplay: Zeus's fist, a lightning column, a storm cloud, and a pegasus", label: "Gameplay: Zeus's fist", ratio: 1.4988 },
      { src: "/images/fatfowl-04.jpg", alt: "Game over screen on a scroll: Click To Play Again", label: "Game over screen", ratio: 1.5358 },
      { src: "/images/fatfowl-05.png", alt: "Hand-drawn bird character mid-flap", label: "Character art: the bird", ratio: 1.0000 },
      { src: "/images/fatfowl-06.png", alt: "Hand-drawn art of Zeus's hand grabbing the bird", label: "Character art: the grab", ratio: 0.7037 },
      { src: "/images/fatfowl-07.png", alt: "Line sketch of Zeus's face over construction guides", label: "Sketch: Zeus", ratio: 1.4388 },
      { src: "/images/fatfowl-08.png", alt: "Finished colored art of Zeus's face", label: "Character art: Zeus", ratio: 1.4388 },
    ],
    sections: [
      {
        heading: "Overview",
        body: [
          "You play a bird flying through an angry Zeus’s sky. Survive as long as you can by flapping against gravity, dashing, and shooting fire, while dodging his fists and finger gun, lightning bolts, cyclops eye beams, harpies, and a fireball-spitting snake boss.",
        ],
      },
      {
        heading: "Hand-drawn art",
        body: [
          "I drew every sprite and animation frame myself, about 480 of them, from the bird’s flight cycle to Zeus’s face and punch animations, coins, power-up gems, and the game-over scroll. Layered parallax backgrounds and clouds give the sky depth.",
        ],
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
  {
    slug: "shleepy",
    tags: ["UX Research", "Design System", "React Native", "Mobile"],
    title: "FullStack React Native Sleep App",
    kicker: "Side project · Full-stack React Native Sleep App",
    summary:
      "A full-stack sleep app in React Native and Firebase: a dream journal with sleep ratings, a mixer for layering ambient sounds, a sound library, and a guided breathing exercise.",
    year: "Sep 2022 – Mar 2023",
    role: "Solo — design and engineering",
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Redux Toolkit",
      "React Navigation",
      "Firebase Auth",
      "Firestore",
      "Expo AV",
      "React Native Track Player",
    ],
    links: [{ label: "GitHub", href: "https://github.com/rhenry7/shleepy_mobile_react-native" }],
    cover: {
      src: "/images/shleepy-splash.jpg",
      alt: "Shleepy splash screen: a sheep floating in a starry night sky",
      label: "Splash screen",
      ratio: 612 / 1200,
    },
    gallery: [
      { src: "/images/shleepy-01.jpg", alt: "Logo exploration: curvy and rounded sheep marks", label: "Logo exploration", ratio: 1.9459 },
      { src: "/images/shleepy-02.jpg", alt: "Sound library mockups: playlists, favorites, and recommended", label: "Mockups: sound library", ratio: 1.7857 },
      { src: "/images/shleepy-03.jpg", alt: "Mockups of an ambient category, a playlist, and the now-playing screen", label: "Mockups: playlists and player", ratio: 2.9412 },
      { src: "/images/shleepy-04.jpg", alt: "Meditation mockups: courses, favorites, stories, and the player", label: "Mockups: meditations", ratio: 2.5070 },
      { src: "/images/shleepy-05.jpg", alt: "Dream journal mockups: entry list, writing an entry, and voice input", label: "Mockups: dream journal", ratio: 2.3286 },
      { src: "/images/shleepy-06.jpg", alt: "Profile mockups: sleep summary, sleep history with star ratings, and personal details", label: "Mockups: profile and sleep history", ratio: 1.4085 },
      { src: "/images/shleepy-07.jpg", alt: "Alarm mockups: setting a time, the alarm list, wake-up, and rating your sleep", label: "Mockups: alarm", ratio: 2.0642 },
      { src: "/images/shleepy-08.jpg", alt: "Logotype on light and dark, and the sheep icon", label: "Style guide: logotype", ratio: 1.6651 },
      { src: "/images/shleepy-09.jpg", alt: "Typography: ITC Avant Garde Gothic Pro", label: "Style guide: typography", ratio: 1.7110 },
      { src: "/images/shleepy-10.jpg", alt: "Color palette with hex values", label: "Style guide: colors", ratio: 2.0408 },
      { src: "/images/shleepy-11.jpg", alt: "Sound bar component in three states", label: "Style guide: sound bar", ratio: 1.9459 },
      { src: "/images/shleepy-12.jpg", alt: "Color guide: background, neutral, positive, text, accent, and special", label: "Style guide: color roles", ratio: 2.0408 },
      { src: "/images/shleepy-13.jpg", alt: "Toggle switch options", label: "Style guide: toggles", ratio: 2.6393 },
      { src: "/images/shleepy-14.jpg", alt: "Bottom tab bar: home, journal, mixer, profile", label: "Style guide: tab bar", ratio: 2.5245 },
      { src: "/images/shleepy-15.jpg", alt: "Six illustrated user avatars", label: "Avatars", ratio: 1.1666 },
      { src: "/images/shleepy-16.jpg", alt: "User persona: Maria, 28, a journalist who wants to fall asleep faster", label: "Persona: Maria", ratio: 1.5625 },
      { src: "/images/shleepy-17.jpg", alt: "User persona: Peter, 20, a student who wants to clear his head before bed", label: "Persona: Peter", ratio: 1.5625 },
      { src: "/images/shleepy-18.jpg", alt: "Hand-drawn wireframe sketches of the main screens", label: "Sketches", ratio: 2.4759 },
      { src: "/images/shleepy-19.jpg", alt: "Website mockups: navigation states and the sign-in screen", label: "Web: navigation and sign-in", ratio: 1.1436 },
      { src: "/images/shleepy-20.jpg", alt: "User flow from trouble sleeping to falling asleep", label: "User flow", ratio: 4.1860 },
      { src: "/images/shleepy-21.jpg", alt: "Full app flow chart, from download through sign-up, sounds and meditations, alarm, and sleep review", label: "App flow chart", ratio: 0.4361 },
      { src: "/images/shleepy-22.jpg", alt: "Wireframe flow of the sounds and meditation screens", label: "Wireframes: sounds and meditations", ratio: 1.0239 },
      { src: "/images/shleepy-23.jpg", alt: "Wireframe flow of the dream journal with voice input", label: "Wireframes: dream journal", ratio: 2.7027 },
      { src: "/images/shleepy-24.jpg", alt: "Landing page design: Work hard. Shleep easy.", label: "Web: landing page", ratio: 0.3372 },
      { src: "/images/shleepy-25.gif", alt: "Animated loading screen: Zzzzzz, one moment please", label: "Loading animation", ratio: 1.9449 },
      { src: "/images/shleepy-26.jpg", alt: "Button styles: add, edit, and login", label: "Style guide: buttons", ratio: 2.6393 },
      { src: "/images/shleepy-27.jpg", alt: "Mixer mockup: Create Your Mix, with a volume slider per sound", label: "Mockup: mixer", ratio: 0.5361 },
    ],
    sections: [
      {
        heading: "Overview",
        body: [
          "Shleepy helps people wind down and fall asleep. After signing in, you can log how you slept, build your own mix of ambient sounds, pick a track from the sound library, or follow a breathing exercise.",
        ],
      },
      {
        heading: "Design first",
        body: [
          "Before writing code I designed the app end to end: user personas, sketches, user flows and wireframes, logo explorations, a style guide (ITC Avant Garde Gothic Pro, a night-sky palette of deep navy, purple, and teal, with yellow for highlights), reusable components like the sound bar, toggles, and tab bar, a set of illustrated avatars, high-fidelity mockups of every main screen, a loading animation, and a marketing website.",
          "The mockups go further than the app I built: they also plan a sleep summary and history, an alarm with a wake-up prompt to rate your sleep, and guided meditation courses.",
        ],
      },
      {
        heading: "Features",
        bullets: [
          "Accounts: sign up and sign in with Firebase Authentication. Journal entries are tied to the signed-in user.",
          "Dream journal: write about last night's sleep and rate it with stars. Entries are saved to Firestore, listed newest first, and can be deleted.",
          "Mixer: five ambient tracks you can play together, each with its own volume slider, to build your own soundscape.",
          "Sound library: browse and play curated sleep sounds, with the current track and playback state kept in Redux Toolkit.",
          "Breathing exercise: an animated circle grows and shrinks on a set rhythm, so you can match your breathing to it.",
        ],
      },
      {
        heading: "How it's built",
        body: [
          "The app is built with Expo, React Native, and TypeScript. React Navigation drives the bottom tabs, with a stack for each area: auth, journal, playlists, and meditation.",
          "Audio uses two libraries. Expo AV plays the mixer's layered tracks, and React Native Track Player handles playback from the library. The sound files live in Firebase rather than in the app bundle, which keeps the install small; the track list is fetched from Firebase when the app starts.",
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
 * Digital Illustration slider (in Misc) — one carousel, every slide shown at its own true
 * aspect ratio (not cropped to a shared ratio) so each piece displays in full.
 */
export const designWork: Img[] = [
  { src: "/images/design-01.jpg", alt: "Tangent, a geometric typeface: the full alphabet in red, yellow, and blue blocks", label: "Typography: Tangent", ratio: 0.6150 },
  { src: "/images/design-02.gif", alt: "Tangent typeface animation, cycling through the letters", label: "Typography: Tangent, animated", ratio: 1.0000 },
  { src: "/images/design-03.jpg", alt: "Petals typeface printed on a yellow poster", label: "Typography: Petals", ratio: 1.2676 },
  { src: "/images/design-04.jpg", alt: "Petals alphabet in two greens on yellow", label: "Typography: Petals alphabet", ratio: 0.5122 },
  { src: "/images/design-05.jpg", alt: "Petals alphabet as white outlines on black", label: "Typography: Petals outline", ratio: 0.5122 },
  { src: "/images/design-06.jpg", alt: "The letter v from Petals in filled, outline, and solid styles", label: "Typography: Petals, v", ratio: 1.6965 },
  { src: "/images/design-07.jpg", alt: "The letter r from Petals in filled, outline, and solid styles", label: "Typography: Petals, r", ratio: 1.6231 },
  { src: "/images/design-08-bots.webp", alt: "Two Mondrian-style robots, one red and one blue, boxing in a yellow ring", label: "Illustration: Mondrian bots", ratio: 2800 / 1763 },
  { src: "/images/design-09-mecha.webp", alt: "A Mondrian-style mecha robot in red, yellow, and blue, standing with a shield", label: "Illustration: Mondrian bots", ratio: 2800 / 1857 },
  { src: "/images/design-10.jpg", alt: "Four Mondrian-style robots drawn in blue outlines", label: "Illustration: Mondrian bots", ratio: 1.2422 },
  { src: "/images/design-11.jpg", alt: "Queen of Clubs and Queen of Spades playing cards with illustrated characters", label: "Illustration: playing cards", ratio: 1.2676 },
  { src: "/images/design-11-african-cards.gif", alt: "Animated playing card: a mirrored face card of a bearded man in a striped hat, his robe in red, green, yellow, and black", label: "Illustration: playing cards, animated", ratio: 400 / 720 },
  { src: "/images/design-12-logos-full.jpg", alt: "Nine logo designs in white on black, including Little Barn, FitKit, What’s Up, Cynthia?, and Female Founders Institute", label: "Logo design", ratio: 2000 / 1383 },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** Every image for a project, in order: its gallery, or else the cover then each section's image. */
export const projectImages = (p: Project): Img[] => {
  if (p.gallery?.length) return p.gallery;
  const seen = new Set<string>();
  return [...(p.cover ? [p.cover] : []), ...p.sections.flatMap((s) => (s.image ? [s.image] : []))].filter((img) => {
    const key = img.src ?? img.label;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/** Smaller games and experiments, kept in the desktop's Recycle Bin. */
/**
 * The Paintings folder in Misc: one slider, like Digital Illustration. To add a piece, put the file
 * in public/images/art/ and add a line here, e.g.
 * { src: "/images/art/fox.jpg", alt: "Ink drawing of a fox", label: "Fox", ratio: 3 / 4 },
 * `ratio` is width / height, so the piece shows whole.
 */
export const artWork: Img[] = [
  { src: "/images/art/angry-call-about-a-dog.jpg", alt: "Painting of a snarling dog's head growing out of a red telephone handset, on a pink background", label: "Angry Call About a Dog", ratio: 1024 / 656 },
  { src: "/images/art/elephant-coffee.jpg", alt: "Painting of a grey elephant curled into a ball, reading a newspaper called Peanut, balanced on a coffee cup against a blue sky", label: "Elephant Coffee", ratio: 899 / 1024 },
  { src: "/images/art/frankensteins-monster.jpg", alt: "Painting of a startled white-haired man with a mustache, mouth open, as a green monster's hand reaches up from below, on dark blue", label: "Frankenstein’s Monster", ratio: 1200 / 1199 },
  { src: "/images/art/stoned.jpg", alt: "Painting of a hand resting among smooth grey and red river stones", label: "Stoned", ratio: 753 / 1024 },
  { src: "/images/art/ice-king.jpg", alt: "Painting of a blue-faced old man with blank white eyes, a long white beard and a gold crown set with red jewels", label: "Ice King", ratio: 2060 / 2346 },
  { src: "/images/art/rotten-banana-plastic-apple.jpg", alt: "Still life painting of a browning banana peel beside a shiny red apple on a pale table", label: "Rotten Banana with Plastic Apple", ratio: 750 / 642 },
  { src: "/images/art/adrift-detail.jpg", alt: "Detail of a painting: a face with tired, red-rimmed eyes, sunk to the nose in blue water", label: "Adrift (detail)", ratio: 1240 / 1087 },
];

export type BinItem = {
  slug: string;
  title: string;
  kicker: string;
  year: string;
  summary: string[];
  stack: string[];
  /** The main button, e.g. "Play game". */
  play: Link;
  code?: Link;
  /** Shown first, e.g. the game in progress. */
  image: Img;
  /** More screenshots, shown after `image` in the carousel. */
  gallery?: Img[];
};

export const recycleBin: BinItem[] = [
  {
    slug: "musical-frogger",
    title: "Musical Frogger",
    kicker: "Browser game · TypeScript + p5.js",
    year: "2025",
    summary: [
      "A browser game that teaches piano scales, inspired by the classic arcade game Frogger. Press Play to hear a scale, then hop across the note pads to find it. Every move plays a note, so no two runs sound the same.",
      "I built the core game myself: state management, collision detection, and keyboard and mouse input.",
    ],
    stack: ["TypeScript", "p5.js", "Vite", "Tailwind CSS"],
    play: { label: "Play game", href: "https://musical-frogger.vercel.app/" },
    code: { label: "View code", href: "https://github.com/rhenry7/musical-frogger" },
    image: {
      src: "/images/bin-frogger.jpg",
      alt: "Musical Frogger: instructions on the left, a grid of piano-note pads on the right",
      label: "Musical Frogger",
      ratio: 1280 / 800,
    },
  },
  {
    slug: "blackjack",
    title: "Blackjack",
    kicker: "Browser game · JavaScript",
    year: "2026",
    summary: [
      "A simple game for playing blackjack. I designed the card characters with pen and paper, then styled them in Adobe Illustrator.",
      "Bet with chips from a $1,000 bank, then hit, stand, or double down, with keyboard shortcuts (H, S, D). Blackjack pays 3:2, and the dealer stands on all 17s from a six-deck shoe.",
    ],
    stack: ["JavaScript", "HTML", "CSS", "Adobe Illustrator"],
    play: { label: "Play game", href: "https://rhenry7.github.io/blackjacks/" },
    code: { label: "View code", href: "https://github.com/rhenry7/blackjacks" },
    image: {
      src: "/images/bin-blackjack.jpg",
      alt: "Blackjack hand in progress on a green table, with the illustrated card back",
      label: "Blackjack",
      ratio: 1056 / 820,
    },
    gallery: [
      {
        src: "/images/bin-blackjack-queens.jpg",
        alt: "Printed mockup of the Queen of Clubs and Queen of Spades leaning against a red and green wall",
        label: "Queens, printed mockup",
        ratio: 1600 / 1262,
      },
      {
        src: "/images/bin-blackjack-deck.jpg",
        alt: "All twelve face cards: kings, queens, and jacks of hearts, spades, clubs, and diamonds, each a flat illustrated character in patterned clothing",
        label: "All twelve face cards",
        ratio: 1000 / 2172,
      },
      {
        src: "/images/bin-blackjack-faces.gif",
        alt: "Animation cycling through the face-card characters on textured paper",
        label: "Face cards, animated",
        ratio: 400 / 720,
      },
    ],
  },
  {
    slug: "drum-pad",
    title: "Drum Pad",
    kicker: "Web toy · JavaScript",
    year: "2020",
    summary: [
      "A drum and synth pad, like the ones DJs use, for making music in the browser. Click a pad, or use the keyboard: a, s, d, f, g for the top row and z, x, c, v, b for the bottom.",
      "Each pad glows a random neon color when it plays.",
    ],
    stack: ["JavaScript", "HTML", "CSS"],
    play: { label: "Try it", href: "https://rhenry7.github.io/Drum-Pad/" },
    code: { label: "View code", href: "https://github.com/rhenry7/Drum-Pad" },
    image: {
      src: "/images/bin-drumpad.jpg",
      alt: "The Drum Pad: a grid of pads glowing in different colors",
      label: "Drum Pad",
      ratio: 1056 / 820,
    },
  },
];

export const getBinItem = (slug: string) => recycleBin.find((b) => b.slug === slug);
