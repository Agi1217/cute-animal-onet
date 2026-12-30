/**
 * 萌寵連連看 Cute Animal Onet — 核心連線演算法
 * - (R + 2) × (C + 2) 外框擴展矩陣
 * - 0-1 BFS 雙轉彎尋路（turn limit <= 2）
 * - 支援「雙洞傳送門」(portalRow, 0) ↔ (portalRow, C+1)（0 額外轉彎！）
 * - 支援石頭路障不可穿越、泡泡/餅乾鎖定判定
 * - 嚴格成對優先的提示與魔杖配對搜尋
 */

import { WILDCARD_TYPE } from "./config.js";

const DIRS = [
  { dr: -1, dc: 0 }, // 0: up
  { dr: 1, dc: 0 },  // 1: down
  { dr: 0, dc: -1 }, // 2: left
  { dr: 0, dc: 1 },  // 3: right
];

const OPPOSITE = [1, 0, 3, 2];

export function isCardSelectable(card) {
  if (!card) return false;
  if (card.isObstacle) return false;
  if (card.isProp) return false;
  if (card.locked) return false;
  if ((card.cookieHp || 0) > 0) return false;
  return true;
}

export function areCardsMatchable(cardA, cardB) {
  if (!isCardSelectable(cardA) || !isCardSelectable(cardB)) return false;
  if (cardA.id === cardB.id) return false;
  return (
    cardA.type === cardB.type ||
    cardA.type === WILDCARD_TYPE ||
    cardB.type === WILDCARD_TYPE
  );
}

function simplifyPath(path) {
  if (path.length <= 2) return path;
  const corners = [path[0]];
  for (let i = 1; i < path.length - 1; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    const next = path[i + 1];
    const isPortalJump =
      Math.abs(curr.c - prev.c) > 1 || Math.abs(next.c - curr.c) > 1;
    if (isPortalJump) {
      corners.push(curr);
      continue;
    }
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
 * 核心尋路（支援可選雙洞傳送門 portalRow）
 */
export function findPath(paddedGrid, a, b, portalRow = 0) {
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

  const hasPortal = portalRow > 0 && portalRow < totalRows - 1;
  const visited = Array.from({ length: totalRows }, () =>
    Array.from({ length: totalCols }, () => [3, 3, 3, 3])
  );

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
    if (isTarget) return simplifyPath(node.path);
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

      let nr = curr.row + DIRS[nd].dr;
      let nc = curr.col + DIRS[nd].dc;
      let warped = false;

      // 雙洞傳送門：從左側洞 (portalRow, 0) 向左穿 → 從右側洞 (portalRow, totalCols-1) 出來（0 額外轉彎）
      if (hasPortal && curr.row === portalRow) {
        if (curr.col === 0 && nd === 2) {
          nr = portalRow;
          nc = totalCols - 1;
          warped = true;
        } else if (curr.col === totalCols - 1 && nd === 3) {
          nr = portalRow;
          nc = 0;
          warped = true;
        }
      }

      if (!warped && (nr < 0 || nr >= totalRows || nc < 0 || nc >= totalCols)) {
        continue;
      }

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
        if (nd === curr.dir) deque.unshift(nextNode);
        else deque.push(nextNode);
      }
    }
  }

  return null;
}

export function findValidPair(paddedGrid, portalRow = 0) {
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

  // 1. 優先同種普通動物
  for (const positions of byType.values()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const path = findPath(paddedGrid, positions[i], positions[j], portalRow);
        if (path) return { a: positions[i], b: positions[j], path };
      }
    }
  }

  // 2. 萬能配萬能
  for (let i = 0; i < wildcards.length; i++) {
    for (let j = i + 1; j < wildcards.length; j++) {
      const path = findPath(paddedGrid, wildcards[i], wildcards[j], portalRow);
      if (path) return { a: wildcards[i], b: wildcards[j], path };
    }
  }

  // 3. 萬能配普通（優先奇數孤牌）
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
    for (const w of wildcards) {
      for (const target of [...oddTargets, ...evenTargets]) {
        const path = findPath(paddedGrid, w, target, portalRow);
        if (path) return { a: w, b: target, path };
      }
    }
  }

  return null;
}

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
      if (!card || card.isObstacle || card.isProp) continue;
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

  if (preferredPos) {
    const prefCard = paddedGrid[preferredPos.r]?.[preferredPos.c];
    if (prefCard && !prefCard.isObstacle && !prefCard.isProp && isCardSelectable(prefCard)) {
      if (prefCard.type === WILDCARD_TYPE) {
        const twin = pickSamePos(allWildcards, preferredPos);
        if (twin) return { a: { r: preferredPos.r, c: preferredPos.c }, b: twin };
        // 若只剩 1 張萬能卡，優先配對場上的奇數孤單動物
        for (const positions of allByType.values()) {
          if (positions.length % 2 === 1) {
            return { a: { r: preferredPos.r, c: preferredPos.c }, b: positions[0] };
          }
        }
      } else {
        const unlockedTwin = pickSamePos(unlockedByType.get(prefCard.type) || [], preferredPos);
        if (unlockedTwin) return { a: { r: preferredPos.r, c: preferredPos.c }, b: unlockedTwin };
        const anyTwin = pickSamePos(allByType.get(prefCard.type) || [], preferredPos);
        if (anyTwin) return { a: { r: preferredPos.r, c: preferredPos.c }, b: anyTwin };
        // 若使用者點選的剛好是孤單奇數牌且場上有萬能卡，直接配對消除該牌
        if (allWildcards.length > 0) {
          return { a: { r: preferredPos.r, c: preferredPos.c }, b: allWildcards[0] };
        }
      }
    }
  }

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

  if (allWildcards.length > 0) {
    for (const positions of allByType.values()) {
      if (positions.length % 2 === 1) return { a: allWildcards[0], b: positions[0] };
    }
    for (const positions of allByType.values()) {
      if (positions.length > 0) return { a: allWildcards[0], b: positions[0] };
    }
  }

  return null;
}
