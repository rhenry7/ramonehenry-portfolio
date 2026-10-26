export function SectionLabel({ index, children, id }: { index: string; children: React.ReactNode; id?: string }) {
  return (
    <div className="mb-10 flex items-baseline gap-4 border-t border-ink pt-4">
      <span className="font-mono text-xs text-accent">{index}</span>
      <h2 id={id} className="font-mono text-xs uppercase tracking-[0.2em]">
        {children}
      </h2>
    </div>
  );
}
