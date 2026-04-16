import React, { useMemo, useRef, useState } from "react";

const SUITS = ["m", "p", "s"];
const HONORS = ["east", "south", "west", "north", "white", "green", "red"];

const TILE_LABELS = {
  east: "東",
  south: "南",
  west: "西",
  north: "北",
  white: "白",
  green: "發",
  red: "中",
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
};

const BONUS_TILE_CONFIG = [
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

const DEFAULT_BONUS_COUNTS = {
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

function tileLabel(tile) {
  if (SPECIAL_TILE_META[tile]) return SPECIAL_TILE_META[tile].label;
  if (TILE_LABELS[tile]) return TILE_LABELS[tile];
  return tile;
}

function normalizeTile(tile) {
  return SPECIAL_TILE_META[tile]?.base ?? tile;
}

function tileSortKey(tile) {
  const base = normalizeTile(tile);
  const honorOrder = {
    east: 41,
    south: 42,
    west: 43,
    north: 44,
    white: 45,
    green: 46,
    red: 47,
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
  };

  if (honorOrder[base]) return honorOrder[base] * 10 + (variantOrder[tile] ?? 0);

  const match = base.match(/^(\d)([mps])$/);
  if (!match) return 9999;

  const [, numStr, suit] = match;
  const suitBase = { m: 10, p: 20, s: 30 }[suit];
  const num = Number(numStr);
  return (suitBase + num) * 10 + (variantOrder[tile] ?? 0);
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
  const tiles = [];
  const specialCounts = config.specialTileCounts ?? DEFAULT_BONUS_COUNTS;

  for (const suit of SUITS) {
    for (let n = 1; n <= 9; n += 1) {
      const baseId = `${n}${suit}`;
      const bonusDef = BONUS_TILE_CONFIG.find((item) => item.normalId === baseId);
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

  for (const honor of HONORS) {
    const bonusDef = BONUS_TILE_CONFIG.find((item) => item.normalId === honor);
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

  if (honorCycle[tile]) return honorCycle[tile];

  const m = tile.match(/^(\d)([mps])$/);
  if (!m) return tile;
  const n = Number(m[1]);
  const suit = m[2];
  return `${n === 9 ? 1 : n + 1}${suit}`;
}

function getUraIndicators(deadWall, count) {
  return Array.from({ length: count }, (_, index) => deadWall[9 - index]).filter(Boolean);
}

function countTiles(hand) {
  const counts = new Map();
  for (const tile of hand) {
    const key = normalizeTile(tile);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function sortHand(hand) {
  return [...hand].sort((a, b) => tileSortKey(a) - tileSortKey(b));
}

function drawFromWall(state, fromDeadWall = false) {
  if (fromDeadWall) {
    if (state.deadWallDrawIndex < 0) return null;
    const tile = state.deadWall[state.deadWallDrawIndex];
    return {
      tile,
      deadWallDrawIndex: state.deadWallDrawIndex - 1,
    };
  }

  if (state.wallIndex >= state.liveWall.length) return null;
  const tile = state.liveWall[state.wallIndex];
  return {
    tile,
    wallIndex: state.wallIndex + 1,
  };
}

function buildInitialGame(config) {
  const fullSet = shuffle(createTileSet(config));
  const deadWall = fullSet.slice(-14);
  const liveWall = fullSet.slice(0, fullSet.length - 14);
  const hand = sortHand(liveWall.slice(0, 13));
  const firstDraw = liveWall[13] ?? null;
  const doraIndicators = [deadWall[4]];

  return {
    config,
    liveWall,
    deadWall,
    wallIndex: firstDraw ? 14 : 13,
    deadWallDrawIndex: 13,
    hand,
    drawnTile: firstDraw,
    discards: [],
    melds: [],
    doraIndicators,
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

export default function App() {
  const [config, setConfig] = useState({
    specialTileCounts: { ...DEFAULT_BONUS_COUNTS },
  });

  const [game, setGame] = useState(() => buildInitialGame({ specialTileCounts: { ...DEFAULT_BONUS_COUNTS } }));
  const historyRef = useRef([]);
  const [historySize, setHistorySize] = useState(0);

  function cloneGameState(state) {
    return {
      ...state,
      config: state.config
        ? {
            ...state.config,
            specialTileCounts: { ...(state.config.specialTileCounts ?? {}) },
          }
        : state.config,
      liveWall: [...state.liveWall],
      deadWall: [...state.deadWall],
      hand: [...state.hand],
      discards: [...state.discards],
      melds: state.melds.map((meld) => ({
        ...meld,
        tiles: [...meld.tiles],
      })),
      doraIndicators: [...state.doraIndicators],
      uraDoraVisible: state.uraDoraVisible ?? false,
    };
  }

  function saveHistory(state) {
    historyRef.current.push(cloneGameState(state));
    setHistorySize(historyRef.current.length);
  }

  const sortedConcealedHand = useMemo(() => {
    return sortHand(game.hand);
  }, [game.hand]);

  const allTilesInHand = useMemo(() => {
    return game.drawnTile ? [...sortedConcealedHand, game.drawnTile] : sortedConcealedHand;
  }, [sortedConcealedHand, game.drawnTile]);

  const concealedCounts = useMemo(() => countTiles(allTilesInHand), [allTilesInHand]);

  const ankanCandidates = useMemo(() => {
    return [...concealedCounts.entries()]
      .filter(([, count]) => count >= 4)
      .map(([tile]) => tile)
      .sort((a, b) => tileSortKey(a) - tileSortKey(b));
  }, [concealedCounts]);

  const remainingLive = Math.max(0, game.liveWall.length - game.wallIndex);
  const remainingDead = Math.max(0, game.deadWallDrawIndex + 1);
  const uraIndicators = useMemo(() => {
    if (!game.uraDoraVisible) return [];
    return getUraIndicators(game.deadWall, game.doraIndicators.length);
  }, [game.uraDoraVisible, game.deadWall, game.doraIndicators.length]);

  function undoOneTurn() {
    const prev = historyRef.current.pop();
    if (!prev) return;
    setHistorySize(historyRef.current.length);
    setGame(cloneGameState(prev));
  }

  function restart(nextConfig = config) {
    historyRef.current = [];
    setHistorySize(0);
    setGame(buildInitialGame(nextConfig));
  }

  function revealUraDora() {
    if (game.ended || game.uraDoraVisible) return;
    saveHistory(game);
    setGame((prev) => ({
      ...prev,
      uraDoraVisible: true,
      status: "裏ドラを表示しました。",
    }));
  }

  function updateSpecialCount(id, value) {
    const safe = Math.max(0, Math.min(4, Number(value) || 0));
    setConfig((prev) => {
      const nextCounts = { ...prev.specialTileCounts, [id]: safe };

      for (const def of BONUS_TILE_CONFIG) {
        const specialTotal = def.variants.reduce((sum, variant) => sum + (Number(nextCounts[variant.id]) || 0), 0);
        if (specialTotal > 4) {
          nextCounts[id] = Math.max(0, 4 - def.variants
            .filter((variant) => variant.id !== id)
            .reduce((sum, variant) => sum + (Number(nextCounts[variant.id]) || 0), 0));
        }
      }

      return { ...prev, specialTileCounts: nextCounts };
    });
  }

  function handleDiscard(tile, index, source = "concealed") {
    const prev = game;
    if (!prev.drawnTile || prev.ended) return;

    saveHistory(prev);

    if (source === "drawn") {
      const discardedTile = prev.drawnTile;
      const baseState = {
        ...prev,
        hand: sortHand(prev.hand),
        drawnTile: null,
        discards: [...prev.discards, discardedTile],
        status: `${tileLabel(discardedTile)} を打牌しました。`,
      };

      setGame(nextAutoDrawState(baseState, false));
      return;
    }

    const concealed = sortHand(prev.hand);
    const actualIndex =
      typeof index === "number" ? index : concealed.findIndex((t) => t === tile);

    if (actualIndex < 0) return;

    const discardedTile = concealed[actualIndex];
    const nextHand = [...concealed.filter((_, i) => i !== actualIndex), prev.drawnTile];

    const baseState = {
      ...prev,
      hand: sortHand(nextHand),
      drawnTile: null,
      discards: [...prev.discards, discardedTile],
      status: `${tileLabel(discardedTile)} を打牌しました。`,
    };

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
      if (removeLeft > 0 && normalizeTile(t) === tileType) {
        removed.push(t);
        removeLeft -= 1;
      } else {
        remain.push(t);
      }
    }

    if (removed.length !== 4) return;

    saveHistory(prev);

    const nextIndicators = [...prev.doraIndicators];
    const indicatorIndex = 4 - nextIndicators.length;
    if (indicatorIndex >= 0 && indicatorIndex < prev.deadWall.length) {
      nextIndicators.push(prev.deadWall[indicatorIndex]);
    }

    const baseState = {
      ...prev,
      hand: sortHand(remain),
      drawnTile: null,
      melds: [...prev.melds, { type: "ankan", tiles: removed }],
      doraIndicators: nextIndicators,
      status: `${tileLabel(tileType)} を暗槓しました。`,
    };

    setGame(nextAutoDrawState(baseState, true));
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", maxWidth: 1280, margin: "0 auto" }}>
      <h1 style={{ marginTop: 0 }}>ジュエルシミュレータ</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>

          <div>残り山: {remainingLive} 枚 / 王牌残り: {remainingDead} 枚</div>

          <div style={{ marginBottom: 14, display: "flex", gap: 8 }}>
            <button type="button" onClick={revealUraDora} disabled={game.uraDoraVisible || game.ended}>
              裏ドラ表示
            </button>
            <button type="button" onClick={undoOneTurn} disabled={historySize === 0}>
              一巡戻る
            </button>
            <button type="button" onClick={() => restart()}>
              次局へ
            </button>
          </div>

          <div style={{ marginBottom: 14, padding: 10, background: "#fafafa", borderRadius: 8 }}>
            <b>状態:</b> {game.status}
          </div>

          <div style={{ marginBottom: 14 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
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
            </div>
          </div>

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

          <div>
            <b>暗槓</b>
            <div style={{ display: "flex", gap: 0, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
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
                  {tileLabel(tile)} を暗槓
                </button>
              ))}
            </div>
          </div>
        </section>

        <section style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>祝儀牌設定</h2>
          <p style={{ lineHeight: 1.6 }}>
            基本セットを初期値として入れています。各牌の祝儀枚数を変えると、通常牌枚数は自動で 4 枚合計になるよう調整されます。
          </p>

          {BONUS_TILE_CONFIG.map((def) => {
            const specialTotal = def.variants.reduce(
              (sum, variant) => sum + (Number(config.specialTileCounts[variant.id]) || 0),
              0
            );
            const normalCount = Math.max(0, 4 - specialTotal);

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
                        max="4"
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

          <div style={{ display: "flex", gap: 0, flexWrap: "wrap" }}>
            <button type="button" onClick={() => restart(config)}>
              この設定で新局開始
            </button>
            <button
              type="button"
              onClick={() => {
                const next = { specialTileCounts: { ...DEFAULT_BONUS_COUNTS } };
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
            <div>・暗槓後は嶺上牌を自動でツモし、ドラ表示牌を1枚追加します。</div>
            <div>・手牌は1行固定で、横スクロールで全体を確認できます。</div>
            
          </div>
        </section>
      </div>
    </div>
  );
}
