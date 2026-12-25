"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Icon, TitleGlyph, type IconName } from "./icons";
import { scaleOf } from "./scale";

export type Placement = { left: string; top: string } | "center";

const BOUNCE_SPEED = 70; // px per second on each axis

/**
 * Drifts the window around the desktop, bouncing off the edges like a 90s DVD
 * screensaver. It pauses while the pointer is over the window, and stops for
 * good once the window is dragged, maximized or minimized. Off on phones and
 * for people who prefer reduced motion.
 */
function useBounce(ref: React.RefObject<HTMLElement | null>, on: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0;
    let vx = BOUNCE_SPEED, vy = BOUNCE_SPEED;
    let last = 0;
    let frame = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const area = el.offsetParent as HTMLElement | null;
      if (area && !el.matches(":hover")) {
        // offsetLeft/Top ignore `translate`, so this is where the window sits without the drift.
        const maxX = area.clientWidth - el.offsetWidth - el.offsetLeft;
        const minX = -el.offsetLeft;
        const maxY = area.clientHeight - el.offsetHeight - el.offsetTop;
        const minY = -el.offsetTop;
        tx += vx * dt;
        ty += vy * dt;
        if (tx >= maxX || tx <= minX) {
          tx = Math.max(minX, Math.min(tx, maxX));
          vx = tx >= maxX ? -BOUNCE_SPEED : BOUNCE_SPEED;
        }
        if (ty >= maxY || ty <= minY) {
          ty = Math.max(minY, Math.min(ty, maxY));
          vy = ty >= maxY ? -BOUNCE_SPEED : BOUNCE_SPEED;
        }
        el.style.translate = `${Math.round(tx)}px ${Math.round(ty)}px`;
      }
      frame = requestAnimationFrame(tick);
    };
    // A short pause first, so the window can be read where it opens.
    const start = setTimeout(() => (frame = requestAnimationFrame(tick)), 1200);

    return () => {
      clearTimeout(start);
      cancelAnimationFrame(frame);
      el.style.translate = "";
    };
  }, [ref, on]);
}

/**
 * A draggable window. Until it's dragged it sits where `placement` puts it (CSS
 * only, so the server render matches); after a drag it uses pixel `pos`.
 * On phones every window fills the desktop (see `.win` in globals.css).
 */
export function Window({
  id,
  title,
  icon,
  width,
  height,
  placement,
  cascade,
  pos,
  z,
  active,
  maximized,
  minimized,
  onFocus,
  onMove,
  onMinimize,
  onToggleMax,
  onClose,
  children,
  bounce = false,
  fit = false,
}: {
  id: string;
  title: string;
  /** Title bar icon; leave out for none. */
  icon?: IconName;
  width: number;
  height: number;
  placement: Placement;
  cascade: number;
  pos: { x: number; y: number } | null;
  z: number;
  active: boolean;
  maximized: boolean;
  minimized: boolean;
  onFocus: () => void;
  onMove: (pos: { x: number; y: number }) => void;
  onMinimize: () => void;
  onToggleMax: () => void;
  onClose: () => void;
  children: ReactNode;
  /** Drift around the desktop like a 90s DVD screensaver until the window is moved. */
  bounce?: boolean;
  /** On phones, only as tall as its content instead of filling the screen. */
  fit?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const titleId = `win-title-${id.replace(/[^a-z0-9-]/gi, "-")}`;
  useBounce(ref, bounce && !pos && !maximized && !minimized);

  // Move keyboard focus into a window when it becomes the active one.
  useEffect(() => {
    if (active && !minimized && ref.current && !ref.current.contains(document.activeElement)) {
      ref.current.focus({ preventScroll: true });
    }
  }, [active, minimized]);

  const size = {
    width: `min(${width}px, calc(100% - 16px))`,
    height: `min(${height}px, calc(100% - 16px))`,
  };
  const offset = cascade * 26;
  const style: CSSProperties = pos
    ? { ...size, left: pos.x, top: pos.y, zIndex: z }
    : placement === "center"
      ? {
          ...size,
          // Centered plus the stagger, but never past the desktop's edges.
          left: `max(8px, min(calc(50% - ${width / 2 - offset}px), calc(100% - ${width}px - 8px)))`,
          top: `max(8px, min(calc(50% - ${height / 2 - offset}px), calc(100% - ${height}px - 8px)))`,
          zIndex: z,
        }
      : {
          ...size,
          left: `max(8px, min(${placement.left}, calc(100% - ${width}px - 8px)))`,
          top: `max(8px, min(${placement.top}, calc(100% - ${height}px - 8px)))`,
          zIndex: z,
        };

  return (
    <section
      ref={ref}
      className="win raised outline-none"
      style={{ ...style, display: minimized ? "none" : undefined }}
      data-active={active}
      data-max={maximized}
      data-fit={fit || undefined}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
    >
      <header
        className="titlebar"
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button")) onToggleMax();
        }}
        onPointerDown={(e) => {
          if (maximized || (e.target as HTMLElement).closest("button")) return;
          if (window.matchMedia("(max-width: 767px)").matches) return;
          const el = ref.current!;
          const parent = el.offsetParent!.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          const s = scaleOf(el.offsetParent);
          drag.current = { dx: (e.clientX - r.left) / s, dy: (e.clientY - r.top) / s };
          e.currentTarget.setPointerCapture(e.pointerId);
          if (!pos) onMove({ x: (r.left - parent.left) / s, y: (r.top - parent.top) / s });
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const el = ref.current!;
          const area = el.offsetParent as HTMLElement;
          const parent = area.getBoundingClientRect();
          const s = scaleOf(area);
          // Keep at least part of the title bar on screen.
          const x = Math.min(Math.max((e.clientX - parent.left) / s - drag.current.dx, 80 - el.offsetWidth), area.offsetWidth - 80);
          const y = Math.min(Math.max((e.clientY - parent.top) / s - drag.current.dy, 0), area.offsetHeight - 24);
          onMove({ x, y });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        {icon && <Icon name={icon} size={16} />}
        <h2 id={titleId} className="min-w-0 flex-1 truncate text-[13px]">
          {title}
        </h2>
        <span className="flex shrink-0">
          <button type="button" className="btn tbtn" aria-label={`Minimize ${title}`} onClick={onMinimize}>
            <TitleGlyph kind="min" />
          </button>
          <button
            type="button"
            className="btn tbtn hidden md:inline-flex"
            aria-label={maximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={onToggleMax}
          >
            <TitleGlyph kind={maximized ? "restore" : "max"} />
          </button>
          <button type="button" className="btn tbtn ml-0.5" aria-label={`Close ${title}`} onClick={onClose}>
            <TitleGlyph kind="close" />
          </button>
        </span>
      </header>
      <div className="mt-[3px] min-h-0 flex-1">{children}</div>
    </section>
  );
}
