"use client";

import React from "react";
import {
  AlertTriangle,
  Database,
  Globe,
  RefreshCw,
  Shield,
  Swords,
  Trophy,
} from "lucide-react";
import {
  formatFameCompact,
  formatFameFull,
  formatRatio,
  formatRelativeTime,
} from "@/lib/format";
import type { NormalizedPlayerProfile } from "@/lib/types";

interface ProfileHeaderProps {
  profile: NormalizedPlayerProfile;
  refreshing: boolean;
  onRefresh: () => void;
}

const SERVER_LABELS = {
  americas: "Americas (West)",
  europe: "Europe (Amsterdam)",
  asia: "Asia (Singapore)",
};

export function ProfileHeader({
  profile,
  refreshing,
  onRefresh,
}: ProfileHeaderProps) {
  const ratioTier =
    profile.kdFameRatio >= 2
      ? {
          label: "Letal",
          text: "text-amber-400",
          border: "border-amber-500/40 bg-amber-500/10",
        }
      : profile.kdFameRatio >= 1
      ? {
          label: "Positivo",
          text: "text-emerald-400",
          border: "border-emerald-500/40 bg-emerald-500/10",
        }
      : {
          label: "Negativo",
          text: "text-rose-400",
          border: "border-rose-500/40 bg-rose-500/10",
        };

  return (
    <section className="space-y-3">
      {profile.warning && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>{profile.warning}</p>
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-slate-950 p-6 shadow-[0_16px_50px_rgba(0,0,0,0.45)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/70 to-transparent" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-500/5 blur-3xl" />

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* Left: Identity */}
          <div className="flex items-start gap-4 sm:items-center">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-500/45 bg-gradient-to-br from-amber-500/20 via-slate-900 to-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.18)] sm:h-20 sm:w-20">
              <span className="font-mono text-2xl font-black tracking-tight text-amber-400 sm:text-3xl">
                {profile.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="absolute -bottom-1.5 -right-1.5 rounded-md border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-400">
                {profile.server.slice(0, 2)}
              </span>
            </div>

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="truncate text-2xl font-black tracking-tight text-slate-50 sm:text-3xl">
                  {profile.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                  <Globe className="h-3 w-3 text-amber-400" />
                  {SERVER_LABELS[profile.server]}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1 font-semibold text-slate-200">
                  <Shield className="h-3.5 w-3.5 text-amber-400" />
                  <span>{profile.guildName || "Sem Guilda Atual"}</span>
                </span>

                {(profile.allianceName || profile.allianceTag) && (
                  <span className="inline-flex items-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                    [{profile.allianceTag || profile.allianceName}]
                    {profile.allianceTag &&
                    profile.allianceName &&
                    profile.allianceTag !== profile.allianceName
                      ? ` ${profile.allianceName}`
                      : ""}
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[10px] font-bold uppercase ${
                    profile.stale
                      ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                      : profile.cached
                      ? "border-sky-500/30 bg-sky-500/10 text-sky-300"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      profile.stale
                        ? "bg-amber-400"
                        : profile.cached
                        ? "bg-sky-400"
                        : "bg-emerald-400"
                    }`}
                  />
                  {profile.stale
                    ? "Cache Local"
                    : profile.cached
                    ? "Cache Ativo"
                    : "Ao Vivo"}
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Database className="h-3 w-3 text-slate-500" />
                  <span>
                    {profile.snapshotCount ?? 1}{" "}
                    {(profile.snapshotCount ?? 1) === 1
                      ? "snapshot"
                      : "snapshots"}{" "}
                    • {formatRelativeTime(profile.fetchedAt)}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: K/D Ratio + Total Fame + Refresh */}
          <div className="flex flex-wrap items-stretch gap-3">
            <div
              title={`Kill Fame (${formatFameFull(
                profile.killFame
              )}) / Death Fame (${formatFameFull(profile.deathFame)})`}
              className={`flex min-w-[140px] flex-col justify-center rounded-xl border px-4 py-3 ${ratioTier.border}`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Swords className="h-3 w-3 text-rose-400" />
                  K/D Fame Ratio
                </span>
                <span className={`font-semibold ${ratioTier.text}`}>
                  {ratioTier.label}
                </span>
              </div>
              <div
                className={`mt-1 font-mono text-2xl font-black tabular-nums ${ratioTier.text}`}
              >
                {formatRatio(profile.kdFameRatio)}
              </div>
            </div>

            <div
              title={`Fama Total: ${formatFameFull(profile.totalFame)}`}
              className="flex min-w-[140px] flex-col justify-center rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3"
            >
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Trophy className="h-3 w-3 text-amber-400" />
                <span>Total Fame</span>
              </div>
              <div className="mt-1 font-mono text-2xl font-black text-amber-400 tabular-nums">
                {formatFameCompact(profile.totalFame)}
              </div>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Atualizando..." : "Novo Snapshot"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
