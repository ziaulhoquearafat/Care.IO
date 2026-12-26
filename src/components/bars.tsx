/** Plain columns with their numbers written on them, so nothing rests on height or colour alone. */
export function Bars({ label, items }: { label: string; items: { key: string; top: string; under: string; value: number; now?: boolean }[] }) {
  const most = Math.max(1, ...items.map((i) => i.value));
  return (
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
      <ul className="flex h-48 items-stretch gap-2">
        {items.map((i) => (
          <li key={i.key} className="flex min-w-11 flex-1 flex-col items-center justify-end gap-1 text-small">
            <span className="font-medium whitespace-nowrap">{i.top}</span>
            <span aria-hidden className={`w-full rounded-t-control ${i.now ? "bg-primary" : "bg-secondary"}`} style={{ height: `${(i.value / most) * 65}%` }} />
            <span className="whitespace-nowrap text-muted-foreground">{i.under}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="tracking-[0.1em] text-link" role="img" aria-label={`${n} out of 5 stars`}>
      {"★★★★★".slice(0, n)}
      <span className="text-muted-foreground">{"☆☆☆☆☆".slice(n)}</span>
    </span>
  );
}
