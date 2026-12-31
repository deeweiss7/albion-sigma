import { getWeaponFamilyKey, parseAlbionItem } from "./albion-items";
import type {
  AlbionCombatPlayer,
  AlbionKillEvent,
  BuildSlotSummary,
  GuildTimelineEntry,
  KillboardGuildSighting,
  SerializedSnapshot,
  WeaponStat,
} from "./types";

const BUILD_SLOTS: Array<BuildSlotSummary["slot"]> = [
  "OffHand",
  "Head",
  "Armor",
  "Shoes",
  "Cape",
];

function findPlayerInKillEvent(
  event: AlbionKillEvent,
  playerId: string
): AlbionCombatPlayer | null {
  if (event.Killer?.Id === playerId) {
    return event.Killer;
  }
  const participant = (event.Participants ?? []).find(
    (p) => p?.Id === playerId
  );
  if (participant) {
    return participant;
  }
  const groupMember = (event.GroupMembers ?? []).find(
    (g) => g?.Id === playerId
  );
  return groupMember ?? null;
}

interface WeaponAccumulator {
  weaponKey: string;
  displayName: string;
  sampleItemType: string;
  sampleQuality: number;
  sampleTierScore: number;
  kills: number;
  deaths: number;
  ipSum: number;
  ipCount: number;
  fameGained: number;
  fameLost: number;
  slotCounts: Record<
    BuildSlotSummary["slot"],
    Map<string, { itemType: string; quality: number; count: number }>
  >;
}

function getTierScore(itemType: string): number {
  const parsed = parseAlbionItem(itemType, 1);
  return (parsed.tier ?? 0) * 10 + parsed.enchantment;
}

export function analyzeWeaponsAndBuilds(
  playerId: string,
  kills: AlbionKillEvent[],
  deaths: AlbionKillEvent[]
): WeaponStat[] {
  const map = new Map<string, WeaponAccumulator>();

  const recordAppearance = (
    actor: AlbionCombatPlayer | null,
    isKill: boolean,
    fame: number
  ) => {
    const mainHand = actor?.Equipment?.MainHand;
    if (!actor || !mainHand?.Type) {
      return;
    }

    const weaponKey = getWeaponFamilyKey(mainHand.Type);
    const parsed = parseAlbionItem(mainHand.Type, mainHand.Quality ?? 1);
    const tierScore = getTierScore(mainHand.Type);

    let acc = map.get(weaponKey);
    if (!acc) {
      acc = {
        weaponKey,
        displayName: parsed.displayName,
        sampleItemType: mainHand.Type,
        sampleQuality: mainHand.Quality ?? 1,
        sampleTierScore: tierScore,
        kills: 0,
        deaths: 0,
        ipSum: 0,
        ipCount: 0,
        fameGained: 0,
        fameLost: 0,
        slotCounts: {
          OffHand: new Map(),
          Head: new Map(),
          Armor: new Map(),
          Shoes: new Map(),
          Cape: new Map(),
        },
      };
      map.set(weaponKey, acc);
    }

    if (tierScore > acc.sampleTierScore) {
      acc.sampleItemType = mainHand.Type;
      acc.sampleQuality = mainHand.Quality ?? 1;
      acc.sampleTierScore = tierScore;
    }

    if (isKill) {
      acc.kills += 1;
      acc.fameGained += Math.max(0, fame);
    } else {
      acc.deaths += 1;
      acc.fameLost += Math.max(0, fame);
    }

    if (typeof actor.AverageItemPower === "number" && actor.AverageItemPower > 0) {
      acc.ipSum += actor.AverageItemPower;
      acc.ipCount += 1;
    }

    const equip = actor.Equipment;
    if (equip) {
      for (const slot of BUILD_SLOTS) {
        const piece = equip[slot];
        if (!piece?.Type) continue;
        const family = getWeaponFamilyKey(piece.Type);
        const existing = acc.slotCounts[slot].get(family);
        if (existing) {
          existing.count += 1;
          if (getTierScore(piece.Type) > getTierScore(existing.itemType)) {
            existing.itemType = piece.Type;
            existing.quality = piece.Quality ?? 1;
          }
        } else {
          acc.slotCounts[slot].set(family, {
            itemType: piece.Type,
            quality: piece.Quality ?? 1,
            count: 1,
          });
        }
      }
    }
  };

  for (const ev of kills) {
    const actor = findPlayerInKillEvent(ev, playerId);
    recordAppearance(actor, true, ev.TotalVictimKillFame ?? 0);
  }

  for (const ev of deaths) {
    const actor = ev.Victim?.Id === playerId ? ev.Victim : null;
    recordAppearance(actor, false, ev.TotalVictimKillFame ?? 0);
  }

  const results: WeaponStat[] = [];
  for (const acc of map.values()) {
    const totalMatches = acc.kills + acc.deaths;
    const commonBuild: BuildSlotSummary[] = [];
    for (const slot of BUILD_SLOTS) {
      const entries = Array.from(acc.slotCounts[slot].values()).sort(
        (a, b) => b.count - a.count
      );
      if (entries[0]) {
        commonBuild.push({
          slot,
          itemType: entries[0].itemType,
          quality: entries[0].quality,
          count: entries[0].count,
        });
      }
    }

    results.push({
      weaponKey: acc.weaponKey,
      displayName: acc.displayName,
      sampleItemType: acc.sampleItemType,
      sampleQuality: acc.sampleQuality,
      kills: acc.kills,
      deaths: acc.deaths,
      totalMatches,
      winRate:
        totalMatches > 0 ? Math.round((acc.kills / totalMatches) * 100) : 0,
      avgIp: acc.ipCount > 0 ? Math.round(acc.ipSum / acc.ipCount) : 0,
      fameGained: acc.fameGained,
      fameLost: acc.fameLost,
      commonBuild,
    });
  }

  return results.sort((a, b) => {
    if (b.totalMatches !== a.totalMatches) {
      return b.totalMatches - a.totalMatches;
    }
    return b.kills - a.kills;
  });
}

