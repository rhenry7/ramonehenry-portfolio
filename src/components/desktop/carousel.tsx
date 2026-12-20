"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Img } from "@/content/site";

/**
 * Image viewer for the right-hand column of a project window: one image at a
 * time, shown whole (not cropped), with ◀ ▶ buttons, arrow keys and swipe.
 * Images without a `src` show a labeled placeholder; an item with `video` plays it.
 */
export function Carousel({
  images,
  title,
  sizes = "(min-width: 768px) 50vw, 100vw",
  quality,
  fillHeight = false,
}: {
  images: Img[];
  title: string;
  /** How wide the carousel shows on screen, so the right image size is fetched. */
  sizes?: string;
  /** Compression quality; must be listed in `images.qualities` in next.config.ts. */
  quality?: number;
  /** On phones, fill the window instead of keeping a 4:3 frame. For windows with nothing below the images. */
  fillHeight?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const count = images.length;
  const current = images[Math.min(index, count - 1)];
  const many = count > 1;

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  if (!current) return null;

  return (
    <div
      className="flex h-full min-h-0 flex-col gap-2"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${title} images`}
    >
      <div
        className={`sunken relative p-[2px] bg-white outline-none md:min-h-[220px] md:flex-1 ${fillHeight ? "min-h-0 flex-1" : "aspect-[4/3] md:aspect-auto"}`}
        tabIndex={many ? 0 : -1}
        aria-label={many ? `Image ${index + 1} of ${count}: ${current.alt}. Use the arrow keys to change image.` : current.alt}
        onKeyDown={(e) => {
          if (!many) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(-1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            go(1);
          }
        }}
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current == null || !many) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="relative h-full w-full overflow-hidden">
          {current.video ? (
            <video
              key={current.video}
              src={current.video}
              poster={current.src}
              aria-label={current.alt}
              controls
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : current.src ? (
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              fill
              sizes={sizes}
              quality={quality}
              className="object-contain"
              draggable={false}
            />
          ) : (
            <div role="img" aria-label={`${current.alt} (image coming soon)`} className="hatch absolute inset-0 flex items-center justify-center p-4">
              <span className="raised px-3 py-2 text-center">{current.label}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button type="button" className="btn min-w-[40px] px-2" onClick={() => go(-1)} disabled={!many} aria-label="Previous image">
          <Arrow dir="left" />
        </button>
        <p className="status flex-1 truncate px-2 py-1" aria-live="polite">
          {current.label}
          <span className="float-right tabular-nums">
            {index + 1} / {count}
          </span>
        </p>
        <button type="button" className="btn min-w-[40px] px-2" onClick={() => go(1)} disabled={!many} aria-label="Next image">
          <Arrow dir="right" />
        </button>
      </div>
    </div>
  );
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="8" height="12" viewBox="0 0 4 7" shapeRendering="crispEdges" aria-hidden focusable="false">
      <path fill="currentColor" d={dir === "left" ? "M3 0h1v7H3V6H2V5H1V4H0V3h1V2h1V1h1z" : "M0 0h1v1h1v1h1v1h1v1H3v1H2v1H1v1H0z"} />
    </svg>
  );
}
