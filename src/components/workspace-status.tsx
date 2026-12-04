"use client";

export function ModeBadge({ isLive }: { isLive: boolean }) {
  return isLive ? (
    <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200">
      Live Supabase
    </div>
  ) : (
    <div className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200">
      Demo data mode
    </div>
  );
}

export function WorkspaceAlert({
  loading,
  error,
  message,
}: {
  loading?: boolean;
  error?: string;
  message?: string;
}) {
  if (loading) {
    return (
      <p className="mb-6 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
        Loading workspace data...
      </p>
    );
  }

  if (error) {
    return (
      <p className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {error}
      </p>
    );
  }

  if (message) {
    return (
      <p className="mt-4 text-sm text-sky-200">
        {message}
      </p>
    );
  }

  return null;
}
