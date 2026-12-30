/**
 * 萌寵連連看 Cute Animal Onet — 集中設定檔（完整 A+B+C 三大玩法擴充版）
 */

export const MAX_LEVEL = 100;

export const STORAGE_KEYS = {
  bestScore: "cute_onet_best_score_v1",
  bestLevel: "cute_onet_best_level_v1",
  bgmMuted: "cute_onet_bgm_muted_v1",
  sfxMuted: "cute_onet_sfx_muted_v1",
  bgmStyle: "cute_onet_bgm_style_v1",
  gameMode: "cute_onet_game_mode_v1",
  dexCounts: "cute_onet_dex_v1",
  levelStars: "cute_onet_stars_v1",
  dailyRecord: "cute_onet_daily_v1",
  starCoins: "cute_onet_star_coins_v1",
  bondsFound: "cute_onet_bonds_v1",
  ownedRanch: "cute_onet_ranch_owned_v1",
  ownedLasers: "cute_onet_lasers_owned_v1",
  equippedLaser: "cute_onet_laser_eq_v1",
  ownedTileSkins: "cute_onet_tileskins_owned_v1",
  equippedTileSkin: "cute_onet_tileskin_eq_v1",
  onboardingDone: "cute_onet_onboard_v1",
  tutorialDone: "cute_onet_tutorial_v1",
  seenGoalTypes: "cute_onet_seen_goals_v1",
  dailyQuests: "cute_onet_daily_quests_v1",
  runPerks: "cute_onet_run_perks_v1",
  winStreak: "cute_onet_win_streak_v1",
  lastReviveDay: "cute_onet_last_revive_day_v1",
  loginStreak: "cute_onet_login_streak_v1",
  achievements: "cute_onet_achievements_v1",
  selectedHero: "cute_onet_selected_hero_v1",
  ranchPetDay: "cute_onet_ranch_pet_day_v1",
  dailyShopBought: "cute_onet_daily_shop_bought_v1",
};

export const DEX_TIER_BONUSES = [
  { tier: 0, req: 0, label: "未滿10隻", scoreMult: 0, feverBonus: 0 },
  { tier: 1, req: 10, label: "銅星 +5%分", scoreMult: 0.05, feverBonus: 0 },
  { tier: 2, req: 30, label: "銀星 +10%分/+2氣", scoreMult: 0.1, feverBonus: 2 },
  { tier: 3, req: 80, label: "金星 +18%分/+3氣", scoreMult: 0.18, feverBonus: 3 },
];

export const SHOP_SUPPLIES = [
  { id: "daily_bundle", powerup: "bundle", name: "每日特惠全餐", emoji: "🎀", cost: 5, desc: "提示+洗牌+冰凍+魔杖 各×1（限購1次/日）" },
  { id: "sup_hint", powerup: "hint", name: "提示放大鏡 ×1", emoji: "🔍", cost: 2, desc: "立刻補充 1 次提示" },
  { id: "sup_shuffle", powerup: "shuffle", name: "魔法洗牌 ×1", emoji: "🔀", cost: 2, desc: "立刻補充 1 次洗牌" },
  { id: "sup_freeze", powerup: "freeze", name: "時間冰凍 ×1", emoji: "❄️", cost: 3, desc: "立刻補充 1 次冰凍" },
  { id: "sup_wand", powerup: "wand", name: "彩虹魔杖 ×1", emoji: "🪄", cost: 4, desc: "立刻補充 1 次魔杖" },
  { id: "gacha_box", powerup: "gacha", name: "幸運小扭蛋", emoji: "🎰", cost: 5, desc: "隨機開出 2 個道具或星幣驚喜！" },
];

export const SCORE_CONFIG = {
  baseMatch: 100,
  comboBonusStep: 25,
  sameAnimalMult: 1.5,
  wildcardBonus: 150,
  comboWindowMs: 3000,
  feverDurationMs: 5000,
  feverBurstDurationMs: 6000,
  feverMultiplier: 2,
  feverChargePerMatch: 18,
  feverChargeSameBonus: 8,
  freezeDurationMs: 10000,
  timeBonusPerSec: 15,
  bonusCardExtraSec: 5,
  idleHintMs: 6000,
  bombInitialSec: 18,
  bombDefuseBonusSec: 8,
  bombDefuseBonusScore: 250,
  bombPenaltySec: 3,
  heroPairsRequired: 3,
  rushIntervalMs: 15000,
  rushDurationMs: 6500,
  reviveCostCoins: 3,
  reviveAddSec: 25,
  reviveAddMoves: 8,
};

export function getStreakBonus(streak = 0) {
  const s = Math.max(0, Math.floor(streak));
  return {
    streak: s,
    extraSec: s >= 2 ? 5 : 0,
    bonusWildcardPair: s >= 3 ? 1 : 0,
    bonusBombProp: s >= 5 ? 1 : 0,
    scoreMult: s >= 5 ? 0.15 : 0,
    label:
      s >= 5
        ? `🔥 ${s}連勝（+5s / 彩虹對 / 小炸彈 / +15%分）`
        : s >= 3
          ? `🔥 ${s}連勝（+5s / 彩虹對）`
          : s >= 2
            ? `🔥 ${s}連勝（開局 +5s）`
            : "",
  };
}

export const INITIAL_POWERUPS = {
  hint: 3,
  shuffle: 3,
  wand: 2,
  freeze: 2,
};

