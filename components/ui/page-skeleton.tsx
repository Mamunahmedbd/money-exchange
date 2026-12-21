export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-6">
      <div className="panel h-32" />
      <div className="panel h-36" />
      <div className="panel h-72" />
    </div>
  );
}
