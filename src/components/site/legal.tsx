/** A page of rules: the short version first, then each part under its own heading. */
export function Legal({ title, lead, short, sections }: { title: string; lead: string; short?: string[]; sections: [string, React.ReactNode][] }) {
  return (
    <div className="wrap grid max-w-[860px] gap-10 pt-16 pb-24">
      <header>
        <h1 className="text-display-md">{title}</h1>
        <p className="mt-4 max-w-[52ch] text-lead text-muted-foreground">{lead}</p>
      </header>
      {short && (
        <section className="rounded-panel bg-secondary p-6 text-secondary-foreground sm:p-8">
          <h2 className="text-heading-md">In short</h2>
          <ul className="mt-4 grid gap-2.5 text-lead">{short.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>
      )}
      {sections.map(([heading, body]) => (
        <section key={heading} className="max-w-[64ch]">
          <h2 className="text-heading-lg">{heading}</h2>
          <div className="mt-3 grid gap-3.5 text-lead text-muted-foreground">{body}</div>
        </section>
      ))}
    </div>
  );
}
