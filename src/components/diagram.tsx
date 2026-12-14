import type { Section } from "@/content/site";

type Step = { title: string; detail: string; tone?: "ai" };

const diagrams: Record<NonNullable<Section["diagram"]>, { caption: string; steps: Step[]; loop?: string }> = {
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
  "bmo-voice": {
    caption: "From \u201cHey BMO\u201d to a spoken answer, all on the Pi",
    steps: [
      { title: "Listen", detail: "WM8960 mics + a speech detector that keeps learning the room's noise" },
      { title: "Transcribe", detail: "whisper.cpp tiny.en, on the device", tone: "ai" },
      { title: "Wake word", detail: "\u201cHey BMO\u201d matched across two dozen misspellings" },
      { title: "Match intent", detail: "Rules first, then nearest of 326 example phrasings" },
      { title: "Fill answer", detail: "Template filled from live MTA, weather and ESPN data" },
      { title: "Speak", detail: "Piper voice, kept loaded; common answers made ahead", tone: "ai" },
    ],
  },
};

export function Diagram({ name }: { name: NonNullable<Section["diagram"]> }) {
  const d = diagrams[name];
  return (
    <figure className="my-5 border border-bevel bg-[#fdf1e6] rounded-lg p-3">
      <ol className="flex flex-col gap-1.5">
        {d.steps.map((s, i) => (
          <li key={s.title} className="flex flex-col items-stretch gap-1.5">
            <div
              className={`raised flex-1 px-2.5 py-2 ${
                s.tone === "ai" ? "outline-2 -outline-offset-2 outline-title" : ""
              }`}
            >
              <p className="font-mono text-[10px] text-bevel">{String(i + 1).padStart(2, "0")}</p>
              <p className="text-[13px] font-bold leading-snug">{s.title}</p>
              <p className="text-xs leading-snug text-[#4a352c]">{s.detail}</p>
            </div>
            {i < d.steps.length - 1 && (
              <span aria-hidden className="self-center text-center">
                <span>↓</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      {d.loop && <p className="mt-3 font-mono text-xs">↺ {d.loop}</p>}
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-bevel pt-2 text-xs">
        <span>{d.caption}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 outline-2 outline-title" />AI step</span>
      </figcaption>
    </figure>
  );
}
