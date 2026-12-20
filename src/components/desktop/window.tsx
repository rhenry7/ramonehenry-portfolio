"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Icon, TitleGlyph, type IconName } from "./icons";

export type Placement = { left: string; top: string } | "center";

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
}: {
  id: string;
  title: string;
  icon: IconName;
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
}) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const titleId = `win-title-${id.replace(/[^a-z0-9-]/gi, "-")}`;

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
          drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
          e.currentTarget.setPointerCapture(e.pointerId);
          if (!pos) onMove({ x: r.left - parent.left, y: r.top - parent.top });
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const el = ref.current!;
          const parent = el.offsetParent!.getBoundingClientRect();
          // Keep at least part of the title bar on screen.
          const x = Math.min(Math.max(e.clientX - parent.left - drag.current.dx, 80 - el.offsetWidth), parent.width - 80);
          const y = Math.min(Math.max(e.clientY - parent.top - drag.current.dy, 0), parent.height - 24);
          onMove({ x, y });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <Icon name={icon} size={16} />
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
