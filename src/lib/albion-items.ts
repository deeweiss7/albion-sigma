export function getItemRenderUrl(
  itemType: string,
  quality = 1,
  size = 128
): string {
  const safeQuality = Math.min(5, Math.max(1, Math.round(quality || 1)));
  return `https://render.albiononline.com/v1/item/${encodeURIComponent(
    itemType
  )}.png?quality=${safeQuality}&size=${size}`;
}

export interface ParsedAlbionItem {
  rawType: string;
  familyKey: string;
  displayName: string;
  tier: number | null;
  enchantment: number;
  tierLabel: string;
  quality: number;
  qualityName: string;
  borderClass: string;
  badgeBgClass: string;
}

const QUALITY_META: Record<
  number,
  { name: string; borderClass: string; badgeBgClass: string }
> = {
  1: {
    name: "Normal",
    borderClass: "border-slate-600/80",
    badgeBgClass: "bg-slate-800/95 text-slate-200",
  },
  2: {
    name: "Bom",
    borderClass: "border-emerald-500/80",
    badgeBgClass: "bg-emerald-950/95 text-emerald-300",
  },
  3: {
    name: "Excepcional",
    borderClass: "border-sky-400/90",
    badgeBgClass: "bg-sky-950/95 text-sky-300",
  },
  4: {
    name: "Excelente",
    borderClass: "border-violet-400/90",
    badgeBgClass: "bg-violet-950/95 text-violet-300",
  },
  5: {
    name: "Obra-Prima",
    borderClass: "border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.35)]",
    badgeBgClass: "bg-amber-950/95 text-amber-300",
  },
};

