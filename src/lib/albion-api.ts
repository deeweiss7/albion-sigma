import { prisma } from "./prisma";
import type {
  AlbionFameSubBreakdown,
  AlbionPlayerProfile,
  AlbionServer,
  AlbionServerConfig,
  FameRegionBreakdown,
  NormalizedPlayerProfile,
} from "./types";

export const ALBION_SERVERS: Record<AlbionServer, AlbionServerConfig> = {
  americas: {
    id: "americas",
    label: "Americas",
    region: "West",
    shortLabel: "AM",
    baseUrl: "https://gameinfo.albiononline.com/api/gameinfo",
  },
  europe: {
    id: "europe",
    label: "Europe",
    region: "Amsterdam",
    shortLabel: "EU",
    baseUrl: "https://gameinfo-ams.albiononline.com/api/gameinfo",
  },
  asia: {
    id: "asia",
    label: "Asia",
    region: "Singapore",
    shortLabel: "AS",
    baseUrl: "https://gameinfo-sgp.albiononline.com/api/gameinfo",
  },
};

export const ALBION_SERVER_LIST: AlbionServerConfig[] = [
  ALBION_SERVERS.americas,
  ALBION_SERVERS.europe,
  ALBION_SERVERS.asia,
];

export function validateServer(raw?: string | null): AlbionServer {
  const normalized = (raw ?? "").trim().toLowerCase();
  if (normalized === "europe" || normalized === "eu" || normalized === "ams") {
    return "europe";
  }
  if (normalized === "asia" || normalized === "as" || normalized === "sgp") {
    return "asia";
  }
  return "americas";
}

export function getItemRenderUrl(
  itemType: string,
  quality = 1,
  size = 128
): string {
  const safeQuality = Math.min(5, Math.max(1, Math.round(quality || 1)));
  return `https://render.albiononline.com/v1/item/${encodeURIComponent(
    itemType
  )}.png?quality=${safeQuality}&size=${size}`;
}

export class AlbionUpstreamError extends Error {
  status: number;
  code: string;
  retryable: boolean;

  constructor(
    message: string,
    status = 503,
    code = "ALBION_API_UNAVAILABLE",
    retryable = true
  ) {
    super(message);
    this.name = "AlbionUpstreamError";
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

interface MemoryCacheEntry {
  data: unknown;
  expiresAt: number;
  updatedAt: number;
}

const globalForCache = globalThis as unknown as {
  albionMemoryCache: Map<string, MemoryCacheEntry> | undefined;
};

const memoryCache =
  globalForCache.albionMemoryCache ?? new Map<string, MemoryCacheEntry>();
if (process.env.NODE_ENV !== "production") {
  globalForCache.albionMemoryCache = memoryCache;
}

const MAX_MEMORY_CACHE_ENTRIES = 300;

function setMemoryCache(key: string, data: unknown, ttlMs: number) {
  if (memoryCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) {
      memoryCache.delete(oldestKey);
    }
  }
  const now = Date.now();
  memoryCache.set(key, {
    data,
    expiresAt: now + ttlMs,
    updatedAt: now,
  });
}

export interface FetchCachedResult<T> {
  data: T;
  cached: boolean;
  stale: boolean;
  fetchedAt: string;
  warning?: string;
}

export async function fetchAlbionCached<T>({
  server,
  path,
  ttlSeconds = 90,
  forceRefresh = false,
}: {
  server: AlbionServer;
  path: string;
  ttlSeconds?: number;
  forceRefresh?: boolean;
}): Promise<FetchCachedResult<T>> {
  const config = ALBION_SERVERS[server];
  const cacheKey = `${server}:${path}`;
  const now = Date.now();
  const ttlMs = ttlSeconds * 1000;

  // 1. L1 in-memory cache check
  if (!forceRefresh) {
    const memEntry = memoryCache.get(cacheKey);
    if (memEntry && memEntry.expiresAt > now) {
      return {
        data: memEntry.data as T,
        cached: true,
        stale: false,
        fetchedAt: new Date(memEntry.updatedAt).toISOString(),
      };
    }

    // 2. L2 SQLite persistent cache check
    try {
      const dbEntry = await prisma.apiCache.findUnique({
        where: { cacheKey },
      });
      if (dbEntry && dbEntry.expiresAt.getTime() > now) {
        const parsed = JSON.parse(dbEntry.payload) as T;
        setMemoryCache(cacheKey, parsed, dbEntry.expiresAt.getTime() - now);
        return {
          data: parsed,
          cached: true,
          stale: false,
          fetchedAt: dbEntry.updatedAt.toISOString(),
        };
      }
    } catch {
      // Non-fatal: continue to upstream fetch if L2 read fails
    }
  }

  // 3. Live upstream fetch from Sandbox Interactive GameInfo API
  const url = `${config.baseUrl}${path}`;
  let upstreamError: AlbionUpstreamError | null = null;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "AlbionSigmaTracker/1.0 (+NextJS)",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (response.status === 404) {
      throw new AlbionUpstreamError(
        "Jogador ou recurso não encontrado no servidor selecionado.",
        404,
        "NOT_FOUND",
        false
      );
    }

    if (response.status === 429) {
      throw new AlbionUpstreamError(
        "A API oficial do Albion Online atingiu o limite de requisições (rate-limit). Tente novamente em alguns segundos.",
        429,
        "RATE_LIMITED",
        true
      );
    }

    if (!response.ok) {
      throw new AlbionUpstreamError(
        `A API oficial do Albion (${config.label}) retornou status ${response.status}. O servidor pode estar em manutenção ou instável.`,
        response.status >= 500 ? 503 : response.status,
        "UPSTREAM_HTTP_ERROR",
        true
      );
    }

    const data = (await response.json()) as T;
    const fetchedAt = new Date().toISOString();

    setMemoryCache(cacheKey, data, ttlMs);

    // Persist to SQLite L2 cache asynchronously-safe
    try {
      await prisma.apiCache.upsert({
        where: { cacheKey },
        update: {
          payload: JSON.stringify(data),
          expiresAt: new Date(Date.now() + ttlMs),
        },
        create: {
          cacheKey,
          payload: JSON.stringify(data),
          expiresAt: new Date(Date.now() + ttlMs),
        },
      });
    } catch {
      // Do not fail request if L2 cache write hits transient lock
    }

    return {
      data,
      cached: false,
      stale: false,
      fetchedAt,
    };
  } catch (err) {
    if (err instanceof AlbionUpstreamError) {
      upstreamError = err;
    } else if (
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError")
    ) {
      upstreamError = new AlbionUpstreamError(
        `Tempo limite esgotado ao consultar a API oficial do Albion (${config.label}). O killboard da Sandbox Interactive pode estar lento ou em manutenção.`,
        504,
        "UPSTREAM_TIMEOUT",
        true
      );
    } else {
      upstreamError = new AlbionUpstreamError(
        `Não foi possível conectar à API oficial do Albion (${config.label}). Verifique sua conexão ou tente novamente em instantes.`,
        503,
        "UPSTREAM_NETWORK_ERROR",
        true
      );
    }
  }

