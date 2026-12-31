"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  MapPin,
  Shield,
  Skull,
  Swords,
  Users,
  Zap,
} from "lucide-react";
import { ItemIcon, type EquipmentSlotName } from "./ItemIcon";
import {
  formatDateTime,
  formatFameCompact,
  formatFameFull,
  formatKillArea,
  formatRelativeTime,
} from "@/lib/format";
import type {
  AlbionCombatPlayer,
  AlbionKillEvent,
  AlbionServer,
} from "@/lib/types";

const COMBAT_SLOTS: EquipmentSlotName[] = [
  "MainHand",
  "OffHand",
  "Head",
  "Armor",
  "Shoes",
  "Cape",
  "Mount",
];

interface CombatFeedProps {
  server: AlbionServer;
  playerId: string;
  kills: AlbionKillEvent[];
  deaths: AlbionKillEvent[];
  loading: boolean;
  killsError?: string | null;
  deathsError?: string | null;
}

type FeedFilter = "all" | "kills" | "deaths";

interface MergedCombatItem {
  kind: "kill" | "death";
  event: AlbionKillEvent;
}

function CombatantBox({
  combatant,
  role,
  server,
  isTrackedPlayer,
}: {
  combatant: AlbionCombatPlayer;
  role: "killer" | "victim";
  server: AlbionServer;
  isTrackedPlayer: boolean;
}) {
  const isKiller = role === "killer";
  const ip =
    typeof combatant.AverageItemPower === "number" &&
    combatant.AverageItemPower > 0
      ? Math.round(combatant.AverageItemPower)
      : null;

  return (
    <div
      className={`rounded-xl border p-3.5 ${
        isTrackedPlayer
          ? "border-amber-500/35 bg-amber-500/[0.04]"
          : "border-slate-800/80 bg-slate-950/75"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase ${
                isKiller
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-rose-500/15 text-rose-300"
              }`}
            >
              {isKiller ? "Killer" : "Vítima"}
            </span>
            <Link
              href={`/player/${server}/${encodeURIComponent(combatant.Id)}`}
              className={`truncate text-sm font-bold transition hover:text-amber-300 ${
                isTrackedPlayer ? "text-amber-300" : "text-slate-100"
              }`}
            >
              {combatant.Name}
            </Link>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <Shield className="h-3 w-3 shrink-0 text-slate-500" />
            <span className="truncate">
              {combatant.GuildName?.trim() || "Sem Guilda"}
            </span>
            {combatant.AllianceName?.trim() && (
              <span className="font-mono text-[10px] font-bold text-amber-400">
                [{combatant.AllianceName.trim()}]
              </span>
            )}
          </div>
        </div>

        {ip !== null && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2 py-1 font-mono text-[11px] font-bold text-amber-300 tabular-nums">
            <Zap className="h-3 w-3 text-amber-400" />
            {ip} IP
          </span>
        )}
      </div>

      {/* 7 Equipment Slots: MainHand, OffHand, Head, Armor, Shoes, Cape, Mount */}
      <div className="flex flex-wrap items-center gap-1.5">
        {COMBAT_SLOTS.map((slot) => (
          <ItemIcon
            key={`${combatant.Id}-${slot}`}
            item={combatant.Equipment?.[slot] ?? null}
            slot={slot}
            size="md"
          />
        ))}
      </div>
    </div>
  );
}

