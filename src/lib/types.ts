export type AlbionServer = "americas" | "europe" | "asia";

export interface AlbionServerConfig {
  id: AlbionServer;
  label: string;
  region: string;
  shortLabel: string;
  baseUrl: string;
}

export interface AlbionSearchPlayer {
  Id: string;
  Name: string;
  GuildId?: string | null;
  GuildName?: string | null;
  AllianceId?: string | null;
  AllianceName?: string | null;
  Avatar?: string | null;
  AvatarRing?: string | null;
  KillFame?: number | null;
  DeathFame?: number | null;
  FameRatio?: number | null;
}

export interface AlbionSearchGuild {
  Id: string;
  Name: string;
  AllianceId?: string | null;
  AllianceName?: string | null;
  KillFame?: number | null;
  DeathFame?: number | null;
}

export interface AlbionSearchRawResponse {
  guilds?: AlbionSearchGuild[];
  players?: AlbionSearchPlayer[];
}

export interface NormalizedSearchPlayer {
  id: string;
  name: string;
  guildId: string | null;
  guildName: string | null;
  allianceId: string | null;
  allianceName: string | null;
  killFame: number;
  deathFame: number;
  fameRatio: number;
}

export interface AlbionFameSubBreakdown {
  Total?: number | null;
  Royal?: number | null;
  Outlands?: number | null;
  Avalon?: number | null;
}

export interface AlbionPvEStats extends AlbionFameSubBreakdown {
  Hellgate?: number | null;
  CorruptedDungeon?: number | null;
  Mists?: number | null;
}

export interface AlbionGatheringStats {
  Fiber?: AlbionFameSubBreakdown | null;
  Hide?: AlbionFameSubBreakdown | null;
  Ore?: AlbionFameSubBreakdown | null;
  Rock?: AlbionFameSubBreakdown | null;
  Wood?: AlbionFameSubBreakdown | null;
  All?: AlbionFameSubBreakdown | null;
}

export interface AlbionLifetimeStatistics {
  PvE?: AlbionPvEStats | null;
  Gathering?: AlbionGatheringStats | null;
  Crafting?: AlbionFameSubBreakdown | null;
  CrystalLeague?: number | null;
  FishingFame?: number | null;
  FarmingFame?: number | null;
  Timestamp?: string | null;
}

export interface AlbionEquipmentItem {
  Type: string;
  Count?: number;
  Quality?: number;
  ActiveSpells?: string[];
  PassiveSpells?: string[];
}

export interface AlbionEquipment {
  MainHand?: AlbionEquipmentItem | null;
  OffHand?: AlbionEquipmentItem | null;
  Head?: AlbionEquipmentItem | null;
  Armor?: AlbionEquipmentItem | null;
  Shoes?: AlbionEquipmentItem | null;
  Bag?: AlbionEquipmentItem | null;
  Cape?: AlbionEquipmentItem | null;
  Mount?: AlbionEquipmentItem | null;
  Potion?: AlbionEquipmentItem | null;
  Food?: AlbionEquipmentItem | null;
}

export interface AlbionPlayerProfile {
  Id: string;
  Name: string;
  GuildId?: string | null;
  GuildName?: string | null;
  AllianceId?: string | null;
  AllianceName?: string | null;
  AllianceTag?: string | null;
  Avatar?: string | null;
  AvatarRing?: string | null;
  DeathFame?: number | null;
  KillFame?: number | null;
  FameRatio?: number | null;
  LifetimeStatistics?: AlbionLifetimeStatistics | null;
}

export interface AlbionCombatPlayer {
  Id: string;
  Name: string;
  GuildId?: string | null;
  GuildName?: string | null;
  AllianceId?: string | null;
  AllianceName?: string | null;
  AllianceTag?: string | null;
  AverageItemPower?: number | null;
  Equipment?: AlbionEquipment | null;
  KillFame?: number | null;
  DeathFame?: number | null;
  DamageDone?: number | null;
  SupportHealingDone?: number | null;
}

export interface AlbionKillEvent {
  EventId: number;
  TimeStamp: string;
  Version?: number;
  Killer: AlbionCombatPlayer;
  Victim: AlbionCombatPlayer;
  TotalVictimKillFame: number;
  numberOfParticipants?: number;
  groupMemberCount?: number;
  Participants?: AlbionCombatPlayer[];
  GroupMembers?: AlbionCombatPlayer[];
  BattleId?: number;
  KillArea?: string | null;
  Type?: string | null;
}

export interface FameRegionBreakdown {
  total: number;
  royal: number;
  outlands: number;
  avalon: number;
}

export interface NormalizedPlayerProfile {
  server: AlbionServer;
  id: string;
  name: string;
  guildId: string | null;
  guildName: string | null;
  allianceId: string | null;
  allianceName: string | null;
  allianceTag: string | null;
  killFame: number;
  deathFame: number;
  totalFame: number;
  kdFameRatio: number;
  pve: FameRegionBreakdown & {
    hellgate: number;
    corruptedDungeon: number;
    mists: number;
  };
  gathering: {
    all: FameRegionBreakdown;
    fiber: FameRegionBreakdown;
    hide: FameRegionBreakdown;
    ore: FameRegionBreakdown;
    rock: FameRegionBreakdown;
    wood: FameRegionBreakdown;
  };
  crafting: FameRegionBreakdown;
  crystalLeague: number;
  fishingFame: number;
  farmingFame: number;
  statsTimestamp: string | null;
  fetchedAt: string;
  cached: boolean;
  stale: boolean;
  warning?: string;
  snapshotSaved?: boolean;
  snapshotCount?: number;
}

export interface SerializedSnapshot {
  id: number;
  server: AlbionServer;
  playerId: string;
  nickname: string;
  guildId: string | null;
  guildName: string | null;
  allianceId: string | null;
  allianceName: string | null;
  totalFame: number;
  killFame: number;
  deathFame: number;
  pveFame: number;
  gatheringFame: number;
  craftingFame: number;
  timestamp: string;
}

export interface GuildTimelineEntry {
  guildId: string | null;
  guildName: string | null;
  allianceId: string | null;
  allianceName: string | null;
  firstSeen: string;
  lastSeen: string;
  snapshotCount: number;
  startFame: number;
  endFame: number;
  fameDelta: number;
}

export interface KillboardGuildSighting {
  guildId: string | null;
  guildName: string;
  allianceName: string | null;
  firstSeen: string;
  lastSeen: string;
  eventCount: number;
}

export interface BuildSlotSummary {
  slot: "OffHand" | "Head" | "Armor" | "Shoes" | "Cape";
  itemType: string;
  quality: number;
  count: number;
}

export interface WeaponStat {
  weaponKey: string;
  displayName: string;
  sampleItemType: string;
  sampleQuality: number;
  kills: number;
  deaths: number;
  totalMatches: number;
  winRate: number;
  avgIp: number;
  fameGained: number;
  fameLost: number;
  commonBuild: BuildSlotSummary[];
}

export interface ApiErrorResponse {
  error: string;
  code: string;
  retryable: boolean;
  server: AlbionServer;
  lastKnownSnapshot?: SerializedSnapshot | null;
}

export interface RecentTrackedPlayer {
  server: AlbionServer;
  playerId: string;
  nickname: string;
  guildName: string | null;
  allianceName: string | null;
  totalFame: number;
  killFame: number;
  deathFame: number;
  timestamp: string;
}