const KNOWN_ITEMS: Record<string, string> = {
  // Swords
  MAIN_SWORD: "Espada Larga",
  "2H_CLAYMORE": "Claymore",
  "2H_DUALSWORD": "Espadas Duplas",
  MAIN_SCIMITAR_MORGANA: "Lâmina Clarent",
  "2H_CLEAVER_HELL": "Lâmina Entalhadora",
  "2H_DUALSCIMITAR_UNDEAD": "Par de Galatine",
  "2H_CLAYMORE_AVALON": "Fazedor de Reis",
  MAIN_SWORD_CRYSTAL: "Lâmina da Infinidade",

  // Axes
  MAIN_AXE: "Machado de Batalha",
  "2H_AXE": "Machado Grande",
  "2H_HALBERD": "Alabarda",
  "2H_HALBERD_MORGANA": "Chama-Carniça",
  "2H_SCYTHE_HELL": "Foice Infernal",
  "2H_DUALAXE_KEEPER": "Patas de Urso",
  "2H_AXE_AVALON": "Quebra-Reinos",

  // Maces & Hammers
  MAIN_MACE: "Maça",
  "2H_MACE": "Maça Pesada",
  "2H_FLAIL": "Estrela da Manhã",
  MAIN_ROCKMACE_KEEPER: "Maça Rocha",
  MAIN_MACE_HELL: "Maça Incubus",
  "2H_MACE_MORGANA": "Maça Camlann",
  "2H_DUALMACE_AVALON": "Guardiões do Juramento",
  MAIN_HAMMER: "Martelo",
  "2H_POLEHAMMER": "Martelo de Haste",
  "2H_HAMMER": "Grande Martelo",
  "2H_HAMMER_UNDEAD": "Martelo da Tumba",
  "2H_HAMMER_HELL": "Martelo de Forja",
  "2H_RAM_KEEPER": "Guarda-Bosque",
  "2H_HAMMER_AVALON": "Mão da Justiça",

  // Spears & Quarterstaffs
  MAIN_SPEAR: "Lança",
  "2H_SPEAR": "Pique",
  "2H_GLAIVE": "Glaive",
  MAIN_SPEAR_KEEPER: "Lança Garça",
  "2H_HARPOON_HELL": "Caçador de Espíritos",
  "2H_TRIDENT_UNDEAD": "Lança da Trindade",
  MAIN_SPEAR_LANCE_AVALON: "Alvorada",
  "2H_QUARTERSTAFF": "Bordão",
  "2H_IRONCLADEDSTAFF": "Bordão Blindado",
  "2H_DOUBLEBLADEDSTAFF": "Cajado de Lâmina Dupla",
  "2H_COMBATSTAFF_MORGANA": "Cajado Monge Negro",
  "2H_TWINSCYTHE_HELL": "Foice de Almas",
  "2H_ROCKSTAFF_KEEPER": "Cajado do Equilíbrio",
  "2H_QUARTERSTAFF_AVALON": "Buscador do Graal",

  // Daggers & War Gloves
  MAIN_DAGGER: "Adaga",
  "2H_DAGGERPAIR": "Par de Adagas",
  "2H_CLAWPAIR": "Garras",
  MAIN_RAPIER_MORGANA: "Sanguinária",
  "2H_DAGGER_KATAR_AVALON": "Fúria da Morte",
  "2H_DUALSICKLE_UNDEAD": "Presas Demoníacas",
  "2H_KNUCKLES_SET1": "Luvas de Brigão",
  "2H_KNUCKLES_SET2": "Braçadeiras de Batalha",
  "2H_KNUCKLES_SET3": "Manoplas Cravejadas",
  "2H_KNUCKLES_KEEPER": "Garras Ursinas",
  "2H_KNUCKLES_HELL": "Mãos Infernais",
  "2H_KNUCKLES_MORGANA": "Selo Corvo",
  "2H_KNUCKLES_AVALON": "Punhos de Avalon",

  // Bows & Crossbows
  "2H_BOW": "Arco",
  "2H_WARBOW": "Arco de Guerra",
  "2H_LONGBOW": "Arco Longo",
  "2H_BOW_HELL": "Arco Sussurrante",
  "2H_BOW_UNDEAD": "Arco Lamento",
  "2H_BOW_KEEPER": "Arco Badon",
  "2H_BOW_AVALON": "Perfurador de Névoa",
  "2H_CROSSBOW": "Besta",
  "2H_CROSSBOWLARGE": "Besta Pesada",
  MAIN_1HCROSSBOW: "Besta Leve",
  "2H_REPEATINGCROSSBOW_UNDEAD": "Repetidora Chorosa",
  "2H_DUALCROSSBOW_HELL": "Lançadores de Flechas",
  "2H_CROSSBOWLARGE_MORGANA": "Besta de Cerco",
  "2H_CROSSBOW_CANNON_AVALON": "Moldador de Energia",

  // Cursed, Fire, Frost, Arcane, Holy, Nature, Shapeshifter
  MAIN_CURSEDSTAFF: "Cajado Amaldiçoado",
  "2H_CURSEDSTAFF": "Grande Cajado Amaldiçoado",
  "2H_DEMONICSTAFF": "Cajado Demoníaco",
  MAIN_CURSEDSTAFF_UNDEAD: "Cajado Maldição da Vida",
  "2H_SKULLORB_HELL": "Crânio Amaldiçoado",
  "2H_CURSEDSTAFF_MORGANA": "Cajado da Danação",
  MAIN_CURSEDSTAFF_AVALON: "Chamador das Sombras",
  MAIN_FIRESTAFF: "Cajado de Fogo",
  "2H_FIRESTAFF": "Grande Cajado de Fogo",
  "2H_INFERNOSTAFF": "Cajado Infernal",
  MAIN_FIRESTAFF_KEEPER: "Cajado de Fogo Selvagem",
  "2H_FIRESTAFF_HELL": "Cajado Enxofre",
  "2H_INFERNOSTAFF_MORGANA": "Cajado Ardente",
  "2H_FIRE_RINGPAIR_AVALON": "Canto do Amanhecer",
  MAIN_FROSTSTAFF: "Cajado de Gelo",
  "2H_FROSTSTAFF": "Grande Cajado de Gelo",
  "2H_GLACIALSTAFF": "Cajado Glacial",
  MAIN_FROSTSTAFF_KEEPER: "Cajado de Geada",
  "2H_ICEGAUNTLETS_HELL": "Cajado de Caramelo Gélido",
  "2H_ICECRYSTAL_UNDEAD": "Prisma Permafrost",
  MAIN_FROSTSTAFF_AVALON: "Uivo Gélido",
  MAIN_ARCANESTAFF: "Cajado Arcano",
  "2H_ARCANESTAFF": "Grande Cajado Arcano",
  "2H_ENIGMATICSTAFF": "Cajado Enigmático",
  MAIN_ARCANESTAFF_UNDEAD: "Bruxaria",
  "2H_ARCANESTAFF_HELL": "Cajado Oculto",
  "2H_ENIGMATICORB_MORGANA": "Locus Malevolente",
  "2H_ARCANE_RINGPAIR_AVALON": "Canção Astral",
  MAIN_HOLYSTAFF: "Cajado Sagrado",
  "2H_HOLYSTAFF": "Grande Cajado Sagrado",
  "2H_DIVINESTAFF": "Cajado Divino",
  MAIN_HOLYSTAFF_MORGANA: "Toque Vital",
  "2H_HOLYSTAFF_HELL": "Cajado Caído",
  "2H_HOLYSTAFF_UNDEAD": "Cajado da Redenção",
  MAIN_HOLYSTAFF_AVALON: "Sagrado Consagrado",
  MAIN_NATURESTAFF: "Cajado da Natureza",
  "2H_NATURESTAFF": "Grande Cajado da Natureza",
  "2H_WILDSTAFF": "Cajado Selvagem",
  MAIN_NATURESTAFF_KEEPER: "Cajado Druídico",
  "2H_NATURESTAFF_HELL": "Cajado da Praga",
  "2H_NATURESTAFF_KEEPER": "Cajado Rampante",
  MAIN_NATURESTAFF_AVALON: "Raiz de Ferro",
  "2H_SHAPESHIFTER_SET1": "Cajado Prowling",
  "2H_SHAPESHIFTER_SET2": "Cajado Rootbound",
  "2H_SHAPESHIFTER_SET3": "Cajado Primal",
  "2H_SHAPESHIFTER_MORGANA": "Cajado Bloodmoon",
  "2H_SHAPESHIFTER_HELL": "Cajado Hellspawn",
  "2H_SHAPESHIFTER_KEEPER": "Cajado Earthrune",
  "2H_SHAPESHIFTER_AVALON": "Cajado Lightcaller",

  // Offhands
  OFF_SHIELD: "Escudo",
  OFF_TOWERSHIELD_UNDEAD: "Sarcófago",
  OFF_SHIELD_HELL: "Caitiff",
  OFF_SPIKEDSHIELD_MORGANA: "Quebra-Faces",
  OFF_SHIELD_AVALON: "Égide Astral",
  OFF_TORCH: "Tocha",
  OFF_HORN_KEEPER: "Chamador da Névoa",
  OFF_TALISMAN_AVALON: "Quebra-Cripta",
  OFF_CENSER_AVALON: "Incensário Celestial",
  OFF_JESTERCANE_HELL: "Bengala de Leering",
  OFF_LAMP_UNDEAD: "Vela da Cripta",
  OFF_BOOK: "Tomo de Feitiços",
  OFF_ORB_MORGANA: "Olho dos Segredos",
  OFF_DEMONSKULL_HELL: "Muisak",
  OFF_TOTEM_KEEPER: "Raiz Vital",

  // Capes
  CAPE: "Capa Comum",
  CAPEITEM_FW_THETFORD: "Capa de Thetford",
  CAPEITEM_FW_LYMHURST: "Capa de Lymhurst",
  CAPEITEM_FW_MARTLOCK: "Capa de Martlock",
  CAPEITEM_FW_BRIDGEWATCH: "Capa de Bridgewatch",
  CAPEITEM_FW_FORTSTERLING: "Capa de Fort Sterling",
  CAPEITEM_FW_CAERLEON: "Capa de Caerleon",
  CAPEITEM_FW_BRECILIEN: "Capa de Brecilien",
  CAPEITEM_UNDEAD: "Capa Morta-Viva",
  CAPEITEM_KEEPER: "Capa dos Guardiões",
  CAPEITEM_MORGANA: "Capa de Morgana",
  CAPEITEM_DEMON: "Capa Demoníaca",
  CAPEITEM_HERETIC: "Capa Herege",
  CAPEITEM_AVALON: "Capa de Avalon",
  CAPEITEM_SMUGGLER: "Capa de Contrabandista",

  // Mounts
  MOUNT_HORSE: "Cavalo de Montaria",
  MOUNT_ARMORED_HORSE: "Cavalo Blindado",
  MOUNT_OX: "Boi de Transporte",
  MOUNT_GIANTSTAG: "Cervo Gigante",
  MOUNT_DIREWOLF: "Lobo Terrível",
  MOUNT_COUGAR_KEEPER: "Garra-Veloz",
  MOUNT_DIREBOAR_FW_LYMHURST: "Javali de Lymhurst",
  MOUNT_SWAMPDRAGON_FW_THETFORD: "Salamandra de Thetford",
  MOUNT_RAM_FW_MARTLOCK: "Carneiro de Martlock",
  MOUNT_DIREBEAR_FW_FORTSTERLING: "Urso de Fort Sterling",
  MOUNT_MOABIRD_FW_BRIDGEWATCH: "Ave Terror de Bridgewatch",
  MOUNT_GREYWOLF_FW_CAERLEON: "Lobo Cinzento de Caerleon",
  MOUNT_OWL_FW_BRECILIEN: "Coruja de Brecilien",
  MOUNT_MORGANA_RAVEN: "Corvo de Morgana",
  MOUNT_HORSE_UNDEAD: "Cavalo Espectral",
  MOUNT_MAMMOTH_TRANSPORT: "Mamute de Transporte",
};

