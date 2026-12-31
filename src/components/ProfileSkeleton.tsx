import React from "react";

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 animate-pulse rounded-2xl bg-slate-800" />
            <div className="space-y-2.5">
              <div className="h-7 w-52 animate-pulse rounded-lg bg-slate-800" />
              <div className="flex gap-2">
                <div className="h-6 w-32 animate-pulse rounded-lg bg-slate-800/80" />
                <div className="h-6 w-20 animate-pulse rounded-lg bg-slate-800/80" />
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="h-20 w-36 animate-pulse rounded-xl bg-slate-800/80" />
            <div className="h-20 w-36 animate-pulse rounded-xl bg-slate-800/80" />
          </div>
        </div>
      </div>

      {/* KPI row skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-slate-800/80 bg-slate-900/70"
          />
        ))}
      </div>

      {/* Two panels skeleton */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/70" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/70" />
      </div>

      {/* Weapons & Feed skeleton */}
      <div className="h-64 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/70" />
    </div>
  );
}
