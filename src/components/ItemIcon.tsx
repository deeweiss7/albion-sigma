"use client";

import React, { useState } from "react";
import {
  Crown,
  Footprints,
  Shield,
  Shirt,
  Sparkles,
  Swords,
  Wind,
} from "lucide-react";
import { getItemRenderUrl, parseAlbionItem } from "@/lib/albion-items";
import type { AlbionEquipmentItem } from "@/lib/types";

export type EquipmentSlotName =
  | "MainHand"
  | "OffHand"
  | "Head"
  | "Armor"
  | "Shoes"
  | "Cape"
  | "Mount";

const SLOT_LABELS: Record<EquipmentSlotName, string> = {
  MainHand: "Arma Principal",
  OffHand: "Mão Secundária",
  Head: "Cabeça",
  Armor: "Armadura",
  Shoes: "Botas",
  Cape: "Capa",
  Mount: "Montaria",
};

function EmptySlotIcon({ slot }: { slot: EquipmentSlotName }) {
  const cls = "h-4 w-4 text-slate-700";
  switch (slot) {
    case "MainHand":
      return <Swords className={cls} />;
    case "OffHand":
      return <Shield className={cls} />;
    case "Head":
      return <Crown className={cls} />;
    case "Armor":
      return <Shirt className={cls} />;
    case "Shoes":
      return <Footprints className={cls} />;
    case "Cape":
      return <Wind className={cls} />;
    case "Mount":
      return <Sparkles className={cls} />;
  }
}

interface ItemIconProps {
  item?: AlbionEquipmentItem | { Type: string; Quality?: number } | null;
  slot: EquipmentSlotName;
  size?: "sm" | "md" | "lg";
  showTierBadge?: boolean;
}

const SIZE_MAP = {
  sm: "h-10 w-10",
  md: "h-12 w-12",
  lg: "h-14 w-14",
};

export function ItemIcon({
  item,
  slot,
  size = "md",
  showTierBadge = true,
}: ItemIconProps) {
  const [failed, setFailed] = useState(false);

  if (!item?.Type) {
    return (
      <div
        title={`${SLOT_LABELS[slot]}: Vazio`}
        className={`relative flex ${SIZE_MAP[size]} shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-800/90 bg-slate-950/70`}
      >
        <EmptySlotIcon slot={slot} />
      </div>
    );
  }

  const parsed = parseAlbionItem(item.Type, item.Quality ?? 1);
  const src = getItemRenderUrl(item.Type, item.Quality ?? 1, 128);
  const tooltipText = `${SLOT_LABELS[slot]}: ${parsed.displayName}${
    parsed.tierLabel ? ` (${parsed.tierLabel})` : ""
  } • ${parsed.qualityName}`;

  return (
    <div
      title={tooltipText}
      className={`group relative flex ${SIZE_MAP[size]} shrink-0 items-center justify-center overflow-hidden rounded-lg border ${parsed.borderClass} bg-gradient-to-b from-slate-900 to-slate-950 transition-transform duration-150 hover:z-10 hover:scale-105`}
    >
      {!failed ? (
        // Using standard img tag for fast direct CDN loading from render.albiononline.com without server proxy overhead
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={parsed.displayName}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-0.5"
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-1 text-center">
          <EmptySlotIcon slot={slot} />
          <span className="mt-0.5 font-mono text-[8px] text-slate-500">
            {parsed.tierLabel || "ITEM"}
          </span>
        </div>
      )}

      {showTierBadge && parsed.tierLabel && (
        <span
          className={`pointer-events-none absolute bottom-0.5 right-0.5 rounded px-1 py-0 font-mono text-[9px] font-bold leading-tight ${parsed.badgeBgClass}`}
        >
          {parsed.tierLabel}
        </span>
      )}
    </div>
  );
}
