import { NextRequest, NextResponse } from "next/server";
import {
  AlbionUpstreamError,
  computeKdRatio,
  fetchAlbionCached,
  validateServer,
} from "@/lib/albion-api";
import type {
  AlbionSearchRawResponse,
  NormalizedSearchPlayer,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();
  const server = validateServer(searchParams.get("server"));

  if (query.length < 2) {
    return NextResponse.json(
      {
        error: "Digite pelo menos 2 caracteres para buscar um jogador.",
        code: "INVALID_QUERY",
        retryable: false,
        server,
      },
      { status: 400 }
    );
  }

  try {
    const result = await fetchAlbionCached<AlbionSearchRawResponse>({
      server,
      path: `/search?q=${encodeURIComponent(query)}`,
      ttlSeconds: 60,
    });

    const players: NormalizedSearchPlayer[] = (result.data.players ?? [])
      .map((p) => {
        const killFame = typeof p.KillFame === "number" ? p.KillFame : 0;
        const deathFame = typeof p.DeathFame === "number" ? p.DeathFame : 0;
        return {
          id: p.Id,
          name: p.Name,
          guildId: p.GuildId?.trim() || null,
          guildName: p.GuildName?.trim() || null,
          allianceId: p.AllianceId?.trim() || null,
          allianceName: p.AllianceName?.trim() || null,
          killFame,
          deathFame,
          fameRatio:
            typeof p.FameRatio === "number" && Number.isFinite(p.FameRatio)
              ? Number(p.FameRatio.toFixed(2))
              : computeKdRatio(killFame, deathFame),
        };
      })
      .sort((a, b) => {
        const exactA = a.name.toLowerCase() === query.toLowerCase() ? 1 : 0;
        const exactB = b.name.toLowerCase() === query.toLowerCase() ? 1 : 0;
        if (exactB !== exactA) return exactB - exactA;
        return b.killFame + b.deathFame - (a.killFame + a.deathFame);
      });

    return NextResponse.json({
      server,
      query,
      players,
      guilds: (result.data.guilds ?? []).slice(0, 10),
      cached: result.cached,
      stale: result.stale,
      fetchedAt: result.fetchedAt,
      warning: result.warning,
    });
  } catch (err) {
    if (err instanceof AlbionUpstreamError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          retryable: err.retryable,
          server,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "Erro interno ao consultar o serviço de busca do Albion Online.",
        code: "INTERNAL_ERROR",
        retryable: true,
        server,
      },
      { status: 500 }
    );
  }
}
