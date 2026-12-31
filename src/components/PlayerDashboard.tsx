"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Database, RefreshCw } from "lucide-react";
import {
  analyzeWeaponsAndBuilds,
  extractKillboardGuildSightings,
} from "@/lib/analytics";
import { formatDateTime, formatFameCompact } from "@/lib/format";
import type {
  AlbionKillEvent,
  AlbionServer,
  GuildTimelineEntry,
  NormalizedPlayerProfile,
  SerializedSnapshot,
} from "@/lib/types";
import { CombatFeed } from "./CombatFeed";
import { FameBreakdown } from "./FameBreakdown";
import { GuildHistoryTimeline } from "./GuildHistoryTimeline";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileSkeleton } from "./ProfileSkeleton";
import { WeaponAnalytics } from "./WeaponAnalytics";

interface PlayerDashboardProps {
  server: AlbionServer;
  playerId: string;
}

export function PlayerDashboard({ server, playerId }: PlayerDashboardProps) {
  const [profile, setProfile] = useState<NormalizedPlayerProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [lastKnownSnapshot, setLastKnownSnapshot] =
    useState<SerializedSnapshot | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [kills, setKills] = useState<AlbionKillEvent[]>([]);
  const [deaths, setDeaths] = useState<AlbionKillEvent[]>([]);
  const [killsError, setKillsError] = useState<string | null>(null);
  const [deathsError, setDeathsError] = useState<string | null>(null);
  const [loadingCombat, setLoadingCombat] = useState(true);

  const [snapshots, setSnapshots] = useState<SerializedSnapshot[]>([]);
  const [guildTimeline, setGuildTimeline] = useState<GuildTimelineEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/player/${encodeURIComponent(playerId)}/history?server=${server}`
      );
      if (res.ok) {
        const data = await res.json();
        setSnapshots(data.snapshots ?? []);
        setGuildTimeline(data.guildTimeline ?? []);
      }
    } finally {
      setLoadingHistory(false);
    }
  }, [playerId, server]);

  const loadAll = useCallback(
    async (forceRefresh = false) => {
      const qs = `server=${encodeURIComponent(server)}${
        forceRefresh ? "&refresh=1" : ""
      }`;

      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoadingProfile(true);
        setLoadingCombat(true);
        setLoadingHistory(true);
      }

      setProfileError(null);
      setKillsError(null);
      setDeathsError(null);

      const [profileRes, killsRes, deathsRes] = await Promise.allSettled([
        fetch(`/api/player/${encodeURIComponent(playerId)}?${qs}`),
        fetch(`/api/player/${encodeURIComponent(playerId)}/kills?${qs}`),
        fetch(`/api/player/${encodeURIComponent(playerId)}/deaths?${qs}`),
      ]);

      // Profile result
      if (profileRes.status === "fulfilled") {
        try {
          const data = await profileRes.value.json();
          if (profileRes.value.ok) {
            setProfile(data);
            setLastKnownSnapshot(null);
          } else {
            setProfileError(
              data.error ||
                "Não foi possível carregar o perfil do jogador na API oficial."
            );
            if (data.lastKnownSnapshot) {
              setLastKnownSnapshot(data.lastKnownSnapshot);
            }
          }
        } catch {
          setProfileError("Resposta inválida ao carregar perfil do jogador.");
        }
      } else {
        setProfileError(
          "Falha de rede ao consultar o perfil. A API do Albion pode estar em manutenção."
        );
      }
      setLoadingProfile(false);

      // Kills result
      if (killsRes.status === "fulfilled") {
        try {
          const data = await killsRes.value.json();
          if (killsRes.value.ok) {
            setKills(data.kills ?? []);
          } else {
            setKillsError(data.error || "Não foi possível carregar kills.");
          }
        } catch {
          setKillsError("Resposta inválida ao carregar kills.");
        }
      } else {
        setKillsError("Erro de rede ao consultar kills.");
      }

      // Deaths result
      if (deathsRes.status === "fulfilled") {
        try {
          const data = await deathsRes.value.json();
          if (deathsRes.value.ok) {
            setDeaths(data.deaths ?? []);
          } else {
            setDeathsError(data.error || "Não foi possível carregar deaths.");
          }
        } catch {
          setDeathsError("Resposta inválida ao carregar deaths.");
        }
      } else {
        setDeathsError("Erro de rede ao consultar deaths.");
      }
      setLoadingCombat(false);

      // Load history AFTER profile so newly persisted snapshot is immediately visible
      await fetchHistory();
      setRefreshing(false);
    },
    [playerId, server, fetchHistory]
  );

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  const weaponStats = useMemo(
    () => analyzeWeaponsAndBuilds(playerId, kills, deaths),
    [playerId, kills, deaths]
  );

  const killboardGuilds = useMemo(
    () => extractKillboardGuildSightings(playerId, kills, deaths),
    [playerId, kills, deaths]
  );

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Link */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-amber-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para a busca</span>
        </Link>
        <span className="font-mono text-[11px] text-slate-500">
          ID: {playerId}
        </span>
      </div>

      {loadingProfile && !profile ? (
        <ProfileSkeleton />
      ) : profileError && !profile ? (
        <div className="space-y-5 rounded-2xl border border-rose-500/35 bg-rose-950/25 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-rose-400" />
              <div>
                <h1 className="text-lg font-bold text-rose-200">
                  API do Albion Online indisponível ou jogador não encontrado
                </h1>
                <p className="mt-1 text-sm text-rose-300/85">{profileError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadAll(true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Tentar novamente</span>
            </button>
          </div>

          {lastKnownSnapshot && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Database className="h-4 w-4" />
                <span>
                  Último Snapshot Local Salvo ({formatDateTime(lastKnownSnapshot.timestamp)})
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-slate-500">Nick</span>
                  <div className="font-bold text-slate-100">
                    {lastKnownSnapshot.nickname}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Guilda</span>
                  <div className="font-semibold text-slate-200">
                    {lastKnownSnapshot.guildName || "Sem Guilda"}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Total Fame</span>
                  <div className="font-mono font-bold text-amber-400">
                    {formatFameCompact(lastKnownSnapshot.totalFame)}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Kill / Death Fame</span>
                  <div className="font-mono text-slate-300">
                    {formatFameCompact(lastKnownSnapshot.killFame)} /{" "}
                    {formatFameCompact(lastKnownSnapshot.deathFame)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        profile && (
          <>
            <ProfileHeader
              profile={profile}
              refreshing={refreshing}
              onRefresh={() => loadAll(true)}
            />

            <FameBreakdown profile={profile} />

            <WeaponAnalytics
              weapons={weaponStats}
              loading={loadingCombat}
              totalKillsSampled={kills.length}
              totalDeathsSampled={deaths.length}
            />

            <GuildHistoryTimeline
              snapshots={snapshots}
              guildTimeline={guildTimeline}
              killboardGuilds={killboardGuilds}
              loading={loadingHistory}
            />

            <CombatFeed
              server={server}
              playerId={playerId}
              kills={kills}
              deaths={deaths}
              loading={loadingCombat}
              killsError={killsError}
              deathsError={deathsError}
            />
          </>
        )
      )}
    </div>
  );
}
