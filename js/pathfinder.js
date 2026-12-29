/**
 * 萌寵連連看 Cute Animal Onet — 核心連線演算法
 * - 使用 (R + 2) × (C + 2) 外框擴展矩陣
 * - 0-1 BFS 雙轉彎尋路演算法（turn limit <= 2），確保最少轉彎最佳路徑
 * - 支援石頭路障不可穿越、泡泡封鎖 / 餅乾脆牆不可直接選取
 * - 全域死局偵測與提示配對搜尋
 */

import { WILDCARD_TYPE } from "./config.js";

// 上、下、左、右
const DIRS = [
  { dr: -1, dc: 0 }, // 0: up
  { dr: 1, dc: 0 },  // 1: down
  { dr: 0, dc: -1 }, // 2: left
  { dr: 0, dc: 1 },  // 3: right
];

const OPPOSITE = [1, 0, 3, 2];

/**
 * 判斷卡牌是否處於可選取狀態（排除石頭路障、泡泡封鎖與餅乾脆牆）
 */
export function isCardSelectable(card) {
  if (!card) return false;
  if (card.isObstacle) return false;
  if (card.locked) return false;
  if ((card.cookieHp || 0) > 0) return false;
  return true;
}

/**
 * 判定兩張卡牌是否相容且皆處於可選取狀態
 */
export function areCardsMatchable(cardA, cardB) {
  if (!isCardSelectable(cardA) || !isCardSelectable(cardB)) return false;
  if (cardA.id === cardB.id) return false;
  return (
    cardA.type === cardB.type ||
    cardA.type === WILDCARD_TYPE ||
    cardB.type === WILDCARD_TYPE
  );
}

/**
 * 將連續格子路徑精簡為轉折點座標陣列 [{ r, c }, ...]
 */
function simplifyPath(path) {
  if (path.length <= 2) return path;
  const corners = [path[0]];
  for (let i = 1; i < path.length - 1; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    const next = path[i + 1];
    const dr1 = curr.r - prev.r;
    const dc1 = curr.c - prev.c;
    const dr2 = next.r - curr.r;
    const dc2 = next.c - curr.c;
    if (dr1 !== dr2 || dc1 !== dc2) {
      corners.push(curr);
    }
  }
  corners.push(path[path.length - 1]);
  return corners;
}

/**
 * 核心尋路：在 (R+2)x(C+2) 矩陣中尋找最多 2 次轉彎的合法連線路徑
 */
export function findPath(paddedGrid, a, b) {
  if (!paddedGrid || !a || !b) return null;
  if (a.r === b.r && a.c === b.c) return null;

  const totalRows = paddedGrid.length;
  const totalCols = paddedGrid[0].length;
  if (
    a.r < 0 || a.r >= totalRows || a.c < 0 || a.c >= totalCols ||
    b.r < 0 || b.r >= totalRows || b.c < 0 || b.c >= totalCols
  ) {
    return null;
  }

  const cardA = paddedGrid[a.r][a.c];
  const cardB = paddedGrid[b.r][b.c];
  if (!areCardsMatchable(cardA, cardB)) return null;

  const visited = Array.from({ length: totalRows }, () =>
    Array.from({ length: totalCols }, () => [3, 3, 3, 3])
  );

  // 0-1 BFS 雙端佇列（不轉彎放前端，轉彎放後端）
  const deque = [];

  for (let d = 0; d < 4; d++) {
    const nr = a.r + DIRS[d].dr;
    const nc = a.c + DIRS[d].dc;
    if (nr < 0 || nr >= totalRows || nc < 0 || nc >= totalCols) continue;
    const isTarget = nr === b.r && nc === b.c;
    if (!isTarget && paddedGrid[nr][nc] !== null) continue;

    visited[nr][nc][d] = 0;
    const node = {
      row: nr,
      col: nc,
      dir: d,
      turns: 0,
      path: [
        { r: a.r, c: a.c },
        { r: nr, c: nc },
      ],
    };
    if (isTarget) {
      return simplifyPath(node.path);
    }
    deque.push(node);
  }

  while (deque.length > 0) {
    const curr = deque.shift();
    if (curr.turns > visited[curr.row][curr.col][curr.dir]) continue;

    if (curr.row === b.r && curr.col === b.c) {
      return simplifyPath(curr.path);
    }

    for (let nd = 0; nd < 4; nd++) {
      if (nd === OPPOSITE[curr.dir]) continue;
      const nextTurns = nd === curr.dir ? curr.turns : curr.turns + 1;
      if (nextTurns > 2) continue;

      const nr = curr.row + DIRS[nd].dr;
      const nc = curr.col + DIRS[nd].dc;
      if (nr < 0 || nr >= totalRows || nc < 0 || nc >= totalCols) continue;

      const isTarget = nr === b.r && nc === b.c;
      if (!isTarget && paddedGrid[nr][nc] !== null) continue;

      if (nextTurns < visited[nr][nc][nd]) {
        visited[nr][nc][nd] = nextTurns;
        const nextNode = {
          row: nr,
          col: nc,
          dir: nd,
          turns: nextTurns,
          path: [...curr.path, { r: nr, c: nc }],
        };
        if (nd === curr.dir) {
          deque.unshift(nextNode);
        } else {
          deque.push(nextNode);
        }
      }
    }
  }

  return null;
}

