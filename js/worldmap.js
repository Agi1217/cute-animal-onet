/**
 * 萌寵連連看 Cute Animal Onet — 100 關可愛捲軸冒險大地圖
 * - 關卡編號格式：1-1 ~ 1-10、2-1 ~ 2-10 ... 10-1 ~ 10-10
 * - 底部起點 1-1 一路蜿蜒向上爬至終點 10-10
 * - 10 大可愛主題分區背景＋兩旁探頭萌寵頭像插畫
 * - 自動定位於「下一關待攻破關卡」並顯示通關 ✓ 與星等
 */

import { ANIMAL_MAP, MAX_LEVEL, getLevelConfig, getLevelGoal } from "./config.js";
import { getStoryForLevel } from "./stories.js";

export function formatStageCode(level) {
  const safe = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const world = Math.ceil(safe / 10);
  const stage = ((safe - 1) % 10) + 1;
  return `${world}-${stage}`;
}

export const WORLD_ZONES = [
  { id: 1, name: "春櫻草地", icon: "🌸", bg: "linear-gradient(180deg, #ffeef6 0%, #ffe3f0 100%)", pets: ["animal_10", "animal_01", "animal_05"], decor: ["🌸", "🌷", "🦋"] },
  { id: 2, name: "暖風野餐", icon: "🌷", bg: "linear-gradient(180deg, #fff6df 0%, #ffeef6 100%)", pets: ["animal_04", "animal_09", "animal_25"], decor: ["🧺", "🍰", "🌼"] },
  { id: 3, name: "蔚藍海島", icon: "🌊", bg: "linear-gradient(180deg, #dff5ff 0%, #fff6df 100%)", pets: ["animal_12", "animal_20", "animal_22"], decor: ["🌊", "🐚", "🫧"] },
  { id: 4, name: "珊瑚沙灘", icon: "🐚", bg: "linear-gradient(180deg, #fff2da 0%, #dff5ff 100%)", pets: ["animal_24", "animal_28", "animal_07"], decor: ["🌴", "🦀", "⭐"] },
  { id: 5, name: "金秋楓林", icon: "🍁", bg: "linear-gradient(180deg, #ffe9d6 0%, #fff2da 100%)", pets: ["animal_19", "animal_08", "animal_02"], decor: ["🍁", "🍂", "🌰"] },
  { id: 6, name: "栗子營地", icon: "⛺", bg: "linear-gradient(180deg, #fde8d8 0%, #ffe9d6 100%)", pets: ["animal_21", "animal_13", "animal_27"], decor: ["⛺", "🔥", "🍯"] },
  { id: 7, name: "冬雪小鎮", icon: "❄️", bg: "linear-gradient(180deg, #e5f1ff 0%, #f2f7ff 100%)", pets: ["animal_17", "animal_26", "animal_16"], decor: ["❄️", "⛄", "🧣"] },
  { id: 8, name: "暖泉秘境", icon: "♨️", bg: "linear-gradient(180deg, #efe8ff 0%, #e5f1ff 100%)", pets: ["animal_18", "animal_06", "animal_23"], decor: ["♨️", "🍊", "✨"] },
  { id: 9, name: "雲端階梯", icon: "☁️", bg: "linear-gradient(180deg, #e2eaff 0%, #efe8ff 100%)", pets: ["animal_03", "animal_15", "animal_14"], decor: ["☁️", "🌟", "🎈"] },
  { id: 10, name: "彩虹嘉年華", icon: "🌈", bg: "linear-gradient(180deg, #ffe6f5 0%, #fff4cc 50%, #dff5ff 100%)", pets: ["animal_29", "animal_30", "animal_11"], decor: ["🌈", "🎉", "👑"] },
];

export function computeWorldProgress(levelStars = {}, bestLevel = 1, maxLevel = MAX_LEVEL) {
  let maxStarLv = 0;
  let totalStars = 0;
  for (let lv = 1; lv <= maxLevel; lv++) {
    const s = Number(levelStars[String(lv)] || 0);
    if (s > 0) {
      totalStars += Math.min(3, s);
      maxStarLv = lv;
    }
  }

  const safeBest = Math.max(1, Math.min(maxLevel, Number(bestLevel || 1)));
  // 已通關最高關：以有星等紀錄或歷史最佳關卡前一關為準
  const clearedByStars = maxStarLv;
  const clearedByBest = Math.max(0, safeBest - 1);
  const highestCleared = Math.max(clearedByStars, clearedByBest);

  // 已解鎖上限：起碼 1-1，通關 LV N 就解鎖 LV N+1
  const unlockedMax = Math.min(maxLevel, Math.max(1, highestCleared + 1));

  let clearedCount = 0;
  let nextLevel = unlockedMax;
  let foundNext = false;
  for (let lv = 1; lv <= maxLevel; lv++) {
    const s = Number(levelStars[String(lv)] || 0);
    const isCleared = s > 0 || lv <= clearedByBest;
    if (isCleared) clearedCount++;
    else if (!foundNext && lv <= unlockedMax) {
      nextLevel = lv;
      foundNext = true;
    }
  }

  return {
    clearedCount,
    totalStars,
    unlockedMax,
    nextLevel,
    highestCleared,
  };
}

