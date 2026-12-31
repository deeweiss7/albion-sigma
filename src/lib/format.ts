const ptBrNumber = new Intl.NumberFormat("pt-BR");

export function formatFameFull(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0";
  return ptBrNumber.format(Math.round(value));
}

export function formatFameCompact(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace(".", ",")}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(2).replace(".", ",")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1).replace(".", ",")}k`;
  }
  return `${sign}${Math.round(abs)}`;
}

export function formatRatio(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0,00";
  return value.toFixed(2).replace(".", ",");
}

export function formatRelativeTime(isoString?: string | null): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 45) return "agora mesmo";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `há ${diffMinutes} min`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `há ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `há ${diffDays} ${diffDays === 1 ? "dia" : "dias"}`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `há ${diffMonths} ${diffMonths === 1 ? "mês" : "meses"}`;
  }

  const diffYears = Math.floor(diffDays / 365);
  return `há ${diffYears} ${diffYears === 1 ? "ano" : "anos"}`;
}

export function formatDateTime(isoString?: string | null): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatKillArea(area?: string | null): string {
  if (!area) return "Mundo Aberto";
  const map: Record<string, string> = {
    OPEN_WORLD: "Mundo Aberto",
    HELLGATE: "Hellgate",
    CORRUPTED_DUNGEON: "Masmorra Corrompida",
    MISTS: "Névoas (Mists)",
    ARENA: "Arena",
    CRYSTAL_LEAGUE: "Liga de Cristal",
    ROADS_OF_AVALON: "Estradas de Avalon",
  };
  return (
    map[area] ??
    area
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
}
