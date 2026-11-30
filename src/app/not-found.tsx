import Link from "next/link";
import { Icon, TitleGlyph } from "@/components/desktop/icons";

export default function NotFound() {
  return (
    <main id="main" className="flex h-dvh items-center justify-center bg-desktop p-4">
      <section className="raised w-full max-w-[420px] p-[3px]" role="alertdialog" aria-labelledby="nf-title">
        <header className="titlebar" style={{ background: "linear-gradient(90deg, var(--title), var(--title-2))" }}>
          <h1 id="nf-title" className="flex-1 text-[13px]">
            Error
          </h1>
          <Link href="/" className="btn tbtn" aria-label="Close">
            <TitleGlyph kind="close" />
          </Link>
        </header>
        <div className="flex gap-4 p-4">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden className="shrink-0">
            <circle cx="16" cy="16" r="14" fill="#d13b2e" stroke="#000" />
            <path stroke="#fff" strokeWidth="3.5" d="M11 11l10 10M21 11l-10 10" />
          </svg>
          <p className="doc">
            This page doesn&apos;t exist. It may have been moved, or the address was typed wrong.
          </p>
        </div>
        <p className="flex justify-center gap-2 pb-3">
          <Link href="/" className="btn">
            <Icon name="computer" size={16} />
            <span>Back to desktop</span>
          </Link>
        </p>
      </section>
    </main>
  );
}