/**
 * 找出第一個已通關但尚未獲得 3 星的關卡，供大地圖一鍵快篩定位回刷
 */
export function findFirstIncompleteStarLevel(levelStars = {}, unlockedMax = 1, maxLevel = MAX_LEVEL) {
  const limit = Math.min(maxLevel, Math.max(1, Number(unlockedMax || 1)));
  for (let lv = 1; lv <= limit; lv++) {
    const s = Number(levelStars[String(lv)] || 0);
    if (s > 0 && s < 3) return lv;
  }
  return null;
}

/**
 * 計算 1..100 關在垂直捲軸上的蜿蜒 S 曲線座標（1-1 在底部、10-10 在頂端）
 */
export function buildWorldMapCoordinates(canvasWidth = 380, maxLevel = MAX_LEVEL) {
  const stepY = 82;
  const zoneExtraGap = 54; // 每 10 關世界區隔留白放章節橫幅
  const topPad = 140;
  const bottomPad = 130;

  const worldBands = [];
  const totalZones = Math.ceil(maxLevel / 10);
  const totalHeight = topPad + bottomPad + (maxLevel - 1) * stepY + (totalZones - 1) * zoneExtraGap;

  const nodes = [];
  for (let lv = 1; lv <= maxLevel; lv++) {
    const worldIdx = Math.floor((lv - 1) / 10); // 0..9
    const idxFromBottom = lv - 1;
    const y = totalHeight - bottomPad - idxFromBottom * stepY - worldIdx * zoneExtraGap;
    const wave = Math.sin((lv - 1) * 0.78);
    const xPct = 50 + wave * 27; // 23% ~ 77%
    const x = (xPct / 100) * canvasWidth;
    nodes.push({ level: lv, world: worldIdx + 1, stage: ((lv - 1) % 10) + 1, code: formatStageCode(lv), x, xPct, y });
  }

  for (let w = 0; w < totalZones; w++) {
    const firstNode = nodes[w * 10];
    const lastNode = nodes[Math.min(maxLevel - 1, w * 10 + 9)];
    const top = Math.max(0, lastNode.y - (w === totalZones - 1 ? 140 : 72));
    const bottom = w === 0 ? totalHeight : firstNode.y + 62;
    worldBands.push({
      zone: WORLD_ZONES[w],
      top,
      height: Math.max(200, bottom - top),
      bannerY: Math.max(16, lastNode.y - 68),
      firstNode,
      lastNode,
    });
  }

  return { totalHeight, nodes, worldBands };
}

/**
 * 渲染完整 100 關蛇形冒險大地圖 DOM + SVG 路徑
 */
