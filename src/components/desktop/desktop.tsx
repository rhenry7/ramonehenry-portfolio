"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { getBinItem, getProject, profile, projectImages, projects } from "@/content/site";
import { Icon, type IconName } from "./icons";
import { IconButton } from "./icon-button";
import { useIconDrag } from "./use-icon-drag";
import { PEEK_WIDTH, Peek } from "./peek";
import { Window, type Placement } from "./window";
import { AboutWindow, BinItemWindow, DesignWindow, ProjectWindow, RecycleBinWindow } from "./contents";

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
      icon: "app",
      width: 1100,
      height: 720,
      placement: "center",
      render: () => <BinItemWindow item={item} />,
    };
  }
  switch (id) {
    case "bin":
      return {
        title: "Miscellaneous",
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
        width: 560,
        height: 460,
        // Top-left corner of the desktop.
        placement: { left: "16px", top: "16px" },
        render: () => <AboutWindow />,
      };
    case "design":
      return {
        title: "Design background",
        icon: "paint",
        width: 1250,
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

const desktopItems: DesktopItem[] = [
  { id: "about", icon: "computer", label: "About Me" },
  { id: "bin", icon: "recycle", label: "Miscellaneous" },
  // One folder per project, right on the desktop.
  ...projects.map((p): DesktopItem => ({
    id: PROJECT + p.slug,
    icon: "folder",
    label: p.title,
    hint: `${p.title} — ${p.kicker}`,
  })),
  { id: "design", icon: "paint", label: "Design" },
  { id: "resume", icon: "resume", label: "Résumé.pdf", href: profile.resume },
];

/** Shortcuts pinned to the bottom-right corner of the desktop. */
/**
 * Where icons sit when someone first lands (screens 768px and wider), as
 * fractions of the desktop: [across, down], 0 = left/top edge, 1 = right/bottom
 * edge. Fractions keep the layout's shape on any screen size. Phones use the
 * plain column. "Arrange Icons" (right-click the desktop) returns here.
 */
const DEFAULT_LAYOUT: Record<string, [number, number]> = {
  about: [0, 0.0204],
  github: [0.0607, 0.0131],
  resume: [0, 0.1297],
  design: [0, 0.2347],
  "project:ai-dungeons-and-dragons": [0, 0.3382],
  "project:ai-music-recs": [0, 0.4694],
  "project:shleepy": [0, 0.605],
  "project:fatfowl": [0, 0.7566],
  "project:bmo-assistant": [0, 0.8805],
  linkedin: [0.9941, 0.9052],
  bin: [0.9911, 1.0248],
};

const cornerItems: DesktopItem[] = [
  {
    id: "github",
    icon: "terminal",
    label: "GitHub",
    href: profile.links.github,
  },
  {
    id: "linkedin",
    icon: "globe",
    label: "LinkedIn",
    href: profile.links.linkedin,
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
    for (const item of [...desktopItems, ...cornerItems]) {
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
    const at = DEFAULT_LAYOUT[item.id];
    // Before anyone drags: the default layout, in CSS so the first paint is already right.
    const layout =
      !icons.positions && at
        ? "md:absolute md:left-[calc((100%-100px)*var(--fx))] md:top-[calc((100%-95px)*var(--fy))]"
        : "";
    const project = item.id.startsWith(PROJECT) ? getProject(item.id.slice(PROJECT.length)) : undefined;
    const drag = icons.handlers(item.id);
    return (
      <li
        key={item.id}
        data-icon-id={item.id}
        className={`relative touch-none ${layout}`}
        style={
          icons.positions
            ? { position: "absolute", left: pos?.x ?? 0, top: pos?.y ?? 0 }
            : at
              ? ({ "--fx": at[0], "--fy": at[1] } as CSSProperties)
              : undefined
        }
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
        <nav aria-label="Desktop" className={free ? "contents" : "h-full"}>
          <ul
            data-desktop-bg
            className={
              free
                ? "contents"
                : "flex h-full flex-col flex-wrap content-start gap-x-2 gap-y-1 p-2 pb-24"
            }
          >
            {desktopItems.map((item) => desktopIcon(item))}
          </ul>
          <ul
            className={
              free
                ? "contents"
                : "flex flex-col gap-1 max-md:absolute max-md:right-2 max-md:bottom-2"
            }
            aria-label="Links"
          >
            {cornerItems.map((item) => desktopIcon(item))}
          </ul>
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
      className="raised absolute bottom-2 left-2 z-[10000] flex gap-1 p-1"
    >
      <div className="flex w-8 items-end rounded-md border-2 border-ink bg-titlebar pb-2">
        <span className="rotate-180 font-mono text-lg font-bold whitespace-nowrap text-ink [writing-mode:vertical-rl]">
          Ramone <span className="font-normal">Henry</span>
        </span>
      </div>
      <ul className="min-w-56 py-1">
        {projects.map((p) => item(PROJECT + p.slug, "folder", p.title))}
        <li
          role="separator"
          className="mx-1 my-1 border-t-2 border-dashed border-bevel"
        />
        {item("about", "computer", "About Me")}
        {item("design", "paint", "Design background")}
        <li
          role="separator"
          className="mx-1 my-1 border-t-2 border-dashed border-bevel"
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
    <footer className="relative z-[10001] flex h-[42px] shrink-0 items-center gap-2 border-t-2 border-ink bg-face px-2">
      <button
        type="button"
        className="btn min-w-0 bg-titlebar px-2 hover:bg-[#ff8c1a]"
        aria-expanded={startOpen}
        aria-controls="start-menu"
        onClick={onStart}
      >
        <Icon name="logo" size={18} />
        <span>Start</span>
      </button>
      <span
        className="h-6 border-l-2 border-dashed border-bevel"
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
