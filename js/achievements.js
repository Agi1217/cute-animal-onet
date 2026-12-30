/**
 * 萌寵連連看 Cute Animal Onet — 7 日連續簽到獎勵表 & 15 枚榮耀成就勳章模組
 */

export const LOGIN_REWARDS = [
  { day: 1, icon: "⭐", label: "+2 星幣", coins: 2 },
  { day: 2, icon: "🔍", label: "提示 ×1", powerup: "hint", count: 1 },
  { day: 3, icon: "⭐", label: "+3 星幣", coins: 3 },
  { day: 4, icon: "🪄", label: "魔杖 ×1", powerup: "wand", count: 1 },
  { day: 5, icon: "⭐", label: "+5 星幣", coins: 5 },
  { day: 6, icon: "❄️", label: "冰凍 ×2", powerup: "freeze", count: 2 },
  { day: 7, icon: "🎁", label: "豪華大禮", coins: 10, powerup: "wand", count: 1 },
];

export const ACHIEVEMENTS = [
  { id: "first_clear", icon: "🌱", name: "初試啼聲", desc: "通關第 1 個關卡", reward: 2, stat: "clears", target: 1 },
  { id: "clears_10", icon: "🌸", name: "春櫻旅人", desc: "累計通關 10 關", reward: 4, stat: "clears", target: 10 },
  { id: "clears_50", icon: "🍁", name: "百關半程", desc: "累計通關 50 關", reward: 8, stat: "clears", target: 50 },
  { id: "clears_100", icon: "👑", name: "萌寵傳奇", desc: "制霸全 100 關", reward: 15, stat: "clears", target: 100 },
  { id: "combo_6", icon: "🔥", name: "手速升溫", desc: "達成 6 連擊以上", reward: 3, stat: "maxCombo", target: 6 },
  { id: "combo_10", icon: "⚡", name: "閃電之手", desc: "達成 10 連擊以上", reward: 6, stat: "maxCombo", target: 10 },
  { id: "streak_3", icon: "🚀", name: "三連勝火焰", desc: "達成 3 關連勝", reward: 3, stat: "bestStreak", target: 3 },
  { id: "streak_5", icon: "🏆", name: "不敗王者", desc: "達成 5 關連勝", reward: 6, stat: "bestStreak", target: 5 },
  { id: "chain_1", icon: "💥", name: "連鎖爆破手", desc: "觸發 1 次道具連鎖引爆", reward: 4, stat: "chains", target: 1 },
  { id: "rush_3", icon: "✨", name: "黃金快手", desc: "消除 3 次黃金閃光雙倍對", reward: 4, stat: "rushes", target: 3 },
  { id: "rescue_20", icon: "🫧", name: "泡泡救星", desc: "累計打破 20 顆泡泡", reward: 4, stat: "rescues", target: 20 },
  { id: "no_prop_clear", icon: "🧘", name: "純手動大師", desc: "不使用底部道具過關 1 次", reward: 4, stat: "noPropClears", target: 1 },
  { id: "pet_lover", icon: "💖", name: "牧場暖心人", desc: "在首頁牧場互動萌寵 10 次", reward: 3, stat: "ranchPets", target: 10 },
  { id: "dex_15", icon: "📖", name: "圖鑑蒐集家", desc: "解鎖 15 種萌寵圖鑑", reward: 4, stat: "dexUnlocked", target: 15 },
  { id: "dex_30", icon: "🦄", name: "全圖鑑大師", desc: "解鎖全部 30 種萌寵", reward: 10, stat: "dexUnlocked", target: 30 },
];

export function normalizeLoginState(saved) {
  if (saved && typeof saved === "object") {
    return {
      streak: Math.max(0, Number(saved.streak || 0)),
      lastDate: String(saved.lastDate || ""),
    };
  }
  return { streak: 0, lastDate: "" };
}

function getDateDiffDays(prevKey, currKey) {
  if (!prevKey || !currKey) return 999;
  const p = new Date(`${prevKey}T00:00:00`);
  const c = new Date(`${currKey}T00:00:00`);
  if (Number.isNaN(p.getTime()) || Number.isNaN(c.getTime())) return 999;
  return Math.round((c.getTime() - p.getTime()) / 86400000);
}

export function getLoginStatus(saved, todayKey) {
  const st = normalizeLoginState(saved);
  const claimedToday = st.lastDate === todayKey;
  if (claimedToday) {
    return {
      claimedToday: true,
      currentStreak: Math.max(1, st.streak),
      nextDay: ((Math.max(1, st.streak) - 1) % 7) + 1,
    };
  }
  const diff = getDateDiffDays(st.lastDate, todayKey);
  const nextStreak = diff === 1 ? st.streak + 1 : 1;
  return {
    claimedToday: false,
    currentStreak: st.streak,
    nextDay: ((nextStreak - 1) % 7) + 1,
    computedNextStreak: nextStreak,
  };
}

export function claimTodayLogin(saved, todayKey) {
  const info = getLoginStatus(saved, todayKey);
  if (info.claimedToday) return { ok: false, state: normalizeLoginState(saved), reward: null };
  const nextState = {
    streak: info.computedNextStreak || 1,
    lastDate: todayKey,
  };
  const reward = LOGIN_REWARDS[info.nextDay - 1] || LOGIN_REWARDS[0];
  return { ok: true, state: nextState, reward };
}

export function normalizeAchState(saved) {
  if (saved && typeof saved === "object") {
    return {
      stats: saved.stats && typeof saved.stats === "object" ? saved.stats : {},
      claimed: saved.claimed && typeof saved.claimed === "object" ? saved.claimed : {},
    };
  }
  return { stats: {}, claimed: {} };
}

export function countClaimableAchievements(achState) {
  let count = 0;
  const st = normalizeAchState(achState);
  for (const a of ACHIEVEMENTS) {
    if (st.claimed[a.id]) continue;
    const val = Number(st.stats[a.stat] || 0);
    if (val >= a.target) count++;
  }
  return count;
}
