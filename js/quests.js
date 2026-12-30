/**
 * 萌寵連連看 Cute Animal Onet — 每日 3 小任務 & 5 大章節紀念明信片模組
 */

export const DAILY_QUEST_POOL = [
  { id: "match_15", icon: "🐾", name: "小試身手", desc: "今日累計消除 15 對萌寵", target: 15, reward: 3 },
  { id: "match_30", icon: "🔥", name: "消除達人", desc: "今日累計消除 30 對萌寵", target: 30, reward: 5 },
  { id: "combo_4", icon: "⚡", name: "連擊節奏", desc: "達成 1 次 4 連擊以上", target: 1, reward: 3 },
  { id: "fever_1", icon: "🌟", name: "狂熱爆發", desc: "觸發 1 次 FEVER 模式", target: 1, reward: 4 },
  { id: "prop_2", icon: "💣", name: "道具玩家", desc: "使用或引爆 2 次任意道具", target: 2, reward: 3 },
  { id: "rescue_4", icon: "🫧", name: "泡泡救星", desc: "破裂解救 4 顆泡泡萌寵", target: 4, reward: 4 },
  { id: "clear_1", icon: "🏆", name: "今日通關", desc: "今日完成 1 個關卡", target: 1, reward: 3 },
];

export const CHAPTER_POSTCARDS = [
  { id: "ch1", chapter: 1, reqLevel: 20, title: "春櫻野餐紀念照", icon: "🌸", bg: "linear-gradient(135deg, #ffe4f1 0%, #fff4d6 100%)", pets: ["animal_10", "animal_05", "animal_01"], quote: "那塊草莓蛋糕，我們永遠不會忘記！" },
  { id: "ch2", chapter: 2, reqLevel: 40, title: "蔚藍海島明信片", icon: "🌊", bg: "linear-gradient(135deg, #d6f4ff 0%, #fff1d4 100%)", pets: ["animal_20", "animal_22", "animal_12"], quote: "企鵝飛撲式登陸，海浪給滿分 100！" },
  { id: "ch3", chapter: 3, reqLevel: 60, title: "金秋楓林營火夜", icon: "🍁", bg: "linear-gradient(135deg, #ffe1cc 0%, #fff0c7 100%)", pets: ["animal_02", "animal_21", "animal_19"], quote: "滿天楓葉與烤棉花糖的暖心回憶！" },
  { id: "ch4", chapter: 4, reqLevel: 80, title: "冬雪暖泉寫真卡", icon: "♨️", bg: "linear-gradient(135deg, #e0f0ff 0%, #f1e6ff 100%)", pets: ["animal_18", "animal_16", "animal_26"], quote: "頭頂橘子泡 41 度溫泉最療癒～" },
  { id: "ch5", chapter: 5, reqLevel: 100, title: "雲端彩虹大慶典", icon: "🌈", bg: "linear-gradient(135deg, #ffe2f5 0%, #fff6be 50%, #d4f3ff 100%)", pets: ["animal_29", "animal_30", "animal_04"], quote: "全 100 關制霸！30 隻萌寵為你鼓掌！" },
];

export function getTodayQuests(dateKey, seed) {
  const pool = [...DAILY_QUEST_POOL];
  let s = (seed || 20261230) >>> 0;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return {
    dateKey,
    quests: pool.slice(0, 3),
  };
}

export function normalizeQuestState(saved, dateKey) {
  if (saved && saved.dateKey === dateKey && typeof saved.progress === "object") {
    return {
      dateKey,
      progress: saved.progress || {},
      claimed: saved.claimed || {},
      chestClaimed: Boolean(saved.chestClaimed),
    };
  }
  return {
    dateKey,
    progress: {},
    claimed: {},
    chestClaimed: false,
  };
}

export function countUnclaimedQuests(todayQuests, questState) {
  let unclaimed = 0;
  let allClaimed = true;
  for (const q of todayQuests) {
    const cur = questState.progress[q.id] || 0;
    const isClaimed = Boolean(questState.claimed[q.id]);
    if (!isClaimed) allClaimed = false;
    if (!isClaimed && cur >= q.target) unclaimed++;
  }
  if (allClaimed && !questState.chestClaimed) unclaimed++;
  return unclaimed;
}