export function renderWorldMap(canvasEl, levelStars, bestLevel, callbacks) {
  const progress = computeWorldProgress(levelStars, bestLevel, MAX_LEVEL);
  const mapWidth = Math.min(440, Math.max(320, canvasEl.clientWidth || 380));
  const { totalHeight, nodes, worldBands } = buildWorldMapCoordinates(mapWidth, MAX_LEVEL);

  canvasEl.style.height = `${totalHeight}px`;
  canvasEl.innerHTML = "";

  // 1. 可愛 10 大主題分區背景色塊 + 橫幅 + 兩側萌寵頭像與景物
  const bgFrag = document.createDocumentFragment();
  for (const band of worldBands) {
    const z = band.zone;
    const section = document.createElement("div");
    section.className = "wmap-zone-bg";
    section.dataset.zone = String(z.id);
    section.style.top = `${band.top}px`;
    section.style.height = `${band.height}px`;
    section.style.background = z.bg;

    // 世界標題橫幅（第 W 大關）
    const banner = document.createElement("div");
    banner.className = "wmap-zone-banner";
    banner.innerHTML = `<span>${z.icon}</span> 第 ${z.id} 區 · ${z.name} <small>(${z.id}-1 ~ ${z.id}-10)</small>`;
    section.appendChild(banner);

    // 兩旁可愛動物大頭貼插畫（不擋住關卡圓點）
    z.pets.forEach((petType, idx) => {
      const meta = ANIMAL_MAP[petType];
      if (!meta?.img) return;
      const sticker = document.createElement("div");
      const side = idx % 2 === 0 ? "left" : "right";
      sticker.className = `wmap-pet-sticker side-${side}`;
      sticker.style.top = `${16 + idx * 29}%`;
      sticker.style.animationDelay = `${-(idx * 0.9 + z.id * 0.4)}s`;
      sticker.innerHTML = `<img src="${meta.img}" alt="${meta.name}" draggable="false" />`;
      section.appendChild(sticker);
    });

    // 風景裝飾小貼紙
    z.decor.forEach((emo, idx) => {
      const dec = document.createElement("span");
      dec.className = "wmap-decor";
      dec.textContent = emo;
      dec.style.left = idx % 2 === 0 ? "6%" : "86%";
      dec.style.top = `${28 + idx * 26}%`;
      section.appendChild(dec);
    });

    bgFrag.appendChild(section);
  }
  canvasEl.appendChild(bgFrag);

  // 2. SVG 蜿蜒石板路徑（已解鎖區段為暖金彩虹線，未解鎖區段為虛線奶油路）
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "wmap-svg-path");
  svg.setAttribute("viewBox", `0 0 ${mapWidth} ${totalHeight}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const makeSmoothD = (arr) => {
    if (arr.length < 2) return "";
    let d = `M ${arr[0].x.toFixed(1)} ${arr[0].y.toFixed(1)}`;
    for (let i = 1; i < arr.length; i++) {
      const prev = arr[i - 1];
      const curr = arr[i];
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
    return d;
  };

  const fullPathBg = document.createElementNS(svgNS, "path");
  fullPathBg.setAttribute("d", makeSmoothD(nodes));
  fullPathBg.setAttribute("class", "wmap-path-bed");
  svg.appendChild(fullPathBg);

  const fullPathDash = document.createElementNS(svgNS, "path");
  fullPathDash.setAttribute("d", makeSmoothD(nodes));
  fullPathDash.setAttribute("class", "wmap-path-locked");
  svg.appendChild(fullPathDash);

  const unlockedNodes = nodes.slice(0, Math.min(nodes.length, progress.unlockedMax));
  if (unlockedNodes.length >= 2) {
    const donePath = document.createElementNS(svgNS, "path");
    donePath.setAttribute("d", makeSmoothD(unlockedNodes));
    donePath.setAttribute("class", "wmap-path-done");
    svg.appendChild(donePath);
  }
  canvasEl.appendChild(svg);

  // 3. 100 顆可點擊關卡節點（1-1 ~ 10-10）
  const nodesFrag = document.createDocumentFragment();
  let currentNodeEl = null;

  for (const n of nodes) {
    const stars = Math.min(3, Number(levelStars[String(n.level)] || 0));
    const isUnlocked = n.level <= progress.unlockedMax;
    const isCurrent = n.level === progress.nextLevel;
    const isCleared = stars > 0 || n.level <= progress.highestCleared;
    const isBoss = n.level % 10 === 0;
    const isBonus = n.level % 5 === 0 && !isBoss;
    const hasStory = Boolean(getStoryForLevel(n.level));

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wmap-node";
    btn.dataset.level = String(n.level);
    btn.style.left = `${n.xPct.toFixed(2)}%`;
    btn.style.top = `${n.y}px`;

    if (isCurrent) btn.classList.add("is-current");
    else if (isCleared) btn.classList.add("is-cleared");
    else if (isUnlocked) btn.classList.add("is-open");
    else btn.classList.add("is-locked");

    if (isBoss) btn.classList.add("is-boss");
    else if (isBonus) btn.classList.add("is-bonus");

    const topBadge = !isUnlocked
      ? `<span class="wmap-lock-icon">🔒</span>`
      : isCleared
        ? `<span class="wmap-pass-badge" aria-label="已通關">✓</span>`
        : isCurrent
          ? `<span class="wmap-go-tag">GO!</span>`
          : "";

    const goalInfo = getLevelGoal(n.level, getLevelConfig(n.level, {}, "timed"), "timed");
    const milestoneIcon = isBoss
      ? n.level === MAX_LEVEL
        ? `<span class="wmap-milestone">👑</span>`
        : `<span class="wmap-milestone">👹</span>`
      : goalInfo.type === "rescue"
        ? `<span class="wmap-milestone">🫧</span>`
        : goalInfo.type === "moves"
          ? `<span class="wmap-milestone">👣</span>`
          : goalInfo.type === "collect"
            ? `<span class="wmap-milestone">${goalInfo.targetEmoji}</span>`
            : isBonus
              ? `<span class="wmap-milestone">🎉</span>`
              : hasStory
                ? `<span class="wmap-milestone">📖</span>`
                : "";

    const starRow = isCleared
      ? `<span class="wmap-stars">${
          stars > 0
            ? `${"⭐".repeat(stars)}${"☆".repeat(Math.max(0, 3 - stars))}`
            : "已通關"
        }</span>`
      : isCurrent
        ? `<span class="wmap-hero-marker"><img src="./assets/animals/animal_10.png" alt="主角" draggable="false" /></span>`
        : "";

    btn.innerHTML = `
      ${topBadge}
      ${milestoneIcon}
      <span class="wmap-code">${n.code}</span>
      ${starRow}
    `;
    btn.setAttribute(
      "aria-label",
      isUnlocked
        ? `第 ${n.code} 關${isCleared ? ` 已通關 ${stars || 1} 星` : ""}`
        : `第 ${n.code} 關 未解鎖`
    );

    btn.addEventListener("click", () => {
      if (isUnlocked) {
        callbacks.onSelectLevel?.(n.level, n.code);
      } else {
        btn.classList.remove("wmap-shake");
        void btn.offsetWidth;
        btn.classList.add("wmap-shake");
        callbacks.onLockedTap?.(n.level, n.code);
      }
    });

    if (isCurrent) currentNodeEl = btn;
    nodesFrag.appendChild(btn);
  }
  canvasEl.appendChild(nodesFrag);

  return { progress, currentNodeEl };
}
