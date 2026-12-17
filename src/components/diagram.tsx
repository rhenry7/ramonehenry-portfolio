import type { Section } from "@/content/site";
import { Mermaid } from "./mermaid";

type Step = { title: string; detail: string; tone?: "ai" };

type DiagramDef = {
  caption: string;
  steps: Step[];
  loop?: string;
  /** A Mermaid flowchart to draw instead of the step list (the steps stay as screen-reader text). */
  chart?: string;
  /** Which markings the chart's caption explains. */
  legend?: ("ai" | "net" | "loop")[];
};

const diagrams: Record<NonNullable<Section["diagram"]>, DiagramDef> = {
  "music-pipeline": {
    caption: "For You recommendation pipeline",
    steps: [
      { title: "Signals", detail: "Reviews and ratings, plus clicks, dismissals, searches and views" },
      { title: "Taste vector", detail: "Review text embedded with text-embedding-3-large, weighted by rating", tone: "ai" },
      { title: "Stage 1, local scoring", detail: "Genre 40%, artist 25%, community rating 15%, album 10%, recency 10%" },
      { title: "Stage 2, shortlist", detail: "Drop disliked genres, keep the top scores" },
      { title: "Stage 3, LLM rerank", detail: "GPT-4o mini, with the user's own reviews and taste profile as context", tone: "ai" },
      { title: "For You feed", detail: "Taste-specific picks" },
      { title: "Outcome logged", detail: "Reviewed positively or negatively, clicked, or ignored" },
    ],
    loop: "Outcomes recalibrate the local scoring weights",
    legend: ["ai", "loop"],
    chart: `flowchart TD
  signals["<b>Signals</b><br/>reviews and ratings, plus clicks,<br/>dismissals, searches and views"]
  taste["<b>Taste vector</b><br/>review text embedded with<br/>text-embedding-3-large,<br/>weighted by rating"]:::ai
  score["<b>Stage 1: Local scoring</b><br/>genre 40% · artist 25% · rating 15%<br/>album 10% · recency 10%"]
  shortlist["<b>Stage 2: Shortlist</b><br/>drop disliked genres,<br/>keep the top scores"]
  rerank["<b>Stage 3: LLM rerank</b><br/>GPT-4o mini, with the<br/>user's own reviews as context"]:::ai
  feed["<b>For You feed</b><br/>taste-specific picks"]
  outcome["<b>Outcome logged</b><br/>reviewed +/−, clicked, ignored"]
  signals --> taste
  taste --> score
  taste -- "taste profile" --> rerank
  score --> shortlist
  shortlist --> rerank
  rerank --> feed
  feed --> outcome
  outcome -. "recalibrates the weights" .-> score
  classDef ai stroke:#000080,stroke-width:2.5px`,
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
    caption: "From \u201cHey BMO\u201d to a spoken answer. Everything runs on the Pi except the dashed step.",
    steps: [
      { title: "Listen", detail: "WM8960 mics + a speech detector that keeps learning the room's noise" },
      { title: "Transcribe", detail: "whisper.cpp tiny.en, on the device", tone: "ai" },
      { title: "Wake word", detail: "\u201cHey BMO\u201d matched across two dozen misspellings" },
      { title: "Match intent", detail: "Rules first, then nearest of 326 example phrasings" },
      { title: "Fill answer", detail: "Template filled from live MTA, weather and ESPN data" },
      { title: "Speak", detail: "Piper voice, kept loaded; common answers made ahead", tone: "ai" },
    ],
    loop: "Anything that isn\u2019t \u201cHey BMO\u201d goes back to listening. Questions outside BMO\u2019s 43 intents are looked up on Wikipedia, or by Claude with web search, then spoken.",
    chart: `flowchart TD
  listen["<b>Listen</b><br/>WM8960 mics + a speech detector<br/>that keeps learning the room's noise"]
  transcribe["<b>Transcribe</b><br/>whisper.cpp tiny.en, on the Pi"]:::ai
  intent["<b>Match intent</b><br/>rules first, then nearest<br/>of 326 example phrasings"]
  fill["<b>Fill answer</b><br/>template + live MTA,<br/>weather and ESPN data"]
  lookup["<b>Look it up</b><br/>Wikipedia, or Claude<br/>with web search"]:::net
  speak["<b>Speak</b><br/>Piper voice, kept loaded;<br/>common answers made ahead"]:::ai
  listen --> transcribe
  transcribe -- "anything else" --> listen
  transcribe -- "\u201cHey BMO\u201d" --> intent
  intent -- "one of 43 intents" --> fill
  intent -- "outside BMO's world" --> lookup
  fill --> speak
  lookup --> speak
  classDef ai stroke:#000080,stroke-width:2.5px
  classDef net stroke-dasharray:5 3`,
    legend: ["ai", "net"],
  },
};

export function Diagram({ name }: { name: NonNullable<Section["diagram"]> }) {
  const d = diagrams[name];
  if (d.chart) {
    return (
      <figure className="my-5 border border-bevel bg-white p-3">
        <Mermaid
          chart={d.chart}
          description={
            <ol>
              {d.steps.map((s) => (
                <li key={s.title}>
                  {s.title}: {s.detail}
                </li>
              ))}
              {d.loop && <li>{d.loop}</li>}
            </ol>
          }
        />
        <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-bevel pt-2 text-xs">
          <span>{d.caption}</span>
          {d.legend?.includes("ai") && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 outline-2 outline-title" />
              AI step
            </span>
          )}
          {d.legend?.includes("net") && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-3.5 border border-dashed border-black" />
              Needs the internet
            </span>
          )}
          {d.legend?.includes("loop") && (
            <span className="flex items-center gap-1.5">
              <span className="w-5 border-t-2 border-dashed border-black" />
              Feedback
            </span>
          )}
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className="my-5 border border-bevel bg-[#f4f4f4] p-3">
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
              <p className="text-xs leading-snug text-[#404040]">{s.detail}</p>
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
