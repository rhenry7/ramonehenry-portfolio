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
import { GRID, useIconDrag } from "./use-icon-drag";
import { PEEK_WIDTH, Peek } from "./peek";
import { Window, type Placement } from "./window";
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
        height: 460,
        // Centered on the screen, both ways. On
        // narrow screens it stops just right of the icon column so it never
        // covers it (globals.css moves that edge over when the column wraps).
        placement: {
          left: `max(var(--welcome-left, ${GRID.pad + GRID.cellW + 24}px), calc(50% - 300px))`,
          top: "calc(50% - 230px)",
        },
        render: () => <AboutWindow />,
      };
    case "art":
      return {
        title: "Art",
        icon: "folder-open",
        width: 1000,
        height: 880,
        placement: "center",
        render: () => <ArtWindow />,
      };
    case "design":
      return {
        title: "Design background",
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
const PROJECT_ORDER = ["ai-dungeons-and-dragons", "ai-music-recs", "shleepy", "fatfowl", "bmo-assistant"];
const rank = (slug: string) => {
  const i = PROJECT_ORDER.indexOf(slug);
  return i === -1 ? PROJECT_ORDER.length : i;
};

/**
 * The desktop's icons in stacks: "about me" then the projects down the left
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
      { id: "resume", icon: "resume", label: "Résumé.pdf", href: profile.resume },
      { id: "design", icon: "paint", label: "Design" },
      ...[...projects].sort((a, b) => rank(a.slug) - rank(b.slug)).map(projectItem),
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
const allIcons = iconGroups.flatMap((g) => g.items);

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

export function Desktop({ initialProject }: { initialProject?: string }) {
  const [wins, setWins] = useState<WinState[]>(() =>
    initialWindows(initialProject),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  const zTop = useRef(10);
  const desktopRef = useRef<HTMLElement>(null);
  const icons = useIconDrag(desktopRef, (id) => setSelected(`desk:${id}`));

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
      setPeek({ id, left: r.right + PEEK_WIDTH + 8 > d.right, up: r.top + 200 > d.bottom });
    }, 350);
  };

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
      if (menuAt) setMenuAt(null);
      else if (startOpen) setStartOpen(false);
      else if (active) close(active);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, startOpen, menuAt, close]);

  // Icons added after someone arranged their desktop have no saved spot yet:
  // give each the first free place down the left edge.
  const placed = (() => {
    if (!icons.positions) return null;
    const all = { ...icons.positions };
    for (const item of allIcons) {
      if (all[item.id]) continue;
      for (let y = 8; ; y += 80) {
        const taken = Object.values(all).some((p) => Math.abs(p.x - 8) < 90 && Math.abs(p.y - y) < 70);
        if (!taken || y > 2000) {
          all[item.id] = { x: 8, y };
          break;
        }
      }
    }
    return all;
  })();

  const desktopIcon = (item: DesktopItem) => {
    const pos = placed?.[item.id];
    const project = item.id.startsWith(PROJECT) ? getProject(item.id.slice(PROJECT.length)) : undefined;
    const drag = icons.handlers(item.id);
    return (
      <li
        key={item.id}
        data-icon-id={item.id}
        className="relative touch-none"
        style={icons.positions ? { position: "absolute", left: pos?.x ?? 0, top: pos?.y ?? 0 } : undefined}
        {...drag}
        onPointerDown={(e) => {
          hidePeek();
          drag.onPointerDown(e);
        }}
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

  // Once icons have been dragged they're placed one by one; the lists stop laying them out.
  const free = icons.positions !== null;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-desktop select-none">
      <main
        ref={desktopRef}
        id="main"
        className="relative min-h-0 flex-1"
        onPointerDown={(e) => {
          setMenuAt(null);
          if (
            e.target === e.currentTarget ||
            (e.target as HTMLElement).dataset.desktopBg !== undefined
          ) {
            setSelected(null);
            setStartOpen(false);
          }
        }}
        onContextMenu={(e) => {
          // Right-click on empty desktop: the desktop menu (Arrange Icons).
          const t = e.target as HTMLElement;
          if (t !== e.currentTarget && t.dataset.desktopBg === undefined)
            return;
          e.preventDefault();
          const box = e.currentTarget.getBoundingClientRect();
          setStartOpen(false);
          setMenuAt({ x: e.clientX - box.left, y: e.clientY - box.top });
        }}
      >
        <h1 className="sr-only">
          {profile.name} — {profile.title}
        </h1>
        <nav
          aria-label="Desktop"
          data-desktop-bg
          className={free ? "contents" : "flex h-full flex-col flex-wrap content-start gap-x-2 gap-y-1 p-2 pb-24"}
        >
          {iconGroups.map((g) => (
            <ul
              key={g.label}
              aria-label={g.label}
              // Empty space inside a stack counts as the desktop (deselect, right-click menu).
              data-desktop-bg
              className={
                free ? "contents" : `flex flex-col gap-1 md:gap-[8px] ${g.label === "Misc" ? "" : "max-md:contents"} ${g.place}`
              }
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
              icon={def.icon}
              width={def.width}
              height={def.height}
              placement={def.placement}
              cascade={w.cascade}
              pos={w.pos}
              z={w.z}
              active={w.id === active}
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

        {menuAt && (
          <ul
            role="menu"
            className="raised absolute z-[10000] min-w-40 p-1"
            style={{ left: menuAt.x, top: menuAt.y }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <li role="none">
              <button
                type="button"
                role="menuitem"
                autoFocus
                className="menu-item"
                onClick={() => {
                  icons.arrange();
                  setMenuAt(null);
                }}
              >
                Arrange Icons
              </button>
            </li>
          </ul>
        )}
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
        {item("design", "paint", "Design background")}
        <li
          role="separator"
          className="mx-1 my-1 border-t border-bevel border-b border-b-white"
        />
        {link(profile.resume, "resume", "Résumé (PDF)")}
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
