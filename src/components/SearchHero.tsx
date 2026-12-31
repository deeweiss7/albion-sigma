"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Globe,
  RefreshCw,
  Search,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import {
  formatFameCompact,
  formatRatio,
  formatRelativeTime,
} from "@/lib/format";
import type {
  AlbionServer,
  NormalizedSearchPlayer,
  RecentTrackedPlayer,
} from "@/lib/types";

const SERVERS: {
  id: AlbionServer;
  label: string;
  region: string;
  dot: string;
}[] = [
  { id: "americas", label: "Americas", region: "West", dot: "bg-amber-400" },
  { id: "europe", label: "Europe", region: "Amsterdam", dot: "bg-sky-400" },
  { id: "asia", label: "Asia", region: "Singapore", dot: "bg-emerald-400" },
];

export function SearchHero() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialServer = (searchParams.get("server") as AlbionServer) || "americas";
  const initialQuery = searchParams.get("q") || "";

  const [server, setServer] = useState<AlbionServer>(
    ["americas", "europe", "asia"].includes(initialServer)
      ? initialServer
      : "americas"
  );
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<NormalizedSearchPlayer[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState("");
  const [lastSearchedServer, setLastSearchedServer] =
    useState<AlbionServer>(server);
  const [recentTracked, setRecentTracked] = useState<RecentTrackedPlayer[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const performSearch = useCallback(
    async (searchText: string, targetServer: AlbionServer) => {
      const trimmed = searchText.trim();
      if (trimmed.length < 2) {
        setError("Digite pelo menos 2 caracteres do nick do personagem.");
        return;
      }

      setLoading(true);
      setError(null);
      setWarning(null);
      setLastSearchedQuery(trimmed);
      setLastSearchedServer(targetServer);

      try {
        const res = await fetch(
          `/api/player/search?q=${encodeURIComponent(
            trimmed
          )}&server=${encodeURIComponent(targetServer)}`
        );
        const data = await res.json();

        if (!res.ok) {
          setError(
            data.error ||
              "Não foi possível consultar a API do Albion Online no momento."
          );
          setResults(null);
          return;
        }

        setResults(data.players ?? []);
        if (data.warning) {
          setWarning(data.warning);
        }
      } catch {
        setError(
          "Falha de rede ao consultar o servidor local. Verifique se a aplicação está ativa e tente novamente."
        );
        setResults(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (initialQuery.trim().length >= 2) {
      performSearch(initialQuery, server);
    }
    // Only auto-trigger on initial mount if URL had ?q=...
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/player/recent")
      .then((r) => (r.ok ? r.json() : { players: [] }))
      .then((data) => {
        if (active) {
          setRecentTracked(data.players ?? []);
        }
      })
      .catch(() => {
        if (active) setRecentTracked([]);
      })
      .finally(() => {
        if (active) setLoadingRecent(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query, server);
  };

  const handleDemoClick = () => {
    setServer("americas");
    setQuery("deeweiss7");
    performSearch("deeweiss7", "americas");
  };

  const handleOpenDemoProfile = () => {
    router.push("/player/americas/T57YJziQRkKZ_FRXmaDkVg");
  };

  return (
    <div className="space-y-8">
      {/* Main Search Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-7">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />

        {/* Server Selector */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Globe className="h-4 w-4 text-amber-400" />
            <span>Servidor do Killboard</span>
          </div>

          <div
            role="radiogroup"
            aria-label="Selecionar servidor de Albion Online"
            className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/90 p-1"
          >
            {SERVERS.map((s) => {
              const active = server === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setServer(s.id)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-all sm:px-4 ${
                    active
                      ? "border border-amber-500/50 bg-amber-500/15 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.15)]"
                      : "border border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? s.dot : "bg-slate-600"
                    }`}
                  />
                  <span>{s.label}</span>
                  <span className="hidden text-[10px] font-normal text-slate-500 md:inline">
                    ({s.region})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite o nick do jogador (ex: deeweiss7)"
              aria-label="Nick do personagem"
              className="h-12 w-full rounded-xl border border-slate-800 bg-slate-950/90 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-100 placeholder-slate-500 transition focus:border-amber-500/70 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.28)] transition hover:from-amber-400 hover:to-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Buscando...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Rastrear Jogador</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Shortcuts */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Atalho rápido:</span>
          <button
            type="button"
            onClick={handleDemoClick}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-semibold text-amber-300 transition hover:border-amber-400/60 hover:bg-amber-500/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Buscar deeweiss7 (Americas)</span>
          </button>
          <button
            type="button"
            onClick={handleOpenDemoProfile}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/60 px-3 py-1 font-medium text-slate-300 transition hover:border-amber-500/40 hover:text-amber-300"
          >
            <span>Abrir Perfil Direto: Deeweiss7</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Warning Banner (Stale cache fallback) */}
      {warning && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>{warning}</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-rose-500/35 bg-rose-950/35 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <h3 className="text-sm font-bold text-rose-200">
                API do Albion instável ou indisponível
              </h3>
              <p className="mt-0.5 text-xs text-rose-300/80">{error}</p>
            </div>
          </div>
          {lastSearchedQuery && (
            <button
              type="button"
              onClick={() => performSearch(lastSearchedQuery, lastSearchedServer)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Tentar novamente</span>
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton for Search Results */}
      {loading && (
        <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
          <div className="h-4 w-48 animate-pulse rounded bg-slate-800" />
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-pulse rounded-lg bg-slate-800" />
                <div className="space-y-2">
                  <div className="h-4 w-32 animate-pulse rounded bg-slate-800" />
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-800/70" />
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-8 w-20 animate-pulse rounded bg-slate-800" />
                <div className="h-8 w-16 animate-pulse rounded bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search Results List */}
      {!loading && results !== null && (
        <section className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/70">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold text-slate-100">
                Resultados para{" "}
                <span className="text-amber-400">&ldquo;{lastSearchedQuery}&rdquo;</span>
              </h2>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-slate-300">
                {lastSearchedServer}
              </span>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {results.length}{" "}
              {results.length === 1 ? "personagem" : "personagens"}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-semibold text-slate-300">
                Nenhum personagem encontrado em{" "}
                <span className="uppercase text-amber-400">
                  {lastSearchedServer}
                </span>
                .
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Verifique a grafia do nick ou tente alternar entre Americas,
                Europe e Asia.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {results.map((player) => {
                const ratioColor =
                  player.fameRatio >= 2
                    ? "text-amber-400 border-amber-500/40 bg-amber-500/10"
                    : player.fameRatio >= 1
                    ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/10"
                    : "text-rose-400 border-rose-500/40 bg-rose-500/10";

                return (
                  <Link
                    key={player.id}
                    href={`/player/${lastSearchedServer}/${encodeURIComponent(
                      player.id
                    )}`}
                    className="group flex flex-col justify-between gap-4 px-5 py-4 transition hover:bg-slate-800/45 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-gradient-to-br from-slate-800 to-slate-950 font-mono text-base font-black text-amber-400 group-hover:border-amber-500/50">
                        {player.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-slate-100 transition group-hover:text-amber-300">
                            {player.name}
                          </span>
                          <span className="hidden rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:inline">
                            {player.id.slice(0, 8)}…
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Shield className="h-3 w-3 text-slate-500" />
                            {player.guildName || "Sem Guilda"}
                          </span>
                          {player.allianceName && (
                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                              [{player.allianceName}]
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                      <div className="text-left sm:text-right">
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:justify-end">
                          <Swords className="h-3 w-3 text-rose-400" />
                          <span>Kill Fame</span>
                        </div>
                        <div className="font-mono text-sm font-bold text-slate-100 tabular-nums">
                          {formatFameCompact(player.killFame)}
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:justify-end">
                          <Skull className="h-3 w-3 text-rose-500/80" />
                          <span>Death Fame</span>
                        </div>
                        <div className="font-mono text-sm font-semibold text-slate-300 tabular-nums">
                          {formatFameCompact(player.deathFame)}
                        </div>
                      </div>

                      <div
                        className={`rounded-lg border px-2.5 py-1 text-center font-mono text-xs font-bold tabular-nums ${ratioColor}`}
                      >
                        <div className="text-[9px] font-medium uppercase opacity-75">
                          K/D
                        </div>
                        <div>{formatRatio(player.fameRatio)}</div>
                      </div>

                      <ArrowRight className="hidden h-4 w-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-amber-400 sm:block" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Recently Tracked Players from SQLite */}
      {!loadingRecent && recentTracked.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Clock className="h-4 w-4 text-amber-400" />
              <span>Rastreados Recentemente (SQLite Local)</span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {recentTracked.length} perfis em histórico
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentTracked.map((p) => (
              <Link
                key={`${p.server}:${p.playerId}`}
                href={`/player/${p.server}/${encodeURIComponent(p.playerId)}`}
                className="group rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 transition hover:border-amber-500/40 hover:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-100 group-hover:text-amber-300">
                      {p.nickname}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-400">
                      {p.guildName || "Sem Guilda"}
                      {p.allianceName ? ` [${p.allianceName}]` : ""}
                    </div>
                  </div>
                  <span className="shrink-0 rounded border border-slate-700/80 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-400">
                    {p.server.slice(0, 2)}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px]">
                  <span className="font-mono font-semibold text-amber-300 tabular-nums">
                    {formatFameCompact(p.totalFame)} Fame
                  </span>
                  <span className="text-slate-500">
                    {formatRelativeTime(p.timestamp)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
