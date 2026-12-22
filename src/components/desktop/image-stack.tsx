import Image from "next/image";
import type { Img } from "@/content/site";

/** The right-hand column as a plain scroll of images, one under another. */
export function ImageStack({ images }: { images: Img[] }) {
  return (
    <div className="field scroll h-full space-y-1 p-1 max-md:overflow-visible max-md:overscroll-auto">
      {images
        .filter((img) => img.src)
        .map((img) => (
          <Image
            key={img.src}
            src={img.src!}
            alt={img.alt}
            width={1200}
            height={Math.round(1200 / (img.ratio ?? 1))}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="block h-auto w-full"
          />
        ))}
    </div>
  );
}
