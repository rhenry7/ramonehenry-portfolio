import type { Project } from "@/content/site";
import { Icon } from "./icons";

/** Width of the preview, also used to decide which side of the icon it opens on. */
export const PEEK_WIDTH = 260;

/**
 * A small retro window shown beside a project folder on hover: the project's
 * kicker, a short summary, its tags as chips, and its dates. Decorative: the
 * folder's label already names the project.
 */
export function Peek({ project, left, up }: { project: Project; left: boolean; up: boolean }) {
  return (
    <div
      aria-hidden
      style={{ width: PEEK_WIDTH }}
      className={`win raised peek pointer-events-none absolute z-40 ${left ? "right-full mr-1" : "left-full ml-1"} ${up ? "bottom-0" : "top-0"}`}
      data-active="true"
    >
      <div className="titlebar h-[26px] text-[11px]">
        <Icon name="folder-open" size={14} className="shrink-0" />
        <span className="truncate">{project.title}</span>
      </div>
      <div className="field px-2.5 py-2 text-left">
        <p className="text-[11px] font-bold leading-snug text-title">{project.kicker}</p>
        <p className="mt-1 line-clamp-3 text-xs leading-snug">{project.summary}</p>
        {project.tags && project.tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border-[1.5px] border-ink bg-face px-2 py-px font-mono text-[10.5px] font-bold leading-[1.6]"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
      {project.year && <p className="status mt-0 truncate px-2 py-px text-[11px]">{project.year}</p>}
    </div>
  );
}
