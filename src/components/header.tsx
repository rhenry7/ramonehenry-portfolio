import Link from "next/link";
import { profile } from "@/content/site";

const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#design", label: "Design" },
  { href: "/#contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="font-serif text-2xl leading-none tracking-tight">
          {profile.name}
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-4 text-sm sm:gap-7">
            {nav.map((item) => (
              <li key={item.href} className={item.label === "Design" || item.label === "Experience" ? "hidden sm:block" : ""}>
                <Link href={item.href} className="link text-muted hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={profile.resume}
                className="rounded-full border border-ink px-3.5 py-1.5 text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Résumé
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