export function extractKillboardGuildSightings(
  playerId: string,
  kills: AlbionKillEvent[],
  deaths: AlbionKillEvent[]
): KillboardGuildSighting[] {
  const sightings = new Map<string, KillboardGuildSighting>();

  const inspect = (actor: AlbionCombatPlayer | null, ts: string) => {
    if (!actor) return;
    const guildName = (actor.GuildName ?? "").trim();
    if (!guildName) return;

    const guildId = (actor.GuildId ?? "").trim() || null;
    const allianceName = (actor.AllianceName ?? "").trim() || null;
    const key = `${guildId ?? guildName}::${allianceName ?? ""}`;

    const existing = sightings.get(key);
    if (!existing) {
      sightings.set(key, {
        guildId,
        guildName,
        allianceName,
        firstSeen: ts,
        lastSeen: ts,
        eventCount: 1,
      });
    } else {
      existing.eventCount += 1;
      if (ts < existing.firstSeen) existing.firstSeen = ts;
      if (ts > existing.lastSeen) existing.lastSeen = ts;
    }
  };

  for (const ev of kills) {
    inspect(findPlayerInKillEvent(ev, playerId), ev.TimeStamp);
  }
  for (const ev of deaths) {
    if (ev.Victim?.Id === playerId) {
      inspect(ev.Victim, ev.TimeStamp);
    }
  }

  return Array.from(sightings.values()).sort((a, b) =>
    b.lastSeen.localeCompare(a.lastSeen)
  );
}

export function buildGuildTimeline(
  snapshots: SerializedSnapshot[]
): GuildTimelineEntry[] {
  if (snapshots.length === 0) return [];

  const sorted = [...snapshots].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );

  const timeline: GuildTimelineEntry[] = [];

  for (const snap of sorted) {
    const currentKey = `${snap.guildId ?? ""}::${snap.guildName ?? ""}::${
      snap.allianceName ?? ""
    }`;
    const last = timeline[timeline.length - 1];
    const lastKey = last
      ? `${last.guildId ?? ""}::${last.guildName ?? ""}::${
          last.allianceName ?? ""
        }`
      : null;

    if (!last || lastKey !== currentKey) {
      timeline.push({
        guildId: snap.guildId,
        guildName: snap.guildName,
        allianceId: snap.allianceId,
        allianceName: snap.allianceName,
        firstSeen: snap.timestamp,
        lastSeen: snap.timestamp,
        snapshotCount: 1,
        startFame: snap.totalFame,
        endFame: snap.totalFame,
        fameDelta: 0,
      });
    } else {
      last.lastSeen = snap.timestamp;
      last.snapshotCount += 1;
      last.endFame = snap.totalFame;
      last.fameDelta = last.endFame - last.startFame;
    }
  }

  return timeline.reverse();
}
