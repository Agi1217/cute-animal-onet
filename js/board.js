/**
 * 萌寵連連看 Cute Animal Onet — 棋盤資料結構、偶數洗牌、特殊機關與重力位移
 * 支援：
 * - 種子隨機數（今日挑戰固定盤面）
 * - 石頭路障（固定錨點，不可移動或穿越，維持可消格數為偶數）
 * - 泡泡封鎖（1 層，相鄰消除即破裂）
 * - 餅乾脆牆（2 層，相鄰消除兩次碎裂）
 * - 神秘問號牌（點選或相鄰消除翻開）
 * - 6 種重力位移（會繞開固定石頭路障！）
 */

import {
  ANIMALS,
  WILDCARD_TYPE,
  BOMB_TILE_TYPE,
  STAR_TILE_TYPE,
  HOURGLASS_TILE_TYPE,
  SHUFFLE_TILE_TYPE,
} from "./config.js";
import { findValidPair, areCardsMatchable, isCardSelectable } from "./pathfinder.js";

let nextTileId = 1;

/**
 * 確定性偽隨機數產生器（Mulberry32）
 */
export function createSeededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray(arr, rand = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 建立 (rows + 2) × (cols + 2) 外框擴展空矩陣
 */
export function createEmptyPaddedGrid(rows, cols) {
  return Array.from({ length: rows + 2 }, () =>
    Array.from({ length: cols + 2 }, () => null)
  );
}

/**
 * 選擇對稱的固定石頭路障座標（必須成對，確保可消除卡牌數仍為偶數）
 */
function pickStonePositions(rows, cols, stonePairs) {
  const result = [];
  if (stonePairs <= 0 || rows < 5 || cols < 5) return result;

  const midR = Math.floor(rows / 2);
  const midC = Math.floor(cols / 2);

  // 優先放在棋盤中段內圈、視覺對稱又不易造成死路
  const presets = [
    [
      { r: midR, c: Math.max(2, midC - 1) },
      { r: midR + 1, c: Math.min(cols - 1, midC + 2) },
    ],
    [
      { r: Math.max(2, midR - 1), c: Math.min(cols - 1, midC + 1) },
      { r: Math.min(rows - 1, midR + 2), c: Math.max(2, midC) },
    ],
  ];

  const used = new Set();
  for (let p = 0; p < Math.min(stonePairs, presets.length); p++) {
    for (const pos of presets[p]) {
      const key = `${pos.r},${pos.c}`;
      if (!used.has(key) && pos.r >= 2 && pos.r <= rows - 1 && pos.c >= 2 && pos.c <= cols - 1) {
        used.add(key);
        result.push(pos);
      }
    }
  }
  // 確保一定偶數
  if (result.length % 2 !== 0) result.pop();
  return result;
}

/**
 * 依據關卡設定生成偶數成對棋盤，含特殊卡與機關，並保證開局有合法解
 */
export function generateBoard(levelConfig) {
  const {
    rows,
    cols,
    animalTypes,
    wildcardPairs = 1,
    bonusCount = 2,
    feverCount = 2,
    bubbleCount = 0,
    cookieCount = 0,
    stonePairs = 0,
    mysteryCount = 0,
    bombPairs = 0,
    bombPropCount = 0,
    starPropCount = 0,
    randomUtilityProps = 0,
    portalRow = 0,
    seed = null,
    bubblePopBonus = 0,
  } = levelConfig;

  const rand = seed !== null ? createSeededRng(seed) : Math.random;
  const stonePositions = pickStonePositions(rows, cols, stonePairs);
  const stoneSet = new Set(stonePositions.map((p) => `${p.r},${p.c}`));

  const playableCoords = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      if (!stoneSet.has(`${r},${c}`)) {
        playableCoords.push({ r, c });
      }
    }
  }

  const totalPlayable = playableCoords.length;
  if (totalPlayable % 2 !== 0) {
    throw new Error(`Playable tile count must be even, got ${totalPlayable}`);
  }

  // 主動道具牌：許願流星每關最多 1 顆；並依 randomUtilityProps 隨機加入魔法沙漏(⏳)與旋風洗牌(🔀)
  const maxProps = Math.max(0, Math.min(8, totalPlayable - 6));
  const safeStarCount = Math.min(1, Math.max(0, starPropCount), maxProps);
  let safeBombCount = Math.min(Math.max(0, bombPropCount), maxProps - safeStarCount);
  const utilityTypes = [];
  let safeUtilCount = Math.min(Math.max(0, randomUtilityProps), maxProps - safeStarCount - safeBombCount);
  // 讓道具總數恆為偶數，所有動物維持精準成對
  if ((safeBombCount + safeStarCount + safeUtilCount) % 2 !== 0) {
    safeUtilCount = Math.max(0, safeUtilCount - 1);
  }
  if (safeUtilCount === 2) {
    const r = rand();
    if (r < 0.6) utilityTypes.push(HOURGLASS_TILE_TYPE, SHUFFLE_TILE_TYPE);
    else if (r < 0.8) utilityTypes.push(HOURGLASS_TILE_TYPE, HOURGLASS_TILE_TYPE);
    else utilityTypes.push(SHUFFLE_TILE_TYPE, SHUFFLE_TILE_TYPE);
  } else {
    for (let i = 0; i < safeUtilCount; i++) {
      utilityTypes.push(rand() < 0.5 ? HOURGLASS_TILE_TYPE : SHUFFLE_TILE_TYPE);
    }
  }
  if ((safeBombCount + safeStarCount + utilityTypes.length) % 2 !== 0) {
    safeBombCount = safeBombCount + 1 <= maxProps - safeStarCount - utilityTypes.length
      ? safeBombCount + 1
      : Math.max(0, safeBombCount - 1);
  }
  const totalProps = safeBombCount + safeStarCount + utilityTypes.length;
  const totalPairs = (totalPlayable - totalProps) / 2;
  const clampedTypes = Math.min(animalTypes, ANIMALS.length);
  // 一般闖關依關卡順序逐步解鎖更多動物種類；每日／好友挑戰則從全部 30 種隨機抽取
  const pool = seed !== null ? shuffleArray([...ANIMALS], rand) : ANIMALS.slice(0, clampedTypes);
  const selectedAnimals = pool.slice(0, clampedTypes);

  const tiles = [];

  // 0. 場上主動道具牌（小炸彈 💣 / 許願流星 🌟）
  for (let i = 0; i < safeBombCount; i++) {
    tiles.push({
      id: nextTileId++,
      type: BOMB_TILE_TYPE,
      isProp: true,
      special: BOMB_TILE_TYPE,
      locked: false,
      cookieHp: 0,
      hidden: false,
      bombSec: 0,
    });
  }
  for (let i = 0; i < safeStarCount; i++) {
    tiles.push({
      id: nextTileId++,
      type: STAR_TILE_TYPE,
      isProp: true,
      special: STAR_TILE_TYPE,
      locked: false,
      cookieHp: 0,
      hidden: false,
      bombSec: 0,
    });
  }
  for (const uType of utilityTypes) {
    tiles.push({
      id: nextTileId++,
      type: uType,
      isProp: true,
      special: uType,
      locked: false,
      cookieHp: 0,
      hidden: false,
      bombSec: 0,
    });
  }

  // 1. 萬能彩虹星卡成對產生
  const safeWildcardPairs = Math.min(wildcardPairs, Math.max(0, totalPairs - 2));
  for (let i = 0; i < safeWildcardPairs; i++) {
    for (let k = 0; k < 2; k++) {
      tiles.push({
        id: nextTileId++,
        type: WILDCARD_TYPE,
        special: "wildcard",
        locked: false,
        cookieHp: 0,
        hidden: false,
        bombSec: 0,
      });
    }
  }

  // 2. 其餘格數填滿成對動物（若為收集／綜合關卡，強制確保目標動物數量足夠通關！）
  const animalPairsNeeded = totalPairs - safeWildcardPairs;
  const pairTypes = [];
  const goal = levelConfig.goal;
  if ((goal?.type === "collect" || goal?.type === "combo") && goal.targetType) {
    const guaranteedPairs = Math.min(animalPairsNeeded, Math.ceil((goal.targetCount || 6) / 2));
    for (let i = 0; i < guaranteedPairs; i++) {
      pairTypes.push(goal.targetType);
    }
  }
  for (let i = pairTypes.length; i < animalPairsNeeded; i++) {
    if (i < selectedAnimals.length) {
      pairTypes.push(selectedAnimals[i].type);
    } else {
      const pick = selectedAnimals[i % selectedAnimals.length];
      pairTypes.push(pick.type);
    }
  }
  shuffleArray(pairTypes, rand);

  for (const type of pairTypes) {
    for (let k = 0; k < 2; k++) {
      tiles.push({
        id: nextTileId++,
        type,
        special: null,
        locked: false,
        cookieHp: 0,
        hidden: false,
        bombSec: 0,
      });
    }
  }

  // 3. 指派驚喜禮物盒與雙倍連擊 Fever 標記
  const normalIndices = tiles
    .map((t, idx) => (t.special === null ? idx : -1))
    .filter((idx) => idx >= 0);
  shuffleArray(normalIndices, rand);

  let cursor = 0;
  for (let i = 0; i < bonusCount && cursor < normalIndices.length; i++, cursor++) {
    tiles[normalIndices[cursor]].special = "bonus";
  }
  for (let i = 0; i < feverCount && cursor < normalIndices.length; i++, cursor++) {
    tiles[normalIndices[cursor]].special = "fever";
  }

  // 4. 填入 padded 矩陣（先放置固定石頭路障）
  const grid = createEmptyPaddedGrid(rows, cols);
  for (const sp of stonePositions) {
    grid[sp.r][sp.c] = {
      id: nextTileId++,
      type: "obstacle",
      isObstacle: true,
      special: null,
      locked: false,
      cookieHp: 0,
      hidden: false,
    };
  }

  let attempts = 0;
  do {
    shuffleArray(tiles, rand);
    for (let i = 0; i < playableCoords.length; i++) {
      const { r, c } = playableCoords[i];
      tiles[i].locked = false;
      tiles[i].cookieHp = 0;
      tiles[i].hidden = false;
      tiles[i].bombSec = 0;
      grid[r][c] = tiles[i];
    }
    attempts++;
  } while (!findValidPair(grid, portalRow) && attempts < 24);

  // 4b. 優先把炸彈與星星道具牌移至內圈（確保周圍有豐富相鄰萌寵可互動）
  const innerSlots = playableCoords.filter(
    (p) => p.r > 1 && p.r < rows && p.c > 1 && p.c < cols && !grid[p.r][p.c]?.isProp
  );
  shuffleArray(innerSlots, rand);
  let innerCursor = 0;
  for (const pos of playableCoords) {
    const t = grid[pos.r][pos.c];
    if (!t?.isProp) continue;
    if (pos.r > 1 && pos.r < rows && pos.c > 1 && pos.c < cols) continue;
    if (innerCursor < innerSlots.length) {
      const target = innerSlots[innerCursor++];
      const swapped = grid[target.r][target.c];
      grid[target.r][target.c] = t;
      grid[pos.r][pos.c] = swapped;
      if (!findValidPair(grid, portalRow)) {
        grid[pos.r][pos.c] = t;
        grid[target.r][target.c] = swapped;
      }
    }
  }

  // 5. 指派泡泡封鎖與餅乾脆牆（考慮「破泡微風」祝福自動減少開局封鎖數量）
  const innerCandidates = playableCoords.filter((pos) => {
    const t = grid[pos.r][pos.c];
    return t && !t.isProp && t.type !== WILDCARD_TYPE;
  });
  shuffleArray(innerCandidates, rand);
  innerCandidates.sort((a, b) => {
    const innerA = a.r > 1 && a.r < rows && a.c > 1 && a.c < cols ? 1 : 0;
    const innerB = b.r > 1 && b.r < rows && b.c > 1 && b.c < cols ? 1 : 0;
    return innerB - innerA;
  });

  let lockReductionLeft = bubblePopBonus;
  const effCookieCount = Math.max(0, cookieCount - Math.min(cookieCount, lockReductionLeft));
  lockReductionLeft = Math.max(0, lockReductionLeft - Math.min(cookieCount, lockReductionLeft));
  const effBubbleCount = Math.max(
    0,
    Math.max(bubbleCount, goal?.type === "rescue" ? goal.targetCount || 6 : 0) - lockReductionLeft
  );

  let candIdx = 0;
  let cookiesPlaced = 0;
  while (cookiesPlaced < effCookieCount && candIdx < innerCandidates.length) {
    const pos = innerCandidates[candIdx++];
    const tile = grid[pos.r][pos.c];
    tile.cookieHp = 2;
    if (!findValidPair(grid, portalRow)) {
      tile.cookieHp = 0;
    } else {
      cookiesPlaced++;
    }
  }

  let bubblesPlaced = 0;
  while (bubblesPlaced < effBubbleCount && candIdx < innerCandidates.length) {
    const pos = innerCandidates[candIdx++];
    const tile = grid[pos.r][pos.c];
    if (tile.cookieHp > 0) continue;
    tile.locked = true;
    if (!findValidPair(grid, portalRow)) {
      tile.locked = false;
    } else {
      bubblesPlaced++;
    }
  }

  // 6. 指派神秘問號牌（只蓋在未被封鎖的普通動物上）
  let mysteryPlaced = 0;
  const mysteryPool = playableCoords.filter((pos) => {
    const t = grid[pos.r][pos.c];
    return t && !t.isProp && t.type !== WILDCARD_TYPE && !t.locked && t.cookieHp === 0;
  });
  shuffleArray(mysteryPool, rand);
  for (const pos of mysteryPool) {
    if (mysteryPlaced >= mysteryCount) break;
    grid[pos.r][pos.c].hidden = true;
    mysteryPlaced++;
  }

  // 7. 指派「鬧鐘炸彈對」（只選未被封鎖、非問號、同種普通動物的一對）
  if (bombPairs > 0) {
    const byType = new Map();
    for (const pos of playableCoords) {
      const t = grid[pos.r][pos.c];
      if (!t || t.isProp || t.type === WILDCARD_TYPE || t.locked || t.cookieHp > 0 || t.hidden) continue;
      if (!byType.has(t.type)) byType.set(t.type, []);
      byType.get(t.type).push(t);
    }
    const candidates = [...byType.values()].filter((list) => list.length >= 2);
    shuffleArray(candidates, rand);
    for (let i = 0; i < Math.min(bombPairs, candidates.length); i++) {
      const pair = candidates[i];
      pair[0].bombSec = 18;
      pair[1].bombSec = 18;
    }
  }

  // 8. 指派「黃金幸運星幣卡」（消除掉落 +1⭐，不影響動物成對守恆）
  const goldenCoinCount = Math.max(0, Number(levelConfig.goldenCoinCount || 0));
  if (goldenCoinCount > 0) {
    const coinPool = playableCoords.filter((pos) => {
      const t = grid[pos.r][pos.c];
      return t && !t.isProp && !t.hidden && !t.locked && t.cookieHp === 0 && !t.bombSec;
    });
    shuffleArray(coinPool, rand);
    for (let i = 0; i < Math.min(goldenCoinCount, coinPool.length); i++) {
      const pos = coinPool[i];
      grid[pos.r][pos.c].goldenCoin = true;
    }
  }

  return grid;
}

