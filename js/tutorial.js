/**
 * 萌寵連連看 Cute Animal Onet — 雙關互動教學模組
 * - 教學第 1 關（基本連線消除教學）：直線相鄰 → 1 次轉彎 → 繞外框 2 次轉彎
 * - 教學第 2 關（道具實戰教學）：小炸彈 💣 → 魔法沙漏 ⏳ → 旋風洗牌 🔀 → 許願流星 🌟 → 底部彩虹魔杖 🪄
 */

import {
  BOMB_TILE_TYPE,
  HOURGLASS_TILE_TYPE,
  SHUFFLE_TILE_TYPE,
  STAR_TILE_TYPE,
  getSeasonForLevel,
} from "./config.js";
import { createEmptyPaddedGrid } from "./board.js";

function makeTile(id, type, isProp = false) {
  return {
    id,
    type,
    isProp,
    special: isProp ? type : null,
    locked: false,
    cookieHp: 0,
    hidden: false,
    bombSec: 0,
  };
}

/**
 * 教學第 1 關（4×4 迷你盤面，100% 固定佈局保證每一步教學準確無誤！）
 * - Step 1: 橘貓直線相鄰 (2,2)-(2,3)
 * - Step 2: 小鴨 1 次轉彎 (1,2)-(2,1) [或 (2,4) 擋路]
 * - Step 3: 小豬 2 次轉彎繞外框 (1,1)-(1,4)
 */
export function buildTutorialLevel1() {
  const rows = 4;
  const cols = 4;
  const grid = createEmptyPaddedGrid(rows, cols);
  let id = 9001;

  // 佈局（1-indexed inside padded 6x6）
  const layout = [
    ["animal_05", "animal_04", "animal_02", "animal_05"], // r=1: 豬 - 鴨 - 獅 - 豬
    ["animal_04", "animal_01", "animal_01", "animal_02"], // r=2: 鴨 - 橘貓 - 橘貓 - 獅
  ];
  for (let r = 0; r < layout.length; r++) {
    for (let c = 0; c < layout[r].length; c++) {
      grid[r + 1][c + 1] = makeTile(id++, layout[r][c], false);
    }
  }

  const config = {
    level: 1,
    isTutorial: true,
    tutorialStage: 1,
    cols,
    rows,
    animalTypes: 4,
    gravity: "static",
    timeLimit: 999,
    moveLimit: 0,
    portalRow: 0,
    season: getSeasonForLevel(1),
  };

  const steps = [
    {
      id: "match_straight",
      kind: "match",
      guideEmoji: "🐶",
      guideName: "柴犬隊長",
      badge: "教學 1/2 · 步驟 1/3",
      text: "嗨！先點選發光的兩隻【橘貓】，直線相鄰就能立刻消除喔！",
      targets: [
        { r: 2, c: 2 },
        { r: 2, c: 3 },
      ],
    },
    {
      id: "match_turn1",
      kind: "match",
      guideEmoji: "🐶",
      guideName: "柴犬隊長",
      badge: "教學 1/2 · 步驟 2/3",
      text: "太棒啦！接下來點這兩隻【小鴨】，連線轉彎 1 次就能消掉囉！",
      targets: [
        { r: 1, c: 2 },
        { r: 2, c: 1 },
      ],
    },
    {
      id: "match_outer",
      kind: "match",
      guideEmoji: "🐶",
      guideName: "柴犬隊長",
      badge: "教學 1/2 · 步驟 3/3",
      text: "超厲害！連線最多轉彎 2 次，還能繞過棋盤最外圍！點這對【小豬】試試看！",
      targets: [
        { r: 1, c: 1 },
        { r: 1, c: 4 },
      ],
    },
  ];

  return { config, grid, steps };
}

/**
 * 教學第 2 關（4×5 迷你盤面，一次體驗 💣 / ⏳ / 🔀 / 🌟 / 底部 🪄！）
 */
export function buildTutorialLevel2() {
  const rows = 4;
  const cols = 5;
  const grid = createEmptyPaddedGrid(rows, cols);
  let id = 9501;

  // r=1: 貓  炸彈  貓  鴨  鴨
  // r=2: 獅  豬   獅  豬  沙漏
  // r=3: 兔  兔   蛙  蛙  洗牌
  // r=4: 熊  流星 熊  熊  熊  (確保點星星再點旁邊熊就能全場 4 隻熊一次消失！)
  const layout = [
    ["animal_01", BOMB_TILE_TYPE, "animal_01", "animal_04", "animal_04"],
    ["animal_02", "animal_05", "animal_02", "animal_05", HOURGLASS_TILE_TYPE],
    ["animal_06", "animal_06", "animal_11", "animal_11", SHUFFLE_TILE_TYPE],
    ["animal_15", STAR_TILE_TYPE, "animal_15", "animal_15", "animal_15"],
  ];

  for (let r = 0; r < layout.length; r++) {
    for (let c = 0; c < layout[r].length; c++) {
      const type = layout[r][c];
      const isProp = [
        BOMB_TILE_TYPE,
        STAR_TILE_TYPE,
        HOURGLASS_TILE_TYPE,
        SHUFFLE_TILE_TYPE,
      ].includes(type);
      grid[r + 1][c + 1] = makeTile(id++, type, isProp);
    }
  }

  const config = {
    level: 2,
    isTutorial: true,
    tutorialStage: 2,
    cols,
    rows,
    animalTypes: 6,
    gravity: "static",
    timeLimit: 999,
    moveLimit: 0,
    portalRow: 0,
    season: getSeasonForLevel(4),
  };

  const steps = [
    {
      id: "prop_bomb",
      kind: "prop",
      propType: BOMB_TILE_TYPE,
      guideEmoji: "🐱",
      guideName: "橘貓助教",
      badge: "教學 2/2 · 步驟 1/5",
      text: "歡迎來到道具教室！先點【💣 小炸彈】，會炸掉周圍 8 格萌寵（每隻 +60 分，計分但不算連擊 combo）喔！",
    },
    {
      id: "prop_hourglass",
      kind: "prop",
      propType: HOURGLASS_TILE_TYPE,
      guideEmoji: "🐱",
      guideName: "橘貓助教",
      badge: "教學 2/2 · 步驟 2/5",
      text: "好爽快！接著點【⏳ 魔法沙漏】，正式關卡中能立刻幫你增加 +8 秒時間！",
    },
    {
      id: "prop_shuffle",
      kind: "prop",
      propType: SHUFFLE_TILE_TYPE,
      guideEmoji: "🐱",
      guideName: "橘貓助教",
      badge: "教學 2/2 · 步驟 3/5",
      text: "找不到連線時就靠它！點【🔀 旋風洗牌】，整個盤面的動物會重新排列！",
    },
    {
      id: "prop_star",
      kind: "star",
      propType: STAR_TILE_TYPE,
      guideEmoji: "🐱",
      guideName: "橘貓助教",
      badge: "教學 2/2 · 步驟 4/5",
      text: "壓軸大招【🌟 許願流星】！（後期每關最多 1 顆）先點發光的星星啟動它！",
      armedText: "太好了！現在點星星旁邊發光的【萌寵】，全場那一種動物都會一次消失喔！",
    },
    {
      id: "dock_wand",
      kind: "dock",
      dockId: "btn-wand",
      guideEmoji: "🐱",
      guideName: "橘貓助教",
      badge: "教學 2/2 · 步驟 5/5",
      text: "最後看底部道具列！點【🪄 魔杖】就能直接消除一對動物，學會就可以出發囉！",
    },
  ];

  return { config, grid, steps };
}
