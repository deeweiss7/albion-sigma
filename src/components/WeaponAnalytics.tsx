"use client";

import React from "react";
import { Award, Crosshair, Skull, Swords, Zap } from "lucide-react";
import { ItemIcon } from "./ItemIcon";
import { formatFameCompact } from "@/lib/format";
import type { WeaponStat } from "@/lib/types";

interface WeaponAnalyticsProps {
  weapons: WeaponStat[];
  loading: boolean;
  totalKillsSampled: number;
  totalDeathsSampled: number;
}

export function WeaponAnalytics({
  weapons,
  loading,
  totalKillsSampled,
  totalDeathsSampled,
}: WeaponAnalyticsProps) {
  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5">
      <div className="flex flex-col justify-between gap-2 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10">
            <Crosshair className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Análise de Armas &amp; Builds (Killboard)
            </h2>
            <p className="text-xs text-slate-400">
              Ranking inferido a partir de {totalKillsSampled} kills e{" "}
              {totalDeathsSampled} deaths recentes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-300">
            {totalKillsSampled} W
          </span>
          <span className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-bold text-rose-300">
            {totalDeathsSampled} L
          </span>
        </div>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 animate-pulse rounded-lg bg-slate-800" />
                <div className="space-y-2">
                  <div className="h-4 w-40 animate-pulse rounded bg-slate-800" />
                  <div className="h-3 w-28 animate-pulse rounded bg-slate-800/70" />
                </div>
              </div>
              <div className="h-8 w-32 animate-pulse rounded bg-slate-800" />
            </div>
          ))}
        </div>
      ) : weapons.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/50 px-6 py-10 text-center">
          <Swords className="mx-auto h-8 w-8 text-slate-700" />
          <p className="mt-2 text-sm font-semibold text-slate-300">
            Nenhum combate recente encontrado para inferir armas
          </p>
          <p className="mt-1 text-xs text-slate-500">
            A análise de armas é construída automaticamente a partir do
            equipamento usado nas kills e deaths recentes do jogador.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {weapons.slice(0, 8).map((weapon, index) => {
            const winColor =
              weapon.winRate >= 60
                ? "text-emerald-400"
                : weapon.winRate >= 40
                ? "text-amber-400"
                : "text-rose-400";
            const barColor =
              weapon.winRate >= 60
                ? "bg-emerald-400"
                : weapon.winRate >= 40
                ? "bg-amber-400"
                : "bg-rose-500";

            return (
              <div
                key={weapon.weaponKey}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 transition hover:border-amber-500/35 lg:flex-row lg:items-center"
              >
                {/* Rank + Weapon Icon + Name */}
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-black ${
                      index === 0
                        ? "border border-amber-500/50 bg-amber-500/15 text-amber-300"
                        : "border border-slate-800 bg-slate-900 text-slate-400"
                    }`}
                  >
                    {index === 0 ? <Award className="h-3.5 w-3.5" /> : `#${index + 1}`}
                  </div>

                  <ItemIcon
                    item={{
                      Type: weapon.sampleItemType,
                      Quality: weapon.sampleQuality,
                    }}
                    slot="MainHand"
                    size="lg"
                  />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-100">
                        {weapon.displayName}
                      </h3>
                      {weapon.avgIp > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                          <Zap className="h-2.5 w-2.5" />
                          {weapon.avgIp} IP
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <Swords className="h-3 w-3" />
                        {weapon.kills} {weapon.kills === 1 ? "Kill" : "Kills"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-400">
                        <Skull className="h-3 w-3" />
                        {weapon.deaths}{" "}
                        {weapon.deaths === 1 ? "Death" : "Deaths"}
                      </span>
                      <span className="text-slate-500">
                        +{formatFameCompact(weapon.fameGained)} / -
                        {formatFameCompact(weapon.fameLost)} Fame
                      </span>
                    </div>
                  </div>
                </div>

                {/* Common Accompanying Build + Win Rate Bar */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:gap-5">
                  {weapon.commonBuild.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="mr-1 hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 xl:inline">
                        Build freq.
                      </span>
                      {weapon.commonBuild.map((piece) => (
                        <ItemIcon
                          key={`${weapon.weaponKey}-${piece.slot}`}
                          item={{ Type: piece.itemType, Quality: piece.quality }}
                          slot={piece.slot}
                          size="sm"
                        />
                      ))}
                    </div>
                  )}

                  <div className="w-full sm:w-36">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[10px] font-semibold uppercase text-slate-500">
                        Taxa Vitória
                      </span>
                      <span
                        className={`font-mono font-black tabular-nums ${winColor}`}
                      >
                        {weapon.winRate}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${Math.max(4, weapon.winRate)}%` }}
                      />
                    </div>
                    <div className="mt-1 text-right font-mono text-[10px] text-slate-500">
                      {weapon.totalMatches}{" "}
                      {weapon.totalMatches === 1 ? "combate" : "combates"}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
