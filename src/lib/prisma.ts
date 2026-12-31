import { PrismaClient, type PlayerSnapshot } from "@prisma/client";
import type { AlbionServer, SerializedSnapshot } from "./types";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export function serializeSnapshot(row: PlayerSnapshot): SerializedSnapshot {
  const server: AlbionServer =
    row.server === "europe" || row.server === "asia" ? row.server : "americas";

  return {
    id: row.id,
    server,
    playerId: row.playerId,
    nickname: row.nickname,
    guildId: row.guildId ?? null,
    guildName: row.guildName ?? null,
    allianceId: row.allianceId ?? null,
    allianceName: row.allianceName ?? null,
    totalFame: Number(row.totalFame),
    killFame: Number(row.killFame),
    deathFame: Number(row.deathFame),
    pveFame: Number(row.pveFame),
    gatheringFame: Number(row.gatheringFame),
    craftingFame: Number(row.craftingFame),
    timestamp: row.timestamp.toISOString(),
  };
}