export const WILDCARD_TYPE = "wildcard";
export const BOMB_TILE_TYPE = "bomb_prop";
export const STAR_TILE_TYPE = "star_prop";
export const HOURGLASS_TILE_TYPE = "hourglass_prop";
export const SHUFFLE_TILE_TYPE = "shuffle_prop";

export const PROP_TILE_META = {
  [BOMB_TILE_TYPE]: {
    id: -1,
    type: BOMB_TILE_TYPE,
    name: "小炸彈",
    emoji: "💣",
    particle: "💥",
    bg: "radial-gradient(circle at 32% 28%, #ffe7c2 0%, #ff9f7f 45%, #ef4444 100%)",
    color: "#f97316",
    img: null,
  },
  [STAR_TILE_TYPE]: {
    id: -2,
    type: STAR_TILE_TYPE,
    name: "許願流星",
    emoji: "🌟",
    particle: "✨",
    bg: "radial-gradient(circle at 35% 25%, #ffffff 0%, #fef08a 42%, #f59e0b 100%)",
    color: "#facc15",
    img: null,
  },
  [HOURGLASS_TILE_TYPE]: {
    id: -3,
    type: HOURGLASS_TILE_TYPE,
    name: "魔法沙漏",
    emoji: "⏳",
    particle: "⏱",
    bg: "radial-gradient(circle at 32% 24%, #ffffff 0%, #bae6fd 45%, #0ea5e9 100%)",
    color: "#0ea5e9",
    img: null,
  },
  [SHUFFLE_TILE_TYPE]: {
    id: -4,
    type: SHUFFLE_TILE_TYPE,
    name: "旋風洗牌",
    emoji: "🔀",
    particle: "🍃",
    bg: "radial-gradient(circle at 32% 24%, #ffffff 0%, #a7f3d0 45%, #10b981 100%)",
    color: "#10b981",
    img: null,
  },
};

export const WILDCARD_META = {
  id: 0,
  type: WILDCARD_TYPE,
  name: "彩虹星",
  emoji: "🌈",
  particle: "⭐",
  bg: "linear-gradient(135deg, #ffd1ea 0%, #fff4b8 50%, #cdeeff 100%)",
  color: "#ff66b8",
  img: null,
  bio: "擁有神奇彩虹力量，可以和任意萌寵配對消除！",
};

/**
 * 20 種高辨識度萌寵設定（對應 assets/animals/animal_01.png ~ animal_20.png）
 */
