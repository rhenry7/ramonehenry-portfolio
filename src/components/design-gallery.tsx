"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { Img } from "@/content/site";

/**
 * The design-background slider. Arrows, keyboard, and swipe all move through
 * the same index. The box reshapes to each slide's own aspect ratio — like a
 * lightbox "fit" view, not a cropped tile — so every piece shows in full,
 * only clamped by a max height. Each slide's own `label` drives the counter chip.
 */
export function DesignGallery({
  images,
  sizes = "(min-width: 768px) 66vw, 100vw",
  className = "",
}: {
  images: Img[];
  sizes?: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const pointerX = useRef<number | null>(null);
  const current = images[index];
  const ratio = current.ratio ?? 1;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + images.length) % images.length);
    },
    [images.length],
  );

  return (
    <div
      className={`group relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-sm border border-line bg-paper-2 ${className}`}
      style={{ aspectRatio: ratio, maxHeight: "78vh" }}
      role="group"
      aria-roledescription="carousel"
      aria-label={`Design background — image ${index + 1} of ${images.length}: ${current.alt}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        }
      }}
      onPointerDown={(e) => {
        pointerX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (pointerX.current == null) return;
        const dx = e.clientX - pointerX.current;
        pointerX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      {current.src && (
        <Image key={current.src} src={current.src} alt={current.alt} fill sizes={sizes} priority className="object-contain" draggable={false} />
      )}

      <button
        type="button"
        aria-label="Previous image"
        onClick={() => go(-1)}
        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-paper/90 text-base text-ink transition-opacity hover:opacity-100 focus-visible:opacity-100 sm:left-4"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => go(1)}
        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-paper/90 text-base text-ink transition-opacity hover:opacity-100 focus-visible:opacity-100 sm:right-4"
      >
        ›
      </button>

      <span className="pointer-events-none absolute bottom-3 left-3 rounded-sm bg-paper/90 px-2.5 py-1.5 font-mono text-xs uppercase tracking-wider text-muted sm:bottom-4 sm:left-4">
        {current.label} · {String(index + 1).padStart(2, "0")}/{String(images.length).padStart(2, "0")}
      </span>
    </div>
  );
}
