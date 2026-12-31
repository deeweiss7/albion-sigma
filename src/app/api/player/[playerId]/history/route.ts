import { NextRequest, NextResponse } from "next/server";
import { validateServer } from "@/lib/albion-api";
import { buildGuildTimeline } from "@/lib/analytics";
import { prisma, serializeSnapshot } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ playerId: string }> }
) {
  const { playerId } = await context.params;
  const { searchParams } = new URL(request.url);
  const server = validateServer(searchParams.get("server"));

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
    const rows = await prisma.playerSnapshot.findMany({
      where: { server, playerId: cleanId },
      orderBy: { timestamp: "asc" },
      take: 100,
    });

    const snapshots = rows.map(serializeSnapshot);
    const guildTimeline = buildGuildTimeline(snapshots);

    return NextResponse.json({
      server,
      playerId: cleanId,
      snapshots,
      guildTimeline,
    });
  } catch (err) {
    console.error("Error reading PlayerSnapshot history:", err);
    return NextResponse.json(
      {
        error: "Erro ao consultar histórico local de snapshots.",
        code: "DB_ERROR",
        retryable: true,
        server,
      },
      { status: 500 }
    );
  }
}