export const ANIMALS = [
  { id: 1, type: "animal_01", name: "橘貓", group: "warm", emoji: "🐱", particle: "🧡", bg: "#fff1d9", color: "#fb923c", img: "./assets/animals/animal_01.png", bio: "最愛窩在陽光窗台上打呼嚕的小胖橘。" },
  { id: 2, type: "animal_02", name: "小獅子", group: "warm", emoji: "🦁", particle: "✨", bg: "#fff0cf", color: "#eab308", img: "./assets/animals/animal_02.png", bio: "雖然叫聲像小奶貓，但自認是草原之王！" },
  { id: 3, type: "animal_03", name: "長頸鹿", group: "warm", emoji: "🦒", particle: "🍃", bg: "#fff5d6", color: "#d97706", img: "./assets/animals/animal_03.png", bio: "高個子溫柔派，總能第一個看到雲朵。" },
  { id: 4, type: "animal_04", name: "小鴨", group: "warm", emoji: "🐥", particle: "💛", bg: "#fff8cc", color: "#facc15", img: "./assets/animals/animal_04.png", bio: "走路搖搖擺擺，開心時會「呱呱」叫兩聲。" },
  { id: 5, type: "animal_05", name: "小豬", group: "pink", emoji: "🐷", particle: "💗", bg: "#ffe4ee", color: "#f472b6", img: "./assets/animals/animal_05.png", bio: "圓滾滾的吃貨，最喜歡草莓奶油蛋糕。" },

  { id: 6, type: "animal_06", name: "兔子", group: "pink", emoji: "🐰", particle: "🌸", bg: "#ffebf2", color: "#ec4899", img: "./assets/animals/animal_06.png", bio: "長耳朵超靈敏，跳躍起來像軟綿綿麻糬。" },
  { id: 7, type: "animal_07", name: "紅鶴", group: "pink", emoji: "🦩", particle: "💕", bg: "#ffe0e8", color: "#f43f5e", img: "./assets/animals/animal_07.png", bio: "粉紅時尚代表，單腳站立發呆也是絕技。" },
  { id: 8, type: "animal_08", name: "無尾熊", group: "earth", emoji: "🐨", particle: "🌿", bg: "#f1ebf0", color: "#a855f7", img: "./assets/animals/animal_08.png", bio: "一天要睡 18 小時，連醒著都在打呵欠。" },
  { id: 9, type: "animal_09", name: "狐狸", group: "pink", emoji: "🦊", particle: "🍁", bg: "#ffe5db", color: "#f97316", img: "./assets/animals/animal_09.png", bio: "古靈精怪的森林探險家，尾巴蓬鬆又保暖。" },
  { id: 10, type: "animal_10", name: "柴犬", group: "warm", emoji: "🐶", particle: "🐾", bg: "#ffefd4", color: "#f59e0b", img: "./assets/animals/animal_10.png", bio: "看到朋友就元氣「汪汪！」笑容滿分！" },

  { id: 11, type: "animal_11", name: "樹蛙", group: "cool", emoji: "🐸", particle: "🍀", bg: "#e0f7e3", color: "#22c55e", img: "./assets/animals/animal_11.png", bio: "雨天首席歌唱家，最喜歡坐在荷葉上發呆。" },
  { id: 12, type: "animal_12", name: "鯨魚", group: "cool", emoji: "🐳", particle: "💧", bg: "#ddf0ff", color: "#3b82f6", img: "./assets/animals/animal_12.png", bio: "會噴出彩虹水柱的溫柔海洋旅人。" },
  { id: 13, type: "animal_13", name: "貓頭鷹", group: "cool", emoji: "🦉", particle: "🌟", bg: "#e0f4f7", color: "#06b6d4", img: "./assets/animals/animal_13.png", bio: "眼神聰明的夜貓子博士，喜歡「咕咕」聊天。" },
  { id: 14, type: "animal_14", name: "小恐龍", group: "cool", emoji: "🦕", particle: "💎", bg: "#dcf7e8", color: "#10b981", img: "./assets/animals/animal_14.png", bio: "從繪本裡跑出來的小龍，背棘閃閃發亮。" },
  { id: 15, type: "animal_15", name: "熊貓", group: "earth", emoji: "🐼", particle: "🎋", bg: "#edf2f4", color: "#475569", img: "./assets/animals/animal_15.png", bio: "每天最大的煩惱是先吃左邊還是右邊的竹子。" },

  { id: 16, type: "animal_16", name: "乳牛", group: "earth", emoji: "🐮", particle: "🥛", bg: "#f4edea", color: "#78716c", img: "./assets/animals/animal_16.png", bio: "牧場的暖心擔當，會「哞～」地打招呼。" },
  { id: 17, type: "animal_17", name: "綿羊", group: "earth", emoji: "🐑", particle: "☁️", bg: "#f2f4f8", color: "#94a3b8", img: "./assets/animals/animal_17.png", bio: "蓬鬆得像剛出爐的雲朵棉花糖。" },
  { id: 18, type: "animal_18", name: "水豚", group: "earth", emoji: "🦫", particle: "🍊", bg: "#f4e6d8", color: "#b45309", img: "./assets/animals/animal_18.png", bio: "頭頂橘子的情緒穩定大師，泡溫泉最快樂。" },
  { id: 19, type: "animal_19", name: "刺蝟", group: "earth", emoji: "🦔", particle: "🌰", bg: "#f2e7dc", color: "#a16207", img: "./assets/animals/animal_19.png", bio: "外表有點刺刺的，其實內心軟萌又害羞。" },
  { id: 20, type: "animal_20", name: "企鵝", group: "cool", emoji: "🐧", particle: "❄️", bg: "#dceeff", color: "#0284c7", img: "./assets/animals/animal_20.png", bio: "穿著燕尾服的小紳士，溜冰速度全場第一！" },

  // 新增 10 種 Q 版萌寵 (21-30)
  { id: 21, type: "animal_21", name: "小老虎", group: "warm", emoji: "🐯", particle: "🔥", bg: "#ffe8c7", color: "#ea580c", img: "./assets/animals/animal_21.png", bio: "額頭寫著「王」字的小霸主，吼起來超可愛！" },
  { id: 22, type: "animal_22", name: "小海豹", group: "cool", emoji: "🦭", particle: "🫧", bg: "#e8f2f8", color: "#64748b", img: "./assets/animals/animal_22.png", bio: "圓滾滾像顆奶油大福，最愛拍手「歐歐」叫！" },
  { id: 23, type: "animal_23", name: "小浣熊", group: "earth", emoji: "🦝", particle: "🍇", bg: "#eaecee", color: "#52525b", img: "./assets/animals/animal_23.png", bio: "戴著黑色小眼罩的零食怪盜，其實超愛乾淨。" },
  { id: 24, type: "animal_24", name: "小海獺", group: "earth", emoji: "🦦", particle: "🐚", bg: "#f2e2d4", color: "#9a3412", img: "./assets/animals/animal_24.png", bio: "睡覺一定要牽著好朋友的手才不會漂走喔！" },
  { id: 25, type: "animal_25", name: "小倉鼠", group: "warm", emoji: "🐹", particle: "🌻", bg: "#ffefd6", color: "#d97706", img: "./assets/animals/animal_25.png", bio: "腮幫子塞滿了向日葵瓜子，圓得像小麻糬。" },
  { id: 26, type: "animal_26", name: "小羊駝", group: "pink", emoji: "🦙", particle: "☁️", bg: "#fff4ec", color: "#c084fc", img: "./assets/animals/animal_26.png", bio: "頂著超蓬鬆雲朵瀏海，走到哪都自帶濾鏡。" },
  { id: 27, type: "animal_27", name: "小棕熊", group: "earth", emoji: "🐻", particle: "🍯", bg: "#efe0d1", color: "#78350f", img: "./assets/animals/animal_27.png", bio: "抱抱手感一級棒的暖男，最喜歡甜甜蜂蜜！" },
  { id: 28, type: "animal_28", name: "小海龜", group: "cool", emoji: "🐢", particle: "💚", bg: "#dff7e4", color: "#16a34a", img: "./assets/animals/animal_28.png", bio: "慢條斯理的海洋探險家，笑容超有療癒力。" },
  { id: 29, type: "animal_29", name: "小獨角獸", group: "pink", emoji: "🦄", particle: "🦄", bg: "#fbe8ff", color: "#a855f7", img: "./assets/animals/animal_29.png", bio: "帶著閃亮彩虹小角，聽說遇見牠會有好運！" },
  { id: 30, type: "animal_30", name: "小蜜蜂", group: "warm", emoji: "🐝", particle: "🌼", bg: "#fff7c2", color: "#ca8a04", img: "./assets/animals/animal_30.png", bio: "每天勤勞「嗡嗡」採花蜜的元氣小可愛。" },
];

