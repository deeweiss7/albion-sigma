import { NextRequest, NextResponse } from "next/server";
import {
  AlbionUpstreamError,
  fetchAlbionCached,
  validateServer,
} from "@/lib/albion-api";
import type { AlbionKillEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ playerId: string }> }
) {
  const { playerId } = await context.params;
  const { searchParams } = new URL(request.url);
  const server = validateServer(searchParams.get("server"));
  const forceRefresh = searchParams.get("refresh") === "1";

  const cleanId = (playerId ?? "").trim();
  if (!cleanId) {
    return NextResponse.json(
      {
        error: "Identificador de jogador inválido.",
        code: "INVALID_PLAYER_ID",
        retryable: false,
        server,
      },
      { status: 400 }
    );
  }

  try {
    const result = await fetchAlbionCached<AlbionKillEvent[]>({
      server,
      path: `/players/${encodeURIComponent(cleanId)}/deaths`,
      ttlSeconds: 90,
      forceRefresh,
    });

    const deaths = Array.isArray(result.data) ? result.data : [];

    return NextResponse.json({
      server,
      playerId: cleanId,
      deaths,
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
        error: "Erro interno ao consultar deaths recentes.",
        code: "INTERNAL_ERROR",
        retryable: true,
        server,
      },
      { status: 500 }
    );
  }
}