/**
 * 統計場上目前指定動物數量或被泡泡困住的動物數量（供收集／解救型目標精準判定）
 */
export function countBoardType(paddedGrid, targetType) {
  let count = 0;
  for (let r = 1; r < paddedGrid.length - 1; r++) {
    for (let c = 1; c < paddedGrid[0].length - 1; c++) {
      const t = paddedGrid[r][c];
      if (t && !t.isObstacle && !t.isProp && t.type === targetType) count++;
    }
  }
  return count;
}

export function countLockedBubbles(paddedGrid) {
  let count = 0;
  for (let r = 1; r < paddedGrid.length - 1; r++) {
    for (let c = 1; c < paddedGrid[0].length - 1; c++) {
      const t = paddedGrid[r][c];
      if (t && !t.isObstacle && !t.isProp && t.locked) count++;
    }
  }
  return count;
}

/**
 * 統計場上剩餘「可消除動物/萬能卡牌」數量（排除石頭路障與場上主動道具牌）
 */
export function countRemainingTiles(paddedGrid) {
  let count = 0;
  for (let r = 1; r < paddedGrid.length - 1; r++) {
    for (let c = 1; c < paddedGrid[0].length - 1; c++) {
      const t = paddedGrid[r][c];
      if (t && !t.isObstacle && !t.isProp) count++;
    }
  }
  return count;
}

