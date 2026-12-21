"use client";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="panel p-8 text-center">
      <h2 className="text-lg font-bold">Something went wrong</h2>
      <p className="mt-2 text-sm text-muted">Check that MongoDB is running, then try again.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-4">
        Try again
      </button>
    </div>
  );
}
