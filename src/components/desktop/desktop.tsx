"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getBinItem, getProject, profile, projectImages, projects } from "@/content/site";
import { Icon, type IconName } from "./icons";
import { IconButton } from "./icon-button";
import { PEEK_WIDTH, Peek } from "./peek";
import { Window, type Placement } from "./window";
import { scaleOf } from "./scale";
import { AboutWindow, ArtWindow, BinItemWindow, DesignWindow, ProjectWindow, RecycleBinWindow } from "./contents";

type WinState = {
  id: string;
  z: number;
  min: boolean;
  max: boolean;
  pos: { x: number; y: number } | null;
  cascade: number;
};

type WinDef = {
  title: string;
  icon: IconName;
  width: number;
  height: number;
  placement: Placement;
  render: (open: (id: string) => void) => ReactNode;
};

const PROJECT = "project:";
const BIN = "bin:";


function windowDef(id: string): WinDef | null {
  if (id.startsWith(PROJECT)) {
    const project = getProject(id.slice(PROJECT.length));
    if (!project) return null;
    return {
      title: project.title,
      icon: "folder-open",
      // Text-only projects get a narrower window.
      width: projectImages(project).length ? 1250 : 760,
      height: projectImages(project).length ? 880 : 680,
      placement: "center",
      render: () => <ProjectWindow project={project} />,
    };
  }
  if (id.startsWith(BIN)) {
    const item = getBinItem(id.slice(BIN.length));
    if (!item) return null;
    return {
      title: item.title,
      icon: "joystick",
      width: 1100,
      height: 720,
      placement: "center",
      render: () => <BinItemWindow item={item} />,
    };
  }
  switch (id) {
    case "bin":
      return {
        title: "Misc",
        icon: "recycle",
        width: 480,
        height: 300,
        placement: "center",
        render: (open) => <RecycleBinWindow open={open} />,
      };
    case "about":
      return {
        title: "Welcome",
        icon: "computer",
        width: 600,
        height: 200,
        // Centered on the screen, both ways. On
        // narrow screens it stops just right of the icon column so it never
        // covers it (globals.css moves that edge over when the column wraps).
        placement: {
          left: `max(var(--welcome-left, 189px), calc(50% - 300px))`,
          top: "calc(50% - 100px)",
        },
        render: () => <AboutWindow />,
      };
    case "art":
      return {
        title: "Paintings",
        icon: "folder-open",
        width: 1000,
        height: 880,
        placement: "center",
        render: () => <ArtWindow />,
      };
    case "design":
      return {
        title: "Digital Illustration",
        icon: "paint",
        width: 1000,
        height: 880,
        placement: "center",
        render: () => <DesignWindow />,
      };
  }
  return null;
}

type DesktopItem = {
  id: string;
  icon: IconName;
  label: string;
  hint?: string;
  href?: string;
};

const projectItem = (p: (typeof projects)[number]): DesktopItem => ({
  id: PROJECT + p.slug,
  icon: "folder",
  label: p.title,
  hint: `${p.title} — ${p.kicker}`,
});

/** Order down the left column. Projects missing here go at the end. */
const PROJECT_ORDER = ["ai-music-recs", "shleepy", "ai-dungeons-and-dragons", "bmo-assistant", "fatfowl"];
const rank = (slug: string) => {
  const i = PROJECT_ORDER.indexOf(slug);
  return i === -1 ? PROJECT_ORDER.length : i;
};

/**
 * The desktop's icons in stacks: "about me", the projects, then Digital Illustration down the left
 * edge (wrapping into a second column on short screens), LinkedIn and GitHub
 * in the top-right corner, and Misc alone in the bottom-right. Every stack uses
 * the same gap, so spacing matches everywhere. Phones get one plain column
 * with Misc bottom-right.
 * "Arrange Icons" (right-click the desktop) returns to this layout.
 */