/**
 * 取得指定座標周圍 8 方向（3×3 鄰居）的有效棋盤座標
 */
export function getAdjacentCoords8(paddedGrid, r, c) {
  const rows = paddedGrid.length - 2;
  const cols = paddedGrid[0].length - 2;
  const coords = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 1 && nr <= rows && nc >= 1 && nc <= cols) {
        coords.push({ r: nr, c: nc });
      }
    }
  }
  return coords;
}

/**
 * 解除指定座標上下左右相鄰的泡泡封鎖、敲裂餅乾脆牆與翻開神秘問號牌
 */
export function unlockAdjacentBubbles(paddedGrid, clearedPositions) {
  const poppedBubbles = [];
  const crackedCookies = [];
  const revealedMysteries = [];
  const seen = new Set();
  const totalRows = paddedGrid.length;
  const totalCols = paddedGrid[0].length;
  const offsets = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const pos of clearedPositions) {
    for (const [dr, dc] of offsets) {
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr <= 0 || nr >= totalRows - 1 || nc <= 0 || nc >= totalCols - 1) continue;
      const key = `${nr},${nc}`;
      if (seen.has(key)) continue;
      const tile = paddedGrid[nr][nc];
      if (!tile || tile.isObstacle || tile.isProp) continue;

      if (tile.locked) {
        tile.locked = false;
        seen.add(key);
        poppedBubbles.push({ r: nr, c: nc, tile });
      } else if (tile.cookieHp > 0) {
        tile.cookieHp--;
        seen.add(key);
        crackedCookies.push({ r: nr, c: nc, tile, shattered: tile.cookieHp === 0 });
      } else if (tile.hidden) {
        tile.hidden = false;
        seen.add(key);
        revealedMysteries.push({ r: nr, c: nc, tile });
      }
    }
  }

  return { poppedBubbles, crackedCookies, revealedMysteries };
}

