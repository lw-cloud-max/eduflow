export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading workspace">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200 motion-reduce:animate-none" />
      <div className="h-4 w-72 max-w-full animate-pulse rounded bg-gray-200 motion-reduce:animate-none" />
      <div className="panel h-80 animate-pulse motion-reduce:animate-none" />
      <span className="sr-only">Loading your workspace…</span>
    </div>
  );
}