export const ANIMAL_MAP = Object.fromEntries([
  [WILDCARD_TYPE, WILDCARD_META],
  [BOMB_TILE_TYPE, PROP_TILE_META[BOMB_TILE_TYPE]],
  [STAR_TILE_TYPE, PROP_TILE_META[STAR_TILE_TYPE]],
  [HOURGLASS_TILE_TYPE, PROP_TILE_META[HOURGLASS_TILE_TYPE]],
  [SHUFFLE_TILE_TYPE, PROP_TILE_META[SHUFFLE_TILE_TYPE]],
  ...ANIMALS.map((a) => [a.type, a]),
]);

/**
 * 本關幸運主角技能（累計消除該動物 3 對即可自動施放）
 */
export const HERO_SKILLS = [
  { type: "animal_12", skillId: "whale_wave", name: "鯨魚浪潮", desc: "沖破全場泡泡", emoji: "🐳" },
  { type: "animal_14", skillId: "dino_stomp", name: "恐龍踩踏", desc: "震裂全場餅乾", emoji: "🦕" },
  { type: "animal_18", skillId: "capy_onsen", name: "水豚泡湯", desc: "+8 秒並安撫抖動", emoji: "🦫" },
  { type: "animal_10", skillId: "shiba_dig", name: "柴犬挖寶", desc: "挖出 1 個道具", emoji: "🐶" },
  { type: "animal_01", skillId: "cat_purr", name: "招財橘貓呼嚕", desc: "Fever 集氣 +45%", emoji: "🐱" },
  { type: "animal_06", skillId: "bunny_hop", name: "玉兔飛躍", desc: "隨機消除 1 對萌寵", emoji: "🐰" },
  { type: "animal_20", skillId: "penguin_chill", name: "企鵝冰息", desc: "冰凍計時 4 秒", emoji: "🐧" },
  { type: "animal_04", skillId: "duck_quack", name: "小鴨呱呱號", desc: "Fever 集氣 +30% 且 +200 分", emoji: "🐥" },
  { type: "animal_05", skillId: "pig_cake", name: "小豬草莓宴", desc: "時間 +6 秒且 +180 分", emoji: "🐷" },
  { type: "animal_15", skillId: "panda_bamboo", name: "熊貓竹林風", desc: "免費洗牌（不扣道具）", emoji: "🐼" },
  { type: "animal_29", skillId: "unicorn_rainbow", name: "獨角獸祝福", desc: "召喚 1 顆小炸彈", emoji: "🦄" },
  { type: "animal_30", skillId: "bee_honey", name: "蜜蜂採蜜", desc: "立即 +350 分並集氣 +25%", emoji: "🐝" },
];

/**
 * 萌寵羈絆隱藏彩蛋（連續消除 A → B 觸發！）
 */
export const BOND_COMBOS = [
  { id: "fox_duck", from: "animal_09", to: "animal_04", title: "別跑呀小鴨！", rewardText: "+300 分", score: 300 },
  { id: "capy_cat", from: "animal_18", to: "animal_01", title: "一起曬太陽 ☀️", rewardText: "Fever +35%", fever: 35 },
  { id: "panda_giraffe", from: "animal_15", to: "animal_03", title: "草食系派對 🍃", rewardText: "+250 分", score: 250 },
  { id: "penguin_whale", from: "animal_20", to: "animal_12", title: "海洋好朋友 🌊", rewardText: "+4 秒", time: 4 },
  { id: "shiba_bunny", from: "animal_10", to: "animal_06", title: "草原追逐戰 🐾", rewardText: "+250 分", score: 250 },
  { id: "pig_cow", from: "animal_05", to: "animal_16", title: "點心午茶會 🍰", rewardText: "+200 分", score: 200, fever: 15 },
];

/**
 * 星星商店：首頁牧場擺設、雷射造型、卡面造型
 */
export const RANCH_ITEMS = [
  { id: "picnic", name: "野餐墊", emoji: "🧺", cost: 2, left: "14%", bottom: "16%", tapMsg: "野餐墊香氣四溢！草莓蛋糕準備好啦～", tapFx: "🍓" },
  { id: "tent", name: "小帳篷", emoji: "⛺", cost: 4, left: "74%", bottom: "20%", tapMsg: "帳篷裡傳來輕輕的呼嚕聲～Zzz", tapFx: "💤" },
  { id: "sakura", name: "櫻花樹", emoji: "🌸", cost: 6, left: "4%", bottom: "28%", tapMsg: "哇～微風吹落滿滿的粉紅櫻花瓣！", tapFx: "🌸" },
  { id: "onsen", name: "暖泉池", emoji: "♨️", cost: 8, left: "48%", bottom: "14%", tapMsg: "41°C 暖泉熱騰騰！水豚說最舒服～", tapFx: "♨️" },
  { id: "rainbow", name: "彩虹橋", emoji: "🌈", cost: 12, left: "36%", bottom: "36%", tapMsg: "彩虹橋閃閃發光！今天運氣一定爆棚！", tapFx: "✨" },
];