/**
 * 沿單一區段重力壓縮（自動把固定石頭路障視為分段錨點！）
 */
export function applyGravity(paddedGrid, mode, rows, cols) {
  const movedIds = new Set();
  const flipMoves = new Map();
  movedIds.flipMoves = flipMoves;
  if (mode === "static") return movedIds;

  const moveTile = (r1, c1, r2, c2) => {
    const tile = paddedGrid[r1][c1];
    if (!tile || tile.isObstacle || (r1 === r2 && c1 === c2)) return;
    paddedGrid[r2][c2] = tile;
    paddedGrid[r1][c1] = null;
    movedIds.add(tile.id);
    const prev = flipMoves.get(tile.id);
    flipMoves.set(tile.id, {
      fromR: prev ? prev.fromR : r1,
      fromC: prev ? prev.fromC : c1,
      toR: r2,
      toC: c2,
    });
  };

  // 以石頭路障分段壓縮線段（1D coordinates）
  const compactSegment = (coords, towardEnd) => {
    const ordered = towardEnd ? [...coords].reverse() : coords;
    let writeIdx = 0;
    for (let i = 0; i < ordered.length; i++) {
      const { r, c } = ordered[i];
      const cell = paddedGrid[r][c];
      if (cell && cell.isObstacle) {
        // 石頭路障作為錨點不動，下一個寫入指標跳到石頭之後
        writeIdx = i + 1;
        continue;
      }
      if (cell) {
        const dest = ordered[writeIdx];
        moveTile(r, c, dest.r, dest.c);
        writeIdx++;
      }
    }
  };

  if (mode === "down" || mode === "up") {
    for (let c = 1; c <= cols; c++) {
      const coords = [];
      for (let r = 1; r <= rows; r++) coords.push({ r, c });
      compactSegment(coords, mode === "down");
    }
    return movedIds;
  }

  if (mode === "left" || mode === "right") {
    for (let r = 1; r <= rows; r++) {
      const coords = [];
      for (let c = 1; c <= cols; c++) coords.push({ r, c });
      compactSegment(coords, mode === "right");
    }
    return movedIds;
  }

  if (mode === "center") {
    const midCol = Math.floor(cols / 2);
    const midRow = Math.floor(rows / 2);

    // 水平向中靠攏
    for (let r = 1; r <= rows; r++) {
      const leftHalf = [];
      for (let c = 1; c <= midCol; c++) leftHalf.push({ r, c });
      compactSegment(leftHalf, true);

      const rightHalf = [];
      for (let c = midCol + 1; c <= cols; c++) rightHalf.push({ r, c });
      compactSegment(rightHalf, false);
    }

    // 垂直向中靠攏
    for (let c = 1; c <= cols; c++) {
      const topHalf = [];
      for (let r = 1; r <= midRow; r++) topHalf.push({ r, c });
      compactSegment(topHalf, true);

      const botHalf = [];
      for (let r = midRow + 1; r <= rows; r++) botHalf.push({ r, c });
      compactSegment(botHalf, false);
    }
    return movedIds;
  }

  return movedIds;
}

