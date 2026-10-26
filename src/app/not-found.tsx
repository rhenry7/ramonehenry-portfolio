import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-32 sm:px-8">
      <p className="font-mono text-xs text-accent">404</p>
      <h1 className="mt-3 font-serif text-5xl tracking-tight sm:text-6xl">This page doesn&apos;t exist.</h1>
      <Link href="/" className="link mt-8 inline-block">
        ← Back home
      </Link>
    </section>
  );
}