export const LASER_SKINS = [
  { id: "classic", name: "糖果預設", emoji: "🍬", cost: 0, desc: "溫柔糖果粉光束" },
  { id: "sakura", name: "櫻花星軌", emoji: "🌸", cost: 3, desc: "粉櫻花瓣雙色光暈" },
  { id: "aurora", name: "極光電漿", emoji: "🌌", cost: 5, desc: "青紫極光閃電能量" },
  { id: "gold", name: "黃金流星", emoji: "🌠", cost: 8, desc: "璀璨流金星塵光束" },
];

export const TILE_SKINS = [
  { id: "porcelain", name: "陶瓷純白", emoji: "🤍", cost: 0, desc: "經典立體白瓷鍵帽" },
  { id: "berry", name: "草莓奶油", emoji: "🍓", cost: 4, desc: "粉嫩糖霜莓果外框" },
  { id: "wood", name: "原木積木", emoji: "🪵", cost: 6, desc: "溫潤森林奶油木塊" },
  { id: "starlight", name: "星空玻璃", emoji: "🔮", cost: 9, desc: "夢幻淡紫琉璃光澤" },
];

export const GRAVITY_LABELS = {
  static: "靜態",
  down: "向下靠攏",
  up: "向上靠攏",
  left: "向左靠攏",
  right: "向右靠攏",
  center: "向中靠攏",
};

export const BGM_STYLES = [
  { id: 0, code: "1", name: "01 陽光烏克麗麗" },
  { id: 1, code: "2", name: "02 輕快木琴" },
  { id: 2, code: "3", name: "03 慵懶 Bossa" },
  { id: 3, code: "4", name: "04 八音盒星夜" },
  { id: 4, code: "5", name: "05 海邊微風" },
  { id: 5, code: "6", name: "06 森林圓舞曲" },
  { id: 6, code: "7", name: "07 雲端鋼琴" },
  { id: 7, code: "8", name: "08 糖果跳跳糖" },
  { id: 8, code: "9", name: "09 冬雪暖泉" },
  { id: 9, code: "10", name: "10 彩虹嘉年華" },
  { id: 10, code: "11", name: "11 晨光長笛" },
  { id: 11, code: "12", name: "12 咖啡廳爵士" },
  { id: 12, code: "13", name: "13 草地野餐" },
  { id: 13, code: "14", name: "14 泡泡樂園" },
  { id: 14, code: "15", name: "15 秋楓吉他" },
  { id: 15, code: "16", name: "16 星空搖籃曲" },
  { id: 16, code: "17", name: "17 小火車啟程" },
  { id: 17, code: "18", name: "18 夏日祭典" },
  { id: 18, code: "19", name: "19 蜜糖蛋糕" },
  { id: 19, code: "20", name: "20 雲霄飛車" },
];

export const SEASONS = [
  { id: "spring", name: "春櫻草地", icon: "🌸", particles: ["🌸", "🌷", "✨", "🌸", "🍃", "🌸"] },
  { id: "summer", name: "夏日海灣", icon: "🌊", particles: ["🫧", "✨", "🫧", "🐚", "🫧", "☀️"] },
  { id: "autumn", name: "秋楓野餐", icon: "🍁", particles: ["🍁", "🍂", "✨", "🍁", "🍃", "🍂"] },
  { id: "winter", name: "冬雪暖泉", icon: "❄️", particles: ["❄️", "✨", "❄️", "⛄", "❄️", "💧"] },
];

export function getSeasonForLevel(level) {
  const idx = Math.floor((Math.max(1, level) - 1) / 3) % SEASONS.length;
  return SEASONS[idx];
}

export const BLESSINGS = [
  { id: "extra_time", icon: "⏰", name: "時光懷錶", desc: "每關初始時間 +12 秒" },
  { id: "extra_wildcard", icon: "🌈", name: "彩虹召喚", desc: "每關額外 +1 對萬能卡" },
  { id: "more_bonus", icon: "🎁", name: "幸運禮袋", desc: "每關驚喜禮物盒 +2 個" },
  { id: "combo_window", icon: "🔥", name: "連擊延續", desc: "連擊判定時間 +1.5 秒" },
  { id: "fever_boost", icon: "⚡", name: "狂熱加速", desc: "Fever 集氣快 40% 且 +2 秒" },
  { id: "bubble_pop", icon: "🫧", name: "破泡微風", desc: "開局自動解鎖 2 顆泡泡/餅乾" },
  { id: "score_mult", icon: "👑", name: "萌寵皇冠", desc: "所有消除分數永久 +25%" },
  { id: "gift_powerup", icon: "🪄", name: "魔法補給", desc: "立刻隨機獲得 2 次道具" },
];

export function getTodaySeedInfo() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const dateKey = `${y}-${m}-${d}`;
  const seed = y * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return { dateKey, seed };
}

/**
 * 依據關卡、祝福與模式建立完整關卡設定
 * 支援模式：timed / move / daily / zen / challenge
 */