/**
 * 連擊合成道具：在安全空格現場召喚 1 顆免費主動道具（不破壞任何動物成對守恆！）
 */
export function spawnComboPropOnBoard(paddedGrid, rows, cols, propType) {
  if (countRemainingTiles(paddedGrid) <= 6) return null;
  const empties = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      if (paddedGrid[r][c] === null) {
        const isInner = r > 1 && r < rows && c > 1 && c < cols ? 0 : 1;
        empties.push({ r, c, isInner });
      }
    }
  }
  if (empties.length === 0) return null;
  empties.sort((a, b) => a.isInner - b.isInner || Math.random() - 0.5);
  const pos = empties[0];
  const tile = {
    id: nextTileId++,
    type: propType,
    isProp: true,
    special: propType,
    locked: false,
    cookieHp: 0,
    hidden: false,
    bombSec: 0,
  };
  paddedGrid[pos.r][pos.c] = tile;
  return { r: pos.r, c: pos.c, tile };
}

/**
 * 強制維護棋盤「成對守恆」：
 * 若普通動物中出現奇數張的種類數大於萬能彩虹星卡數量，
 * 代表場上有無法成對消除的「單張孤牌」，立刻將多餘孤牌轉化配對（優先變為萬能卡），
 * 確保任何時候場上每一張牌都找得到配對夥伴！
 */
