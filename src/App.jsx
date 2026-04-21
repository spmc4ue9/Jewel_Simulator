import React, { useMemo, useRef, useState } from "react";

const SUITS = ["m", "p", "s"];
const HONORS_4P = ["east", "south", "west", "north", "white", "green", "red"];
const HONORS_3P = ["east", "south", "west", "north", "white", "green", "red"];
const FLOWERS_3P = ["spring", "summer", "autumn", "winter"];

const TILE_LABELS = {
  east: "東",
  south: "南",
  west: "西",
  north: "北",
  white: "白",
  green: "發",
  red: "中",
  spring: "春",
  summer: "夏",
  autumn: "秋",
  winter: "冬",
};

const SPECIAL_TILE_META = {
  turquoise_5m: { base: "5m", label: "ターコイズ5m" },
  lapis_5m: { base: "5m", label: "ラピス5m" },
  amethyst_5s: { base: "5s", label: "アメジスト5s" },
  tourmaline_5s: { base: "5s", label: "トルマリン5s" },
  amethyst_5p: { base: "5p", label: "アメジスト5p" },
  pearl_5p: { base: "5p", label: "パール5p" },
  pearl_west: { base: "west", label: "パール西" },
  garnet_north: { base: "north", label: "ガネクリ北" },
  amethyst_white: { base: "white", label: "アメジスト白" },
  gold_green: { base: "green", label: "ゴールド發" },
  blackdiamond_red: { base: "red", label: "ブラックダイヤ中" },

  red_5p: { base: "5p", label: "赤5p" },
  gold_5p: { base: "5p", label: "金5p" },
  rocket_5p: { base: "5p", label: "ロケット5p" },
  red_5s: { base: "5s", label: "赤5s" },
  gold_5s: { base: "5s", label: "金5s" },
  rocket_5s: { base: "5s", label: "ロケット5s" },
  rocket_summer: { base: "summer", label: "ロケット夏" },
  rocket_north: { base: "north", label: "ロケット北" },
  white_potchi: { base: "white", label: "白ポッチ" },
};

const BONUS_TILE_CONFIG_4P = [
  {
    key: "5m",
    title: "5m",
    normalId: "5m",
    normalLabel: "通常5m",
    variants: [
      { id: "turquoise_5m", label: "ターコイズ" },
      { id: "lapis_5m", label: "ラピスラズリ" },
    ],
  },
  {
    key: "5s",
    title: "5s",
    normalId: "5s",
    normalLabel: "通常5s",
    variants: [
      { id: "amethyst_5s", label: "アメジスト" },
      { id: "tourmaline_5s", label: "トルマリン" },
    ],
  },
  {
    key: "5p",
    title: "5p",
    normalId: "5p",
    normalLabel: "通常5p",
    variants: [
      { id: "amethyst_5p", label: "アメジスト" },
      { id: "pearl_5p", label: "パール" },
    ],
  },
  {
    key: "west",
    title: "西",
    normalId: "west",
    normalLabel: "通常西",
    variants: [{ id: "pearl_west", label: "パール" }],
  },
  {
    key: "north",
    title: "北",
    normalId: "north",
    normalLabel: "通常北",
    variants: [{ id: "garnet_north", label: "ガネクリ" }],
  },
  {
    key: "white",
    title: "白",
    normalId: "white",
    normalLabel: "通常白",
    variants: [{ id: "amethyst_white", label: "アメジスト" }],
  },
  {
    key: "green",
    title: "發",
    normalId: "green",
    normalLabel: "通常發",
    variants: [{ id: "gold_green", label: "ゴールド" }],
  },
  {
    key: "red",
    title: "中",
    normalId: "red",
    normalLabel: "通常中",
    variants: [{ id: "blackdiamond_red", label: "ブラックダイヤ" }],
  },
];

const BONUS_TILE_CONFIG_3P = [
  {
    key: "5p",
    title: "5p",
    normalId: "5p",
    normalLabel: "通常5p",
    variants: [
      { id: "red_5p", label: "赤" },
      { id: "gold_5p", label: "金" },
      { id: "rocket_5p", label: "ロケット" },
    ],
  },
  {
    key: "5s",
    title: "5s",
    normalId: "5s",
    normalLabel: "通常5s",
    variants: [
      { id: "red_5s", label: "赤" },
      { id: "gold_5s", label: "金" },
      { id: "rocket_5s", label: "ロケット" },
    ],
  },
  {
    key: "summer",
    title: "夏",
    normalId: "summer",
    normalLabel: "通常夏",
    variants: [{ id: "rocket_summer", label: "ロケット" }],
  },
  {
    key: "north",
    title: "北",
    normalId: "north",
    normalLabel: "通常北",
    variants: [{ id: "rocket_north", label: "ロケット" }],
  },
  {
    key: "white",
    title: "白",
    normalId: "white",
    normalLabel: "通常白",
    variants: [{ id: "white_potchi", label: "白ポッチ" }],
  },
];

const DEFAULT_BONUS_COUNTS_4P = {
  turquoise_5m: 1,
  lapis_5m: 1,
  amethyst_5s: 1,
  tourmaline_5s: 1,
  amethyst_5p: 1,
  pearl_5p: 1,
  pearl_west: 1,
  garnet_north: 1,
  amethyst_white: 1,
  gold_green: 1,
  blackdiamond_red: 1,
};

const DETAIL_RULE_OPTIONS = [
  { key: "normal", label: "通常ルール" },
  { key: "five_rocket", label: "五等ロケットサンマ" },
  { key: "white_mighty", label: "白マイティフィーバー" },
  { key: "imaginary_chinitsu", label: "イマジナリー清一色" },
  { key: "thirteen_sprint", label: "十三不塔スプリント" },
];

const DEFAULT_BONUS_COUNTS_3P = {
  red_5p: 2,
  gold_5p: 1,
  rocket_5p: 1,
  red_5s: 2,
  gold_5s: 1,
  rocket_5s: 1,
  rocket_summer: 1,
  rocket_north: 1,
  white_potchi: 1,
};

function getModeMeta(mode) {
  if (mode === "3p") {
    return {
      title: "3人麻雀",
      handSize: 13,
      suits: ["m", "p", "s"],
      honors: HONORS_3P,
      flowers: FLOWERS_3P,
      bonusConfig: BONUS_TILE_CONFIG_3P,
      defaultBonusCounts: DEFAULT_BONUS_COUNTS_3P,
    };
  }

  return {
    title: "4人麻雀",
    handSize: 13,
    suits: SUITS,
    honors: HONORS_4P,
    flowers: [],
    bonusConfig: BONUS_TILE_CONFIG_4P,
    defaultBonusCounts: DEFAULT_BONUS_COUNTS_4P,
  };
}

function tileLabel(tile) {
  if (SPECIAL_TILE_META[tile]) return SPECIAL_TILE_META[tile].label;
  if (TILE_LABELS[tile]) return TILE_LABELS[tile];
  return tile;
}

function normalizeTile(tile) {
  return SPECIAL_TILE_META[tile]?.base ?? tile;
}

function isFlowerTileBase(tileBase) {
  return FLOWERS_3P.includes(tileBase);
}

function getSpecialAreaType(mode, detailRule) {
  if (mode !== "3p") return "flowerNorth";
  if (detailRule === "white_mighty" || detailRule === "imaginary_chinitsu" || detailRule === "thirteen_sprint") {
    return "gari";
  }
  return "flowerNorth";
}