export function getLevelConfig(level, perks = {}, mode = "timed", challengeSeed = null) {
  const safeLevel = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)));
  const extraTime = (perks.extra_time || 0) * 12;
  const extraWildcardPairs = perks.extra_wildcard || 0;
  const extraBonus = (perks.more_bonus || 0) * 2;

  // 好友挑戰模式（固定分享種子）
  if (mode === "challenge" && challengeSeed !== null) {
    return {
      level: 1,
      isChallenge: true,
      seed: challengeSeed,
      isBonusStage: false,
      isBossStage: false,
      cols: 7,
      rows: 8,
      animalTypes: 14,
      gravity: "down",
      timeLimit: 180 + extraTime,
      moveLimit: 0,
      wildcardPairs: 1,
      bonusCount: 3,
      feverCount: 3,
      bubbleCount: 4,
      cookieCount: 2,
      stonePairs: 1,
      mysteryCount: 2,
      bombPairs: 1,
      bombPropCount: 1,
      starPropCount: 1,
      randomUtilityProps: 2, // 隨機出現魔法沙漏(+8s)與旋風洗牌
      portalRow: 4, // padded row 4 雙洞傳送門
      season: getSeasonForLevel((Math.abs(challengeSeed) % 12) + 1),
    };
  }

  // 今日挑戰（全站同盤）
  if (mode === "daily") {
    const { seed, dateKey } = getTodaySeedInfo();
    return {
      level: 1,
      isDaily: true,
      dateKey,
      seed,
      isBonusStage: false,
      isBossStage: false,
      cols: 7,
      rows: 8,
      animalTypes: 16,
      gravity: "down",
      timeLimit: 180 + extraTime,
      moveLimit: 0,
      wildcardPairs: 1 + extraWildcardPairs,
      bonusCount: 3 + extraBonus,
      feverCount: 3,
      bubbleCount: 4,
      cookieCount: 2,
      stonePairs: 1,
      mysteryCount: 3,
      bombPairs: 1,
      bombPropCount: 1,
      starPropCount: 1,
      randomUtilityProps: 2,
      portalRow: 4,
      season: getSeasonForLevel(Math.floor(seed % 12) + 1),
    };
  }

  // 每 10 關：貪吃魔王 Boss 關！（第 100 關為終極彩虹大魔王慶典關）
  if (safeLevel % 10 === 0) {
    const isFinal = safeLevel === MAX_LEVEL;
    return {
      level: safeLevel,
      isBonusStage: false,
      isBossStage: true,
      isFinalStage: isFinal,
      bossName: isFinal
        ? "彩虹終極大魔王"
        : safeLevel >= 60
          ? "雪球巨熊魔王"
          : safeLevel >= 20
            ? "暴躁浣熊魔王"
            : "貪吃水豚魔王",
      bossEmoji: isFinal ? "🦄" : safeLevel >= 60 ? "🐻" : safeLevel >= 20 ? "🦝" : "🦫",
      cols: isFinal ? 8 : 7,
      rows: isFinal ? 10 : 8,
      animalTypes: isFinal
        ? ANIMALS.length
        : Math.min(ANIMALS.length, 12 + Math.floor((safeLevel - 9) / 4)),
      gravity: isFinal ? "center" : "down",
      timeLimit: (isFinal ? 260 : 190) + extraTime,
      moveLimit: isFinal ? 52 : 34,
      wildcardPairs: (isFinal ? 3 : 2) + extraWildcardPairs,
      bonusCount: (isFinal ? 5 : 4) + extraBonus,
      feverCount: isFinal ? 5 : 3,
      bubbleCount: isFinal ? 6 : 4,
      cookieCount: isFinal ? 3 : 2,
      stonePairs: isFinal ? 2 : 1,
      mysteryCount: isFinal ? 4 : 2,
      bombPairs: mode === "zen" || mode === "move" ? 0 : 1,
      bombPropCount: isFinal ? 3 : 1,
      starPropCount: 1, // 每關最多只出現 1 顆星星牌
      randomUtilityProps: 2,
      portalRow: isFinal ? 5 : 4,
      season: getSeasonForLevel(safeLevel),
    };
  }

  // 每 5 關：萌寵派對獎勵關（升級為「黃金派對衝刺」！）
  if (safeLevel % 5 === 0) {
    return {
      level: safeLevel,
      isBonusStage: true,
      isGoldenParty: true,
      isBossStage: false,
      cols: 6,
      rows: 6,
      animalTypes: 5,
      gravity: "down",
      timeLimit: 60 + Math.min(20, Math.floor(extraTime / 2)),
      moveLimit: 22,
      wildcardPairs: 3 + extraWildcardPairs,
      bonusCount: 4 + extraBonus,
      feverCount: 4,
      goldenCoinCount: 4,
      bubbleCount: 0,
      cookieCount: 0,
      stonePairs: 0,
      mysteryCount: 0,
      bombPairs: 0,
      bombPropCount: 2,
      starPropCount: 0,
      randomUtilityProps: 2,
      portalRow: 0,
      season: getSeasonForLevel(safeLevel),
    };
  }

  const withMoveLimit = (rows, cols, stonePairs) => {
    const pairs = (rows * cols - stonePairs * 2) / 2;
    return pairs + Math.max(6, Math.round(pairs * 0.28));
  };

  if (safeLevel === 1) {
    return {
      level: safeLevel,
      cols: 6, rows: 6, animalTypes: 5, gravity: "static",
      timeLimit: 180 + extraTime,
      moveLimit: withMoveLimit(6, 6, 0),
      wildcardPairs: extraWildcardPairs, // 預設 0；LV1 僅放一種特殊牌（🎁 驚喜禮物盒）
      bonusCount: 2 + extraBonus, feverCount: 0,
      bubbleCount: 0, cookieCount: 0, stonePairs: 0, mysteryCount: 0,
      bombPairs: 0, portalRow: 0,
      bombPropCount: 0, starPropCount: 0,
      season: getSeasonForLevel(safeLevel),
    };
  }

  if (safeLevel === 2) {
    return {
      level: safeLevel,
      cols: 6, rows: 6, animalTypes: 6, gravity: "down",
      timeLimit: 170 + extraTime,
      moveLimit: withMoveLimit(6, 6, 0),
      wildcardPairs: extraWildcardPairs, // LV2 導入第 2 種特殊牌：×2 雙倍連擊卡
      bonusCount: 2 + extraBonus, feverCount: 2,
      bubbleCount: 0, cookieCount: 0, stonePairs: 0, mysteryCount: 0,
      bombPairs: 0, portalRow: 0,
      bombPropCount: 0, starPropCount: 0,
      season: getSeasonForLevel(safeLevel),
    };
  }

  if (safeLevel === 3) {
    return {
      level: safeLevel,
      cols: 6, rows: 8, animalTypes: 7, gravity: "up",
      timeLimit: 185 + extraTime,
      moveLimit: withMoveLimit(8, 6, 0),
      wildcardPairs: 1 + extraWildcardPairs, // LV3 導入第 3 種特殊牌：🌈 萬能彩虹星卡
      bonusCount: 2 + extraBonus, feverCount: 2,
      bubbleCount: 0, cookieCount: 0, stonePairs: 0, mysteryCount: 0,
      bombPairs: 0, portalRow: 0,
      bombPropCount: 0, starPropCount: 0,
      season: getSeasonForLevel(safeLevel),
    };
  }

  if (safeLevel <= 6) {
    const gravities = ["left", "right", "center"];
    const stonePairs = safeLevel >= 6 ? 1 : 0;
    const typesByLv = { 4: 8, 6: 9 };
    return {
      level: safeLevel,
      cols: 7, rows: 10, animalTypes: typesByLv[safeLevel] || 9,
      gravity: gravities[(safeLevel - 4) % gravities.length],
      timeLimit: Math.max(190, 210 - (safeLevel - 4) * 6) + extraTime,
      moveLimit: withMoveLimit(10, 7, stonePairs),
      wildcardPairs: 1 + extraWildcardPairs,
      bonusCount: 3 + extraBonus, feverCount: 3,
      bubbleCount: 4 + (safeLevel - 4) * 2,
      cookieCount: 2, stonePairs, mysteryCount: 3,
      bombPairs: mode === "zen" || mode === "move" ? 0 : 1,
      bombPropCount: 2, starPropCount: 0, randomUtilityProps: 2, // 前中期出炸彈＋隨機沙漏/洗牌，不出星星
      portalRow: 5,
      season: getSeasonForLevel(safeLevel),
    };
  }

  const endlessGravities = ["down", "up", "left", "right", "center"];
  const endlessOffset = safeLevel - 7;
  const timeReduction = Math.min(40, endlessOffset * 1);
  const stonePairs = endlessOffset % 2 === 0 ? 1 : 2;
  // 隨關卡平滑增加動物種類：LV7=10 → LV8=11 → LV9=12 → LV21=15 → LV41=20 → LV61=25 → LV81~100=30
  const animalTypes =
    safeLevel <= 9
      ? safeLevel + 3
      : Math.min(ANIMALS.length, 12 + Math.floor((safeLevel - 9) / 4));

  return {
    level: safeLevel,
    cols: 8, rows: 10, animalTypes,
    gravity: endlessGravities[endlessOffset % endlessGravities.length],
    timeLimit: Math.max(180, 220 - timeReduction) + extraTime,
    moveLimit: withMoveLimit(10, 8, stonePairs),
    wildcardPairs: 2 + extraWildcardPairs,
    bonusCount: 4 + extraBonus, feverCount: 3,
    bubbleCount: Math.min(10, 6 + Math.floor(endlessOffset / 2)),
    cookieCount: Math.min(4, 2 + Math.floor(endlessOffset / 3)),
    stonePairs,
    mysteryCount: Math.min(6, 3 + Math.floor(endlessOffset / 3)),
    bombPairs: mode === "zen" || mode === "move" ? 0 : 1,
    bombPropCount: safeLevel >= 8 ? 1 : 2,
    starPropCount: safeLevel >= 8 ? 1 : 0, // 第 8 關起才出現，每關最多 1 顆！
    randomUtilityProps: 2,
    goldenCoinCount: safeLevel >= 7 ? 2 : 1,
    portalRow: 5,
    season: getSeasonForLevel(safeLevel),
  };
}

