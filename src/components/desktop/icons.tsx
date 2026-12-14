/**
 * Flat, outlined icons in the site's hand-drawn retro style (32×32 grid,
 * thick dark outlines, warm fills). Each one is decorative: the label next to
 * it carries the meaning.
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
  | "terminal"
  | "logo";

type Props = { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">;

const INK = "#1e0e0a";
const FACE = "#f2cbaa";
const ORANGE = "#f07800";
const YELLOW = "#fdba21";
const YELLOW_BACK = "#e9a20f";
const TEAL = "#2fb4c3";
const PURPLE = "#7d6fc2";
const RED = "#e8461e";

/** Outline shared by every shape. */
const o = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** Thin detail lines. */
const line = (d: string, color = INK, width = 1.3) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
);

export function Icon({ name, size = 32, ...rest }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden focusable="false" {...rest}>
      {paths[name]}
    </svg>
  );
}

const folderBack = (
  <path {...o} fill={YELLOW_BACK} d="M3.5 7.5A1.5 1.5 0 0 1 5 6h7l2.5 2.5H27A1.5 1.5 0 0 1 28.5 10v15h-25z" />
);

/** A small window: outlined body with an orange title bar. */
const windowFrame = (body: string) => (
  <>
    <rect {...o} x="2.5" y="5" width="27" height="22" rx="2.5" fill={body} />
    <path {...o} fill={ORANGE} d="M2.5 7.5A2.5 2.5 0 0 1 5 5h22a2.5 2.5 0 0 1 2.5 2.5V10h-27z" />
  </>
);

const paths: Record<IconName, React.ReactNode> = {
  folder: (
    <>
      {folderBack}
      <path {...o} fill="#fff" d="M6 10.5h20v6H6z" />
      <path {...o} fill={YELLOW} d="M3.5 13h25v13a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 26z" />
      {line("M6.5 24.5h5M13.5 24.5h1.5", INK, 1)}
    </>
  ),
  "folder-open": (
    <>
      {folderBack}
      <path {...o} fill="#fff" d="M8 6.5l13 2.5-1.5 7.5-13-2.5z" />
      <path {...o} fill={YELLOW} d="M7 13.5h22.5l-3.6 14H3z" />
      {line("M6.5 25h5", INK, 1)}
    </>
  ),
  computer: (
    <>
      <rect {...o} x="3" y="4" width="26" height="18" rx="2.5" fill={FACE} />
      <rect {...o} x="6" y="7" width="20" height="12" rx="1" fill={TEAL} />
      {line("M8.5 9.5h5M8.5 12h3", "#fff", 1.4)}
      <path {...o} fill={FACE} d="M13 22h6v3h-6z" />
      <rect {...o} x="8" y="25" width="16" height="3.5" rx="1.5" fill={FACE} />
    </>
  ),
  resume: (
    <>
      <path {...o} fill="#fff" d="M7 3.5h12l6 6v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-23a1 1 0 0 1 1-1z" />
      <path {...o} fill={FACE} d="M19 3.5v6h6" />
      <rect {...o} x="9" y="12" width="6" height="6" rx="1" fill={ORANGE} />
      {line("M17.5 13h4.5M17.5 16h3.5M9 21.5h13M9 24.5h10")}
    </>
  ),
  globe: (
    <>
      <circle {...o} cx="16" cy="16" r="12.5" fill={TEAL} />
      <ellipse {...o} cx="16" cy="16" rx="5.5" ry="12.5" fill="none" />
      {line("M3.5 16h25M6 9.5h20M6 22.5h20M16 3.5v25", INK, 1.2)}
    </>
  ),
  paint: (
    <>
      <path
        {...o}
        fill={FACE}
        d="M16 4C8.5 4 3.5 9.5 3.5 16c0 6.5 5 12 11.5 12 2 0 3-1.2 3-2.6 0-1.6-1.3-2.2-1.3-3.6 0-1.5 1.2-2.3 2.8-2.3H23c3.2 0 5.5-2.4 5.5-5.5C28.5 8.5 23 4 16 4z"
      />
      <circle {...o} strokeWidth={1.2} cx="9.5" cy="16.5" r="2.2" fill={YELLOW} />
      <circle {...o} strokeWidth={1.2} cx="11" cy="10.5" r="2" fill={RED} />
      <circle {...o} strokeWidth={1.2} cx="17" cy="8.5" r="2" fill={TEAL} />
      <path {...o} fill={ORANGE} d="M27 2.5l2.2 2.2-7.7 9-2-2z" />
      <path {...o} fill={TEAL} d="M19.5 11.7l2 2c-.5 2.2-2.5 3.3-4.8 3.3 0-2.2 1-4.2 2.8-5.3z" />
    </>
  ),
  recycle: (
    <>
      {line("M13 6V4.5h6V6", INK, 1.6)}
      <rect {...o} x="5" y="6" width="22" height="3.5" rx="1.5" fill={FACE} />
      <path {...o} fill={TEAL} d="M7.5 9.5h17l-1.8 17.4a1.5 1.5 0 0 1-1.5 1.4H10.8a1.5 1.5 0 0 1-1.5-1.4z" />
      {line("M12.5 13.5v10.5M16 13.5v10.5M19.5 13.5v10.5")}
    </>
  ),
  app: (
    <>
      {windowFrame(FACE)}
      <rect {...o} strokeWidth={1.2} x="6" y="13" width="8" height="10.5" rx="1" fill={PURPLE} />
      <rect {...o} strokeWidth={1.2} x="16.5" y="13" width="9.5" height="4" rx="1" fill={TEAL} />
      <rect {...o} strokeWidth={1.2} x="16.5" y="19.5" width="9.5" height="4" rx="1" fill={YELLOW} />
    </>
  ),
  terminal: (
    <>
      {windowFrame(INK)}
      {line("M7 15l3 2.5L7 20", YELLOW, 1.8)}
      {line("M12.5 21.5h6", "#fff", 1.8)}
    </>
  ),
  logo: (
    <>
      <rect {...o} x="3" y="3" width="12" height="12" rx="2.5" fill={ORANGE} />
      <rect {...o} x="17" y="3" width="12" height="12" rx="2.5" fill={TEAL} />
      <rect {...o} x="3" y="17" width="12" height="12" rx="2.5" fill={YELLOW} />
      <rect {...o} x="17" y="17" width="12" height="12" rx="2.5" fill={PURPLE} />
    </>
  ),
};

/** Bold glyphs for the title-bar buttons, drawn straight onto the bar. */
export function TitleGlyph({ kind }: { kind: "min" | "max" | "restore" | "close" }) {
  const glyph = {
    min: <path d="M2 10.5h8" />,
    max: <rect x="2" y="2" width="8" height="8" />,
    restore: (
      <>
        <path d="M4.5 2h5.5v5.5" />
        <rect x="2" y="4.5" width="5.5" height="5.5" />
      </>
    ),
    close: <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />,
  }[kind];
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden focusable="false">
      <g fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="square">
        {glyph}
      </g>
    </svg>
  );
}
