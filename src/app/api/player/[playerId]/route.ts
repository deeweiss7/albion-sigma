import { NextRequest, NextResponse } from "next/server";
import {
  AlbionUpstreamError,
  fetchAlbionCached,
  normalizePlayerProfile,
  validateServer,
} from "@/lib/albion-api";
import { prisma, serializeSnapshot } from "@/lib/prisma";
import type { AlbionPlayerProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

const SNAPSHOT_MIN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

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
    const result = await fetchAlbionCached<AlbionPlayerProfile>({
      server,
      path: `/players/${encodeURIComponent(cleanId)}`,
      ttlSeconds: 120,
      forceRefresh,
    });

    const profile = normalizePlayerProfile(result.data, server, {
      cached: result.cached,
      stale: result.stale,
      fetchedAt: result.fetchedAt,
      warning: result.warning,
    });

    let snapshotSaved = false;
    let snapshotCount = 0;

    try {
      const latest = await prisma.playerSnapshot.findFirst({
        where: { server, playerId: profile.id },
        orderBy: { timestamp: "desc" },
      });

      const guildChanged =
        !latest ||
        (latest.guildId ?? null) !== profile.guildId ||
        (latest.guildName ?? null) !== profile.guildName ||
        (latest.allianceName ?? null) !== profile.allianceName ||
        latest.nickname !== profile.name;

      const fameChanged =
        !latest ||
        Number(latest.totalFame) !== profile.totalFame ||
        Number(latest.killFame) !== profile.killFame ||
        Number(latest.deathFame) !== profile.deathFame;

      const intervalElapsed =
        !latest ||
        Date.now() - latest.timestamp.getTime() >= SNAPSHOT_MIN_INTERVAL_MS;

      if (!latest || guildChanged || fameChanged || forceRefresh || intervalElapsed) {
        await prisma.playerSnapshot.create({
          data: {
            server,
            playerId: profile.id,
            nickname: profile.name,
            guildId: profile.guildId,
            guildName: profile.guildName,
            allianceId: profile.allianceId,
            allianceName: profile.allianceName,
            totalFame: BigInt(Math.round(profile.totalFame)),
            killFame: BigInt(Math.round(profile.killFame)),
            deathFame: BigInt(Math.round(profile.deathFame)),
            pveFame: BigInt(Math.round(profile.pve.total)),
            gatheringFame: BigInt(Math.round(profile.gathering.all.total)),
            craftingFame: BigInt(Math.round(profile.crafting.total)),
          },
        });
        snapshotSaved = true;
      }

      snapshotCount = await prisma.playerSnapshot.count({
        where: { server, playerId: profile.id },
      });
    } catch (dbErr) {
      console.error("Failed to persist PlayerSnapshot:", dbErr);
    }

    return NextResponse.json({
      ...profile,
      snapshotSaved,
      snapshotCount,
    });
  } catch (err) {
    let lastKnownSnapshot = null;
    try {
      const latest = await prisma.playerSnapshot.findFirst({
        where: { server, playerId: cleanId },
        orderBy: { timestamp: "desc" },
      });
      if (latest) {
        lastKnownSnapshot = serializeSnapshot(latest);
      }
    } catch {
      // ignore DB lookup error during fallback
    }

    if (err instanceof AlbionUpstreamError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          retryable: err.retryable,
          server,
          lastKnownSnapshot,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "Erro interno ao consultar perfil do jogador.",
        code: "INTERNAL_ERROR",
        retryable: true,
        server,
        lastKnownSnapshot,
      },
      { status: 500 }
    );
  }
}