  // 4. Stale fallback from L2 SQLite cache when upstream is down/rate-limited (except 404)
  if (upstreamError && upstreamError.status !== 404) {
    try {
      const staleEntry = await prisma.apiCache.findUnique({
        where: { cacheKey },
      });
      if (staleEntry) {
        const parsed = JSON.parse(staleEntry.payload) as T;
        return {
          data: parsed,
          cached: true,
          stale: true,
          fetchedAt: staleEntry.updatedAt.toISOString(),
          warning: `${upstreamError.message} Exibindo dados em cache local.`,
        };
      }
    } catch {
      // Fall through to throw original error
    }
  }

  throw upstreamError;
}

function safeNum(val: number | null | undefined): number {
  return typeof val === "number" && Number.isFinite(val) ? Math.max(0, val) : 0;
}

function normalizeBreakdown(
  sub?: AlbionFameSubBreakdown | null
): FameRegionBreakdown {
  return {
    total: safeNum(sub?.Total),
    royal: safeNum(sub?.Royal),
    outlands: safeNum(sub?.Outlands),
    avalon: safeNum(sub?.Avalon),
  };
}

export function computeKdRatio(killFame: number, deathFame: number): number {
  if (deathFame <= 0) {
    return killFame > 0 ? Number((killFame / 1000).toFixed(2)) : 0;
  }
  return Number((killFame / deathFame).toFixed(2));
}

export function computeTotalFame(profile: AlbionPlayerProfile): number {
  const stats = profile.LifetimeStatistics;
  return (
    safeNum(profile.KillFame) +
    safeNum(stats?.PvE?.Total) +
    safeNum(stats?.Gathering?.All?.Total) +
    safeNum(stats?.Crafting?.Total) +
    safeNum(stats?.FishingFame) +
    safeNum(stats?.FarmingFame) +
    safeNum(stats?.CrystalLeague)
  );
}

export function normalizePlayerProfile(
  raw: AlbionPlayerProfile,
  server: AlbionServer,
  meta: { cached: boolean; stale: boolean; fetchedAt: string; warning?: string }
): NormalizedPlayerProfile {
  const stats = raw.LifetimeStatistics;
  const killFame = safeNum(raw.KillFame);
  const deathFame = safeNum(raw.DeathFame);
  const totalFame = computeTotalFame(raw);

  const pveBase = normalizeBreakdown(stats?.PvE);
  const crafting = normalizeBreakdown(stats?.Crafting);
  const gatheringAll = normalizeBreakdown(stats?.Gathering?.All);

  const cleanStr = (v?: string | null): string | null => {
    const trimmed = (v ?? "").trim();
    return trimmed.length > 0 ? trimmed : null;
  };

  return {
    server,
    id: raw.Id,
    name: raw.Name,
    guildId: cleanStr(raw.GuildId),
    guildName: cleanStr(raw.GuildName),
    allianceId: cleanStr(raw.AllianceId),
    allianceName: cleanStr(raw.AllianceName),
    allianceTag: cleanStr(raw.AllianceTag),
    killFame,
    deathFame,
    totalFame,
    kdFameRatio: computeKdRatio(killFame, deathFame),
    pve: {
      ...pveBase,
      hellgate: safeNum(stats?.PvE?.Hellgate),
      corruptedDungeon: safeNum(stats?.PvE?.CorruptedDungeon),
      mists: safeNum(stats?.PvE?.Mists),
    },
    gathering: {
      all: gatheringAll,
      fiber: normalizeBreakdown(stats?.Gathering?.Fiber),
      hide: normalizeBreakdown(stats?.Gathering?.Hide),
      ore: normalizeBreakdown(stats?.Gathering?.Ore),
      rock: normalizeBreakdown(stats?.Gathering?.Rock),
      wood: normalizeBreakdown(stats?.Gathering?.Wood),
    },
    crafting,
    crystalLeague: safeNum(stats?.CrystalLeague),
    fishingFame: safeNum(stats?.FishingFame),
    farmingFame: safeNum(stats?.FarmingFame),
    statsTimestamp: stats?.Timestamp ?? null,
    fetchedAt: meta.fetchedAt,
    cached: meta.cached,
    stale: meta.stale,
    warning: meta.warning,
  };
}