const ARMOR_SLOTS: Record<string, string> = {
  HEAD: "Elmo / Capuz",
  ARMOR: "Armadura / Robe",
  SHOES: "Botas / Sandálias",
};

const ARMOR_MATERIAL: Record<string, string> = {
  CLOTH: "Tecido",
  LEATHER: "Couro",
  PLATE: "Placas",
};

const ARMOR_FAMILY: Record<string, string> = {
  SET1: "Clássico",
  SET2: "Especialista",
  SET3: "Mestre",
  KEEPER: "Guardião",
  HELL: "Infernal",
  UNDEAD: "Morto-Vivo",
  MORGANA: "Morgana",
  AVALON: "Avaloniano",
  ROYAL: "Real",
  FEY: "Feérico",
  MISTS: "Névoas",
};

export function getWeaponFamilyKey(itemType: string): string {
  return itemType
    .replace(/^T\d+_/, "")
    .replace(/@\d+$/, "")
    .trim();
}

function formatFallbackName(familyKey: string): string {
  // Handle standard armor pieces nicely (e.g. HEAD_CLOTH_KEEPER -> Capuz Tecido Guardião)
  const armorMatch = familyKey.match(
    /^(HEAD|ARMOR|SHOES)_(CLOTH|LEATHER|PLATE)_([A-Z0-9_]+)$/
  );
  if (armorMatch) {
    const [, slot, mat, variant] = armorMatch;
    const slotLabel =
      slot === "HEAD"
        ? mat === "CLOTH"
          ? "Capuz"
          : mat === "LEATHER"
          ? "Capuz"
          : "Elmo"
        : slot === "ARMOR"
        ? mat === "CLOTH"
          ? "Robe"
          : mat === "LEATHER"
          ? "Casaco"
          : "Armadura"
        : mat === "CLOTH"
        ? "Sandálias"
        : mat === "LEATHER"
        ? "Sapatos"
        : "Botas";
    const famLabel =
      ARMOR_FAMILY[variant] ??
      variant
        .split("_")
        .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
        .join(" ");
    return `${slotLabel} de ${ARMOR_MATERIAL[mat] ?? mat} (${famLabel})`;
  }

  const cleaned = familyKey
    .replace(/^(2H|MAIN|OFF|CAPEITEM|MOUNT)_/, "")
    .replace(/_/g, " ")
    .toLowerCase();

  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase()) || ARMOR_SLOTS[familyKey] || familyKey;
}

export function parseAlbionItem(
  itemType: string,
  quality = 1
): ParsedAlbionItem {
  const tierMatch = itemType.match(/^T(\d+)_/);
  const enchantMatch = itemType.match(/@(\d+)$/);

  const tier = tierMatch ? Number(tierMatch[1]) : null;
  const enchantment = enchantMatch ? Number(enchantMatch[1]) : 0;
  const familyKey = getWeaponFamilyKey(itemType);
  const safeQuality = Math.min(5, Math.max(1, Math.round(quality || 1)));
  const qMeta = QUALITY_META[safeQuality] ?? QUALITY_META[1];

  const tierLabel = tier
    ? enchantment > 0
      ? `T${tier}.${enchantment}`
      : `T${tier}`
    : "";

  const displayName = KNOWN_ITEMS[familyKey] ?? formatFallbackName(familyKey);

  return {
    rawType: itemType,
    familyKey,
    displayName,
    tier,
    enchantment,
    tierLabel,
    quality: safeQuality,
    qualityName: qMeta.name,
    borderClass: qMeta.borderClass,
    badgeBgClass: qMeta.badgeBgClass,
  };
}