function getSpecialAreaTitle(mode, detailRule) {
  return getSpecialAreaType(mode, detailRule) === "gari" ? "ガリ" : "華牌・北";
}

function getDiscardDestination(tile, mode, detailRule) {
  if (mode !== "3p") return "discard";

  const base = normalizeTile(tile);
  const isFlower = isFlowerTileBase(base);

  if (detailRule === "normal") {
    return isFlower ? "flowerNorth" : "discard";
  }

  if (detailRule === "five_rocket") {
    return isFlower || base === "north" ? "flowerNorth" : "discard";
  }

  if (detailRule === "white_mighty" || detailRule === "imaginary_chinitsu" || detailRule === "thirteen_sprint") {
    return isFlower || base === "1m" || base === "9m" || base === "north" ? "gari" : "discard";
  }

  return "discard";
}

function createEmptyGariCounts() {
  return {
    "1m": 0,
    "9m": 0,
    north: 0,
    flower: 0,
  };
}

function getGariCountKey(tile) {
  const base = normalizeTile(tile);
  if (base === "1m" || base === "9m" || base === "north") return base;
  if (isFlowerTileBase(base)) return "flower";
  return null;
}

function normalizeSprintBase(baseTile, detailRule) {
  if (detailRule === "thirteen_sprint" && isFlowerTileBase(baseTile)) return "flower";
  return baseTile;
}

function getStandardTileSortKey(tile) {
  const base = normalizeTile(tile);
  const honorOrder = {
    east: 41,
    south: 42,
    west: 43,
    north: 44,
    white: 45,
    green: 46,
    red: 47,
    spring: 51,
    summer: 52,
    autumn: 53,
    winter: 54,
  };

  const variantOrder = {
    turquoise_5m: 1,
    lapis_5m: 2,
    amethyst_5p: 1,
    pearl_5p: 2,
    amethyst_5s: 1,
    tourmaline_5s: 2,
    pearl_west: 1,
    garnet_north: 1,
    amethyst_white: 1,
    gold_green: 1,
    blackdiamond_red: 1,
    red_5p: 1,
    gold_5p: 2,
    rocket_5p: 3,
    red_5s: 1,
    gold_5s: 2,
    rocket_5s: 3,
    rocket_summer: 1,
    rocket_north: 1,
    white_potchi: 1,
  };

  if (honorOrder[base]) return honorOrder[base] * 10 + (variantOrder[tile] ?? 0);

  const match = base.match(/^(\d)([mps])$/);
  if (!match) return 9999;

  const [, numStr, suit] = match;
  const suitBase = { m: 10, p: 20, s: 30 }[suit];
  const num = Number(numStr);
  return (suitBase + num) * 10 + (variantOrder[tile] ?? 0);
}

function getThreePlayerSpecialSortKey(tile) {
  const base = normalizeTile(tile);
  const variantOrder = {
    red_5p: 1,
    gold_5p: 2,
    rocket_5p: 3,
    red_5s: 1,
    gold_5s: 2,
    rocket_5s: 3,
    rocket_north: 1,
    white_potchi: 1,
    rocket_summer: 1,
  };

  const order = {
    "1m": 1,
    "9m": 2,
    "1p": 3,
    "1s": 4,
    "2p": 5,
    "2s": 6,
    "3p": 7,
    "3s": 8,
    "4p": 9,
    "4s": 10,
    "5p": 11,
    "5s": 12,
    "6p": 13,
    "6s": 14,
    "7p": 15,
    "7s": 16,
    "8p": 17,
    "8s": 18,
    "9p": 19,
    "9s": 20,
    east: 21,
    south: 22,
    west: 23,
    north: 24,
    white: 25,
    green: 26,
    red: 27,
    spring: 28,
    summer: 29,
    autumn: 30,
    winter: 31,
  };

  return (order[base] ?? 999) * 10 + (variantOrder[tile] ?? 0);
}

function tileSortKey(tile, sortMode = "standard", gameMode = "4p") {
  if (gameMode === "3p" && sortMode === "special") {
    return getThreePlayerSpecialSortKey(tile);
  }
  return getStandardTileSortKey(tile);
}

