export default function Loading() {
  return (
    <div className="wrap py-16" role="status">
      <p className="text-display-sm">Finding free times</p>
      <div aria-hidden className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <span key={i} className="aspect-[4/5] rounded-panel bg-muted motion-safe:animate-pulse" />)}
      </div>
    </div>
  );
}