const iconGroups: { label: string; items: DesktopItem[]; place: string }[] = [
  {
    label: "About and projects",
    items: [
      { id: "about", icon: "computer", label: "About Me" },
      ...projects.filter((p) => !p.misc).sort((a, b) => rank(a.slug) - rank(b.slug)).map(projectItem),
      { id: "design", icon: "paint", label: "Digital Illustration" },
    ],
    place: "md:absolute md:left-[14px] md:top-[14px] md:bottom-[4px] md:flex-wrap md:content-start md:gap-x-[16px]",
  },
  {
    label: "Links",
    items: [
      { id: "linkedin", icon: "globe", label: "LinkedIn", href: profile.links.linkedin },
      { id: "github", icon: "terminal", label: "GitHub", href: profile.links.github },
    ],
    place: "md:absolute md:right-[14px] md:top-[14px]",
  },
  {
    label: "Misc",
    items: [{ id: "bin", icon: "recycle", label: "Misc" }],
    place: "max-md:absolute max-md:right-2 max-md:bottom-2 md:absolute md:right-[14px] md:bottom-[4px]",
  },
];

function initialWindows(project?: string): WinState[] {
  const base: WinState[] = [
    { id: "about", z: 1, min: false, max: false, pos: null, cascade: 0 },
  ];
  if (project && getProject(project)) {
    base.push({
      id: PROJECT + project,
      z: 3,
      min: false,
      max: false,
      pos: null,
      cascade: 0,
    });
  }
  return base;
}

