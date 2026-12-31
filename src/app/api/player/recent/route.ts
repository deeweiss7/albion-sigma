import { NextResponse } from "next/server";
import { prisma, serializeSnapshot } from "@/lib/prisma";
import type { RecentTrackedPlayer } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.playerSnapshot.findMany({
      orderBy: { timestamp: "desc" },
      take: 60,
    });

    const seen = new Set<string>();
    const recent: RecentTrackedPlayer[] = [];

    for (const row of rows) {
      const key = `${row.server}:${row.playerId}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const s = serializeSnapshot(row);
      recent.push({
        server: s.server,
        playerId: s.playerId,
        nickname: s.nickname,
        guildName: s.guildName,
        allianceName: s.allianceName,
        totalFame: s.totalFame,
        killFame: s.killFame,
        deathFame: s.deathFame,
        timestamp: s.timestamp,
      });

      if (recent.length >= 8) break;
    }

    return NextResponse.json({ players: recent });
  } catch (err) {
    console.error("Failed to fetch recent tracked players:", err);
    return NextResponse.json({ players: [] });
  }
}
