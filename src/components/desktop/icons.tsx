/**
 * Pixel-style icons drawn for this site (32×32 grid, crisp edges).
 * Each one is decorative: the label next to it carries the meaning.
 */
import type { SVGProps } from "react";

export type IconName =
  | "folder"
  | "folder-open"
  | "computer"
  | "resume"
  | "globe"
  | "paint"
  | "recycle"
  | "app"
  | "joystick"
  | "terminal"
  | "logo";

type Props = { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">;

/** Icons drawn as images instead of SVG paths. */
const imageIcons: Partial<Record<IconName, string>> = {
  recycle: "/icons/recycle-bin.png",
};

export function Icon({ name, size = 32, ...rest }: Props) {
  const src = imageIcons[name];
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tiny pixel icon, no optimisation needed
      <img
        src={src}
        alt=""
        aria-hidden
        width={size}
        height={size}
        draggable={false}
        className={rest.className}
        style={{ width: `var(--icon-size, ${size}px)`, height: `var(--icon-size, ${size}px)`, objectFit: "contain", imageRendering: "pixelated" }}
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      aria-hidden
      focusable="false"
      {...rest}
      style={{ width: `var(--icon-size, ${size}px)`, height: `var(--icon-size, ${size}px)`, ...rest.style }}
    >
      {paths[name]}
    </svg>
  );
}

const folderBack = (
  <>
    <path fill="#000" d="M2 6h11v1h1v1h1v1h15v20H2z" />
    <path fill="#c7a020" d="M3 7h9v1h1v1h1v1h15v18H3z" />
  </>
);