export function Desktop({
  initialProject,
  embedded = false,
}: {
  initialProject?: string;
  /** Drawn on the 3D monitor: fill that box instead of the browser window. */
  embedded?: boolean;
}) {
  const [wins, setWins] = useState<WinState[]>(() =>
    initialWindows(initialProject),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const zTop = useRef(10);
  const desktopRef = useRef<HTMLElement>(null);
  // Icons used to be draggable; forget any spots saved back then.
  useEffect(() => {
    try {
      for (const k of ["desktop-icon-positions", "desktop-icon-positions-v2"]) window.localStorage.removeItem(k);
    } catch {
      // Blocked storage: nothing was saved.
    }
  }, []);

  // Hover preview for project folders: shown after a short pause, like a tooltip,
  // on whichever side of the icon has room.
  const [peek, setPeek] = useState<{ id: string; left: boolean; up: boolean } | null>(null);
  const peekTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hidePeek = () => {
    if (peekTimer.current) clearTimeout(peekTimer.current);
    setPeek(null);
  };
  const showPeek = (id: string, el: HTMLElement) => {
    if (peekTimer.current) clearTimeout(peekTimer.current);
    peekTimer.current = setTimeout(() => {
      const r = el.getBoundingClientRect();
      const d = desktopRef.current?.getBoundingClientRect();
      if (!d) return;
      const s = scaleOf(desktopRef.current);
      setPeek({ id, left: r.right + (PEEK_WIDTH + 8) * s > d.right, up: r.top + 200 * s > d.bottom });
    }, 350);
  };

  // The 3D view moves this page around the document mid-hover, and then the icon never hears the
  // pointer leave. So while a preview is up, close it as soon as the pointer is anywhere else.
  const peekId = peek?.id;
  useEffect(() => {
    if (!peekId) return;
    const onMove = (e: Event) => {
      const icon = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-icon-id]") : null;
      if (e.type === "wheel" || icon?.dataset.iconId !== peekId) setPeek(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("wheel", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("wheel", onMove);
    };
  }, [peekId]);

  const visible = wins.filter((w) => !w.min);
  const active = visible.length
    ? visible.reduce((a, b) => (b.z > a.z ? b : a)).id
    : null;

  const focus = useCallback((id: string) => {
    setWins((ws) => {
      const top = ws.reduce((m, w) => Math.max(m, w.z), 0);
      const w = ws.find((x) => x.id === id);
      if (!w || (w.z === top && !w.min)) return ws;
      zTop.current = Math.max(zTop.current, top) + 1;
      return ws.map((x) =>
        x.id === id ? { ...x, z: zTop.current, min: false } : x,
      );
    });
  }, []);

  const open = useCallback((id: string) => {
    setStartOpen(false);
    setSelected(null);
    if (!windowDef(id)) return;
    setWins((ws) => {
      zTop.current = Math.max(zTop.current, ...ws.map((w) => w.z)) + 1;
      if (ws.some((w) => w.id === id)) {
        return ws.map((w) =>
          w.id === id ? { ...w, z: zTop.current, min: false } : w,
        );
      }
      const cascade =
        ws.filter((w) => windowDef(w.id)?.placement === "center").length % 5;
      return [
        ...ws,
        { id, z: zTop.current, min: false, max: false, pos: null, cascade },
      ];
    });
  }, []);

  const close = useCallback(
    (id: string) => setWins((ws) => ws.filter((w) => w.id !== id)),
    [],
  );
  const patch = useCallback(
    (id: string, p: Partial<WinState>) =>
      setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w))),
    [],
  );

  // Keep the address bar on the open project, so links can be shared.
  useEffect(() => {
    const path = active?.startsWith(PROJECT)
      ? `/work/${active.slice(PROJECT.length)}`
      : "/";
    if (window.location.pathname !== path)
      window.history.replaceState(null, "", path);
    const def = active ? windowDef(active) : null;
    document.title =
      def && active?.startsWith(PROJECT)
        ? `${def.title} — ${profile.name}`
        : `${profile.name} — ${profile.title}`;
  }, [active]);

  // Escape closes the Start menu, then the active window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (startOpen) setStartOpen(false);
      else if (active) close(active);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, startOpen, close]);

  const desktopIcon = (item: DesktopItem) => {
    const project = item.id.startsWith(PROJECT) ? getProject(item.id.slice(PROJECT.length)) : undefined;
    return (
      <li
        key={item.id}
        data-icon-id={item.id}
        className="relative"
        onPointerDown={hidePeek}
        onPointerEnter={project ? (e) => e.pointerType === "mouse" && showPeek(item.id, e.currentTarget) : undefined}
        onPointerLeave={project ? hidePeek : undefined}
      >
        {project && peek?.id === item.id && <Peek project={project} left={peek.left} up={peek.up} />}
        <IconButton
          icon={item.icon}
          label={item.label}
          hint={project ? undefined : item.hint}
          href={item.href}
          selected={selected === `desk:${item.id}`}
          onSelect={() => setSelected(`desk:${item.id}`)}
          onOpen={() => open(item.id)}
          wide
        />
      </li>
    );
  };

  return (
    <div className={`flex ${embedded ? "h-full" : "h-dvh"} flex-col overflow-hidden bg-desktop select-none`}>
      <main
        ref={desktopRef}
        id="main"
        className="desktop-area relative min-h-0 flex-1"
        onPointerDown={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as HTMLElement).dataset.desktopBg !== undefined
          ) {
            setSelected(null);
            setStartOpen(false);
          }
        }}
      >
        <h1 className="sr-only">
          {profile.name} — {profile.title}
        </h1>
        <nav
          aria-label="Desktop"
          data-desktop-bg
          className="flex h-full flex-col flex-wrap content-start gap-x-2 gap-y-1 p-2 pb-24"
        >
          {iconGroups.map((g) => (
            <ul
              key={g.label}
              aria-label={g.label}
              // Empty space inside a stack counts as the desktop (clicking it deselects).
              data-desktop-bg
              className={`flex flex-col gap-1 md:gap-[8px] ${g.label === "Misc" ? "" : "max-md:contents"} ${g.place}`}
            >
              {g.items.map((item) => desktopIcon(item))}
            </ul>
          ))}
        </nav>

        {wins.map((w) => {
          const def = windowDef(w.id);
          if (!def) return null;
          return (
            <Window
              key={w.id}
              id={w.id}
              title={def.title}
              icon={w.id === "about" ? undefined : def.icon}
              width={def.width}
              height={def.height}
              placement={def.placement}
              cascade={w.cascade}
              pos={w.pos}
              z={w.z}
              active={w.id === active}
              bounce={w.id === "about"}
              fit={w.id === "about"}
              maximized={w.max}
              minimized={w.min}
              onFocus={() => {
                focus(w.id);
                setStartOpen(false);
              }}
              onMove={(pos) => patch(w.id, { pos })}
              onMinimize={() => patch(w.id, { min: true })}
              onToggleMax={() => patch(w.id, { max: !w.max })}
              onClose={() => close(w.id)}
            >
              {def.render(open)}
            </Window>
          );
        })}

        {startOpen && <StartMenu open={open} />}

      </main>

      <Taskbar
        wins={wins}
        active={active}
        startOpen={startOpen}
        onStart={() => setStartOpen((s) => !s)}
        onTask={(id) => {
          const w = wins.find((x) => x.id === id);
          if (!w) return;
          if (id === active) patch(id, { min: true });
          else focus(id);
          setStartOpen(false);
        }}
      />
    </div>
  );
}