export function ensureBoardParity(paddedGrid, rows, cols) {
  const byType = new Map();
  const wildcards = [];

  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const tile = paddedGrid[r][c];
      if (!tile || tile.isObstacle || tile.isProp) continue;
      if (tile.type === WILDCARD_TYPE) {
        wildcards.push(tile);
      } else {
        if (!byType.has(tile.type)) byType.set(tile.type, []);
        byType.get(tile.type).push(tile);
      }
    }
  }

  const oddGroups = [];
  for (const list of byType.values()) {
    if (list.length % 2 === 1) {
      oddGroups.push(list[list.length - 1]);
    }
  }

  let repairedCount = 0;
  // 若孤牌數量超過萬能卡數量，成對修復：把其中一張孤牌轉化為萬能彩虹星卡
  // 例如兩張異種孤牌 (A, B) -> 轉化 B 為彩虹萬能卡，(A, W) 即可立即合法消除！
  while (oddGroups.length > wildcards.length && oddGroups.length >= 2) {
    const fixTile = oddGroups.pop();
    fixTile.type = WILDCARD_TYPE;
    fixTile.special = "wildcard";
    fixTile.locked = false;
    fixTile.cookieHp = 0;
    fixTile.hidden = false;
    wildcards.push(fixTile);
    repairedCount++;
  }

  // 若萬能卡本身與剩餘孤牌仍不成偶數配對（極端奇數張異常），保底再修一張
  if (oddGroups.length > wildcards.length && oddGroups.length === 1) {
    const lone = oddGroups.pop();
    lone.type = WILDCARD_TYPE;
    lone.special = "wildcard";
    lone.locked = false;
    lone.cookieHp = 0;
    lone.hidden = false;
    wildcards.push(lone);
    repairedCount++;
  }

  return repairedCount;
}