/**
 * 關卡多樣化目標設定（第 1 章 1-1 ~ 1-10 嚴格依指定輪替）：
 * 1: clear, 2: collect, 3: clear, 4: moves, 5: collect,
 * 6: rescue, 7: clear, 8: moves, 9: collect, 10: combo(收集＋計時魔王)
 */
const GOAL_PATTERN = [
  "clear",
  "collect",
  "clear",
  "moves",
  "collect",
  "rescue",
  "clear",
  "moves",
  "collect",
  "combo",
];

const CHAPTER_COLLECT_ANIMALS = [
  "animal_04",
  "animal_01",
  "animal_05",
  "animal_02",
  "animal_06",
  "animal_10",
  "animal_09",
  "animal_11",
];

export const GOAL_INTRO_TIPS = {
  collect: "新目標【收集型】：只要消掉上方指定的動物數量就過關！其他動物消了也只計分並打開路線～",
  moves: "新目標【限步型】：本關不倒數計時，但步數有限！善用道具——使用道具不扣步數喔！",
  rescue: "新目標【解救型】：被泡泡困住的萌寵無法直接點選！消除上下左右相鄰的磚就能破裂解救，全部解救過關！",
  combo: "綜合關卡【收集＋計時】：在倒數時間內收集指定數量的萌寵並擊退魔王即可通關！",
};