function StartMenu({ open }: { open: (id: string) => void }) {
  const menu = useRef<HTMLDivElement>(null);
  useEffect(
    () => menu.current?.querySelector<HTMLElement>(".menu-item")?.focus(),
    [],
  );

  const item = (id: string, icon: IconName, label: string) => (
    <li key={id}>
      <button type="button" className="menu-item" onClick={() => open(id)}>
        <Icon name={icon} size={24} />
        {label}
      </button>
    </li>
  );
  const link = (href: string, icon: IconName, label: string) => (
    <li key={href}>
      <a className="menu-item" href={href} target="_blank" rel="noopener">
        <Icon name={icon} size={24} />
        {label}
      </a>
    </li>
  );

  return (
    <div
      ref={menu}
      id="start-menu"
      className="raised absolute bottom-0 left-0 z-[10000] flex p-[3px]"
    >
      <div className="flex w-7 items-end bg-gradient-to-t from-title to-[#1084d0] pb-2">
        <span className="rotate-180 text-lg font-bold whitespace-nowrap text-white [writing-mode:vertical-rl]">
          Ramone <span className="font-normal">Henry</span>
        </span>
      </div>
      <ul className="min-w-56 py-1">
        {projects.map((p) => item(PROJECT + p.slug, "folder", p.title))}
        <li
          role="separator"
          className="mx-1 my-1 border-t border-bevel border-b border-b-white"
        />
        {item("about", "computer", "About Me")}
        {item("design", "paint", "Digital Illustration")}
        <li
          role="separator"
          className="mx-1 my-1 border-t border-bevel border-b border-b-white"
        />
        {link(profile.links.github, "terminal", "GitHub")}
        {link(profile.links.linkedin, "globe", "LinkedIn")}
      </ul>
    </div>
  );
}

function Taskbar({
  wins,
  active,
  startOpen,
  onStart,
  onTask,
}: {
  wins: WinState[];
  active: string | null;
  startOpen: boolean;
  onStart: () => void;
  onTask: (id: string) => void;
}) {
  return (
    <footer className="raised relative z-[10001] flex h-[34px] shrink-0 items-center gap-1 px-1 shadow-[inset_0_1px_#dfdfdf,inset_0_2px_#fff]">
      <button
        type="button"
        className="btn min-w-0 px-1.5 font-bold"
        aria-expanded={startOpen}
        aria-controls="start-menu"
        onClick={onStart}
      >
        <Icon name="logo" size={18} />
        <span>Start</span>
      </button>
      <span
        className="mx-0.5 h-6 border-l border-bevel border-r border-r-white"
        aria-hidden
      />
      <ul
        className="flex min-w-0 flex-1 gap-1 overflow-hidden"
        aria-label="Open windows"
      >
        {wins.map((w) => {
          const def = windowDef(w.id);
          if (!def) return null;
          return (
            <li key={w.id} className="min-w-0 max-w-44 flex-1">
              <button
                type="button"
                className="btn w-full min-w-0 justify-start px-1.5"
                aria-pressed={w.id === active}
                onClick={() => onTask(w.id)}
                title={def.title}
              >
                <Icon name={def.icon} size={16} className="shrink-0" />
                <span className="truncate">{def.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Clock />
    </footer>
  );
}

function Clock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        }),
      );
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, []);
  return (
    <p
      className="status hidden h-[26px] shrink-0 items-center px-3 sm:flex"
      suppressHydrationWarning
    >
      {time ?? " "}
    </p>
  );
}
