import React from "react";

export default function Loading() {
  return (
    <main className="mx-auto max-w-[1180px] space-y-6 px-4 py-10 sm:px-5" aria-busy="true">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-[var(--soft)]" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-[var(--soft)]" />
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="app-card h-52 animate-pulse bg-[var(--soft)]" />
        ))}
      </div>
    </main>
  );
}