/**
 * 掃描場上所有可選取卡牌，回傳第一組合法可連線配對
 * （優先配對非隱藏且非萬能卡的普通動物）
 */
export function findValidPair(paddedGrid) {
  const totalRows = paddedGrid.length;
  const totalCols = paddedGrid[0].length;
  const byType = new Map();
  const wildcards = [];

  for (let r = 1; r < totalRows - 1; r++) {
    for (let c = 1; c < totalCols - 1; c++) {
      const card = paddedGrid[r][c];
      if (!isCardSelectable(card)) continue;
      const pos = { r, c };
      if (card.type === WILDCARD_TYPE) {
        wildcards.push(pos);
      } else {
        if (!byType.has(card.type)) byType.set(card.type, []);
        byType.get(card.type).push(pos);
      }
    }
  }

  // 1. 優先找同種普通動物
  for (const positions of byType.values()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const path = findPath(paddedGrid, positions[i], positions[j]);
        if (path) {
          return { a: positions[i], b: positions[j], path };
        }
      }
    }
  }

  // 2. 再找「萬能卡配萬能卡」（維持所有普通動物成對完整）
  for (let i = 0; i < wildcards.length; i++) {
    for (let j = i + 1; j < wildcards.length; j++) {
      const path = findPath(paddedGrid, wildcards[i], wildcards[j]);
      if (path) return { a: wildcards[i], b: wildcards[j], path };
    }
  }

  // 3. 最後才考慮萬能卡配普通動物（優先配對場上已成奇數的孤單動物）
  if (wildcards.length > 0) {
    const oddTargets = [];
    const evenTargets = [];
    for (const positions of byType.values()) {
      const isOdd = positions.length % 2 === 1;
      for (const p of positions) {
        if (isOdd) oddTargets.push(p);
        else evenTargets.push(p);
      }
    }
    const orderedTargets = [...oddTargets, ...evenTargets];
    for (const w of wildcards) {
      for (const target of orderedTargets) {
        const path = findPath(paddedGrid, w, target);
        if (path) return { a: w, b: target, path };
      }
    }
  }

  return null;
}

/**
 * 供「彩虹魔杖 / Fever 自動爆破」使用（嚴格維持成對守恆，絕不留下單張孤牌！）
 * 優先順序：
 * 1. 指定卡牌 preferredPos 的同種可選取配對
 * 2. 指定卡牌 preferredPos 的同種任意配對（含鎖定/問號，會一併解鎖消除）
 * 3. 場上兩張皆未鎖定的同種配對（含萬能配萬能）
 * 4. 場上任意兩張同種配對（即使其中有泡泡/餅乾/問號也成對消除）
 * 5. 若因萬能卡交叉消除留下孤牌，優先把「奇數孤牌 + 萬能卡」成對消除
 */