function shuffle(array) {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function createTileSet(config) {
  const modeMeta = getModeMeta(config.mode);
  const tiles = [];
  const specialCounts = config.specialTileCounts ?? modeMeta.defaultBonusCounts;
  const bonusConfig = modeMeta.bonusConfig;

  const isThreePlayerM = config.mode === "3p";

  for (const suit of modeMeta.suits) {
    const start = suit === "m" && isThreePlayerM ? 1 : 1;
    const end = suit === "m" && isThreePlayerM ? 9 : 9;

    for (let n = start; n <= end; n += 1) {
      if (isThreePlayerM && suit === "m" && n >= 2 && n <= 8) continue;

      const baseId = `${n}${suit}`;
      const bonusDef = bonusConfig.find((item) => item.normalId === baseId);
      if (!bonusDef) {
        for (let i = 0; i < 4; i += 1) tiles.push(baseId);
        continue;
      }

      let specialTotal = 0;
      for (const variant of bonusDef.variants) {
        const count = Math.max(0, Math.min(4, Number(specialCounts[variant.id]) || 0));
        specialTotal += count;
        for (let i = 0; i < count; i += 1) tiles.push(variant.id);
      }

      const normalCount = Math.max(0, 4 - specialTotal);
      for (let i = 0; i < normalCount; i += 1) tiles.push(baseId);
    }
  }

  for (const honor of modeMeta.honors) {
    const bonusDef = bonusConfig.find((item) => item.normalId === honor);
    if (!bonusDef) {
      for (let i = 0; i < 4; i += 1) tiles.push(honor);
      continue;
    }

    let specialTotal = 0;
    for (const variant of bonusDef.variants) {
      const count = Math.max(0, Math.min(4, Number(specialCounts[variant.id]) || 0));
      specialTotal += count;
      for (let i = 0; i < count; i += 1) tiles.push(variant.id);
    }

    const normalCount = Math.max(0, 4 - specialTotal);
    for (let i = 0; i < normalCount; i += 1) tiles.push(honor);
  }

  for (const flower of modeMeta.flowers) {
    const bonusDef = bonusConfig.find((item) => item.normalId === flower);
    if (!bonusDef) {
      tiles.push(flower);
      continue;
    }

    let specialAdded = false;
    for (const variant of bonusDef.variants) {
      const count = Math.max(0, Math.min(1, Number(specialCounts[variant.id]) || 0));
      if (count > 0 && !specialAdded) {
        tiles.push(variant.id);
        specialAdded = true;
      }
    }

    if (!specialAdded) {
      tiles.push(flower);
    }
  }

  return tiles;
}

function getDoraFromIndicator(indicator) {
  const tile = normalizeTile(indicator);

  const honorCycle = {
    east: "south",
    south: "west",
    west: "north",
    north: "east",
    white: "green",
    green: "red",
    red: "white",
  };

  const flowerCycle = {
    spring: "summer",
    summer: "autumn",
    autumn: "winter",
    winter: "spring",
  };

  if (honorCycle[tile]) return honorCycle[tile];
  if (flowerCycle[tile]) return flowerCycle[tile];

  const m = tile.match(/^(\d)([mps])$/);
  if (!m) return tile;
  const n = Number(m[1]);
  const suit = m[2];
  return `${n === 9 ? 1 : n + 1}${suit}`;
}

function getUraIndicators(uraDoraIndicators) {
  return [...(uraDoraIndicators ?? [])];
}


const FOUR_PLAYER_BASE_TILES = [
  "1m", "2m", "3m", "4m", "5m", "6m", "7m", "8m", "9m",
  "1p", "2p", "3p", "4p", "5p", "6p", "7p", "8p", "9p",
  "1s", "2s", "3s", "4s", "5s", "6s", "7s", "8s", "9s",
  "east", "south", "west", "north", "white", "green", "red",
];

const THREE_PLAYER_BASE_TILES = [
  "1m", "9m",
  "1p", "2p", "3p", "4p", "5p", "6p", "7p", "8p", "9p",
  "1s", "2s", "3s", "4s", "5s", "6s", "7s", "8s", "9s",
  "east", "south", "west", "north", "white", "green", "red",
  "spring", "summer", "autumn", "winter",
];

const KOKUSHI_4P_BASES = ["1m", "9m", "1p", "9p", "1s", "9s", "east", "south", "west", "north", "white", "green", "red"];
const KOKUSHI_3P_BASES = ["1m", "9m", "1p", "9p", "1s", "9s", "east", "south", "west", "north", "white", "green", "red"];
const WIND_BASES = ["east", "south", "west", "north"];

function getMaxTileCopies(baseTile) {
  return isFlowerTileBase(baseTile) ? 1 : 4;
}

function buildBaseCounts(tiles, detailRule = "normal") {
  const counts = new Map();
  for (const tile of tiles) {
    const base = normalizeSprintBase(normalizeTile(tile), detailRule);
    counts.set(base, (counts.get(base) ?? 0) + 1);
  }
  return counts;
}

function getCandidateTilesForRule(mode, detailRule) {
  if (mode === "4p") return FOUR_PLAYER_BASE_TILES;
  if (detailRule === "imaginary_chinitsu") {
    return THREE_PLAYER_BASE_TILES.filter((tile) => tile !== "1m" && tile !== "9m");
  }
  return THREE_PLAYER_BASE_TILES;
}

function tileToRuleKey(baseTile, mode, detailRule) {
  if (mode === "3p" && detailRule === "imaginary_chinitsu") {
    if (baseTile === "1m" || baseTile === "9m") return null;
    const match = baseTile.match(/^(\d)([ps])$/);
    if (match) return `n${match[1]}`;
  }
  return baseTile;
}

function buildRuleCounts(tiles, mode, detailRule) {
  const counts = new Map();
  for (const tile of tiles) {
    const base = normalizeTile(tile);
    const key = tileToRuleKey(base, mode, detailRule);
    if (!key) {
      return { valid: false, counts: new Map() };
    }
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return { valid: true, counts };
}

function getRuleOrderedKeys(mode, detailRule) {
  if (mode === "3p" && detailRule === "imaginary_chinitsu") {
    return [
      "n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8", "n9",
      "east", "south", "west", "north", "white", "green", "red",
      "spring", "summer", "autumn", "winter",
    ];
  }
  return mode === "4p" ? FOUR_PLAYER_BASE_TILES : THREE_PLAYER_BASE_TILES;
}

function getSequenceKeys(key) {
  const standardMatch = key.match(/^(\d)([mps])$/);
  if (standardMatch) {
    const num = Number(standardMatch[1]);
    const suit = standardMatch[2];
    if (num > 7) return null;
    return [`${num}${suit}`, `${num + 1}${suit}`, `${num + 2}${suit}`];
  }

  const imaginaryMatch = key.match(/^n(\d)$/);
  if (imaginaryMatch) {
    const num = Number(imaginaryMatch[1]);
    if (num > 7) return null;
    return [`n${num}`, `n${num + 1}`, `n${num + 2}`];
  }

  return null;
}

function canFormAllMelds(counts, orderedKeys) {
  let targetKey = null;
  for (const key of orderedKeys) {
    if ((counts.get(key) ?? 0) > 0) {
      targetKey = key;
      break;
    }
  }
  if (!targetKey) return true;

  const currentCount = counts.get(targetKey) ?? 0;

  if (currentCount >= 3) {
    counts.set(targetKey, currentCount - 3);
    if (canFormAllMelds(counts, orderedKeys)) {
      counts.set(targetKey, currentCount);
      return true;
    }
    counts.set(targetKey, currentCount);
  }

  const sequenceKeys = getSequenceKeys(targetKey);
  if (sequenceKeys && sequenceKeys.every((key) => (counts.get(key) ?? 0) > 0)) {
    for (const key of sequenceKeys) counts.set(key, (counts.get(key) ?? 0) - 1);
    if (canFormAllMelds(counts, orderedKeys)) {
      for (const key of sequenceKeys) counts.set(key, (counts.get(key) ?? 0) + 1);
      return true;
    }
    for (const key of sequenceKeys) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return false;
}

function isStandardWinning(tiles, mode, detailRule) {
  if (tiles.length % 3 !== 2) return false;
  const { valid, counts } = buildRuleCounts(tiles, mode, detailRule);
  if (!valid) return false;
  const orderedKeys = getRuleOrderedKeys(mode, detailRule);

  for (const key of orderedKeys) {
    const count = counts.get(key) ?? 0;
    if (count >= 2) {
      counts.set(key, count - 2);
      if (canFormAllMelds(counts, orderedKeys)) {
        counts.set(key, count);
        return true;
      }
      counts.set(key, count);
    }
  }
  return false;
}

function isSevenPairsWinning(tiles, allowQuad = false, mode = "4p", detailRule = "normal") {
  if (tiles.length !== 14) return false;
  const { valid, counts } = buildRuleCounts(tiles, mode, detailRule);
  if (!valid) return false;
  const values = [...counts.values()];
  if (allowQuad) {
    return values.every((count) => count % 2 === 0) && values.reduce((sum, count) => sum + count / 2, 0) === 7;
  }
  return values.length === 7 && values.every((count) => count === 2);
}

function isKokushiWinning(tiles, mode) {
  if (tiles.length !== 14) return false;
  const bases = tiles.map((tile) => normalizeTile(tile));
  const required = mode === "4p" ? KOKUSHI_4P_BASES : KOKUSHI_3P_BASES;
  const counts = new Map();
  for (const base of bases) {
    if (!required.includes(base)) return false;
    counts.set(base, (counts.get(base) ?? 0) + 1);
  }
  let pairCount = 0;
  for (const key of required) {
    const count = counts.get(key) ?? 0;
    if (count === 0) return false;
    if (count >= 2) pairCount += 1;
  }
  return pairCount === 1;
}

function isBigFourWindsWinning(tiles, mode, detailRule) {
  if (!isStandardWinning(tiles, mode, detailRule)) return false;
  const counts = buildBaseCounts(tiles);
  return WIND_BASES.every((tile) => (counts.get(tile) ?? 0) >= 3);
}

function hasNoTaatsuOrMentsu(tiles, mode, detailRule, allowSinglePair) {
  const bases = tiles.map((tile) => {
    const base = normalizeTile(tile);
    if (detailRule === "thirteen_sprint" && isFlowerTileBase(base)) return "flower";
    return base;
  });
  const counts = new Map();
  for (const base of bases) counts.set(base, (counts.get(base) ?? 0) + 1);

  let pairKinds = 0;
  for (const [base, count] of counts.entries()) {
    if (count >= 3) return false;
    if (count === 2) pairKinds += 1;
  }
  if (allowSinglePair) {
    if (pairKinds !== 1) return false;
  } else if (pairKinds !== 0) {
    return false;
  }

  const suitNumbers = new Map();
  for (const base of counts.keys()) {
    const match = base.match(/^(\d)([mps])$/);
    if (!match) continue;
    const num = Number(match[1]);
    const suit = match[2];
    if (!suitNumbers.has(suit)) suitNumbers.set(suit, []);
    suitNumbers.get(suit).push(num);
  }

  for (const nums of suitNumbers.values()) {
    nums.sort((a, b) => a - b);
    for (let i = 0; i < nums.length; i += 1) {
      for (let j = i + 1; j < nums.length; j += 1) {
        if (Math.abs(nums[i] - nums[j]) <= 2) return false;
      }
    }
  }

  return true;
}

function isThirteenSprintWinning(tiles) {
  if (tiles.length !== 14) return false;
  return hasNoTaatsuOrMentsu(tiles, "3p", "thirteen_sprint", true) ||
    hasNoTaatsuOrMentsu(tiles, "3p", "thirteen_sprint", false);
}

function evaluateWinningForms(tiles, mode, detailRule) {
  const allowQuadSevenPairs = mode === "3p" && (
    detailRule === "five_rocket" ||
    detailRule === "white_mighty" ||
    detailRule === "imaginary_chinitsu"
  );

  const standard = detailRule === "thirteen_sprint" ? false : isStandardWinning(tiles, mode, detailRule);
  const sevenPairs = detailRule === "thirteen_sprint" ? false : isSevenPairsWinning(tiles, allowQuadSevenPairs, mode, detailRule);
  const kokushiAllowed = !(mode === "3p" && detailRule === "imaginary_chinitsu") && detailRule !== "thirteen_sprint";
  const kokushi = kokushiAllowed ? isKokushiWinning(tiles, mode) : false;
  const bigFourWinds = standard ? isBigFourWindsWinning(tiles, mode, detailRule) : false;
  const thirteenSprint = mode === "3p" && detailRule === "thirteen_sprint" ? isThirteenSprintWinning(tiles) : false;

  return { standard, sevenPairs, kokushi, bigFourWinds, thirteenSprint };
}

function isWinningByRule(tiles, mode, detailRule, winningTileBase) {
  const forms = evaluateWinningForms(tiles, mode, detailRule);

  if (mode === "4p") {
    return forms.standard || forms.sevenPairs || forms.kokushi;
  }

  if (detailRule === "normal") {
    return forms.standard || forms.sevenPairs || forms.kokushi;
  }

  if (detailRule === "five_rocket") {
    if (winningTileBase === "north") {
      return forms.kokushi || forms.bigFourWinds;
    }
    return forms.standard || forms.sevenPairs || forms.kokushi;
  }

  if (detailRule === "white_mighty") {
    if (winningTileBase === "1m" || winningTileBase === "9m") {
      return forms.kokushi;
    }
    if (winningTileBase === "north") {
      return forms.kokushi || forms.bigFourWinds;
    }
    return forms.standard || forms.sevenPairs || forms.kokushi;
  }

  if (detailRule === "imaginary_chinitsu") {
    if (winningTileBase === "1m" || winningTileBase === "9m") return false;
    if (winningTileBase === "north") return forms.bigFourWinds;
    return forms.standard || forms.sevenPairs;
  }

  if (detailRule === "thirteen_sprint") {
    return forms.thirteenSprint;
  }

  return false;
}

function sortTileListForDisplay(tiles, sortMode, mode) {
  return [...tiles].sort((a, b) => tileSortKey(a, sortMode, mode) - tileSortKey(b, sortMode, mode));
}

function computeWaitTilesForRule(baseTiles, mode, detailRule, sortMode = "standard") {
  const candidateTiles = getCandidateTilesForRule(mode, detailRule);
  const baseCounts = buildBaseCounts(baseTiles, detailRule);
  const waits = [];

  for (const candidate of candidateTiles) {
    const candidateBase = normalizeTile(candidate);
    const canonicalCandidateBase = normalizeSprintBase(candidateBase, detailRule);
    const maxCopies =
      detailRule === "thirteen_sprint" && canonicalCandidateBase === "flower"
        ? 4
        : canonicalCandidateBase === "flower"
          ? 1
          : getMaxTileCopies(candidateBase);

    if ((baseCounts.get(canonicalCandidateBase) ?? 0) >= maxCopies) continue;

    const nextTiles = [...baseTiles, candidate];
    if (isWinningByRule(nextTiles, mode, detailRule, candidateBase)) {
      waits.push(canonicalCandidateBase === "flower" ? "spring" : candidateBase);
    }
  }

  return sortTileListForDisplay([...new Set(waits)], sortMode, mode);
}

function buildThirteenSprintGariSelections(gariTiles, pickCount) {
  if (pickCount < 0) return [];
  if (pickCount === 0) return [[]];
  if (gariTiles.length < pickCount) return [];

  const counts = new Map();
  for (const tile of gariTiles) {
    counts.set(tile, (counts.get(tile) ?? 0) + 1);
  }

  const entries = [...counts.entries()];
  const selections = [];

  function dfs(index, remaining, current) {
    if (remaining === 0) {
      selections.push([...current]);
      return;
    }
    if (index >= entries.length) return;

    const [tile, count] = entries[index];
    const maxTake = Math.min(count, remaining);

    for (let take = 0; take <= maxTake; take += 1) {
      for (let i = 0; i < take; i += 1) current.push(tile);
      dfs(index + 1, remaining - take, current);
      for (let i = 0; i < take; i += 1) current.pop();
    }
  }

  dfs(0, pickCount, []);
  return selections;
}

function computeThirteenSprintWaits(baseVisibleTiles, gariTiles, sortMode = "standard") {
  const requiredGariCount = 13 - baseVisibleTiles.length;
  if (requiredGariCount < 0) return [];
  if (requiredGariCount > gariTiles.length) return [];

  const selections = buildThirteenSprintGariSelections(gariTiles, requiredGariCount);
  const waits = [];

  for (const selection of selections) {
    waits.push(...computeWaitTilesForRule([...baseVisibleTiles, ...selection], "3p", "thirteen_sprint", sortMode));
  }

  return sortTileListForDisplay([...new Set(waits)], sortMode, "3p");
}

function countTiles(hand) {
  const counts = new Map();
  for (const tile of hand) {
    const key = normalizeTile(tile);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function countAnkanTargets(hand, mode, detailRule) {
  const counts = new Map();

  for (const tile of hand) {
    const base = normalizeTile(tile);
    const key = tileToRuleKey(base, mode, detailRule) ?? base;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}

function getAnkanDisplayLabel(tileKey, mode, detailRule) {
  if (mode === "3p" && detailRule === "imaginary_chinitsu") {
    const match = tileKey.match(/^n(\d)$/);
    if (match) return `n${match[1]}`;
  }
  return tileLabel(tileKey);
}

function sortHand(hand, sortMode = "standard", gameMode = "4p") {
  return [...hand].sort((a, b) => tileSortKey(a, sortMode, gameMode) - tileSortKey(b, sortMode, gameMode));
}

function drawFromWall(state, fromDeadWall = false) {
  if (state.wallIndex >= state.liveWall.length) return null;
  const tile = state.liveWall[state.wallIndex];
  return {
    tile,
    wallIndex: state.wallIndex + 1,
  };
}

function getDetailRuleLabel(detailRule) {
  return DETAIL_RULE_OPTIONS.find((option) => option.key === detailRule)?.label ?? "通常ルール";
}

function buildInitialGame(config) {
  const modeMeta = getModeMeta(config.mode);
  const fullSet = shuffle(createTileSet(config));

  const doraIndicators = [];
  const uraDoraIndicators = [];
  const wall = [...fullSet];

  const doraTile = wall.pop() ?? null;
  const uraTile = wall.pop() ?? null;
  if (doraTile) doraIndicators.push(doraTile);
  if (uraTile) uraDoraIndicators.push(uraTile);

  const hand = sortHand(wall.slice(0, modeMeta.handSize), config.sortMode, config.mode);
  const firstDraw = wall[modeMeta.handSize] ?? null;

  return {
    config: {
      mode: config.mode,
      sortMode: config.sortMode,
      detailRule: config.detailRule,
      specialTileCounts: { ...config.specialTileCounts },
    },
    liveWall: wall,
    deadWall: [],
    wallIndex: firstDraw ? modeMeta.handSize + 1 : modeMeta.handSize,
    deadWallDrawIndex: -1,
    hand,
    drawnTile: firstDraw,
    discards: [],
    flowerNorthTiles: [],
    gariCounts: createEmptyGariCounts(),
    gariFlowerTiles: [],
    melds: [],
    doraIndicators,
    uraDoraIndicators,
    status: firstDraw
      ? `${tileLabel(firstDraw)} をツモりました。打牌してください。`
      : "山が不足しています。",
    ended: !firstDraw,
    uraDoraVisible: false,
  };
}

function getTileImageFilename(tile) {
  if (SPECIAL_TILE_META[tile]) return `${tile}.png`;

  const honorFilenameMap = {
    east: "東.png",
    south: "南.png",
    west: "西.png",
    north: "北.png",
    white: "白.png",
    green: "發.png",
    red: "中.png",
    spring: "春.png",
    summer: "夏.png",
    autumn: "秋.png",
    winter: "冬.png",
  };

  if (honorFilenameMap[tile]) return honorFilenameMap[tile];
  return `${tile}.png`;
}

function getTileImageSrc(tile) {
  return `/tiles/${getTileImageFilename(tile)}`;
}

function Tile({ tile, onClick, faded = false, offsetRight = false }) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      style={{
        minWidth: 52,
        height: 68,
        borderRadius: 0,
        border: "none",
        outline: "none",
        boxShadow: "none",
        appearance: "none",
        WebkitAppearance: "none",
        background: "transparent",
        cursor: onClick ? "pointer" : "default",
        opacity: faded ? 0.75 : 1,
        whiteSpace: "nowrap",
        padding: 0,
        marginLeft: offsetRight ? 12 : 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flex: "0 0 auto",
      }}
      title={tileLabel(tile)}
    >
      {imgError ? (
        <span style={{ fontSize: 13, fontWeight: 700 }}>{tileLabel(tile)}</span>
      ) : (
        <img
          src={getTileImageSrc(tile)}
          alt={tileLabel(tile)}
          onError={() => setImgError(true)}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      )}
    </button>
  );
}

function nextAutoDrawState(state, fromDeadWall = false) {
  const result = drawFromWall(state, fromDeadWall);
  if (!result) {
    return {
      ...state,
      drawnTile: null,
      ended: true,
      status: fromDeadWall ? "嶺上牌を引けません。" : "山が尽きました。",
    };
  }

  const next = {
    ...state,
    drawnTile: result.tile,
    status: fromDeadWall
      ? `嶺上牌 ${tileLabel(result.tile)} をツモりました。打牌してください。`
      : `${tileLabel(result.tile)} をツモりました。打牌してください。`,
  };

  if (typeof result.wallIndex === "number") next.wallIndex = result.wallIndex;
  if (typeof result.deadWallDrawIndex === "number") next.deadWallDrawIndex = result.deadWallDrawIndex;
  return next;
}

function createDefaultConfig(mode = "4p") {
  const meta = getModeMeta(mode);
  return {
    mode,
    sortMode: "standard",
    detailRule: "normal",
    specialTileCounts: { ...meta.defaultBonusCounts },
  };
}

export default function App() {
  const [config, setConfig] = useState(() => createDefaultConfig("4p"));
  const [game, setGame] = useState(() => buildInitialGame(createDefaultConfig("4p")));
  const historyRef = useRef([]);
  const [historySize, setHistorySize] = useState(0);
  const [waitCheckResult, setWaitCheckResult] = useState(null);

  function cloneGameState(state) {
    return {
      ...state,
      config: state.config
        ? {
            ...state.config,
            detailRule: state.config.detailRule ?? "normal",
            specialTileCounts: { ...(state.config.specialTileCounts ?? {}) },
          }
        : state.config,
      liveWall: [...state.liveWall],
      deadWall: [...state.deadWall],
      hand: [...state.hand],
      discards: [...state.discards],
      flowerNorthTiles: [...(state.flowerNorthTiles ?? [])],
      gariCounts: { ...createEmptyGariCounts(), ...(state.gariCounts ?? {}) },
      gariFlowerTiles: [...(state.gariFlowerTiles ?? [])],
      melds: state.melds.map((meld) => ({
        ...meld,
        tiles: [...meld.tiles],
      })),
      doraIndicators: [...state.doraIndicators],
      uraDoraIndicators: [...(state.uraDoraIndicators ?? [])],
      uraDoraVisible: state.uraDoraVisible ?? false,
    };
  }

  function saveHistory(state) {
    historyRef.current.push(cloneGameState(state));
    setHistorySize(historyRef.current.length);
  }

  const sortedConcealedHand = useMemo(() => {
    return sortHand(game.hand, config.sortMode, config.mode);
  }, [game.hand, config.sortMode, config.mode]);

  const allTilesInHand = useMemo(() => {
    return game.drawnTile ? [...sortedConcealedHand, game.drawnTile] : sortedConcealedHand;
  }, [sortedConcealedHand, game.drawnTile]);

  const concealedCounts = useMemo(() => countTiles(allTilesInHand), [allTilesInHand]);
  const ankanTargetCounts = useMemo(
    () => countAnkanTargets(allTilesInHand, config.mode, config.detailRule),
    [allTilesInHand, config.mode, config.detailRule]
  );

  const ankanCandidates = useMemo(() => {
    return [...ankanTargetCounts.entries()]
      .filter(([, count]) => count >= 4)
      .map(([tile]) => tile)
      .sort((a, b) => {
        if (config.mode === "3p" && config.detailRule === "imaginary_chinitsu") {
          const aNum = Number(a.replace("n", ""));
          const bNum = Number(b.replace("n", ""));
          return aNum - bNum;
        }
        return tileSortKey(a, config.sortMode, config.mode) - tileSortKey(b, config.sortMode, config.mode);
      });
  }, [ankanTargetCounts, config.mode, config.detailRule, config.sortMode]);

  const remainingLive = Math.max(0, game.liveWall.length - game.wallIndex);
  const remainingDead = 0;
  const uraIndicators = useMemo(() => {
    if (!game.uraDoraVisible) return [];
    return getUraIndicators(game.uraDoraIndicators);
  }, [game.uraDoraVisible, game.uraDoraIndicators]);

  const modeMeta = getModeMeta(config.mode);
  const specialAreaType = getSpecialAreaType(config.mode, config.detailRule);

  function applyTileToSpecialArea(baseState, tile) {
    const destination = getDiscardDestination(tile, config.mode, config.detailRule);

    if (destination === "flowerNorth") {
      return {
        ...baseState,
        flowerNorthTiles: [...(baseState.flowerNorthTiles ?? []), tile],
        status: `${tileLabel(tile)} を${getSpecialAreaTitle(config.mode, config.detailRule)}欄へ移動しました。`,
      };
    }

    if (destination === "gari") {
      const key = getGariCountKey(tile);
      if (!key) return baseState;
      const base = normalizeTile(tile);
      return {
        ...baseState,
        gariCounts: {
          ...createEmptyGariCounts(),
          ...(baseState.gariCounts ?? {}),
          [key]: ((baseState.gariCounts ?? {})[key] ?? 0) + 1,
        },
        gariFlowerTiles: isFlowerTileBase(base)
          ? [...(baseState.gariFlowerTiles ?? []), base]
          : [...(baseState.gariFlowerTiles ?? [])],
        status: `${tileLabel(tile)} をガリとして抜きました。`,
      };
    }

    return {
      ...baseState,
      discards: [...baseState.discards, tile],
      status: `${tileLabel(tile)} を打牌しました。`,
    };
  }

  function undoOneTurn() {
    const prev = historyRef.current.pop();
    if (!prev) return;
    setHistorySize(historyRef.current.length);
    setGame(cloneGameState(prev));
    setWaitCheckResult(null);
    if (prev.config) {
      setConfig({
        mode: prev.config.mode ?? "4p",
        sortMode: prev.config.sortMode ?? "standard",
        detailRule: prev.config.detailRule ?? "normal",
        specialTileCounts: { ...(prev.config.specialTileCounts ?? {}) },
      });
    }
  }

  function restart(nextConfig = config) {
    historyRef.current = [];
    setHistorySize(0);
    setGame(buildInitialGame(nextConfig));
    setWaitCheckResult(null);
  }

  function revealUraDora() {
    if (game.ended || game.uraDoraVisible) return;
    saveHistory({
      ...game,
      config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } },
    });
    setWaitCheckResult(null);
    setGame((prev) => ({
      ...prev,
      config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } },
      uraDoraVisible: true,
      status: "裏ドラを表示しました。",
    }));
  }

  function updateSpecialCount(id, value) {
    setConfig((prev) => {
      const modeMeta = getModeMeta(prev.mode);
      const modeBonusConfig = modeMeta.bonusConfig;
      const targetDef = modeBonusConfig.find((def) => def.variants.some((variant) => variant.id === id));
      const maxPerTile = targetDef && modeMeta.flowers.includes(targetDef.normalId) ? 1 : 4;
      const safe = Math.max(0, Math.min(maxPerTile, Number(value) || 0));
      const nextCounts = { ...prev.specialTileCounts, [id]: safe };

      for (const def of modeBonusConfig) {
        const totalBaseCount = modeMeta.flowers.includes(def.normalId) ? 1 : 4;
        const specialTotal = def.variants.reduce((sum, variant) => sum + (Number(nextCounts[variant.id]) || 0), 0);
        if (specialTotal > totalBaseCount) {
          nextCounts[id] = Math.max(
            0,
            totalBaseCount - def.variants
              .filter((variant) => variant.id !== id)
              .reduce((sum, variant) => sum + (Number(nextCounts[variant.id]) || 0), 0)
          );
        }
      }

      return { ...prev, specialTileCounts: nextCounts };
    });
  }

  function handleModeChange(nextMode) {
    const nextConfig = {
      ...createDefaultConfig(nextMode),
      detailRule: nextMode === "4p" ? "normal" : config.detailRule ?? "normal",
    };
    setConfig(nextConfig);
    setWaitCheckResult(null);
    restart(nextConfig);
  }

  function handleDetailRuleChange(nextDetailRule) {
    setConfig((prev) => ({ ...prev, detailRule: nextDetailRule }));
    setWaitCheckResult(null);
    setGame((prev) => ({
      ...prev,
      config: {
        ...(prev.config ?? {}),
        mode: config.mode,
        sortMode: config.sortMode,
        detailRule: nextDetailRule,
        specialTileCounts: { ...config.specialTileCounts },
      },
      status: `詳細ルールを「${getDetailRuleLabel(nextDetailRule)}」に切り替えました。`,
    }));
  }

  function handleSortModeToggle(checked) {
    const nextSortMode = checked ? "special" : "standard";
    setWaitCheckResult(null);
    setConfig((prev) => ({ ...prev, sortMode: nextSortMode }));
    setGame((prev) => ({
      ...prev,
      config: {
        ...(prev.config ?? {}),
        mode: config.mode,
        sortMode: nextSortMode,
        detailRule: config.detailRule,
        specialTileCounts: { ...config.specialTileCounts },
      },
      hand: sortHand(prev.hand, nextSortMode, config.mode),
      status:
        config.mode === "3p"
          ? checked
            ? "特殊理牌に切り替えました。"
            : "通常理牌に切り替えました。"
          : "4人麻雀モードでは通常理牌のみです。",
    }));
  }

  function handleDiscard(tile, index, source = "concealed") {
    const prev = game;
    if (!prev.drawnTile || prev.ended) return;

    saveHistory({ ...prev, config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } } });
    setWaitCheckResult(null);

    if (source === "drawn") {
      const discardedTile = prev.drawnTile;
      const baseState = applyTileToSpecialArea(
        {
          ...prev,
          config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } },
          hand: sortHand(prev.hand, config.sortMode, config.mode),
          drawnTile: null,
        },
        discardedTile
      );

      setGame(nextAutoDrawState(baseState, false));
      return;
    }

    const concealed = sortHand(prev.hand, config.sortMode, config.mode);
    const actualIndex = typeof index === "number" ? index : concealed.findIndex((t) => t === tile);

    if (actualIndex < 0) return;

    const discardedTile = concealed[actualIndex];
    const nextHand = [...concealed.filter((_, i) => i !== actualIndex), prev.drawnTile];

    const baseState = applyTileToSpecialArea(
      {
        ...prev,
        config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } },
        hand: sortHand(nextHand, config.sortMode, config.mode),
        drawnTile: null,
      },
      discardedTile
    );

    setGame(nextAutoDrawState(baseState, false));
  }

  function handleAnkan(tileType) {
    const prev = game;
    if (!prev.drawnTile || prev.ended) return;

    const merged = [...prev.hand, prev.drawnTile];
    let removeLeft = 4;
    const removed = [];
    const remain = [];

    for (const t of merged) {
      const base = normalizeTile(t);
      const targetKey = tileToRuleKey(base, config.mode, config.detailRule) ?? base;
      if (removeLeft > 0 && targetKey === tileType) {
        removed.push(t);
        removeLeft -= 1;
      } else {
        remain.push(t);
      }
    }

    if (removed.length !== 4) return;

    saveHistory({ ...prev, config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } } });
    setWaitCheckResult(null);

    const nextIndicators = [...prev.doraIndicators];
    const nextUraIndicators = [...(prev.uraDoraIndicators ?? [])];
    const nextLiveWall = [...prev.liveWall];

    const newDoraTile = nextLiveWall.pop();
    const newUraTile = nextLiveWall.pop();

    if (newDoraTile) nextIndicators.push(newDoraTile);
    if (newUraTile) nextUraIndicators.push(newUraTile);

    const baseState = {
      ...prev,
      config: { ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } },
      liveWall: nextLiveWall,
      hand: sortHand(remain, config.sortMode, config.mode),
      drawnTile: null,
      melds: [...prev.melds, { type: "ankan", tiles: removed }],
      doraIndicators: nextIndicators,
      uraDoraIndicators: nextUraIndicators,
      status: `${tileLabel(tileType)} を暗槓しました。`,
    };

    setGame(nextAutoDrawState(baseState, true));
  }


  function handleWaitCheck() {
    const visibleTiles = game.drawnTile ? [...game.hand, game.drawnTile] : [...game.hand];
    const gariTiles = config.mode === "3p" && config.detailRule === "thirteen_sprint"
      ? [
          ...Array(game.gariCounts?.["1m"] ?? 0).fill("1m"),
          ...Array(game.gariCounts?.["9m"] ?? 0).fill("9m"),
          ...Array(game.gariCounts?.north ?? 0).fill("north"),
          ...(game.gariFlowerTiles ?? []),
        ]
      : [];

    const combinedTiles = [...visibleTiles, ...gariTiles];
    const tileCount = combinedTiles.length;
    const visibleTileCount = visibleTiles.length;

    if (visibleTileCount % 3 === 1) {
      const waits = config.mode === "3p" && config.detailRule === "thirteen_sprint"
        ? computeThirteenSprintWaits(visibleTiles, gariTiles, config.sortMode)
        : computeWaitTilesForRule(combinedTiles, config.mode, config.detailRule, config.sortMode);
      setWaitCheckResult({
        type: "direct",
        waits,
        tileCount,
      });
      return;
    }

    if (visibleTileCount % 3 === 2) {
      const entries = [];
      const sortedVisible = sortTileListForDisplay(visibleTiles, config.sortMode, config.mode);

      sortedVisible.forEach((discardTile, index) => {
        const nextVisible = sortedVisible.filter((_, i) => i !== index);
        const waits = config.mode === "3p" && config.detailRule === "thirteen_sprint"
          ? computeThirteenSprintWaits(nextVisible, gariTiles, config.sortMode)
          : computeWaitTilesForRule([...nextVisible, ...gariTiles], config.mode, config.detailRule, config.sortMode);
        if (waits.length > 0) {
          const found = entries.find((entry) => entry.discard === normalizeTile(discardTile));
          if (found) {
            found.waits = sortTileListForDisplay([...new Set([...found.waits, ...waits])], config.sortMode, config.mode);
          } else {
            entries.push({
              discard: normalizeTile(discardTile),
              waits,
            });
          }
        }
      });

      entries.sort((a, b) => tileSortKey(a.discard, config.sortMode, config.mode) - tileSortKey(b.discard, config.sortMode, config.mode));

      setWaitCheckResult({
        type: "discard",
        entries,
        tileCount,
      });
      return;
    }

    setWaitCheckResult({
      type: "unsupported",
      tileCount,
    });
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", maxWidth: 1280, margin: "0 auto" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }}>
            <div>
              <b>モード切替</b>
              <div style={{ display: "flex", gap: 12, marginTop: 6, flexWrap: "wrap" }}>
                <label>
                  <input
                    type="radio"
                    name="gameMode"
                    checked={config.mode === "4p"}
                    onChange={() => handleModeChange("4p")}
                  />{" "}
                  4人麻雀
                </label>
                <label>
                  <input
                    type="radio"
                    name="gameMode"
                    checked={config.mode === "3p"}
                    onChange={() => handleModeChange("3p")}
                  />{" "}
                  3人麻雀
                </label>
              </div>
            </div>

            <div>
              <b>理牌</b>
              <div style={{ marginTop: 6 }}>
                <label>
                  <input
                    type="checkbox"
                    checked={config.sortMode === "special"}
                    disabled={config.mode !== "3p"}
                    onChange={(e) => handleSortModeToggle(e.target.checked)}
                  />{" "}
                  特殊理牌
                </label>
              </div>
            </div>

            <div style={{ padding: "8px 12px", background: "#fafafa", borderRadius: 8 }}>
              <b>モード：</b> {modeMeta.title}
              <div style={{ fontSize: 12, marginTop: 4 }}>
                <b>詳細ルール：</b> {getDetailRuleLabel(config.mode === "4p" ? "normal" : config.detailRule)}
              </div>
            </div>

            <div>
              <b>詳細ルール</b>
              <div style={{ display: "flex", gap: 12, marginTop: 6, flexWrap: "wrap" }}>
                {DETAIL_RULE_OPTIONS.map((option) => {
                  const checkedRule = config.mode === "4p" ? "normal" : config.detailRule;
                  const disabled = config.mode === "4p" && option.key !== "normal";
                  return (
                    <label key={option.key} style={{ opacity: disabled ? 0.55 : 1 }}>
                      <input
                        type="radio"
                        name="detailRule"
                        checked={checkedRule === option.key}
                        disabled={disabled}
                        onChange={() => handleDetailRuleChange(option.key)}
                      />{" "}
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </div>



          </div>


          <div style={{ marginBottom: 14, padding: 10, background: "#fafafa", borderRadius: 8 }}>
            <b>状態:</b> {game.status}
          </div>

          <div style={{ marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={revealUraDora} disabled={game.uraDoraVisible || game.ended}>
              裏ドラ表示
            </button>
            <button type="button" onClick={undoOneTurn} disabled={historySize === 0}>
              一巡戻る
            </button>
            <button type="button" onClick={() => restart({ ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } })}>
              次局へ
            </button>
            <button type="button" onClick={handleWaitCheck}>
              待ち判定
            </button>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 16,
                alignItems: "start",
              }}
            >
              <div>
                <b>ドラ表示牌</b>
                <div style={{ display: "flex", gap: 0, marginTop: 8, flexWrap: "wrap", minHeight: 98 }}>
                  {game.doraIndicators.map((tile, i) => (
                    <div key={`${tile}-${i}`} style={{ textAlign: "center" }}>
                      <Tile tile={tile} />
                      <div style={{ fontSize: 12, marginTop: 4 }}>ドラ: {tileLabel(getDoraFromIndicator(tile))}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <b>裏ドラ表示牌</b>
                <div style={{ display: "flex", gap: 0, marginTop: 8, flexWrap: "wrap", minHeight: 98 }}>
                  {game.uraDoraVisible
                    ? uraIndicators.map((tile, i) => (
                        <div key={`${tile}-${i}`} style={{ textAlign: "center" }}>
                          <Tile tile={tile} />
                          <div style={{ fontSize: 12, marginTop: 4 }}>裏ドラ: {tileLabel(getDoraFromIndicator(tile))}</div>
                        </div>
                      ))
                    : null}
                </div>
              </div>

              <div>
                <b>{getSpecialAreaTitle(config.mode, config.detailRule)}</b>
                <div style={{ display: "flex", gap: 0, marginTop: 8, flexWrap: "wrap", minHeight: 98, alignItems: "center" }}>
                  {specialAreaType === "gari" ? (
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                      <div style={{ textAlign: "center" }}>
                        <Tile tile="1m" />
                        <div style={{ fontSize: 12, marginTop: 4 }}>×{game.gariCounts?.["1m"] ?? 0}</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <Tile tile="9m" />
                        <div style={{ fontSize: 12, marginTop: 4 }}>×{game.gariCounts?.["9m"] ?? 0}</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <Tile tile="north" />
                        <div style={{ fontSize: 12, marginTop: 4 }}>×{game.gariCounts?.north ?? 0}</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <Tile tile="spring" />
                        <div style={{ fontSize: 12, marginTop: 4 }}>×{game.gariCounts?.flower ?? 0}</div>
                      </div>
                    </div>
                  ) : game.flowerNorthTiles && game.flowerNorthTiles.length > 0 ? (
                    game.flowerNorthTiles.map((tile, i) => <Tile key={`${tile}-${i}`} tile={tile} />)
                  ) : (
                    <span>なし</span>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div>残り山: {remainingLive} 枚</div>
          
          <div style={{ marginBottom: 14 }}>
            <b>手牌</b>
            <div
              style={{
                display: "flex",
                gap: 0,
                marginTop: 8,
                flexWrap: "nowrap",
                overflowX: "auto",
                paddingBottom: 4,
                alignItems: "flex-end",
              }}
            >
              {sortedConcealedHand.map((tile, index) => (
                <Tile key={`${tile}-${index}`} tile={tile} onClick={() => handleDiscard(tile, index)} />
              ))}
              {game.drawnTile ? (
                <Tile
                  key={`drawn-${game.drawnTile}`}
                  tile={game.drawnTile}
                  onClick={() => handleDiscard(game.drawnTile, sortedConcealedHand.length, "drawn")}
                  offsetRight
                />
              ) : null}
            </div>
          </div>

          <div>
            <b>暗槓</b>
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
              {game.melds.length === 0 ? (
                <span>なし</span>
              ) : (
                game.melds.map((meld, idx) => (
                  <div key={idx} style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    {meld.tiles.map((tile, i) => (
                      <Tile key={`${tile}-${i}`} tile={tile} faded={i === 0 || i === 3} />
                    ))}
                  </div>
                ))
              )}
              {ankanCandidates.map((tile) => (
                <button key={tile} type="button" onClick={() => handleAnkan(tile)}>
                  {getAnkanDisplayLabel(tile, config.mode, config.detailRule)} を暗槓
                </button>
              ))}
            </div>
          </div>
          
          <div style={{ marginBottom: 14 }}>
            <b>河</b>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
              {game.discards.length === 0 ? (
                <span>なし</span>
              ) : (
                Array.from({ length: Math.ceil(game.discards.length / 12) }, (_, rowIndex) => {
                  const rowTiles = game.discards.slice(rowIndex * 12, rowIndex * 12 + 12);
                  return (
                    <div key={`discard-row-${rowIndex}`} style={{ display: "flex", gap: 0, flexWrap: "nowrap" }}>
                      {rowTiles.map((tile, index) => (
                        <div
                          key={`${tile}-${rowIndex * 12 + index}`}
                          style={{ marginLeft: index > 0 && index % 6 === 0 ? 12 : 0 }}
                        >
                          <Tile tile={tile} />
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {waitCheckResult ? (
            <div style={{ marginBottom: 14, padding: 10, background: "#f7f7f7", borderRadius: 8 }}>
              <b>待ち判定結果</b>
              {waitCheckResult.type === "direct" ? (
                <div style={{ marginTop: 8 }}>
                  {waitCheckResult.waits.length > 0 ? (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
                      <span>待ち牌:</span>
                      {waitCheckResult.waits.map((tile, idx) => (
                        <Tile key={`${tile}-${idx}`} tile={tile} />
                      ))}
                    </div>
                  ) : (
                    <div style={{ marginTop: 6 }}>待ちはありません。</div>
                  )}
                </div>
              ) : waitCheckResult.type === "discard" ? (
                <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                  {waitCheckResult.entries.length > 0 ? (
                    waitCheckResult.entries.map((entry, idx) => (
                      <div key={`${entry.discard}-${idx}`} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                        <span>打:</span>
                        <Tile tile={entry.discard} />
                        <span>→ 待ち:</span>
                        {entry.waits.map((tile, waitIdx) => (
                          <Tile key={`${entry.discard}-${tile}-${waitIdx}`} tile={tile} />
                        ))}
                      </div>
                    ))
                  ) : (
                    <div>有効な待ちはありません。</div>
                  )}
                </div>
              ) : (
                <div style={{ marginTop: 6 }}>この局面では待ち判定に対応していません。</div>
              )}
            </div>
          ) : null}

        </section>

        <section style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>祝儀牌設定</h2>
          <p style={{ lineHeight: 1.6 }}>
            {config.mode === "4p"
              ? "各牌の祝儀枚数を変えると、通常牌枚数は自動で 4 枚合計になるよう調整されます。"
              : "数牌・字牌は通常牌を含めて 4 枚合計、華牌は 春夏秋冬が各1枚になるよう調整されます。"}
          </p>

          {modeMeta.bonusConfig.map((def) => {
            const totalBaseCount = modeMeta.flowers.includes(def.normalId) ? 1 : 4;
            const specialTotal = def.variants.reduce(
              (sum, variant) => sum + (Number(config.specialTileCounts[variant.id]) || 0),
              0
            );
            const normalCount = Math.max(0, totalBaseCount - specialTotal);

            return (
              <div key={def.key} style={{ marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #eee" }}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>{def.title}</div>
                <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  {def.variants.map((variant) => (
                    <label key={variant.id}>
                      {variant.label}
                      <input
                        type="number"
                        min="0"
                        max={modeMeta.flowers.includes(def.normalId) ? "1" : "4"}
                        value={config.specialTileCounts[variant.id] ?? 0}
                        onChange={(e) => updateSpecialCount(variant.id, e.target.value)}
                        style={{ marginLeft: 6, width: 56 }}
                      />
                    </label>
                  ))}
                  <span>
                    {def.normalLabel}: {normalCount} 枚
                  </span>
                </div>
              </div>
            );
          })}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => restart({ ...config, detailRule: config.detailRule, specialTileCounts: { ...config.specialTileCounts } })}>
              この設定で新局開始
            </button>
            <button
              type="button"
              onClick={() => {
                const next = createDefaultConfig(config.mode);
                setConfig(next);
                restart(next);
              }}
            >
              基本セットに戻す
            </button>
          </div>

          <div style={{ marginTop: 20, padding: 12, background: "#fafafa", borderRadius: 8, lineHeight: 1.6 }}>
            <div>・配牌後、最初の1枚は自動でツモられた状態で始まります。</div>
            <div>・牌を切ると、次のツモが自動で行われます。</div>
            <div>・配牌時に、表ドラ表示牌と裏ドラ表示牌を残り山の後ろから1枚ずつ確保します。</div>
            <div>・暗槓後は、残り山の後ろから新ドラ表示牌（表／裏）を1枚ずつ追加し、残り山の前から嶺上牌を自動でツモします。</div>
            <div>・手牌は1行固定で、横スクロールで全体を確認できます。</div>
            <div>・3人麻雀では 1m / 9m / 1p〜9p / 1s〜9s / 東南西北白發中 / 春夏秋冬（各1枚）を使用します。</div>
            <div>・3人麻雀の特殊理牌は、1m → 9m → 1p → 1s → 2p → 2s → … → 9p → 9s → 東南西北白發中 → 華牌 の順です。</div>
          </div>
        </section>
      </div>
    </div>
  );
}