export function CombatFeed({
  server,
  playerId,
  kills,
  deaths,
  loading,
  killsError,
  deathsError,
}: CombatFeedProps) {
  const [filter, setFilter] = useState<FeedFilter>("all");

  const merged = useMemo<MergedCombatItem[]>(() => {
    const items: MergedCombatItem[] = [];
    const seen = new Set<string>();

    for (const k of kills) {
      const key = `kill:${k.EventId}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ kind: "kill", event: k });
      }
    }
    for (const d of deaths) {
      const key = `death:${d.EventId}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ kind: "death", event: d });
      }
    }

    return items.sort((a, b) =>
      b.event.TimeStamp.localeCompare(a.event.TimeStamp)
    );
  }, [kills, deaths]);

  const filtered = useMemo(() => {
    if (filter === "kills") return merged.filter((m) => m.kind === "kill");
    if (filter === "deaths") return merged.filter((m) => m.kind === "death");
    return merged;
  }, [merged, filter]);

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10">
            <Swords className="h-5 w-5 text-rose-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Feed de Combate Recente (Killboard)
            </h2>
            <p className="text-xs text-slate-400">
              Equipamentos completos (Arma, Off-Hand, Elmo, Peito, Botas, Capa,
              Montaria) e Fama PvP
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1.5 transition ${
              filter === "all"
                ? "bg-amber-500/20 text-amber-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Todos ({merged.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("kills")}
            className={`rounded-lg px-3 py-1.5 transition ${
              filter === "kills"
                ? "bg-emerald-500/20 text-emerald-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Kills ({kills.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("deaths")}
            className={`rounded-lg px-3 py-1.5 transition ${
              filter === "deaths"
                ? "bg-rose-500/20 text-rose-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Deaths ({deaths.length})
          </button>
        </div>
      </div>

      {(killsError || deathsError) && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            {killsError && <p>Kills: {killsError}</p>}
            {deathsError && <p>Deaths: {deathsError}</p>}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mt-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="mb-3 flex justify-between">
                <div className="h-5 w-44 animate-pulse rounded bg-slate-800" />
                <div className="h-5 w-24 animate-pulse rounded bg-slate-800" />
              </div>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="h-24 animate-pulse rounded-xl bg-slate-900" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-900" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/50 px-6 py-12 text-center">
          <Skull className="mx-auto h-8 w-8 text-slate-700" />
          <p className="mt-2 text-sm font-semibold text-slate-300">
            Nenhum evento de combate neste filtro
          </p>
          <p className="mt-1 text-xs text-slate-500">
            A API do Albion retorna as 10 kills e 10 deaths mais recentes do
            personagem.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {filtered.map(({ kind, event }) => {
            const isKill = kind === "kill";
            const isAssist = isKill && event.Killer?.Id !== playerId;
            const participants = Math.max(
              1,
              event.numberOfParticipants ?? event.Participants?.length ?? 1
            );

            return (
              <article
                key={`${kind}-${event.EventId}`}
                className={`overflow-hidden rounded-xl border bg-slate-950/70 transition ${
                  isKill
                    ? "border-emerald-500/25 hover:border-emerald-500/45"
                    : "border-rose-500/25 hover:border-rose-500/45"
                }`}
              >
                {/* Event Meta Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/60 px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase ${
                        isKill
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {isKill ? (
                        <Swords className="h-3 w-3" />
                      ) : (
                        <Skull className="h-3 w-3" />
                      )}
                      {isKill ? (isAssist ? "ASSIST / KILL" : "KILL") : "DEATH"}
                    </span>

                    <span
                      title={formatDateTime(event.TimeStamp)}
                      className="inline-flex items-center gap-1 text-slate-400"
                    >
                      <Clock className="h-3 w-3 text-slate-500" />
                      {formatRelativeTime(event.TimeStamp)}
                    </span>

                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <MapPin className="h-3 w-3 text-slate-500" />
                      {formatKillArea(event.KillArea)}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                      <Users className="h-3 w-3 text-slate-400" />
                      {participants === 1
                        ? "Solo (1v1)"
                        : `${participants} participantes`}
                    </span>
                  </div>

                  <div
                    title={`Fama do combate: ${formatFameFull(
                      event.TotalVictimKillFame
                    )}`}
                    className={`font-mono text-sm font-black tabular-nums ${
                      isKill ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {isKill ? "+" : "-"}
                    {formatFameCompact(event.TotalVictimKillFame)} Fame
                  </div>
                </div>

                {/* Side-by-Side Combatants */}
                <div className="grid grid-cols-1 gap-3 p-3.5 lg:grid-cols-2">
                  <CombatantBox
                    combatant={event.Killer}
                    role="killer"
                    server={server}
                    isTrackedPlayer={event.Killer?.Id === playerId}
                  />
                  <CombatantBox
                    combatant={event.Victim}
                    role="victim"
                    server={server}
                    isTrackedPlayer={event.Victim?.Id === playerId}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