export function findAnyMatchablePair(paddedGrid, preferredPos = null) {
  const totalRows = paddedGrid.length;
  const totalCols = paddedGrid[0].length;
  const unlockedByType = new Map();
  const allByType = new Map();
  const unlockedWildcards = [];
  const allWildcards = [];

  for (let r = 1; r < totalRows - 1; r++) {
    for (let c = 1; c < totalCols - 1; c++) {
      const card = paddedGrid[r][c];
      if (!card || card.isObstacle) continue;
      const pos = { r, c };
      const selectable = isCardSelectable(card);

      if (card.type === WILDCARD_TYPE) {
        allWildcards.push(pos);
        if (selectable) unlockedWildcards.push(pos);
      } else {
        if (!allByType.has(card.type)) allByType.set(card.type, []);
        allByType.get(card.type).push(pos);
        if (selectable) {
          if (!unlockedByType.has(card.type)) unlockedByType.set(card.type, []);
          unlockedByType.get(card.type).push(pos);
        }
      }
    }
  }

  const pickSamePos = (list, target) =>
    list.find((p) => p.r !== target.r || p.c !== target.c);

  // 1 & 2. 若玩家先選了一張卡牌再按魔杖，優先消除該張牌與其「同種雙胞胎」
  if (preferredPos) {
    const prefCard = paddedGrid[preferredPos.r]?.[preferredPos.c];
    if (prefCard && !prefCard.isObstacle && isCardSelectable(prefCard)) {
      if (prefCard.type === WILDCARD_TYPE) {
        const twin = pickSamePos(allWildcards, preferredPos);
        if (twin) return { a: { r: preferredPos.r, c: preferredPos.c }, b: twin };
      } else {
        const unlockedTwin = pickSamePos(
          unlockedByType.get(prefCard.type) || [],
          preferredPos
        );
        if (unlockedTwin) {
          return { a: { r: preferredPos.r, c: preferredPos.c }, b: unlockedTwin };
        }
        const anyTwin = pickSamePos(
          allByType.get(prefCard.type) || [],
          preferredPos
        );
        if (anyTwin) {
          return { a: { r: preferredPos.r, c: preferredPos.c }, b: anyTwin };
        }
      }
    }
  }

  // 3. 優先隨機挑選「皆未鎖定」且「完全同種」的兩張牌
  const unlockedSamePairs = [];
  for (const positions of unlockedByType.values()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        unlockedSamePairs.push({ a: positions[i], b: positions[j] });
      }
    }
  }
  for (let i = 0; i < unlockedWildcards.length; i++) {
    for (let j = i + 1; j < unlockedWildcards.length; j++) {
      unlockedSamePairs.push({ a: unlockedWildcards[i], b: unlockedWildcards[j] });
    }
  }
  if (unlockedSamePairs.length > 0) {
    return unlockedSamePairs[Math.floor(Math.random() * unlockedSamePairs.length)];
  }

  // 4. 若沒有全未鎖的同種牌，挑選任意「完全同種」的兩張牌（含泡泡/餅乾/問號，成對消除絕不留單張）
  const allSamePairs = [];
  for (const positions of allByType.values()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        allSamePairs.push({ a: positions[i], b: positions[j] });
      }
    }
  }
  for (let i = 0; i < allWildcards.length; i++) {
    for (let j = i + 1; j < allWildcards.length; j++) {
      allSamePairs.push({ a: allWildcards[i], b: allWildcards[j] });
    }
  }
  if (allSamePairs.length > 0) {
    return allSamePairs[Math.floor(Math.random() * allSamePairs.length)];
  }

  // 5. 最後保底：只剩下奇數孤單動物 + 萬能卡時，將孤單動物與萬能卡成對消除
  if (allWildcards.length > 0) {
    for (const positions of allByType.values()) {
      if (positions.length % 2 === 1) {
        return { a: allWildcards[0], b: positions[0] };
      }
    }
    for (const positions of allByType.values()) {
      if (positions.length > 0) {
        return { a: allWildcards[0], b: positions[0] };
      }
    }
  }

  return null;
}
