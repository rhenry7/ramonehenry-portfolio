"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";

type Pos = { x: number; y: number };
export type IconPositions = Record<string, Pos>;

const STORAGE_KEY = "desktop-icon-positions";
const DRAG_THRESHOLD = 4; // px before a press becomes a drag

function load(): IconPositions | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as IconPositions) : null;
  } catch {
    return null;
  }
}

function save(p: IconPositions | null) {
  try {
    if (p) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode or blocked storage: positions just won't be remembered.
  }
}

/**
 * Drag desktop icons anywhere, like the old Windows desktop.
 *
 * Icons start in the normal arranged layout (`positions` is null). The first
 * drag pins every icon at its current spot, so moving one never shifts the
 * others; from then on each icon has its own position. `arrange()` puts them
 * back. Positions are remembered per browser.
 */
export function useIconDrag(area: RefObject<HTMLElement | null>, onDragStart: (id: string) => void) {
  const [positions, setPositions] = useState<IconPositions | null>(null);
  const drag = useRef<{ id: string; el: HTMLElement; startX: number; startY: number; dx: number; dy: number; moving: boolean } | null>(null);
  const justDragged = useRef(false);
  const latest = useRef(positions);
  useEffect(() => {
    latest.current = positions;
  }, [positions]);

  // Read saved positions after mount, so the server render and first client render match.
  useEffect(() => {
    const saved = load();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    if (saved) setPositions(saved);
  }, []);

  // Keep icons on screen when the window gets smaller.
  useEffect(() => {
    if (!positions) return;
    const fit = () => {
      const box = area.current?.getBoundingClientRect();
      if (!box) return;
      setPositions((p) => {
        if (!p) return p;
        let changed = false;
        const next: IconPositions = {};
        for (const [id, pos] of Object.entries(p)) {
          const x = Math.max(0, Math.min(pos.x, box.width - 100));
          const y = Math.max(0, Math.min(pos.y, box.height - 70));
          if (x !== pos.x || y !== pos.y) changed = true;
          next[id] = { x, y };
        }
        return changed ? next : p;
      });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [area, positions === null]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Where every icon is right now, read from the page. */
  const measure = useCallback((): IconPositions => {
    const root = area.current;
    const out: IconPositions = {};
    if (!root) return out;
    const box = root.getBoundingClientRect();
    root.querySelectorAll<HTMLElement>("[data-icon-id]").forEach((el) => {
      const r = el.getBoundingClientRect();
      out[el.dataset.iconId!] = { x: Math.round(r.left - box.left), y: Math.round(r.top - box.top) };
    });
    return out;
  }, [area]);

  const handlers = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const el = e.currentTarget;
      const d = { startX: e.clientX, startY: e.clientY, dx: 0, dy: 0, moving: false };
      drag.current = { id, el, ...d };

      // Follow the pointer across the whole page, so a fast drag never loses the icon.
      const move = (ev: globalThis.PointerEvent) => {
        const cur = drag.current;
        const box = area.current?.getBoundingClientRect();
        if (!cur || !box) return;
        if (!cur.moving) {
          if (Math.hypot(ev.clientX - cur.startX, ev.clientY - cur.startY) < DRAG_THRESHOLD) return;
          cur.moving = true;
          const r = el.getBoundingClientRect();
          cur.dx = cur.startX - r.left;
          cur.dy = cur.startY - r.top;
          onDragStart(id);
        }
        ev.preventDefault();
        const x = Math.round(Math.max(0, Math.min(ev.clientX - box.left - cur.dx, box.width - el.offsetWidth)));
        const y = Math.round(Math.max(0, Math.min(ev.clientY - box.top - cur.dy, box.height - el.offsetHeight)));
        const next = { ...(latest.current ?? measure()), [id]: { x, y } };
        latest.current = next;
        setPositions(next);
      };
      const end = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        const cur = drag.current;
        drag.current = null;
        if (cur?.moving) {
          // The click that follows a drag shouldn't open or follow the icon.
          justDragged.current = true;
          setTimeout(() => (justDragged.current = false), 0);
          save(latest.current);
        }
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    },
    onClickCapture: (e: MouseEvent) => {
      if (justDragged.current) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  });

  const arrange = useCallback(() => {
    setPositions(null);
    save(null);
  }, []);

  return { positions, handlers, arrange };
}