/**
 * 洗牌剩餘可移動卡牌（固定石頭不動），保證存在至少一組合法解與完整成對守恆
 */
export function shuffleRemaining(paddedGrid, rows, cols, portalRow = 0) {
  const repaired = ensureBoardParity(paddedGrid, rows, cols);
  const transformedWildcard = repaired > 0;

  const positions = [];
  const tiles = [];

  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const tile = paddedGrid[r][c];
      if (tile && !tile.isObstacle) {
        positions.push({ r, c });
        tiles.push(tile);
      }
    }
  }

  if (tiles.length < 2) {
    return { unlockedRescue: false, transformedWildcard };
  }

  // 先保留封鎖狀態嘗試洗牌
  for (let attempt = 0; attempt < 24; attempt++) {
    shuffleArray(tiles);
    for (let i = 0; i < positions.length; i++) {
      const { r, c } = positions[i];
      paddedGrid[r][c] = tiles[i];
    }
    if (findValidPair(paddedGrid, portalRow)) {
      return { unlockedRescue: false, transformedWildcard };
    }
  }

  // 救援解鎖（若全體卡死在泡泡或餅乾脆牆）
  let unlockedRescue = false;
  for (const t of tiles) {
    if (t.locked || t.cookieHp > 0) {
      t.locked = false;
      t.cookieHp = 0;
      unlockedRescue = true;
    }
  }

  for (let attempt = 0; attempt < 18; attempt++) {
    shuffleArray(tiles);
    for (let i = 0; i < positions.length; i++) {
      const { r, c } = positions[i];
      paddedGrid[r][c] = tiles[i];
    }
    if (findValidPair(paddedGrid, portalRow)) {
      return { unlockedRescue, transformedWildcard };
    }
  }

  // 最後保底：尋找兩張相鄰且可交換的位置擺入合法一對
  for (let i = 0; i < positions.length; i++) {
    const p1 = positions[i];
    const adj = positions.find(
      (p) => Math.abs(p.r - p1.r) + Math.abs(p.c - p1.c) === 1
    );
    if (!adj) continue;
    const tile1 = paddedGrid[p1.r][p1.c];
    if (!isCardSelectable(tile1)) continue;
    for (const p2 of positions) {
      if (p2.r === p1.r && p2.c === p1.c) continue;
      if (p2.r === adj.r && p2.c === adj.c) continue;
      const tile2 = paddedGrid[p2.r][p2.c];
      if (areCardsMatchable(tile1, tile2)) {
        const tmp = paddedGrid[adj.r][adj.c];
        paddedGrid[adj.r][adj.c] = tile2;
        paddedGrid[p2.r][p2.c] = tmp;
        break;
      }
    }
    if (findValidPair(paddedGrid, portalRow)) break;
  }

  return { unlockedRescue, transformedWildcard };
}
