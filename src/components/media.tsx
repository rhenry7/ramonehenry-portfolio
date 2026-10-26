import Image from "next/image";
import type { Img } from "@/content/site";

/**
 * Renders the real image when `img.src` is set, otherwise a labeled placeholder
 * of the same shape — so swapping in a real image never shifts the layout.
 */
export function Media({
  img,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  className = "",
}: {
  img: Img;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const ratio = img.ratio ?? 16 / 10;

  return (
    <div
      className={`relative overflow-hidden rounded-sm border border-line ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {img.src ? (
        <Image src={img.src} alt={img.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div role="img" aria-label={`${img.alt} (image coming soon)`} className="hatch absolute inset-0 flex items-end p-4">
          <span className="rounded-sm bg-paper/90 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
            {img.label}
          </span>
        </div>
      )}
    </div>
  );
}
