import type { Section } from "@/content/site";

type Step = { title: string; detail: string; tone?: "ai" | "human" };

const diagrams: Record<NonNullable<Section["diagram"]>, { caption: string; steps: Step[]; loop?: string }> = {
  "flutter-migration": {
    caption: "AI-assisted porting loop used for each component",
    steps: [
      { title: "React component", detail: "Existing Electron/React source" },
      { title: "Agent drafts port", detail: "Claude Code / Cursor", tone: "ai" },
      { title: "Review & correct", detail: "I own every change", tone: "human" },
      { title: "Check parity", detail: "Against production behavior", tone: "human" },
      { title: "Flutter widget", detail: "Dart + Provider" },
    ],
    loop: "Doesn't match production → back to review",
  },
  "music-pipeline": {
    caption: "For You recommendation pipeline",
    steps: [
      { title: "Signals", detail: "Reviews, ratings, clicks, searches" },
      { title: "Taste vector", detail: "OpenAI embeddings of review text", tone: "ai" },
      { title: "Local scoring", detail: "Genre, artist, album, rating, recency" },
      { title: "LLM rerank", detail: "GPT-4o mini + user's own reviews", tone: "ai" },
      { title: "For You feed", detail: "Taste-specific picks" },
    ],
    loop: "Outcomes (reviewed, clicked, ignored) recalibrate the scoring weights",
  },
  "rpg-chain": {
    caption: "Chapter loop",
    steps: [
      { title: "Character", detail: "Stats: HP, Str, Spd, Magic, Luck" },
      { title: "Dice rolls", detail: "Pick from curated story banks" },
      { title: "Rules in code", detail: "Stats + RNG decide outcomes" },
      { title: "GPT narrates", detail: "Dungeon-master system prompt", tone: "ai" },
      { title: "Next chapter", detail: "Appended to same conversation" },
    ],
    loop: "Repeats for each of four chapters, with full story context",
  },
};

export function Diagram({ name }: { name: NonNullable<Section["diagram"]> }) {
  const d = diagrams[name];
  return (
    <figure className="my-8 rounded-sm border border-line bg-paper-2 p-5 sm:p-7">
      <ol className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
        {d.steps.map((s, i) => (
          <li key={s.title} className="flex flex-col items-stretch gap-2 lg:flex-1 lg:flex-row">
            <div
              className={`flex-1 rounded-sm border bg-paper px-3 py-3 ${
                s.tone === "ai" ? "border-accent" : s.tone === "human" ? "border-ink" : "border-line"
              }`}
            >
              <p className="font-mono text-[10px] text-muted">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-1 text-sm font-medium leading-snug">{s.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-muted">{s.detail}</p>
            </div>
            {i < d.steps.length - 1 && (
              <span aria-hidden className="self-center text-center text-muted lg:px-0.5">
                <span className="lg:hidden">↓</span>
                <span className="hidden lg:inline">→</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      {d.loop && <p className="mt-4 font-mono text-xs text-muted">↺ {d.loop}</p>}
      <figcaption className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-muted">
        <span>{d.caption}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-accent" />AI step</span>
        {d.steps.some((s) => s.tone === "human") && (
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-ink" />Human review</span>
        )}
      </figcaption>
    </figure>
  );
}
