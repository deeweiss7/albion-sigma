"use client";

import React from "react";
import {
  Compass,
  Flame,
  Hammer,
  Pickaxe,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";
import { formatFameCompact, formatFameFull } from "@/lib/format";
import type { FameRegionBreakdown, NormalizedPlayerProfile } from "@/lib/types";

interface FameBreakdownProps {
  profile: NormalizedPlayerProfile;
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

export function FameBreakdown({ profile }: FameBreakdownProps) {
  const kpiCards = [
    {
      label: "Total Fame",
      value: profile.totalFame,
      icon: Trophy,
      accent: "text-amber-400",
      border: "border-amber-500/30",
      bg: "from-amber-500/10 to-slate-950/80",
      sub: "Soma global de atividades",
    },
    {
      label: "Kill Fame",
      value: profile.killFame,
      icon: Swords,
      accent: "text-rose-400",
      border: "border-rose-500/30",
      bg: "from-rose-500/12 to-slate-950/80",
      sub: "PvP Letal (Abates)",
    },
    {
      label: "Death Fame",
      value: profile.deathFame,
      icon: Skull,
      accent: "text-red-400",
      border: "border-red-500/25",
      bg: "from-red-950/35 to-slate-950/80",
      sub: "Fama perdida em mortes",
    },
    {
      label: "PvE Fame",
      value: profile.pve.total,
      icon: Flame,
      accent: "text-sky-400",
      border: "border-sky-500/30",
      bg: "from-sky-500/10 to-slate-950/80",
      sub: "Mobs, Dungeons & Mists",
    },
    {
      label: "Gathering Fame",
      value: profile.gathering.all.total,
      icon: Pickaxe,
      accent: "text-emerald-400",
      border: "border-emerald-500/30",
      bg: "from-emerald-500/10 to-slate-950/80",
      sub: "Coleta de Recursos",
    },
    {
      label: "Crafting Fame",
      value: profile.crafting.total,
      icon: Hammer,
      accent: "text-violet-400",
      border: "border-violet-500/30",
      bg: "from-violet-500/10 to-slate-950/80",
      sub: "Fabricação & Refino",
    },
  ];

  const pveZones = [
    {
      label: "Outlands (Zona Preta)",
      value: profile.pve.outlands,
      color: "bg-sky-400",
      text: "text-sky-300",
    },
    {
      label: "Continente Royal",
      value: profile.pve.royal,
      color: "bg-blue-400",
      text: "text-blue-300",
    },
    {
      label: "Estradas de Avalon",
      value: profile.pve.avalon,
      color: "bg-amber-400",
      text: "text-amber-300",
    },
    {
      label: "Hellgate",
      value: profile.pve.hellgate,
      color: "bg-rose-400",
      text: "text-rose-300",
    },
    {
      label: "Névoas (Mists)",
      value: profile.pve.mists,
      color: "bg-teal-400",
      text: "text-teal-300",
    },
    {
      label: "Masmorra Corrompida",
      value: profile.pve.corruptedDungeon,
      color: "bg-fuchsia-400",
      text: "text-fuchsia-300",
    },
  ];

  const pveZoneSum = pveZones.reduce((sum, z) => sum + z.value, 0);
  const pveBarBase = Math.max(pveZoneSum, 1);

  const gatheringResources: Array<{
    key: string;
    label: string;
    data: FameRegionBreakdown;
    barColor: string;
    dotColor: string;
  }> = [
    {
      key: "rock",
      label: "Pedra (Rock)",
      data: profile.gathering.rock,
      barColor: "bg-slate-300",
      dotColor: "bg-slate-300",
    },
    {
      key: "wood",
      label: "Madeira (Wood)",
      data: profile.gathering.wood,
      barColor: "bg-amber-500",
      dotColor: "bg-amber-500",
    },
    {
      key: "ore",
      label: "Minério (Ore)",
      data: profile.gathering.ore,
      barColor: "bg-sky-400",
      dotColor: "bg-sky-400",
    },
    {
      key: "fiber",
      label: "Fibra (Fiber)",
      data: profile.gathering.fiber,
      barColor: "bg-emerald-400",
      dotColor: "bg-emerald-400",
    },
    {
      key: "hide",
      label: "Pelego (Hide)",
      data: profile.gathering.hide,
      barColor: "bg-orange-400",
      dotColor: "bg-orange-400",
    },
  ].sort((a, b) => b.data.total - a.data.total);

  const gatheringBase = Math.max(profile.gathering.all.total, 1);

  return (
    <section className="space-y-5">
      {/* Top 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              title={`${card.label}: ${formatFameFull(card.value)}`}
              className={`rounded-xl border ${card.border} bg-gradient-to-b ${card.bg} p-4 transition hover:border-amber-500/40`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div
                className={`mt-2 font-mono text-xl font-black tabular-nums ${card.accent}`}
              >
                {formatFameCompact(card.value)}
              </div>
              <div className="mt-1 truncate font-mono text-[10px] text-slate-500 tabular-nums">
                {formatFameFull(card.value)}
              </div>
              <div className="mt-1.5 text-[10px] text-slate-500">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Detailed PvE + Gathering & Crafting Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* PvE Breakdown */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10">
                <Compass className="h-4 w-4 text-sky-400" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-100">
                  Detalhamento PvE por Zona
                </h2>
                <p className="text-[11px] text-slate-400">
                  Royal, Outlands, Avalon e instâncias
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm font-black text-sky-400 tabular-nums">
                {formatFameCompact(profile.pve.total)}
              </div>
              <div className="text-[10px] text-slate-500">PvE Total</div>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            {pveZones.map((zone) => {
              const share = pct(zone.value, pveBarBase);
              return (
                <div key={zone.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      {zone.label}
                    </span>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className={`font-bold ${zone.text}`}>
                        {formatFameCompact(zone.value)}
                      </span>
                      <span className="w-10 text-right text-[11px] text-slate-500">
                        {share}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950">
                    <div
                      className={`h-full rounded-full ${zone.color} transition-all duration-500`}
                      style={{ width: `${Math.max(zone.value > 0 ? 2 : 0, share)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {profile.pve.total > pveZoneSum && (
            <p className="mt-4 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-400">
              Nota: A API do Albion registra parte da Fama PvE histórica (como
              tomos de introspecção e conteúdo legado) apenas no total agregado.
            </p>
          )}
        </div>

        {/* Gathering & Crafting Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
                  <Pickaxe className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-100">
                    Coleta por Recurso &amp; Economia
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Fama de Gathering (Royal • Outlands • Avalon)
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-black text-emerald-400 tabular-nums">
                  {formatFameCompact(profile.gathering.all.total)}
                </div>
                <div className="text-[10px] text-slate-500">Coleta Total</div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {gatheringResources.map((res) => {
                const share = pct(res.data.total, gatheringBase);
                return (
                  <div
                    key={res.key}
                    className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${res.dotColor}`}
                        />
                        <span className="font-semibold text-slate-200">
                          {res.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono tabular-nums">
                        <span className="font-bold text-emerald-300">
                          {formatFameCompact(res.data.total)}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          ({share}%)
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                      <div
                        className={`h-full rounded-full ${res.barColor}`}
                        style={{
                          width: `${Math.max(res.data.total > 0 ? 2 : 0, share)}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-slate-400 tabular-nums">
                      <span>Royal: {formatFameCompact(res.data.royal)}</span>
                      <span>
                        Outlands: {formatFameCompact(res.data.outlands)}
                      </span>
                      <span>Avalon: {formatFameCompact(res.data.avalon)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Secondary Economy & Misc Metrics */}
          <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-slate-800/80 pt-4">
            <div className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase text-slate-500">
                Fazenda
              </div>
              <div className="mt-0.5 font-mono text-xs font-bold text-emerald-300 tabular-nums">
                {formatFameCompact(profile.farmingFame)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase text-slate-500">
                Pesca
              </div>
              <div className="mt-0.5 font-mono text-xs font-bold text-sky-300 tabular-nums">
                {formatFameCompact(profile.fishingFame)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5 text-center">
              <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-500">
                <Sparkles className="h-2.5 w-2.5 text-amber-400" />
                Cristal
              </div>
              <div className="mt-0.5 font-mono text-xs font-bold text-amber-300 tabular-nums">
                {formatFameCompact(profile.crystalLeague)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