const paths: Partial<Record<IconName, React.ReactNode>> = {
  folder: (
    <>
      {folderBack}
      <path fill="#000" d="M2 12h28v17H2z" />
      <path fill="#ffe36b" d="M3 13h26v15H3z" />
      <path fill="#fff6c4" d="M3 13h26v1H3zM3 13h1v15H3z" />
      <path fill="#c7a020" d="M3 27h26v1H3z" />
    </>
  ),
  "folder-open": (
    <>
      {folderBack}
      <path fill="#fff" d="M6 10h20v8H6z" />
      <path fill="#000" d="M5 14h27l-4 15H2z" />
      <path fill="#ffe36b" d="M6 15h25l-4 13H3z" />
      <path fill="#fff6c4" d="M6 15h25v1H6z" />
    </>
  ),
  joystick: (
    <>
      {/* ball */}
      <path fill="#000" d="M11 2h6v1h1v1h1v5h-1v1h-1v1h-6v-1h-1V9H9V4h1V3h1z" />
      <path fill="#d13b2e" d="M11 3h6v1h1v5h-1v1h-6V9h-1V4h1z" />
      <path fill="#ff9b8f" d="M12 4h2v1h-2zM11 5h1v2h-1z" />
      <path fill="#8b1a12" d="M17 6h1v3h-1zM12 9h5v1h-5z" />
      {/* stick */}
      <path fill="#000" d="M12 11h4v7h-4z" />
      <path fill="#808080" d="M13 11h2v7h-2z" />
      <path fill="#dfdfdf" d="M13 11h1v7h-1z" />
      {/* base: light top, dark front */}
      <path fill="#000" d="M4 16h24v1h1v11h-1v1H4v-1H3V17h1z" />
      <path fill="#c0c0c0" d="M4 17h24v6H4z" />
      <path fill="#fff" d="M4 17h24v1H4zM4 17h1v6H4z" />
      <path fill="#404040" d="M4 23h24v1H4z" />
      <path fill="#808080" d="M4 24h24v4H4z" />
      {/* collar around the stick */}
      <path fill="#000" d="M9 17h10v4H9z" />
      <path fill="#606060" d="M10 18h8v2h-8z" />
      <path fill="#404040" d="M12 18h4v1h-4z" />
      {/* fire button */}
      <path fill="#000" d="M21 18h5v4h-5z" />
      <path fill="#d13b2e" d="M22 19h3v2h-3z" />
      <path fill="#ff9b8f" d="M22 19h1v1h-1z" />
      {/* power light */}
      <path fill="#2f9e44" d="M6 25h2v2H6z" />
    </>
  ),
  computer: (
    <>
      <path fill="#000" d="M4 3h24v19H4z" />
      <path fill="#d8d4c8" d="M5 4h22v17H5z" />
      <path fill="#000" d="M7 6h18v13H7z" />
      <path fill="#008080" d="M8 7h16v11H8z" />
      <path fill="#fff" d="M9 8h6v1H9zM9 10h9v1H9zM9 12h4v1H9z" />
      <path fill="#000" d="M10 22h12v3H10zM3 25h26v5H3z" />
      <path fill="#d8d4c8" d="M4 26h24v3H4z" />
      <path fill="#2f9e44" d="M24 27h2v1h-2z" />
    </>
  ),
  resume: (
    <>
      <path fill="#000" d="M6 2h14l6 6v22H6z" />
      <path fill="#fff" d="M7 3h12v6h6v20H7z" />
      <path fill="#c0c0c0" d="M20 4l4 4h-4z" />
      <path fill="#c0392b" d="M7 21h18v6H7z" />
      <path fill="#fff" d="M9 23h2v2H9zM13 23h2v2h-2zM17 23h3v2h-3z" />
      <path fill="#808080" d="M9 7h6v6H9z" />
      <path fill="#000080" d="M17 11h6v1h-6zM9 15h14v1H9zM9 18h12v1H9z" />
    </>
  ),
  globe: (
    <>
      <path fill="#000" d="M11 2h10v2h4v2h2v4h2v12h-2v4h-2v2h-4v2H11v-2H7v-2H5v-4H3V10h2V6h2V4h4z" />
      <path fill="#2b6fd8" d="M11 3h10v2h4v2h2v4h1v10h-1v4h-2v2h-4v2H11v-2H7v-2H5v-4H4V11h1V7h2V5h4z" />
      <path fill="#2f9e44" d="M9 7h6v3h-2v3H9v4H6v-6h1V9h2zM18 12h6v4h2v5h-3v3h-4v-5h-2v-3h1zM12 21h3v4h-3z" />
      <path fill="#9fd0ff" d="M11 4h4v1h-4zM7 7h2v1H7z" />
    </>
  ),
  paint: (
    <>
      {/* canvas */}
      <path fill="#000" d="M3 3h20v20H3z" />
      <path fill="#fff" d="M4 4h18v18H4z" />
      <path fill="#d13b2e" d="M6 6h5v5H6z" />
      <path fill="#2b6fd8" d="M12 12h6v5h-6z" />
      <path fill="#ffe36b" d="M7 15h4v4H7z" />
      {/* brush */}
      <path fill="#000" d="M18 15h3v-2h2v-2h2V9h2V7h2v3h-1v2h-2v2h-2v2h-2v2h-1v1h-3z" />
      <path fill="#c7a020" d="M21 14h2v-2h2v-2h2V8h1v2h-1v2h-2v2h-2v2h-2z" />
      <path fill="#000" d="M15 18h4v4h-1v2h-2v1h-3v-1h-1v-3h1v-2h2z" />
      <path fill="#2f9e44" d="M16 19h2v2h-1v2h-2v-2h1z" />
      {/* palette swatches */}
      <path fill="#000" d="M3 25h26v5H3z" />
      <path fill="#c0c0c0" d="M4 26h24v3H4z" />
      <path fill="#d13b2e" d="M5 27h3v1H5z" />
      <path fill="#ffe36b" d="M10 27h3v1h-3z" />
      <path fill="#2f9e44" d="M15 27h3v1h-3z" />
      <path fill="#2b6fd8" d="M20 27h3v1h-3z" />
      <path fill="#000" d="M25 27h2v1h-2z" />
    </>
  ),
  terminal: (
    <>
      <path fill="#000" d="M2 4h28v24H2z" />
      <path fill="#c0c0c0" d="M3 5h26v4H3z" />
      <path fill="#000080" d="M4 6h22v2H4z" />
      <path fill="#fff" d="M27 6h1v2h-1z" />
      <path fill="#000" d="M3 9h26v18H3z" />
      {/* "C:\>" prompt and cursor */}
      <path fill="#c0c0c0" d="M5 12h3v1H5zM5 13h1v3H5zM5 16h3v1H5zM9 13h1v1H9zM9 15h1v1H9zM11 12h1v1h1v2h1v2h-1v-2h-1v-2h-1zM15 12h1v1h1v1h1v1h-1v1h-1v1h-1v-1h1v-1h1v-1h-1v-1h-1z" />
      <path fill="#c0c0c0" d="M19 16h4v1h-4z" />
      <path fill="#808080" d="M5 20h10v1H5zM5 23h7v1H5z" />
    </>
  ),
  app: (
    <>
      <path fill="#000" d="M2 5h28v23H2z" />
      <path fill="#c0c0c0" d="M3 6h26v21H3z" />
      <path fill="#000080" d="M4 7h24v3H4z" />
      <path fill="#fff" d="M25 8h2v1h-2z" />
      <path fill="#fff" d="M5 12h22v13H5z" />
      <path fill="#d13b2e" d="M7 14h5v5H7z" />
      <path fill="#2f9e44" d="M14 17h5v6h-5z" />
      <path fill="#2b6fd8" d="M21 14h4v4h-4z" />
      <path fill="#ffe36b" d="M21 20h4v3h-4z" />
    </>
  ),
  logo: (
    <>
      <path fill="#000" d="M3 3h12v12H3zM17 3h12v12H17zM3 17h12v12H3zM17 17h12v12H17z" />
      <path fill="#ffe36b" d="M4 4h10v10H4z" />
      <path fill="#2f9e44" d="M18 4h10v10H18z" />
      <path fill="#2b6fd8" d="M4 18h10v10H4z" />
      <path fill="#d13b2e" d="M18 18h10v10H18z" />
      <path fill="#000" d="M7 7h4v4H7zM21 21h4v4h-4z" />
    </>
  ),
};

/** Tiny glyphs for the title-bar buttons. */
export function TitleGlyph({ kind }: { kind: "min" | "max" | "restore" | "close" }) {
  const d = {
    min: "M1 6h6v2H1z",
    max: "M0 0h9v9H0zM1 2h7v6H1z",
    restore: "M2 0h7v6H7v-4H2zM0 3h7v6H0zM1 5h5v3H1z",
    close: "M0 1h2v1H0zM6 1h2v1H6zM1 2h2v1H1zM5 2h2v1H5zM2 3h4v1H2zM3 4h2v1H3zM2 5h4v1H2zM1 6h2v1H1zM5 6h2v1H5zM0 7h2v1H0zM6 7h2v1H6z",
  }[kind];
  return (
    <svg width="9" height="9" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden focusable="false">
      <path fill="#000" fillRule="evenodd" d={d} />
    </svg>
  );
}