export function getLevelGoal(level, cfg, mode = "timed") {
  if (cfg?.isTutorial) {
    return { type: "clear", label: "引導練習", shortLabel: "練習", icon: "🎓", targetCount: 0, moveLimit: 0, introTip: "" };
  }
  if (mode === "zen" || mode === "daily" || mode === "challenge") {
    return { type: "clear", label: "全部消完", shortLabel: "消完", icon: "✨", targetCount: 0, moveLimit: 0, introTip: "" };
  }
  if (mode === "move") {
    const ml = cfg?.moveLimit || 32;
    return { type: "moves", label: `限 ${ml} 步消完`, shortLabel: `限${ml}步`, icon: "👣", targetCount: 0, moveLimit: ml, introTip: GOAL_INTRO_TIPS.moves };
  }

  const safeLv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const slot = (safeLv - 1) % 10;
  const type = GOAL_PATTERN[slot];

  if (type === "clear") {
    return { type: "clear", label: "全部消完", shortLabel: "消完", icon: "✨", targetCount: 0, moveLimit: 0, introTip: "" };
  }

  if (type === "moves") {
    const stonePairs = cfg?.stonePairs || 0;
    const rows = cfg?.rows || 6;
    const cols = cfg?.cols || 6;
    const props = (cfg?.bombPropCount || 0) + (cfg?.starPropCount || 0) + (cfg?.randomUtilityProps || 0);
    const pairs = Math.max(6, Math.floor((rows * cols - stonePairs * 2 - props) / 2));
    const moveLimit = pairs + 12;
    return {
      type: "moves",
      label: `限 ${moveLimit} 步消完`,
      shortLabel: `限${moveLimit}步`,
      icon: "👣",
      targetCount: 0,
      moveLimit,
      introTip: GOAL_INTRO_TIPS.moves,
    };
  }

  if (type === "rescue") {
    const targetCount = Math.min(12, Math.max(6, cfg?.bubbleCount || 8));
    return {
      type: "rescue",
      label: `解救 ${targetCount} 隻泡泡萌寵`,
      shortLabel: `救${targetCount}🫧`,
      icon: "🫧",
      targetCount,
      moveLimit: 0,
      introTip: GOAL_INTRO_TIPS.rescue,
    };
  }

  const fixedMap = {
    2: "animal_04",  // 1-2 小鴨
    5: "animal_01",  // 1-5 橘貓
    9: "animal_05",  // 1-9 小豬
    10: "animal_02", // 1-10 小獅子
  };
  let targetType = fixedMap[safeLv];
  if (!targetType) {
    const maxIdx = Math.min(ANIMALS.length, Math.max(1, cfg?.animalTypes || 6));
    const pool = CHAPTER_COLLECT_ANIMALS.filter((tp) => {
      const idx = ANIMALS.findIndex((a) => a.type === tp);
      return idx >= 0 && idx < maxIdx;
    });
    targetType = pool[(safeLv + slot) % pool.length] || ANIMALS[0].type;
  }
  const meta = ANIMAL_MAP[targetType] || ANIMALS[0];
  const baseCount = type === "combo" ? 8 : safeLv <= 3 ? 6 : safeLv <= 6 ? 8 : 10;
  const targetCount = baseCount % 2 === 0 ? baseCount : baseCount + 1;

  return {
    type,
    targetType,
    targetName: meta.name,
    targetEmoji: meta.emoji,
    targetCount,
    moveLimit: 0,
    icon: type === "combo" ? "👑" : meta.emoji,
    label:
      type === "combo"
        ? `限時收集 ${targetCount} 隻${meta.name}`
        : `收集 ${targetCount} 隻${meta.name}`,
    shortLabel:
      type === "combo"
        ? `限時${meta.emoji}${targetCount}`
        : `收${meta.emoji}${targetCount}`,
    introTip: GOAL_INTRO_TIPS[type],
  };
}

/**
 * 計算目前關卡與模式的星級門檻文字，供 HUD 與選關畫面顯示
 */
export function getStarThresholds(cfg, mode) {
  if (mode === "zen") {
    return {
      twoLabel: "連3",
      threeLabel: "連5",
      shortText: "★★連3 ★★★連5",
      twoSec: 0,
      threeSec: 0,
    };
  }
  const goalType = cfg?.goal?.type;
  if (mode === "move" || goalType === "moves") {
    return {
      twoLabel: "剩2步",
      threeLabel: "剩6步",
      shortText: "★★剩2步 ★★★剩6步",
      twoSec: 0,
      threeSec: 0,
    };
  }
  if (cfg?.isTutorial) {
    return {
      twoLabel: "練習",
      threeLabel: "練習",
      shortText: "練習不計星",
      twoSec: 0,
      threeSec: 0,
    };
  }
  const threeRatio = goalType === "collect" ? 0.45 : 0.4;
  const t2 = Math.ceil((cfg.timeLimit || 90) * 0.2);
  const t3 = Math.ceil((cfg.timeLimit || 90) * threeRatio);
  return {
    twoLabel: `剩${t2}s`,
    threeLabel: `剩${t3}s`,
    shortText: `★★剩${t2}s ★★★剩${t3}s`,
    twoSec: t2,
    threeSec: t3,
  };
}
