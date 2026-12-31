"use client";

import React from "react";
import {
  Activity,
  Database,
  History,
  Shield,
  Swords,
  TrendingUp,
} from "lucide-react";
import {
  formatDateTime,
  formatFameCompact,
  formatRelativeTime,
} from "@/lib/format";
import type {
  GuildTimelineEntry,
  KillboardGuildSighting,
  SerializedSnapshot,
} from "@/lib/types";

interface GuildHistoryTimelineProps {
  snapshots: SerializedSnapshot[];
  guildTimeline: GuildTimelineEntry[];
  killboardGuilds: KillboardGuildSighting[];
  loading: boolean;
}

function FameEvolutionChart({
  snapshots,
}: {
  snapshots: SerializedSnapshot[];
}) {
  if (snapshots.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/60 px-4 py-6 text-center">
        <TrendingUp className="h-6 w-6 text-amber-500/60" />
        <p className="mt-2 text-xs font-semibold text-slate-300">
          {snapshots.length === 1
            ? "1º Snapshot registrado no SQLite!"
            : "Aguardando primeiro snapshot..."}
        </p>
        <p className="mt-1 max-w-sm text-[11px] text-slate-500">
          O gráfico de evolução de fama aparecerá automaticamente a partir da
          2ª consulta ou ao clicar em &ldquo;Novo Snapshot&rdquo;.
        </p>
      </div>
    );
  }

  const width = 520;
  const height = 140;
  const padX = 16;
  const padY = 18;

  const values = snapshots.map((s) => s.totalFame);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(maxVal - minVal, 1);

  const points = snapshots.map((s, idx) => {
    const x =
      padX +
      (idx / Math.max(snapshots.length - 1, 1)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((s.totalFame - minVal) / span) * (height - padY * 2);
    return { x, y, snap: s };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(
    1
  )} ${(height - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(
    height - padY
  ).toFixed(1)} Z`;

  const delta = values[values.length - 1] - values[0];

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-4">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
          <Activity className="h-3.5 w-3.5 text-amber-400" />
          Evolução de Fama Total ({snapshots.length} snapshots)
        </span>
        <span
          className={`font-mono font-bold tabular-nums ${
            delta >= 0 ? "text-emerald-400" : "text-rose-400"
          }`}
        >
          {delta >= 0 ? "+" : ""}
          {formatFameCompact(delta)} Fame
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-36 w-full overflow-visible"
        role="img"
        aria-label="Gráfico de evolução de fama do jogador"
      >
        <defs>
          <linearGradient id="sigmaFameGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="rgba(148,163,184,0.18)"
          strokeDasharray="3 3"
        />
        <path d={areaPath} fill="url(#sigmaFameGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p) => (
          <circle
            key={p.snap.id}
            cx={p.x}
            cy={p.y}
            r="3.8"
            fill="#020617"
            stroke="#fbbf24"
            strokeWidth="2"
          >
            <title>
              {formatDateTime(p.snap.timestamp)} •{" "}
              {formatFameCompact(p.snap.totalFame)} Fame (
              {p.snap.guildName || "Sem Guilda"})
            </title>
          </circle>
        ))}
      </svg>

      <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
        <span>{formatDateTime(snapshots[0].timestamp)}</span>
        <span>
          {formatDateTime(snapshots[snapshots.length - 1].timestamp)}
        </span>
      </div>
    </div>
  );
}

export function GuildHistoryTimeline({
  snapshots,
  guildTimeline,
  killboardGuilds,
  loading,
}: GuildHistoryTimelineProps) {
  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5">
      <div className="flex flex-col justify-between gap-2 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10">
            <History className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Histórico de Guildas &amp; Snapshots
            </h2>
            <p className="text-xs text-slate-400">
              Linha do tempo persistida automaticamente em SQLite + Prisma a
              cada consulta
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-700/80 bg-slate-950 px-3 py-1 font-mono text-[11px] font-semibold text-slate-300 sm:self-auto">
          <Database className="h-3.5 w-3.5 text-amber-400" />
          <span>{snapshots.length} registros</span>
        </span>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          <div className="h-36 animate-pulse rounded-xl bg-slate-950/70" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-950/70" />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Evolution chart + Killboard sightings */}
          <div className="space-y-4 lg:col-span-6">
            <FameEvolutionChart snapshots={snapshots} />

            {killboardGuilds.length > 0 && (
              <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Swords className="h-3.5 w-3.5" />
                  <span>Guildas Avistadas no Killboard Recente</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Inferidas pelos registros históricos de kills e deaths
                  retornados pela API oficial:
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {killboardGuilds.map((kg) => (
                    <div
                      key={`${kg.guildName}-${kg.allianceName ?? ""}`}
                      className="flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-1.5 text-xs"
                    >
                      <Shield className="h-3.5 w-3.5 text-amber-400" />
                      <span className="font-bold text-slate-100">
                        {kg.guildName}
                      </span>
                      {kg.allianceName && (
                        <span className="font-mono text-[10px] font-bold text-amber-300">
                          [{kg.allianceName}]
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-slate-500">
                        ({kg.eventCount}x • {formatRelativeTime(kg.lastSeen)})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: SQLite Guild Timeline */}
          <div className="lg:col-span-6">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              Linha do Tempo de Snapshots (SQLite)
            </div>

            {guildTimeline.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-6 text-center text-xs text-slate-500">
                Nenhum snapshot salvo ainda para este personagem.
              </div>
            ) : (
              <ol className="relative space-y-3 border-l border-slate-800 pl-5">
                {guildTimeline.map((entry, idx) => (
                  <li
                    key={`${entry.guildId ?? "none"}-${entry.firstSeen}-${idx}`}
                    className="relative rounded-xl border border-slate-800/80 bg-slate-950/75 p-3.5"
                  >
                    <span
                      className={`absolute -left-[25px] top-4 h-2.5 w-2.5 rounded-full ring-4 ring-slate-900 ${
                        idx === 0 ? "bg-amber-400" : "bg-slate-600"
                      }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Shield
                          className={`h-4 w-4 ${
                            entry.guildName ? "text-amber-400" : "text-slate-600"
                          }`}
                        />
                        <span className="text-sm font-bold text-slate-100">
                          {entry.guildName || "Sem Guilda"}
                        </span>
                        {entry.allianceName && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                            [{entry.allianceName}]
                          </span>
                        )}
                        {idx === 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            Atual
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">
                        {entry.snapshotCount}{" "}
                        {entry.snapshotCount === 1 ? "snapshot" : "snapshots"}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400 tabular-nums">
                      <span>
                        {formatDateTime(entry.firstSeen)}
                        {entry.firstSeen !== entry.lastSeen
                          ? ` → ${formatDateTime(entry.lastSeen)}`
                          : ""}
                      </span>
                      <span className="text-amber-300">
                        {formatFameCompact(entry.endFame)} Fame
                        {entry.fameDelta > 0
                          ? ` (+${formatFameCompact(entry.fameDelta)})`
                          : ""}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
