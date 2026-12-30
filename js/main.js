/**
 * 萌寵連連看 Cute Animal Onet — 主控制器（完整 A+B+C 三大玩法擴充版）
 */

import {
  ANIMALS,
  ANIMAL_MAP,
  BGM_STYLES,
  BLESSINGS,
  BOMB_TILE_TYPE,
  BOND_COMBOS,
  DEX_TIER_BONUSES,
  GRAVITY_LABELS,
  HERO_SKILLS,
  HOURGLASS_TILE_TYPE,
  INITIAL_POWERUPS,
  LASER_SKINS,
  MAX_LEVEL,
  RANCH_ITEMS,
  SCORE_CONFIG,
  SHOP_SUPPLIES,
  SHUFFLE_TILE_TYPE,
  STAR_TILE_TYPE,
  STORAGE_KEYS,
  TILE_SKINS,
  WILDCARD_TYPE,
  getLevelConfig,
  getLevelGoal,
  getStarThresholds,
  getStreakBonus,
  getTodaySeedInfo,
} from "./config.js";
import { CHAPTERS, getStoryChoiceForLevel, getStoryForLevel } from "./stories.js";
import { buildTutorialLevel1, buildTutorialLevel2 } from "./tutorial.js";
import {
  WORLD_ZONES,
  computeWorldProgress,
  findFirstIncompleteStarLevel,
  formatStageCode,
  renderWorldMap,
} from "./worldmap.js";
import {
  CHAPTER_POSTCARDS,
  countUnclaimedQuests,
  getTodayQuests,
  normalizeQuestState,
} from "./quests.js";
import {
  ACHIEVEMENTS,
  LOGIN_REWARDS,
  claimTodayLogin,
  countClaimableAchievements,
  getLoginStatus,
  normalizeAchState,
  normalizeLoginState,
} from "./achievements.js";
import { generateVictoryPosterDataUrl } from "./sharecard.js";
import {
  applyGravity,
  countBoardType,
  countLockedBubbles,
  countRemainingTiles,
  ensureBoardParity,
  generateBoard,
  getAdjacentCoords8,
  shuffleRemaining,
  spawnComboPropOnBoard,
  unlockAdjacentBubbles,
} from "./board.js";
import {
  findAnyMatchablePair,
  findPath,
  findValidPair,
} from "./pathfinder.js";
import { EffectsEngine } from "./effects.js";
import { AudioEngine } from "./audio.js";

const LIVE_BASE_URL = "https://agi1217.github.io/cute-animal-onet/";

class CuteOnetGame {
  constructor() {
    this.dom = {
      app: document.getElementById("app"),
      seasonParticles: document.getElementById("season-particles"),
      playfieldWrap: document.getElementById("playfield-wrap"),
      boardStage: document.getElementById("board-stage"),
      boardGrid: document.getElementById("board-grid"),
      portalLeft: document.getElementById("portal-left"),
      portalRight: document.getElementById("portal-right"),
      fxCanvas: document.getElementById("fx-canvas"),
      floatLayer: document.getElementById("float-layer"),
      toastBanner: document.getElementById("toast-banner"),
      freezeOverlay: document.getElementById("freeze-overlay"),
      feverOverlay: document.getElementById("fever-overlay"),

      // Boss
      bossBanner: document.getElementById("boss-banner"),
      bossAvatar: document.getElementById("boss-avatar"),
      bossName: document.getElementById("boss-name"),
      bossHpText: document.getElementById("boss-hp-text"),
      bossHpFill: document.getElementById("boss-hp-fill"),

      // Top HUD
      btnPause: document.getElementById("btn-pause"),
      btnMusicStyle: document.getElementById("btn-music-style"),
      bgmIcon: document.getElementById("bgm-icon"),
      bgmLabel: document.getElementById("bgm-label"),
      levelPill: document.getElementById("level-pill"),
      levelTag: document.getElementById("level-tag"),
      levelValue: document.getElementById("level-value"),
      timerTrack: document.getElementById("timer-track"),
      timerFill: document.getElementById("timer-fill"),
      timerIcon: document.getElementById("timer-icon"),
      timerText: document.getElementById("timer-text"),
      feverTrack: document.getElementById("fever-track"),
      feverFill: document.getElementById("fever-fill"),
      seasonChip: document.getElementById("season-chip"),
      goalHudChip: document.getElementById("goal-hud-chip"),
      goalIntroOverlay: document.getElementById("goal-intro-overlay"),
      goalIntroBadge: document.getElementById("goal-intro-badge"),
      goalIntroIcon: document.getElementById("goal-intro-icon"),
      goalIntroTitle: document.getElementById("goal-intro-title"),
      goalIntroTip: document.getElementById("goal-intro-tip"),
      btnGoalIntroGo: document.getElementById("btn-goal-intro-go"),
      gravityChip: document.getElementById("gravity-chip"),
      starThresholdChip: document.getElementById("star-threshold-chip"),
      heroChip: document.getElementById("hero-chip"),
      ghostChip: document.getElementById("ghost-chip"),
      feverChip: document.getElementById("fever-chip"),
      freezeChip: document.getElementById("freeze-chip"),
      streakChip: document.getElementById("streak-chip"),
      scoreValue: document.getElementById("score-value"),
      comboBadge: document.getElementById("combo-badge"),
      comboValue: document.getElementById("combo-value"),
      comboFuseFill: document.getElementById("combo-fuse-fill"),

      // Bottom Dock
      bottomDock: document.querySelector(".bottom-dock"),
      btnHint: document.getElementById("btn-hint"),
      btnShuffle: document.getElementById("btn-shuffle"),
      btnWand: document.getElementById("btn-wand"),
      btnFreeze: document.getElementById("btn-freeze"),
      badgeHint: document.getElementById("badge-hint"),
      badgeShuffle: document.getElementById("badge-shuffle"),
      badgeWand: document.getElementById("badge-wand"),
      badgeFreeze: document.getElementById("badge-freeze"),

      // Onboarding
      onboardTip: document.getElementById("onboard-tip"),
      btnOnboardOk: document.getElementById("btn-onboard-ok"),

      // Screens
      screenTitle: document.getElementById("screen-title"),
      screenPause: document.getElementById("screen-pause"),
      screenClear: document.getElementById("screen-clear"),
      screenDex: document.getElementById("screen-dex"),
      screenHelp: document.getElementById("screen-help"),
      screenLevels: document.getElementById("screen-levels"),
      screenStory: document.getElementById("screen-story"),
      screenShop: document.getElementById("screen-shop"),
      screenGameOver: document.getElementById("screen-gameover"),

      // Story Cutscene
      storyStageCard: document.getElementById("story-stage-card"),
      storyChapterTag: document.getElementById("story-chapter-tag"),
      btnSkipStory: document.getElementById("btn-skip-story"),
      storyTitle: document.getElementById("story-title"),
      storyActorLeft: document.getElementById("story-actor-left"),
      storyActorRight: document.getElementById("story-actor-right"),
      storyImgLeft: document.getElementById("story-img-left"),
      storyImgRight: document.getElementById("story-img-right"),
      storyNameLeft: document.getElementById("story-name-left"),
      storyNameRight: document.getElementById("story-name-right"),
      storySpeakerBadge: document.getElementById("story-speaker-badge"),
      storyText: document.getElementById("story-text"),
      storyChoices: document.getElementById("story-choices"),
      storyChoicePrompt: document.getElementById("story-choice-prompt"),
      storyChoiceBtns: document.getElementById("story-choice-btns"),
      storyProgress: document.getElementById("story-progress"),
      storyNextCue: document.getElementById("story-next-cue"),

      // Title + Ranch
      ranchDecorLayer: document.getElementById("ranch-decor-layer"),
      ranchPetsLayer: document.getElementById("ranch-pets-layer"),
      challengeBanner: document.getElementById("challenge-banner"),
      challengeTargetText: document.getElementById("challenge-target-text"),
      titleBestScore: document.getElementById("title-best-score"),
      titleBestLevel: document.getElementById("title-best-level"),
      titleStarCoins: document.getElementById("title-star-coins"),
      titleDexCount: document.getElementById("title-dex-count"),
      dailyDesc: document.getElementById("daily-desc"),
      modeTimed: document.getElementById("mode-timed"),
      modeMove: document.getElementById("mode-move"),
      modeDaily: document.getElementById("mode-daily"),
      modeZen: document.getElementById("mode-zen"),
      btnStart: document.getElementById("btn-start"),
      btnStartLabel: document.getElementById("btn-start-label"),
      btnOpenTutorial: document.getElementById("btn-open-tutorial"),
      tutorialCoach: document.getElementById("tutorial-coach"),
      tutAvatar: document.getElementById("tut-avatar"),
      tutName: document.getElementById("tut-name"),
      tutBadge: document.getElementById("tut-badge"),
      tutText: document.getElementById("tut-text"),
      btnSkipTutorial: document.getElementById("btn-skip-tutorial"),
      btnOpenHelp: document.getElementById("btn-open-help"),
      btnOpenLevels: document.getElementById("btn-open-levels"),
      btnOpenDex: document.getElementById("btn-open-dex"),
      btnOpenShop: document.getElementById("btn-open-shop"),
      btnOpenQuests: document.getElementById("btn-open-quests"),
      btnOpenPartner: document.getElementById("btn-open-partner"),
      questDot: document.getElementById("quest-dot"),
      screenQuests: document.getElementById("screen-quests"),
      questsTitle: document.getElementById("quests-title"),
      questsDateTag: document.getElementById("quests-date-tag"),
      questsList: document.getElementById("quests-list"),
      questsPanelDaily: document.getElementById("quests-panel-daily"),
      questsPanelLogin: document.getElementById("quests-panel-login"),
      questsPanelAch: document.getElementById("quests-panel-ach"),
      loginStreakText: document.getElementById("login-streak-text"),
      loginGrid: document.getElementById("login-grid"),
      btnClaimLogin: document.getElementById("btn-claim-login"),
      achProgressText: document.getElementById("ach-progress-text"),
      achGrid: document.getElementById("ach-grid"),
      btnClaimChest: document.getElementById("btn-claim-chest"),
      btnCloseQuests: document.getElementById("btn-close-quests"),
      screenPartner: document.getElementById("screen-partner"),
      btnClosePartner: document.getElementById("btn-close-partner"),
      partnerGrid: document.getElementById("partner-grid"),
      btnPartnerRandom: document.getElementById("btn-partner-random"),
      screenRevive: document.getElementById("screen-revive"),
      reviveTitle: document.getElementById("revive-title"),
      reviveDesc: document.getElementById("revive-desc"),
      btnReviveGo: document.getElementById("btn-revive-go"),
      btnReviveSkip: document.getElementById("btn-revive-skip"),
      btnPauseHelp: document.getElementById("btn-pause-help"),
      btnPauseLevels: document.getElementById("btn-pause-levels"),
      btnCloseHelp: document.getElementById("btn-close-help"),
      btnCloseLevels: document.getElementById("btn-close-levels"),
      levelsTitle: document.getElementById("levels-title"),
      chapterTabs: document.getElementById("chapter-tabs"),
      levelsChapterName: document.getElementById("levels-chapter-name"),
      levelsGrid: document.getElementById("levels-grid"),
      titleToggleBgm: document.getElementById("title-toggle-bgm"),
      titleToggleSfx: document.getElementById("title-toggle-sfx"),

      // Pause
      pauseToggleBgm: document.getElementById("pause-toggle-bgm"),
      pauseToggleSfx: document.getElementById("pause-toggle-sfx"),
      pauseCycleBgm: document.getElementById("pause-cycle-bgm"),
      pauseModeText: document.getElementById("pause-mode-text"),
      pauseBlessingsRow: document.getElementById("pause-blessings-row"),
      pauseBlessingsList: document.getElementById("pause-blessings-list"),
      btnResume: document.getElementById("btn-resume"),
      btnPauseDex: document.getElementById("btn-pause-dex"),
      btnRestart: document.getElementById("btn-restart"),
      btnHome: document.getElementById("btn-home"),

      // World Map (100-level scrollable adventure map)
      screenMap: document.getElementById("screen-map"),
      wmapJumpBar: document.getElementById("wmap-jump-bar"),
      wmapScroll: document.getElementById("wmap-scroll"),
      wmapCanvas: document.getElementById("wmap-canvas"),
      wmapStarsTotal: document.getElementById("wmap-stars-total"),
      wmapProgText: document.getElementById("wmap-prog-text"),
      btnMapHome: document.getElementById("btn-map-home"),
      btnMapLocate: document.getElementById("btn-map-locate"),
      btnMapUnstar: document.getElementById("btn-map-unstar"),
      btnMapPlayNext: document.getElementById("btn-map-play-next"),
      btnClearMap: document.getElementById("btn-clear-map"),

      // Clear + Blessings
      clearConfettiLayer: document.getElementById("clear-confetti-layer"),
      clearHonorRibbon: document.getElementById("clear-honor-ribbon"),
      clearStars: document.getElementById("clear-stars"),
      clearTitle: document.getElementById("clear-title"),
      clearSubtitle: document.getElementById("clear-subtitle"),
      clearScore: document.getElementById("clear-score"),
      clearBonus: document.getElementById("clear-bonus"),
      clearCombo: document.getElementById("clear-combo"),
      clearCoins: document.getElementById("clear-coins"),
      blessingSection: document.getElementById("blessing-section"),
      blessingChoices: document.getElementById("blessing-choices"),
      clearNextHint: document.getElementById("clear-next-hint"),
      btnShareClear: document.getElementById("btn-share-clear"),
      btnPosterClear: document.getElementById("btn-poster-clear"),
      btnNextLevel: document.getElementById("btn-next-level"),

      // Dex + Bonds
      btnCloseDex: document.getElementById("btn-close-dex"),
      dexProgressText: document.getElementById("dex-progress-text"),
      dexSpotIcon: document.getElementById("dex-spot-icon"),
      dexSpotName: document.getElementById("dex-spot-name"),
      dexSpotStars: document.getElementById("dex-spot-stars"),
      dexSpotBio: document.getElementById("dex-spot-bio"),
      dexBondsStrip: document.getElementById("dex-bonds-strip"),
      dexPostcardsStrip: document.getElementById("dex-postcards-strip"),
      dexGrid: document.getElementById("dex-grid"),

      // Shop
      btnCloseShop: document.getElementById("btn-close-shop"),
      shopCoinsBadge: document.getElementById("shop-coins-badge"),
      shopList: document.getElementById("shop-list"),

      // Game Over
      overTitle: document.getElementById("over-title"),
      gameoverSubtitle: document.getElementById("gameover-subtitle"),
      overScore: document.getElementById("over-score"),
      overLevel: document.getElementById("over-level"),
      overBestScore: document.getElementById("over-best-score"),
      overBestLevel: document.getElementById("over-best-level"),
      newRecordRibbon: document.getElementById("new-record-ribbon"),
      btnRetry: document.getElementById("btn-retry"),
      btnShareOver: document.getElementById("btn-share-over"),
      btnOverHome: document.getElementById("btn-over-home"),
    };

    this.effects = new EffectsEngine(this.dom.fxCanvas);
    this.audio = new AudioEngine();

    // 解析好友挑戰 URL 參數
    this.challengeInfo = this.parseChallengeParams();

    // 持久化資料
    this.prefs = this.loadPrefs();
    this.dexCounts = this.loadJson(STORAGE_KEYS.dexCounts, {});
    this.levelStars = this.loadJson(STORAGE_KEYS.levelStars, {});
    this.dailyRecord = this.loadJson(STORAGE_KEYS.dailyRecord, {});
    this.bondsFound = this.loadJson(STORAGE_KEYS.bondsFound, {});
    this.seenGoalTypes = this.loadJson(STORAGE_KEYS.seenGoalTypes, {});
    this.ownedRanch = this.loadJsonArray(STORAGE_KEYS.ownedRanch, []);
    this.ownedLasers = this.loadJsonArray(STORAGE_KEYS.ownedLasers, ["classic"]);
    this.ownedTileSkins = this.loadJsonArray(STORAGE_KEYS.ownedTileSkins, ["porcelain"]);
    this.equippedLaser = localStorage.getItem(STORAGE_KEYS.equippedLaser) || "classic";
    this.equippedTileSkin = localStorage.getItem(STORAGE_KEYS.equippedTileSkin) || "porcelain";
    this.starCoins = this.loadStarCoins();
    const todaySeed = getTodaySeedInfo();
    this.todayQuestsPack = getTodayQuests(todaySeed.dateKey, todaySeed.seed);
    this.questState = normalizeQuestState(this.loadJson(STORAGE_KEYS.dailyQuests, null), todaySeed.dateKey);
    this.lastClearStars = 3;
    this.comboPropsSpawned = 0;
    this.bossMilestoneSpawned = new Set();
    this.winStreak = Math.max(0, Number(localStorage.getItem(STORAGE_KEYS.winStreak) || 0));
    this.lastReviveDay = localStorage.getItem(STORAGE_KEYS.lastReviveDay) || "";
    this.loginState = normalizeLoginState(this.loadJson(STORAGE_KEYS.loginStreak, null));
    this.achState = normalizeAchState(this.loadJson(STORAGE_KEYS.achievements, null));
    this.selectedHeroType = localStorage.getItem(STORAGE_KEYS.selectedHero) || "";
    this.dailyShopBoughtDay = localStorage.getItem(STORAGE_KEYS.dailyShopBought) || "";
    this.ranchPetInfo = this.loadJson(STORAGE_KEYS.ranchPetDay, { day: todaySeed.dateKey, count: 0 });
    this.questTab = "daily";
    this.pendingReviveReason = null;
    this.revivedThisLevel = false;
    this.usedDockPropThisLevel = false;
    this.storyChoicePending = false;
    this.storyChoiceDone = false;
    this.storyExtraSecNext = 0;
    this.rushPairIds = new Set();
    this.rushTimerMs = 0;
    this.rushLeftMs = 0;
    this.chainVisitedPropIds = new Set();

    this.audio.setBgmMuted(this.prefs.bgmMuted);
    this.audio.setSfxMuted(this.prefs.sfxMuted);
    this.audio.setStyle(this.prefs.bgmStyle);
    this.audio.onTrackChange = (meta) => {
      this.prefs.bgmStyle = meta.id;
      this.savePref(STORAGE_KEYS.bgmStyle, meta.id);
      this.syncPrefsUI();
    };
    this.dom.app.setAttribute("data-tileskin", this.equippedTileSkin);

    // 狀態機與執行資料
    this.state = "title";
    this.dexReturnState = "title";
    this.modalReturnState = "title";
    this.selectedChapterId = 1;
    this.activeStory = null;
    this.storyLineIdx = 0;
    this.storyOnDone = null;
    this.shopTab = "ranch";
    this.level = 1;
    this.currentRunSeed = Math.floor(Math.random() * 900000 + 100000);
    this.levelConfig = getLevelConfig(1, {}, this.getEffectiveMode(), this.challengeInfo?.seed ?? null);
    this.currentSeasonId = "";
    this.grid = null;
    this.score = 0;
    this.levelScore = 0;
    this.combo = 0;
    this.maxComboLevel = 1;
    this.lastMatchTime = 0;
    this.lastClearedAnimalType = null;
    this.lastActionTime = performance.now();
    this.armedStarPos = null;
    this.tutorialStage = 0;
    this.tutorialSteps = [];
    this.tutorialStepIdx = 0;

    this.timeLeft = 0;
    this.timeLimit = 95;
    this.movesLeft = 0;
    this.moveLimit = 0;
    this.elapsedDailySec = 0;
    this.pendingFeverAutoBlast = false;
    this.autoFinishing = false;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.feverCharge = 0;
    this.bombTickAccum = 0;
    this.pendingFeverAutoBlast = false;
    this.autoFinishing = false;
    this.urgentNotified = false;
    this.brokeRecordThisRun = false;

    // 主角技與 Boss
    this.activeHero = null;
    this.heroProgress = 0;
    this.activeGoal = null;
    this.goalProgress = 0;
    this.goalTotal = 0;
    this.goalIntroOpen = false;
    this.bossMaxPairs = 0;
    this.bossPairsLeft = 0;
    this.bossActionCounter = 0;

    this.powerups = { ...INITIAL_POWERUPS };
    this.perks = this.loadJson(STORAGE_KEYS.runPerks, {});
    this.selectedPos = null;
    this.hintPairIds = new Set();
    this.nudgePairIds = new Set();
    this.removingIds = new Set();

    this.isBusy = false;
    this.sessionToken = 0;
    this.pendingTimers = new Set();
    this.toastTimer = null;
    this.imageStatus = new Map();

    this.layout = { tileSize: 48, gap: 5, padX: 12, padY: 12, stageW: 0, stageH: 0 };
    this.loopRafId = null;
    this.lastFrameTs = 0;
    this.resizeObserver = null;

    this.bindEvents();
    this.syncPrefsUI();
    this.updateTitleStats();
    this.renderRanch();
    this.renderPlaceholderLevel();
    this.startMainLoop();
  }

  // ==================== 好友挑戰 URL ====================

  parseChallengeParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const seedStr = params.get("challenge");
      const targetStr = params.get("target");
      if (!seedStr) return null;
      const seed = parseInt(seedStr, 10);
      const target = Math.max(0, parseInt(targetStr || "0", 10) || 0);
      if (!Number.isFinite(seed)) return null;
      return { seed, target };
    } catch {
      return null;
    }
  }

  getEffectiveMode() {
    return this.challengeInfo ? "challenge" : this.prefs.gameMode;
  }

  shareChallengeLink() {
    const seed = this.currentRunSeed || Math.floor(Math.random() * 900000 + 100000);
    const url = `${LIVE_BASE_URL}?challenge=${seed}&target=${Math.max(100, this.score)}`;
    const text = `我在「萌寵連連看」拿下 ${this.score.toLocaleString()} 分！敢不敢跟我玩同一盤？\n${url}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => this.showToast("已複製挑戰連結！快貼給朋友 PK 📤"),
        () => window.prompt("複製以下挑戰連結傳給朋友：", url)
      );
    } else {
      window.prompt("複製以下挑戰連結傳給朋友：", url);
    }
  }

  vibrate(pattern = 12) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }

  // ==================== 持久化 ====================

  loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  loadJsonArray(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  saveJson(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch {
      // ignore
    }
  }

  loadStarCoins() {
    const raw = localStorage.getItem(STORAGE_KEYS.starCoins);
    if (raw === null) return 2; // 新手開局見面禮 2 星幣
    const val = parseInt(raw, 10);
    return Number.isFinite(val) && val >= 0 ? val : 2;
  }

  addStarCoins(amount) {
    this.starCoins = Math.max(0, this.starCoins + amount);
    this.savePref(STORAGE_KEYS.starCoins, this.starCoins);
  }

  loadPrefs() {
    const readInt = (key, fallback) => {
      const val = parseInt(localStorage.getItem(key) || "", 10);
      return Number.isFinite(val) && val >= 0 ? val : fallback;
    };
    const readBool = (key, fallback) => {
      const val = localStorage.getItem(key);
      if (val === "true") return true;
      if (val === "false") return false;
      return fallback;
    };
    const mode = localStorage.getItem(STORAGE_KEYS.gameMode);
    const validModes = ["timed", "move", "daily", "zen"];
    const resolvedMode = validModes.includes(mode) ? mode : "timed";
    if (!validModes.includes(mode)) {
      this.savePref(STORAGE_KEYS.gameMode, "timed");
    }
    return {
      bestScore: readInt(STORAGE_KEYS.bestScore, 0),
      bestLevel: Math.max(1, readInt(STORAGE_KEYS.bestLevel, 1)),
      bgmMuted: readBool(STORAGE_KEYS.bgmMuted, true), // BGM 預設關閉，首次不突兀自動播音樂
      sfxMuted: readBool(STORAGE_KEYS.sfxMuted, false),
      bgmStyle: readInt(STORAGE_KEYS.bgmStyle, 0) % BGM_STYLES.length,
      gameMode: resolvedMode,
    };
  }

  savePref(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // ignore
    }
  }

  recordAnimalCleared(animalType) {
    if (!animalType || animalType === WILDCARD_TYPE || animalType === "obstacle") return;
    this.dexCounts[animalType] = (this.dexCounts[animalType] || 0) + 1;
    this.saveJson(STORAGE_KEYS.dexCounts, this.dexCounts);
  }

  getDexTier(count) {
    if (count >= 80) return 3;
    if (count >= 30) return 2;
    if (count >= 10) return 1;
    return 0;
  }

  getDexUnlockedCount() {
    return ANIMALS.filter((a) => (this.dexCounts[a.type] || 0) > 0).length;
  }

  getBondsFoundCount() {
    return BOND_COMBOS.filter((b) => this.bondsFound[b.id]).length;
  }

  updateRecords() {
    let brokeRecord = false;
    if (this.getEffectiveMode() !== "daily" && this.getEffectiveMode() !== "challenge") {
      if (this.score > this.prefs.bestScore) {
        this.prefs.bestScore = this.score;
        this.savePref(STORAGE_KEYS.bestScore, this.score);
        brokeRecord = true;
        this.brokeRecordThisRun = true;
      }
      if (this.level > this.prefs.bestLevel) {
        this.prefs.bestLevel = Math.min(MAX_LEVEL, this.level);
        this.savePref(STORAGE_KEYS.bestLevel, this.prefs.bestLevel);
        brokeRecord = true;
        this.brokeRecordThisRun = true;
      }
    }
    return brokeRecord;
  }

  // ==================== 牧場互動活景 & 商店 ====================

  renderRanch() {
    // 1. 牧場擺設（點擊觸發粒子與趣味短句！）
    const decorFrag = document.createDocumentFragment();
    for (const item of RANCH_ITEMS) {
      if (!this.ownedRanch.includes(item.id)) continue;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "ranch-decor";
      el.textContent = item.emoji;
      el.title = item.name;
      el.style.left = item.left;
      el.style.bottom = item.bottom;
      el.style.background = "none";
      el.style.border = "none";
      el.addEventListener("click", () => {
        this.audio.initOrUnlock();
        this.audio.playBonus();
        el.classList.remove("decor-bounce");
        void el.offsetWidth;
        el.classList.add("decor-bounce");
        this.spawnRanchFloatMsg(`${item.tapFx || "✨"} ${item.tapMsg || item.name}`);
      });
      decorFrag.appendChild(el);
    }
    this.dom.ranchDecorLayer.innerHTML = "";
    this.dom.ranchDecorLayer.appendChild(decorFrag);

    // 2. 草地散步的萌寵（隨機輪替展示最多 5 隻已解鎖寵；保底柴犬、兔子、熊貓）
    const unlocked = ANIMALS.filter((a) => (this.dexCounts[a.type] || 0) > 0);
    let roster;
    if (unlocked.length >= 3) {
      const pool = [...unlocked];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      roster = pool.slice(0, 5);
    } else {
      roster = [ANIMAL_MAP.animal_10, ANIMAL_MAP.animal_06, ANIMAL_MAP.animal_15];
    }

    const petLines = ["今天也要加油！", "好開心見到你～", "摸摸頭超舒服！", "一起拿 3 顆星！", "有帶小點心嗎？"];
    const petFrag = document.createDocumentFragment();
    roster.forEach((animal, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ranch-pet";
      btn.style.left = `${8 + idx * 17}%`;
      btn.style.bottom = `${10 + (idx % 2) * 14}%`;
      btn.style.animationDuration = `${8 + idx * 1.8}s`;
      btn.style.animationDelay = `${-idx * 2}s`;
      btn.setAttribute("aria-label", animal.name);
      btn.innerHTML = `<img src="${animal.img}" alt="${animal.name}" draggable="false" />`;
      btn.addEventListener("click", () => {
        this.audio.initOrUnlock();
        this.audio.playAnimalVoice(animal.type);
        btn.classList.remove("hop");
        void btn.offsetWidth;
        btn.classList.add("hop");
        this.bumpAchievementStat("ranchPets", 1);
        const { dateKey } = getTodaySeedInfo();
        if (!this.ranchPetInfo || this.ranchPetInfo.day !== dateKey) {
          this.ranchPetInfo = { day: dateKey, count: 0 };
        }
        let giftMsg = "";
        if (this.ranchPetInfo.count < 3) {
          this.ranchPetInfo.count++;
          this.saveJson(STORAGE_KEYS.ranchPetDay, this.ranchPetInfo);
          if (this.ranchPetInfo.count === 3) {
            this.addStarCoins(1);
            giftMsg = " · 送你 +1⭐！";
          } else {
            giftMsg = ` (${this.ranchPetInfo.count}/3)`;
          }
        }
        const quote = petLines[Math.floor(Math.random() * petLines.length)];
        this.spawnRanchFloatMsg(`💖 ${animal.name}：${quote}${giftMsg}`);
      });
      petFrag.appendChild(btn);
    });
    this.dom.ranchPetsLayer.innerHTML = "";
    this.dom.ranchPetsLayer.appendChild(petFrag);
  }

  spawnRanchFloatMsg(text) {
    if (!this.dom.ranchPetsLayer) return;
    const msg = document.createElement("div");
    msg.className = "ranch-float-msg";
    msg.textContent = text;
    this.dom.ranchPetsLayer.appendChild(msg);
    setTimeout(() => msg.remove(), 1650);
  }

  openShop() {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.renderShop();
    this.setScreenOverlay("shop");
  }

  closeShop() {
    this.audio.playSelect();
    this.updateTitleStats();
    this.renderRanch();
    this.setScreenOverlay("title");
  }

  renderShop() {
    this.dom.shopCoinsBadge.textContent = `⭐ ${this.starCoins}`;
    document.querySelectorAll(".shop-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === this.shopTab);
    });

    const frag = document.createDocumentFragment();
    const list =
      this.shopTab === "ranch"
        ? RANCH_ITEMS
        : this.shopTab === "laser"
          ? LASER_SKINS
          : this.shopTab === "supply"
            ? SHOP_SUPPLIES
            : TILE_SKINS;

    for (const item of list) {
      const owned =
        this.shopTab === "supply"
          ? false
          : this.shopTab === "ranch"
            ? this.ownedRanch.includes(item.id)
            : this.shopTab === "laser"
              ? this.ownedLasers.includes(item.id)
              : this.ownedTileSkins.includes(item.id);
      const equipped =
        (this.shopTab === "laser" && this.equippedLaser === item.id) ||
        (this.shopTab === "tile" && this.equippedTileSkin === item.id);

      const card = document.createElement("div");
      card.className = `shop-item ${equipped ? "equipped" : owned ? "owned" : ""}`;
      const supplyCountText =
        this.shopTab === "supply" && item.powerup && item.powerup !== "gacha"
          ? `（目前 ${this.powerups[item.powerup] ?? 0}）`
          : "";
      card.innerHTML = `
        <span class="shop-item-emoji">${item.emoji}</span>
        <span class="shop-item-name">${item.name}${supplyCountText}</span>
        <span class="shop-item-desc">${item.desc || "首頁牧場限定擺設"}</span>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `shop-buy-btn ${equipped ? "equipped" : owned ? "equip" : ""}`;
      if (this.shopTab === "ranch" && owned) {
        btn.textContent = "已擺放 ✓";
        btn.disabled = true;
      } else if (equipped) {
        btn.textContent = "使用中 ✓";
      } else if (owned) {
        btn.textContent = "套用";
      } else if (this.shopTab === "supply") {
        const isBundle = item.powerup === "bundle";
        const bundleBought = isBundle && this.dailyShopBoughtDay === getTodaySeedInfo().dateKey;
        if (bundleBought) {
          btn.textContent = "今日已購 ✓";
          btn.disabled = true;
        } else {
          btn.textContent =
            item.powerup === "gacha"
              ? `⭐ ${item.cost} 轉扭蛋`
              : isBundle
                ? `⭐ ${item.cost} 超值買`
                : `⭐ ${item.cost} 補給`;
        }
      } else {
        btn.textContent = `⭐ ${item.cost} 購買`;
      }

      btn.addEventListener("click", () => this.handleShopAction(this.shopTab, item, owned));
      card.appendChild(btn);
      frag.appendChild(card);
    }

    this.dom.shopList.innerHTML = "";
    this.dom.shopList.appendChild(frag);
  }

  handleShopAction(tab, item, owned) {
    this.audio.initOrUnlock();
    if (tab === "supply") {
      if (this.starCoins < item.cost) {
        this.audio.playFail();
        this.showToast(`星幣不夠喔！還差 ${item.cost - this.starCoins} ⭐`);
        return;
      }
      this.addStarCoins(-item.cost);
      this.audio.playShopBuy();
      if (item.powerup === "bundle") {
        const { dateKey } = getTodaySeedInfo();
        if (this.dailyShopBoughtDay === dateKey) {
          this.showToast("今日特惠全餐已經買過囉，明天再來！");
          return;
        }
        this.dailyShopBoughtDay = dateKey;
        this.savePref(STORAGE_KEYS.dailyShopBought, dateKey);
        this.powerups.hint++;
        this.powerups.shuffle++;
        this.powerups.freeze++;
        this.powerups.wand++;
        this.showToast("🎀 買下每日特惠全餐！4 種道具各 +1！");
      } else if (item.powerup === "gacha") {
        const roll = Math.random();
        if (roll < 0.22) {
          const refund = 3 + Math.floor(Math.random() * 6);
          this.addStarCoins(refund);
          this.showToast(`🎰 扭蛋大驚喜！開出 ⭐ +${refund} 星幣回饋！`);
        } else {
          const keys = ["hint", "shuffle", "wand", "freeze"];
          const names = { hint: "提示", shuffle: "洗牌", wand: "魔杖", freeze: "冰凍" };
          const got = [];
          for (let i = 0; i < 2; i++) {
            const k = keys[Math.floor(Math.random() * keys.length)];
            this.powerups[k]++;
            got.push(names[k]);
          }
          this.showToast(`🎰 扭蛋成功！獲得 ${got.join("＋")}！`);
        }
      } else {
        this.powerups[item.powerup]++;
        this.showToast(`🎁 補給成功！${item.emoji} ${item.name}`);
      }
      this.updatePowerupUI();
      this.renderShop();
      return;
    }
    if (!owned) {
      if (this.starCoins < item.cost) {
        this.audio.playFail();
        this.showToast(`星幣不夠喔！還差 ${item.cost - this.starCoins} ⭐`);
        return;
      }
      this.addStarCoins(-item.cost);
      this.audio.playShopBuy();
      if (tab === "ranch") {
        this.ownedRanch.push(item.id);
        this.saveJson(STORAGE_KEYS.ownedRanch, this.ownedRanch);
      } else if (tab === "laser") {
        this.ownedLasers.push(item.id);
        this.saveJson(STORAGE_KEYS.ownedLasers, this.ownedLasers);
      } else {
        this.ownedTileSkins.push(item.id);
        this.saveJson(STORAGE_KEYS.ownedTileSkins, this.ownedTileSkins);
      }
      this.showToast(`解鎖 ${item.emoji} ${item.name}！`);
    } else {
      this.audio.playSelect();
    }

    if (tab === "laser") {
      this.equippedLaser = item.id;
      this.savePref(STORAGE_KEYS.equippedLaser, item.id);
    } else if (tab === "tile") {
      this.equippedTileSkin = item.id;
      this.savePref(STORAGE_KEYS.equippedTileSkin, item.id);
      this.dom.app.setAttribute("data-tileskin", item.id);
    }

    this.renderShop();
    this.renderRanch();
  }

  // ==================== 四季場景主題 ====================

  applySeason(season) {
    if (!season || season.id === this.currentSeasonId) return;
    this.currentSeasonId = season.id;
    this.dom.app.setAttribute("data-season", season.id);
    this.dom.seasonChip.textContent = `${season.icon} ${season.name.slice(0, 1)}`;

    const frag = document.createDocumentFragment();
    const flakes = season.particles || ["🌸"];

    // 1. 18 片微小飄落季節元素（櫻花花瓣 / 飄雪 / 楓葉 / 夏日微泡）
    for (let i = 0; i < 18; i++) {
      const span = document.createElement("span");
      span.className = "season-flake";
      span.textContent = flakes[i % flakes.length];
      span.style.left = `${(i * 19 + 3) % 98}%`;
      span.style.fontSize = `${7 + (i % 4) * 2.5}px`;
      span.style.setProperty("--drift-x", `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 12)}px`);
      span.style.animationDuration = `${7.5 + (i % 5) * 2.2}s`;
      span.style.animationDelay = `${-(i * 0.95)}s`;
      frag.appendChild(span);
    }

    // 2. 14 道超細微 CSS 櫻瓣 / 雪點 / 楓屑剪影（無 emoji 鋸齒更細緻）
    for (let i = 0; i < 14; i++) {
      const speck = document.createElement("span");
      speck.className = `micro-petal season-${season.id}`;
      speck.style.left = `${(i * 23 + 7) % 98}%`;
      const size = 3 + (i % 4) * 1.6;
      speck.style.width = `${size}px`;
      speck.style.height = season.id === "winter" ? `${size}px` : `${Math.round(size * 1.45)}px`;
      speck.style.setProperty("--drift-x", `${(i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 16)}px`);
      speck.style.animationDuration = `${6.8 + (i % 5) * 1.9}s`;
      speck.style.animationDelay = `${-(i * 0.72)}s`;
      frag.appendChild(speck);
    }

    // 3. 16 顆微小星光與光子飄散
    const photonColors =
      season.id === "winter"
        ? ["#ffffff", "#e0f2fe", "#bae6fd"]
        : season.id === "autumn"
          ? ["#fff7d6", "#fed7aa", "#fde68a"]
          : season.id === "summer"
            ? ["#ffffff", "#cffafe", "#bae6fd"]
            : ["#ffffff", "#ffe4f3", "#fef08a"];
    for (let i = 0; i < 16; i++) {
      const dot = document.createElement("span");
      const isStar = i % 3 === 0;
      dot.className = isStar ? "ambient-starlight" : "ambient-photon";
      dot.style.left = `${(i * 17 + 5) % 96}%`;
      dot.style.top = `${(i * 29 + 6) % 90}%`;
      const sz = isStar ? 7 + (i % 3) * 3 : 3 + (i % 3) * 1.8;
      dot.style.setProperty("--sz", `${sz}px`);
      dot.style.setProperty("--pcol", photonColors[i % photonColors.length]);
      dot.style.animationDuration = `${isStar ? 2.4 + (i % 4) * 0.7 : 5.5 + (i % 4) * 1.6}s`;
      dot.style.animationDelay = `${-(i * 0.65)}s`;
      if (isStar) dot.textContent = "✦";
      frag.appendChild(dot);
    }

    // 4. 5 道柔和微風流動光帶
    for (let i = 0; i < 5; i++) {
      const wind = document.createElement("span");
      wind.className = "ambient-wind";
      wind.style.top = `${14 + i * 17}%`;
      wind.style.width = `${64 + (i % 3) * 38}px`;
      wind.style.animationDuration = `${6.5 + (i % 3) * 2.4}s`;
      wind.style.animationDelay = `${-(i * 2.1)}s`;
      frag.appendChild(wind);
    }

    this.dom.seasonParticles.innerHTML = "";
    this.dom.seasonParticles.appendChild(frag);
  }

  // ==================== 事件綁定 ====================

  bindEvents() {
    const unlockOnce = () => {
      this.audio.initOrUnlock();
      if (this.state === "playing" && !this.audio.isBgmPlaying) {
        this.audio.startBgm(this.prefs.bgmStyle);
      }
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("resize", () => this.calculateAndApplyLayout());
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.calculateAndApplyLayout());
      this.resizeObserver.observe(this.dom.playfieldWrap);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.state === "playing") this.pauseGame();
    });

    // 雙關互動教學入口 & 跳過按鈕
    this.dom.btnOpenTutorial?.addEventListener("click", () => this.startTutorial(1));
    this.dom.btnSkipTutorial?.addEventListener("click", () => this.skipTutorial());

    // 100 關冒險大地圖事件
    this.dom.btnMapHome?.addEventListener("click", () => this.returnToTitle());
    this.dom.btnMapLocate?.addEventListener("click", () => this.scrollMapToNext(true));
    this.dom.btnMapUnstar?.addEventListener("click", () => this.scrollToIncompleteStar());
    this.dom.btnMapPlayNext?.addEventListener("click", () => {
      const prog = computeWorldProgress(this.levelStars, this.prefs.bestLevel, MAX_LEVEL);
      this.startAtLevel(prog.nextLevel);
    });
    this.dom.btnClearMap?.addEventListener("click", () => this.openWorldMap("title"));

    // 4 模式切換
    this.dom.modeTimed.addEventListener("click", () => this.selectMode("timed"));
    this.dom.modeMove.addEventListener("click", () => this.selectMode("move"));
    this.dom.modeDaily.addEventListener("click", () => this.selectMode("daily"));
    this.dom.modeZen.addEventListener("click", () => this.selectMode("zen"));

    // 封面大頭貼點擊彈跳 + 發出該動物專屬叫聲
    document.querySelectorAll(".cover-head, .cover-sticker").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.animal;
        if (!type) return;
        this.audio.initOrUnlock();
        this.audio.playAnimalVoice(type);
        btn.classList.remove("hop");
        void btn.offsetWidth;
        btn.classList.add("hop");
      });
    });

    this.dom.btnStart.addEventListener("click", () => {
      this.audio.initOrUnlock();
      this.audio.playSelect();
      this.startNewGame();
    });

    // 玩法說明 / 選關 / 首次引導
    this.dom.btnOpenHelp.addEventListener("click", () => this.openHelp("title"));
    this.dom.btnPauseHelp.addEventListener("click", () => this.openHelp("paused"));
    this.dom.btnCloseHelp.addEventListener("click", () => this.closeHelp());
    this.dom.btnOpenLevels.addEventListener("click", () => this.openLevels("title"));
    this.dom.btnPauseLevels.addEventListener("click", () => this.openLevels("paused"));
    this.dom.btnCloseLevels.addEventListener("click", () => this.closeLevels());
    this.dom.btnOnboardOk.addEventListener("click", () => this.dismissOnboarding());

    // 過場對話劇情點擊推進 / 跳過
    this.dom.storyStageCard.addEventListener("click", (e) => {
      if (e.target.closest("#btn-skip-story")) return;
      this.advanceStory();
    });
    this.dom.btnSkipStory.addEventListener("click", (e) => {
      e.stopPropagation();
      this.finishStory();
    });

    // 圖鑑 & 商店
    this.dom.btnOpenDex.addEventListener("click", () => this.openDex("title"));
    this.dom.btnPauseDex.addEventListener("click", () => this.openDex("paused"));
    this.dom.btnCloseDex.addEventListener("click", () => this.closeDex());
    this.dom.btnOpenShop.addEventListener("click", () => this.openShop());
    this.dom.btnCloseShop.addEventListener("click", () => this.closeShop());
    this.dom.btnOpenQuests?.addEventListener("click", () => this.openQuests());
    this.dom.btnCloseQuests?.addEventListener("click", () => this.closeQuests());
    this.dom.btnClaimChest?.addEventListener("click", () => this.claimDailyChest());
    this.dom.btnClaimLogin?.addEventListener("click", () => this.handleClaimLogin());
    document.querySelectorAll(".quest-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.questTab = btn.dataset.qtab || "daily";
        this.renderQuests();
      });
    });
    this.dom.btnOpenPartner?.addEventListener("click", () => this.openPartnerPicker());
    this.dom.btnClosePartner?.addEventListener("click", () => this.closePartnerPicker());
    this.dom.btnPartnerRandom?.addEventListener("click", () => {
      this.selectedHeroType = "";
      this.savePref(STORAGE_KEYS.selectedHero, "");
      this.audio.playSelect();
      this.showToast("🎲 已改回每關隨機幸運主角！");
      this.renderPartnerGrid();
    });
    this.dom.btnReviveGo?.addEventListener("click", () => this.handleReviveAccept());
    this.dom.btnReviveSkip?.addEventListener("click", () => this.handleReviveSkip());
    document.querySelectorAll(".shop-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.shopTab = btn.dataset.tab;
        this.renderShop();
      });
    });

    // 分享好友挑戰 / 成就海報 PNG
    this.dom.btnShareClear.addEventListener("click", () => this.shareChallengeLink());
    this.dom.btnPosterClear?.addEventListener("click", () => this.handleExportPoster());
    this.dom.btnShareOver.addEventListener("click", () => this.shareChallengeLink());

    // 音量 / 曲風
    this.dom.titleToggleBgm.addEventListener("click", () => this.toggleBgmMute());
    this.dom.titleToggleSfx.addEventListener("click", () => this.toggleSfxMute());
    this.dom.pauseToggleBgm.addEventListener("click", () => this.toggleBgmMute());
    this.dom.pauseToggleSfx.addEventListener("click", () => this.toggleSfxMute());
    this.dom.btnMusicStyle.addEventListener("click", () => this.cycleBgmStyle());
    this.dom.pauseCycleBgm.addEventListener("click", () => this.cycleBgmStyle());

    // 暫停選單
    this.dom.btnPause.addEventListener("click", () => {
      if (this.state === "playing") this.pauseGame();
      else if (this.state === "paused") this.resumeGame();
    });
    this.dom.btnResume.addEventListener("click", () => this.resumeGame());
    this.dom.btnRestart.addEventListener("click", () => {
      this.perks = {};
      this.saveJson(STORAGE_KEYS.runPerks, {});
      this.winStreak = 0;
      this.savePref(STORAGE_KEYS.winStreak, 0);
      this.startNewGame(true);
    });
    this.dom.btnHome.addEventListener("click", () => {
      this.challengeInfo = null;
      this.returnToTitle();
    });

    this.dom.btnNextLevel.addEventListener("click", () => {
      this.audio.playSelect();
      const mode = this.getEffectiveMode();
      if (mode === "daily" || mode === "challenge" || this.level >= MAX_LEVEL) {
        this.challengeInfo = null;
        this.returnToTitle();
      } else {
        this.advanceToNextLevel();
      }
    });
    this.dom.btnGoalIntroGo?.addEventListener("click", () => this.dismissGoalIntro());
    this.dom.goalIntroOverlay?.addEventListener("click", (e) => {
      if (e.target === this.dom.goalIntroOverlay) this.dismissGoalIntro();
    });
    this.dom.btnRetry.addEventListener("click", () => {
      this.audio.playSelect();
      if (this.getEffectiveMode() === "timed" && !this.challengeInfo) {
        this.startAtLevel(this.level);
      } else {
        this.startNewGame();
      }
    });
    this.dom.btnOverHome.addEventListener("click", () => {
      this.challengeInfo = null;
      this.returnToTitle();
    });

    // 道具列
    this.dom.btnHint.addEventListener("click", () => this.useHint());
    this.dom.btnShuffle.addEventListener("click", () => this.useShuffle());
    this.dom.btnWand.addEventListener("click", () => this.useWand());
    this.dom.btnFreeze.addEventListener("click", () => this.useFreeze());

    this.dom.boardGrid.addEventListener("pointerdown", (e) => {
      const tileEl = e.target.closest(".tile");
      if (!tileEl) return;
      e.preventDefault();
      const r = parseInt(tileEl.dataset.r, 10);
      const c = parseInt(tileEl.dataset.c, 10);
      if (Number.isFinite(r) && Number.isFinite(c)) this.handleTileTap(r, c);
    });
  }

  // ==================== 計時器與狀態 ====================

  scheduleTask(fn, delayMs) {
    const token = this.sessionToken;
    const id = setTimeout(() => {
      this.pendingTimers.delete(id);
      if (token !== this.sessionToken) return;
      fn();
    }, delayMs);
    this.pendingTimers.add(id);
    return id;
  }

  clearPendingTasks() {
    for (const id of this.pendingTimers) clearTimeout(id);
    this.pendingTimers.clear();
  }

  selectMode(mode) {
    this.challengeInfo = null;
    this.prefs.gameMode = mode;
    this.savePref(STORAGE_KEYS.gameMode, mode);
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.syncPrefsUI();
  }

  toggleBgmMute() {
    this.prefs.bgmMuted = !this.prefs.bgmMuted;
    this.savePref(STORAGE_KEYS.bgmMuted, this.prefs.bgmMuted);
    this.audio.initOrUnlock();
    this.audio.setBgmMuted(this.prefs.bgmMuted);
    this.syncPrefsUI();
  }

  toggleSfxMute() {
    this.prefs.sfxMuted = !this.prefs.sfxMuted;
    this.savePref(STORAGE_KEYS.sfxMuted, this.prefs.sfxMuted);
    this.audio.initOrUnlock();
    this.audio.setSfxMuted(this.prefs.sfxMuted);
    if (!this.prefs.sfxMuted) this.audio.playSelect();
    this.syncPrefsUI();
  }

  cycleBgmStyle() {
    this.audio.initOrUnlock();
    const meta = this.audio.cycleStyle();
    this.prefs.bgmStyle = meta.id;
    this.savePref(STORAGE_KEYS.bgmStyle, meta.id);
    this.syncPrefsUI();
    this.showToast(`🎵 切換曲風：${meta.name}`);
  }

  syncPrefsUI() {
    const m = this.getEffectiveMode();
    this.dom.modeTimed.classList.toggle("active", m === "timed");
    this.dom.modeMove.classList.toggle("active", m === "move");
    this.dom.modeDaily.classList.toggle("active", m === "daily");
    this.dom.modeZen.classList.toggle("active", m === "zen");

    this.dom.challengeBanner.classList.toggle("hidden", !this.challengeInfo);
    if (this.challengeInfo) {
      this.dom.challengeTargetText.textContent = this.challengeInfo.target.toLocaleString();
    }

    const modeLabels = {
      timed: "闖關模式（倒數）",
      move: "限步益智模式",
      daily: "今日挑戰（同盤）",
      zen: "放空模式（無時限）",
      challenge: "好友挑戰 PK",
    };
    this.dom.pauseModeText.textContent = modeLabels[m] || "闖關模式";

    const ctaLabels = {
      timed: "開始闖關冒險",
      move: "開始限步益智",
      daily: "挑戰今日盤面",
      zen: "進入放空模式",
      challenge: "接受好友挑戰",
    };
    if (this.dom.btnStartLabel) {
      this.dom.btnStartLabel.textContent = ctaLabels[m] || "開始遊戲";
    }

    const { dateKey } = getTodaySeedInfo();
    const bestToday = this.dailyRecord[dateKey];
    this.dom.dailyDesc.textContent = bestToday ? `最佳 ${bestToday}s` : "每日同盤";

    const bgmOn = !this.prefs.bgmMuted;
    const sfxOn = !this.prefs.sfxMuted;
    this.dom.titleToggleBgm.textContent = bgmOn ? "🎵" : "🔇";
    this.dom.titleToggleSfx.textContent = sfxOn ? "🔔" : "🔕";
    this.dom.bgmIcon.textContent = bgmOn ? "🎵" : "🔇";

    this.dom.pauseToggleBgm.textContent = bgmOn ? "開" : "關";
    this.dom.pauseToggleBgm.classList.toggle("on", bgmOn);
    this.dom.pauseToggleSfx.textContent = sfxOn ? "開" : "關";
    this.dom.pauseToggleSfx.classList.toggle("on", sfxOn);

    const styleMeta = this.audio.getStyleMeta();
    this.dom.bgmLabel.textContent = styleMeta.code;
    this.dom.pauseCycleBgm.textContent = styleMeta.name;

    const perkIcons = [];
    for (const b of BLESSINGS) {
      const cnt = this.perks[b.id] || 0;
      for (let i = 0; i < cnt; i++) perkIcons.push(b.icon);
    }
    this.dom.pauseBlessingsRow.classList.toggle("hidden", perkIcons.length === 0);
    this.dom.pauseBlessingsList.textContent = perkIcons.join(" ");
  }

  updateTitleStats() {
    this.dom.titleBestScore.textContent = this.prefs.bestScore.toLocaleString();
    this.dom.titleBestLevel.textContent = `${this.prefs.bestLevel}/${MAX_LEVEL}`;
    this.dom.titleStarCoins.textContent = `⭐${this.starCoins}`;
    this.dom.titleDexCount.textContent = `${this.getDexUnlockedCount()}/${ANIMALS.length}`;
    this.updateQuestDot();
    this.syncPrefsUI();
  }

  setScreenOverlay(state) {
    this.dom.screenTitle.classList.toggle("hidden", state !== "title");
    this.dom.screenPause.classList.toggle("hidden", state !== "paused");
    this.dom.screenClear.classList.toggle("hidden", state !== "cleared");
    this.dom.screenDex.classList.toggle("hidden", state !== "dex");
    this.dom.screenHelp.classList.toggle("hidden", state !== "help");
    this.dom.screenLevels.classList.toggle("hidden", state !== "levels");
    this.dom.screenMap?.classList.toggle("hidden", state !== "map");
    this.dom.screenStory.classList.toggle("hidden", state !== "story");
    this.dom.screenShop.classList.toggle("hidden", state !== "shop");
    this.dom.screenQuests?.classList.toggle("hidden", state !== "quests");
    this.dom.screenPartner?.classList.toggle("hidden", state !== "partner");
    this.dom.screenRevive?.classList.toggle("hidden", state !== "revive");
    this.dom.screenGameOver.classList.toggle("hidden", state !== "gameover");
  }

  openHelp(fromState) {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.modalReturnState = fromState;
    this.setScreenOverlay("help");
  }

  closeHelp() {
    this.audio.playSelect();
    this.setScreenOverlay(this.modalReturnState);
  }

  openLevels(fromState) {
    this.openWorldMap(fromState);
  }

  openWorldMap(fromState = "title") {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.audio.setUrgentTempo(false);
    this.modalReturnState = fromState;
    this.setScreenOverlay("map");

    // 延後一幀確保容器尺寸已計算，再繪製 SVG 蛇形路徑並自動捲動至下一關
    requestAnimationFrame(() => {
      const { progress, currentNodeEl } = renderWorldMap(
        this.dom.wmapCanvas,
        this.levelStars,
        this.prefs.bestLevel,
        {
          onSelectLevel: (lv) => {
            this.audio.playSelect();
            this.startAtLevel(lv);
          },
          onLockedTap: (_lv, code) => {
            this.audio.playFail();
            this.showToast(`🔒 先通過前面的關卡，就能解鎖 ${code} 囉！`);
          },
        }
      );
      this.currentMapNodeEl = currentNodeEl;
      this.dom.wmapStarsTotal.textContent = `⭐ ${progress.totalStars} / ${MAX_LEVEL * 3}`;
      this.dom.wmapProgText.textContent = `已通關 ${progress.clearedCount} / ${MAX_LEVEL} 關`;
      this.dom.btnMapPlayNext.textContent = `挑戰 ${formatStageCode(progress.nextLevel)} ▶`;
      if (this.dom.wmapJumpBar) {
        const jFrag = document.createDocumentFragment();
        for (const z of WORLD_ZONES) {
          const jb = document.createElement("button");
          jb.type = "button";
          jb.className = "wmap-jump-chip";
          jb.textContent = `${z.icon}${z.id}區`;
          jb.addEventListener("click", () => {
            this.audio.playSelect();
            const targetZone = this.dom.wmapCanvas.querySelector(`.wmap-zone-bg[data-zone="${z.id}"]`);
            if (targetZone && this.dom.wmapScroll) {
              const targetTop = Math.max(0, targetZone.offsetTop - 24);
              this.dom.wmapScroll.scrollTo({ top: targetTop, behavior: "smooth" });
            }
          });
          jFrag.appendChild(jb);
        }
        this.dom.wmapJumpBar.innerHTML = "";
        this.dom.wmapJumpBar.appendChild(jFrag);
      }
      this.scrollMapToNext(false);
    });
  }

  scrollMapToNext(smooth = true) {
    const target = this.currentMapNodeEl;
    const scroller = this.dom.wmapScroll;
    if (!target || !scroller) return;
    const targetY = target.offsetTop - scroller.clientHeight * 0.54;
    scroller.scrollTo({
      top: Math.max(0, targetY),
      behavior: smooth ? "smooth" : "auto",
    });
  }

  scrollToIncompleteStar() {
    const prog = computeWorldProgress(this.levelStars, this.prefs.bestLevel, MAX_LEVEL);
    const targetLv = findFirstIncompleteStarLevel(this.levelStars, prog.unlockedMax, MAX_LEVEL);
    if (!targetLv) {
      this.audio.playBonus();
      this.showToast("🎉 所有已通關的關卡都拿滿 3 顆星囉！");
      return;
    }
    const el = this.dom.wmapCanvas?.querySelector(`.wmap-node[data-level="${targetLv}"]`);
    if (!el || !this.dom.wmapScroll) return;
    this.audio.playSelect();
    this.dom.wmapCanvas.querySelectorAll(".wmap-node.star-focus").forEach((n) => n.classList.remove("star-focus"));
    el.classList.add("star-focus");
    const targetY = el.offsetTop - this.dom.wmapScroll.clientHeight * 0.5;
    this.dom.wmapScroll.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
    this.showToast(`☆ 已定位至未滿 3★ 的第 ${formatStageCode(targetLv)} 關！`);
    setTimeout(() => el.classList.remove("star-focus"), 3000);
  }

  closeLevels() {
    this.audio.playSelect();
    this.setScreenOverlay(this.modalReturnState);
  }

  // ==================== 每日 3 小任務 & 目標飛入特效 & 成就海報 ====================

  ensureTodayQuests() {
    const todaySeed = getTodaySeedInfo();
    if (!this.todayQuestsPack || this.todayQuestsPack.dateKey !== todaySeed.dateKey) {
      this.todayQuestsPack = getTodayQuests(todaySeed.dateKey, todaySeed.seed);
      this.questState = normalizeQuestState(null, todaySeed.dateKey);
      this.saveJson(STORAGE_KEYS.dailyQuests, this.questState);
    }
  }

  updateQuestDot() {
    if (!this.dom.questDot) return;
    this.ensureTodayQuests();
    const { dateKey } = getTodaySeedInfo();
    const qCount = countUnclaimedQuests(this.todayQuestsPack.quests, this.questState);
    const loginReady = !getLoginStatus(this.loginState, dateKey).claimedToday ? 1 : 0;
    const achCount = countClaimableAchievements(this.achState);
    this.dom.questDot.classList.toggle("hidden", qCount + loginReady + achCount === 0);
  }

  bumpAchievementStat(stat, delta = 1, setMax = false) {
    if (!this.achState?.stats) this.achState = normalizeAchState(this.achState);
    const prev = Number(this.achState.stats[stat] || 0);
    const next = setMax ? Math.max(prev, delta) : prev + delta;
    if (next === prev) return;
    this.achState.stats[stat] = next;
    this.saveJson(STORAGE_KEYS.achievements, this.achState);
    this.updateQuestDot();
  }

  openPartnerPicker() {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.renderPartnerGrid();
    this.setScreenOverlay("partner");
  }

  closePartnerPicker() {
    this.audio.playSelect();
    this.setScreenOverlay("title");
  }

  renderPartnerGrid() {
    if (!this.dom.partnerGrid) return;
    const frag = document.createDocumentFragment();
    for (const h of HERO_SKILLS) {
      const meta = ANIMAL_MAP[h.type];
      const unlocked = (this.dexCounts[h.type] || 0) > 0 || h.type === "animal_10" || h.type === "animal_01";
      const isSelected = this.selectedHeroType === h.type;
      const card = document.createElement("button");
      card.type = "button";
      card.className = `partner-card ${isSelected ? "selected" : ""} ${unlocked ? "" : "locked"}`;
      card.innerHTML = `
        <img src="${meta?.img || ""}" alt="${meta?.name || ""}" draggable="false" />
        <span class="partner-card-name">${isSelected ? "✓ " : ""}${h.emoji} ${meta?.name || ""}</span>
        <span class="partner-card-desc">${h.name}<br/>${h.desc}</span>
      `;
      card.addEventListener("click", () => {
        if (!unlocked) {
          this.audio.playFail();
          this.showToast(`消除過 1 對「${meta?.name}」即可解鎖夥伴！`);
          return;
        }
        this.selectedHeroType = h.type;
        this.savePref(STORAGE_KEYS.selectedHero, h.type);
        this.audio.playAnimalVoice(h.type);
        this.showToast(`🐾 已指定出戰夥伴：${h.emoji} ${meta?.name}（${h.name}）`);
        this.renderPartnerGrid();
      });
      frag.appendChild(card);
    }
    this.dom.partnerGrid.innerHTML = "";
    this.dom.partnerGrid.appendChild(frag);
  }

  openQuests() {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.ensureTodayQuests();
    this.renderQuests();
    this.setScreenOverlay("quests");
  }

  closeQuests() {
    this.audio.playSelect();
    this.updateTitleStats();
    this.setScreenOverlay("title");
  }

  renderQuests() {
    if (!this.dom.questsList) return;
    this.ensureTodayQuests();
    const { dateKey } = getTodaySeedInfo();
    if (this.dom.questsDateTag) {
      this.dom.questsDateTag.textContent = dateKey;
    }
    document.querySelectorAll(".quest-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.qtab === this.questTab);
    });
    this.dom.questsPanelDaily?.classList.toggle("hidden", this.questTab !== "daily");
    this.dom.questsPanelLogin?.classList.toggle("hidden", this.questTab !== "login");
    this.dom.questsPanelAch?.classList.toggle("hidden", this.questTab !== "ach");

    // 1. 每日任務
    const frag = document.createDocumentFragment();
    let allClaimed = true;
    for (const q of this.todayQuestsPack.quests) {
      const cur = Math.min(q.target, this.questState.progress[q.id] || 0);
      const isDone = cur >= q.target;
      const isClaimed = Boolean(this.questState.claimed[q.id]);
      if (!isClaimed) allClaimed = false;
      const pct = Math.min(100, Math.round((cur / q.target) * 100));

      const row = document.createElement("div");
      row.className = `quest-row ${isClaimed ? "claimed" : isDone ? "done" : ""}`;
      row.innerHTML = `
        <span class="quest-icon">${q.icon}</span>
        <div class="quest-body">
          <div class="quest-title">${q.name} <small>(${cur}/${q.target})</small></div>
          <div class="quest-desc">${q.desc}</div>
          <div class="quest-prog-track"><div class="quest-prog-bar" style="width:${pct}%"></div></div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `quest-claim-btn ${isClaimed ? "claimed" : isDone ? "ready" : ""}`;
      btn.disabled = !isDone || isClaimed;
      btn.textContent = isClaimed ? "已領 ✓" : isDone ? `領 +${q.reward}⭐` : `+${q.reward}⭐`;
      btn.addEventListener("click", () => this.claimQuest(q));
      row.appendChild(btn);
      frag.appendChild(row);
    }
    this.dom.questsList.innerHTML = "";
    this.dom.questsList.appendChild(frag);

    if (this.dom.btnClaimChest) {
      const chestClaimed = Boolean(this.questState.chestClaimed);
      this.dom.btnClaimChest.disabled = !allClaimed || chestClaimed;
      this.dom.btnClaimChest.textContent = chestClaimed
        ? "🎉 今日寶箱已領取！明天再來喔"
        : allClaimed
          ? "🎁 開啟每日寶箱 (+5⭐ + 隨機道具)！"
          : "🎁 完成 3 任務開啟每日寶箱 (+5⭐ + 道具)";
    }

    // 2. 7 日連續簽到
    if (this.dom.loginGrid) {
      const ls = getLoginStatus(this.loginState, dateKey);
      if (this.dom.loginStreakText) {
        this.dom.loginStreakText.textContent = ls.claimedToday
          ? `已連續簽到 ${ls.currentStreak} 天！明天繼續領好禮～`
          : `第 ${ls.nextDay} 天獎勵等你領！（目前連簽 ${ls.currentStreak} 天）`;
      }
      const lFrag = document.createDocumentFragment();
      for (const rw of LOGIN_REWARDS) {
        const isDone = ls.claimedToday ? rw.day <= ls.nextDay : rw.day < ls.nextDay;
        const isToday = !ls.claimedToday && rw.day === ls.nextDay;
        const card = document.createElement("div");
        card.className = `checkin-card day-${rw.day} ${isDone ? "claimed" : ""} ${isToday ? "today" : ""}`;
        card.innerHTML = `
          <span class="checkin-day">第 ${rw.day} 天</span>
          <span class="checkin-icon">${rw.icon}</span>
          <span class="checkin-label">${isDone ? "已領 ✓" : rw.label}</span>
        `;
        lFrag.appendChild(card);
      }
      this.dom.loginGrid.innerHTML = "";
      this.dom.loginGrid.appendChild(lFrag);
      if (this.dom.btnClaimLogin) {
        this.dom.btnClaimLogin.disabled = ls.claimedToday;
        this.dom.btnClaimLogin.textContent = ls.claimedToday ? "今日已簽到 ✓" : `📅 領取第 ${ls.nextDay} 天獎勵`;
      }
    }

    // 3. 15 枚成就勳章
    if (this.dom.achGrid) {
      const dexUnlocked = this.getDexUnlockedCount();
      this.bumpAchievementStat("dexUnlocked", dexUnlocked, true);
      let claimedAch = 0;
      const aFrag = document.createDocumentFragment();
      for (const a of ACHIEVEMENTS) {
        const cur = Math.min(a.target, Number(this.achState.stats[a.stat] || 0));
        const isClaimed = Boolean(this.achState.claimed[a.id]);
        if (isClaimed) claimedAch++;
        const isReady = !isClaimed && cur >= a.target;
        const card = document.createElement("div");
        card.className = `medal-card ${isClaimed ? "claimed" : isReady ? "ready" : ""}`;
        card.innerHTML = `
          <div class="medal-top"><span>${a.icon}</span><span>${a.name}</span></div>
          <div class="medal-desc">${a.desc} (${cur}/${a.target})</div>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `medal-btn ${isClaimed ? "claimed" : isReady ? "ready" : ""}`;
        btn.disabled = !isReady;
        btn.textContent = isClaimed ? "已獲得 ✓" : isReady ? `領 +${a.reward}⭐` : `+${a.reward}⭐`;
        btn.addEventListener("click", () => this.claimAchievement(a));
        card.appendChild(btn);
        aFrag.appendChild(card);
      }
      this.dom.achGrid.innerHTML = "";
      this.dom.achGrid.appendChild(aFrag);
      if (this.dom.achProgressText) {
        this.dom.achProgressText.textContent = `已收集 ${claimedAch} / ${ACHIEVEMENTS.length} 枚榮耀勳章`;
      }
    }
    this.updateQuestDot();
  }

  handleClaimLogin() {
    const { dateKey } = getTodaySeedInfo();
    const res = claimTodayLogin(this.loginState, dateKey);
    if (!res.ok) return;
    this.loginState = res.state;
    this.saveJson(STORAGE_KEYS.loginStreak, this.loginState);
    const rw = res.reward;
    if (rw.coins) this.addStarCoins(rw.coins);
    if (rw.powerup && rw.count) {
      this.powerups[rw.powerup] = (this.powerups[rw.powerup] || 0) + rw.count;
      this.updatePowerupUI();
    }
    this.audio.playBossDefeat();
    this.showToast(`📅 第 ${rw.day} 天簽到成功！獲得 ${rw.label}！`);
    this.renderQuests();
  }

  claimAchievement(ach) {
    if (this.achState.claimed[ach.id]) return;
    if (Number(this.achState.stats[ach.stat] || 0) < ach.target) return;
    this.achState.claimed[ach.id] = true;
    this.saveJson(STORAGE_KEYS.achievements, this.achState);
    this.addStarCoins(ach.reward);
    this.audio.playBonus();
    this.showToast(`🏅 獲得勳章「${ach.name}」獎勵 ⭐ +${ach.reward}！`);
    this.renderQuests();
  }

  trackQuest(questId, delta = 1) {
    if (this.tutorialStage > 0 || delta <= 0) return;
    this.ensureTodayQuests();
    const match = this.todayQuestsPack.quests.find((q) => q.id === questId);
    if (!match || this.questState.claimed[questId]) return;
    const prev = this.questState.progress[questId] || 0;
    const next = Math.min(match.target, prev + delta);
    if (next === prev) return;
    this.questState.progress[questId] = next;
    this.saveJson(STORAGE_KEYS.dailyQuests, this.questState);
    this.updateQuestDot();
    if (prev < match.target && next >= match.target) {
      this.showToast(`📋 每日任務完成：「${match.name}」可領 +${match.reward}⭐！`);
    }
  }

  claimQuest(q) {
    this.ensureTodayQuests();
    if (this.questState.claimed[q.id]) return;
    if ((this.questState.progress[q.id] || 0) < q.target) return;
    this.questState.claimed[q.id] = true;
    this.saveJson(STORAGE_KEYS.dailyQuests, this.questState);
    this.addStarCoins(q.reward);
    this.audio.playBonus();
    this.showToast(`🎉 領取「${q.name}」獎勵 ⭐ +${q.reward}！`);
    this.renderQuests();
  }

  claimDailyChest() {
    this.ensureTodayQuests();
    if (this.questState.chestClaimed) return;
    const allClaimed = this.todayQuestsPack.quests.every((q) => this.questState.claimed[q.id]);
    if (!allClaimed) return;
    this.questState.chestClaimed = true;
    this.saveJson(STORAGE_KEYS.dailyQuests, this.questState);
    this.addStarCoins(5);
    const keys = ["hint", "shuffle", "wand", "freeze"];
    const names = { hint: "提示", shuffle: "洗牌", wand: "魔杖", freeze: "冰凍" };
    const pick = keys[Math.floor(Math.random() * keys.length)];
    this.powerups[pick]++;
    this.updatePowerupUI();
    this.audio.playBossDefeat();
    this.showToast(`🎁 每日寶箱大獎！獲得 ⭐ +5 與 ${names[pick]} ×1！`);
    this.renderQuests();
  }

  spawnGoalFlyToken(fromPx, color = "#fde047", symbol = "⭐") {
    if (!fromPx || !this.dom.fxCanvas) return;
    const canvasRect = this.dom.fxCanvas.getBoundingClientRect();
    let toX = (canvasRect.width || this.layout.stageW || 320) * 0.5;
    let toY = -12;
    if (this.dom.goalHudChip) {
      const chipRect = this.dom.goalHudChip.getBoundingClientRect();
      if (chipRect.width > 0 && canvasRect.width > 0) {
        toX = chipRect.left + chipRect.width / 2 - canvasRect.left;
        toY = chipRect.top + chipRect.height / 2 - canvasRect.top;
      }
      this.dom.goalHudChip.classList.remove("chip-bump");
      void this.dom.goalHudChip.offsetWidth;
      this.dom.goalHudChip.classList.add("chip-bump");
    }
    this.effects.spawnFlyingGoalToken(fromPx.x, fromPx.y, toX, toY, color, symbol);
  }

  async handleExportPoster() {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    try {
      const progress = computeWorldProgress(this.levelStars, this.prefs.bestLevel, MAX_LEVEL);
      let favType = "animal_10";
      let favCnt = -1;
      for (const a of ANIMALS) {
        const c = this.dexCounts[a.type] || 0;
        if (c > favCnt) {
          favCnt = c;
          favType = a.type;
        }
      }
      const favMeta = ANIMAL_MAP[favType] || ANIMAL_MAP.animal_10;
      const dataUrl = await generateVictoryPosterDataUrl({
        stageCode: formatStageCode(this.level),
        score: this.levelScore,
        stars: this.lastClearStars || 3,
        maxCombo: this.maxComboLevel,
        totalStars: progress.totalStars,
        favoriteName: favMeta.name,
        favoriteImg: favMeta.img,
      });
      const link = document.createElement("a");
      link.download = `cute-animal-onet-${formatStageCode(this.level)}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      this.showToast("🖼️ 已生成成就海報 PNG！");
    } catch {
      this.audio.playFail();
      this.showToast("成就海報生成失敗，請稍後再試");
    }
  }

  // ==================== 過場對話劇情系統（每 4 關登場） ====================

  playStory(story, onDone = null) {
    if (!story) {
      if (onDone) onDone();
      return;
    }
    this.activeStory = story;
    this.storyLineIdx = 0;
    this.storyOnDone = onDone;
    this.storyChoicePending = false;
    this.storyChoiceDone = false;
    this.dom.storyChoices?.classList.add("hidden");
    if (this.dom.storyNextCue) this.dom.storyNextCue.textContent = "點擊繼續 ▾";

    const leftMeta = ANIMAL_MAP[story.left];
    const rightMeta = ANIMAL_MAP[story.right];
    this.dom.storyChapterTag.textContent = story.chapter;
    this.dom.storyTitle.textContent = story.title;
    this.dom.storyImgLeft.src = leftMeta.img;
    this.dom.storyImgLeft.alt = leftMeta.name;
    this.dom.storyNameLeft.textContent = leftMeta.name;
    this.dom.storyImgRight.src = rightMeta.img;
    this.dom.storyImgRight.alt = rightMeta.name;
    this.dom.storyNameRight.textContent = rightMeta.name;

    this.setScreenOverlay("story");
    this.renderStoryLine();
  }

  renderStoryLine() {
    if (!this.activeStory) return;
    const line = this.activeStory.lines[this.storyLineIdx];
    const isLeft = line.speaker === "left";
    const meta = ANIMAL_MAP[isLeft ? this.activeStory.left : this.activeStory.right];

    this.dom.storyActorLeft.classList.toggle("active", isLeft);
    this.dom.storyActorLeft.classList.toggle("dim", !isLeft);
    this.dom.storyActorRight.classList.toggle("active", !isLeft);
    this.dom.storyActorRight.classList.toggle("dim", isLeft);

    this.dom.storySpeakerBadge.textContent = `${meta.emoji} ${meta.name}`;
    this.dom.storyText.textContent = line.text;
    this.dom.storyProgress.textContent = `${this.storyLineIdx + 1} / ${this.activeStory.lines.length}`;

    // 說話的萌寵發出專屬可愛叫聲！
    this.audio.playAnimalVoice(meta.type);
  }

  advanceStory() {
    if (!this.activeStory || this.storyChoicePending) return;
    this.storyLineIdx++;
    if (this.storyLineIdx >= this.activeStory.lines.length) {
      if (!this.storyChoiceDone && this.dom.storyChoices && this.dom.storyChoiceBtns) {
        const choicePack = getStoryChoiceForLevel(this.level);
        this.storyChoicePending = true;
        this.dom.storyChoicePrompt.textContent = `✨ ${choicePack.prompt}`;
        this.dom.storyChoiceBtns.innerHTML = "";
        for (const opt of choicePack.options) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "story-choice-btn";
          btn.textContent = opt.label;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.storyChoicePending = false;
            this.storyChoiceDone = true;
            this.dom.storyChoices.classList.add("hidden");
            this.dom.storyText.textContent = `${opt.reply}（${opt.bonusText}）`;
            if (opt.coins) this.addStarCoins(opt.coins);
            if (opt.extraSec) this.storyExtraSecNext += opt.extraSec;
            this.audio.playBonus();
            if (this.dom.storyNextCue) this.dom.storyNextCue.textContent = "點擊完成 ▾";
          });
          this.dom.storyChoiceBtns.appendChild(btn);
        }
        this.dom.storyChoices.classList.remove("hidden");
        if (this.dom.storyNextCue) this.dom.storyNextCue.textContent = "請選一項 ▾";
        return;
      }
      this.finishStory();
    } else {
      this.renderStoryLine();
    }
  }

  finishStory() {
    const cb = this.storyOnDone;
    this.activeStory = null;
    this.storyOnDone = null;
    this.audio.playSelect();
    if (cb) cb();
    else this.setScreenOverlay("title");
  }

  previewStory(level) {
    const story = getStoryForLevel(level);
    if (!story) return false;
    this.audio.initOrUnlock();
    const prev = this.state;
    this.playStory(story, () => this.setScreenOverlay(prev));
    return true;
  }

  dismissOnboarding() {
    this.dom.onboardTip.classList.add("hidden");
    this.savePref(STORAGE_KEYS.onboardingDone, "true");
    this.calculateAndApplyLayout();
  }

  renderLevelsGrid() {
    const mode = this.getEffectiveMode() === "daily" || this.getEffectiveMode() === "challenge"
      ? "timed"
      : this.getEffectiveMode();
    const chapter = CHAPTERS.find((c) => c.id === this.selectedChapterId) || CHAPTERS[0];

    this.dom.levelsTitle.textContent = `🗂 選擇關卡 (${this.prefs.bestLevel}/${MAX_LEVEL})`;
    this.dom.levelsChapterName.textContent = `${chapter.icon} 第 ${chapter.id} 章 · ${chapter.title}（📖 劇情關，重玩重置 3/3/2/2）`;

    // 5 大篇章分頁
    const tabFrag = document.createDocumentFragment();
    for (const ch of CHAPTERS) {
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = `chapter-tab ${ch.id === chapter.id ? "active" : ""}`;
      tb.textContent = `${ch.icon}\n${ch.range[0]}-${ch.range[1]}`;
      tb.addEventListener("click", () => {
        this.audio.playSelect();
        this.selectedChapterId = ch.id;
        this.renderLevelsGrid();
      });
      tabFrag.appendChild(tb);
    }
    this.dom.chapterTabs.innerHTML = "";
    this.dom.chapterTabs.appendChild(tabFrag);

    const frag = document.createDocumentFragment();
    for (let lv = chapter.range[0]; lv <= chapter.range[1]; lv++) {
      const cfg = getLevelConfig(lv, {}, mode);
      const unlocked = lv <= this.prefs.bestLevel;
      const earned = this.levelStars[String(lv)] || 0;
      const pairs = Math.floor((cfg.rows * cfg.cols - (cfg.stonePairs || 0) * 2) / 2);
      const th = getStarThresholds(cfg, mode);
      const hasStory = Boolean(getStoryForLevel(lv));
      const tag = cfg.isBossStage ? "👹" : cfg.isBonusStage ? "🎉" : "";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `level-tile-btn ${unlocked ? "" : "locked-lv"} ${cfg.isBossStage ? "boss-lv" : cfg.isBonusStage ? "bonus-lv" : ""} ${hasStory ? "story-lv" : ""}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span class="lv-card-num">${tag ? tag + " " : ""}LV ${lv}${hasStory ? '<span class="story-lv-badge">📖</span>' : ""}</span>
        <span class="lv-card-stars">${unlocked ? "⭐".repeat(earned) + "☆".repeat(3 - earned) : "🔒"}</span>
        <span class="lv-card-meta">${cfg.animalTypes}種 · ${th.threeLabel}</span>
      `;
      if (unlocked) {
        btn.addEventListener("click", () => {
          this.audio.playSelect();
          this.startAtLevel(lv, mode);
        });
      }
      frag.appendChild(btn);
    }

    this.dom.levelsGrid.innerHTML = "";
    this.dom.levelsGrid.appendChild(frag);
  }

  startAtLevel(lv, mode = "timed") {
    this.challengeInfo = null;
    this.prefs.gameMode = mode;
    this.savePref(STORAGE_KEYS.gameMode, mode);
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);

    this.level = lv;
    this.score = 0;
    this.perks = this.loadJson(STORAGE_KEYS.runPerks, {});
    this.feverCharge = 0;
    this.brokeRecordThisRun = false;
    this.currentRunSeed = Math.floor(Math.random() * 900000 + 100000);
    // 統一規則：選關重玩一律重置為初始道具庫存 3/3/2/2，並切換為該關專屬配樂（10 首輪播）
    this.powerups = { ...INITIAL_POWERUPS };
    const trackIdx = (lv - 1) % BGM_STYLES.length;
    this.prefs.bgmStyle = trackIdx;
    this.savePref(STORAGE_KEYS.bgmStyle, trackIdx);
    this.syncPrefsUI();
    this.setupLevel(this.level, true);
    this.audio.startBgm(trackIdx);
    this.showToast(`第 ${formatStageCode(lv)} 關開始！🎵 ${BGM_STYLES[trackIdx].name}`);
  }

  renderPlaceholderLevel() {
    this.level = 1;
    this.levelConfig = getLevelConfig(1, {}, "timed");
    this.applySeason(this.levelConfig.season);
    this.grid = generateBoard(this.levelConfig);
    this.calculateAndApplyLayout();
    this.renderFullBoard();
    this.updateHUD();
  }

  startNewGame(skipTutorialCheck = false) {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);

    // 首次遊玩闖關模式自動進入兩關互動教學（可隨時按「跳過 ⏭」）
    if (
      !skipTutorialCheck &&
      this.getEffectiveMode() === "timed" &&
      !this.challengeInfo &&
      localStorage.getItem(STORAGE_KEYS.tutorialDone) !== "true"
    ) {
      this.startTutorial(1);
      return;
    }

    // 闖關模式點擊「開始闖關冒險」先進入 100 關冒險大地圖並自動定位到下一關！
    if (
      !skipTutorialCheck &&
      this.getEffectiveMode() === "timed" &&
      !this.challengeInfo
    ) {
      this.openWorldMap("title");
      return;
    }

    this.exitTutorialMode();
    this.level = 1;
    this.score = 0;
    if (this.getEffectiveMode() === "daily" || this.getEffectiveMode() === "challenge") {
      this.perks = {};
    } else {
      this.perks = this.loadJson(STORAGE_KEYS.runPerks, {});
    }
    this.feverCharge = 0;
    this.brokeRecordThisRun = false;
    this.currentRunSeed = this.challengeInfo?.seed ?? Math.floor(Math.random() * 900000 + 100000);
    this.powerups = { ...INITIAL_POWERUPS };
    this.prefs.bgmStyle = 0;
    this.savePref(STORAGE_KEYS.bgmStyle, 0);
    this.syncPrefsUI();
    this.setupLevel(this.level, true);
    this.audio.startBgm(0);
  }

  advanceToNextLevel() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);

    this.level++;
    // 每一關自動切換一首不同背景音樂（10 首連續輪播）
    const nextIdx = (this.level - 1) % BGM_STYLES.length;
    const nextStyle = this.audio.setStyle(nextIdx);
    this.prefs.bgmStyle = nextStyle.id;
    this.savePref(STORAGE_KEYS.bgmStyle, nextStyle.id);
    this.syncPrefsUI();
    this.setupLevel(this.level, false);
  }

  pickLevelHero() {
    const present = new Set();
    const { rows, cols } = this.levelConfig;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r][c];
        if (t && !t.isObstacle && !t.isProp && t.type !== WILDCARD_TYPE) present.add(t.type);
      }
    }
    if (this.selectedHeroType && present.has(this.selectedHeroType)) {
      const picked = HERO_SKILLS.find((h) => h.type === this.selectedHeroType);
      if (picked) return picked;
    }
    const matching = HERO_SKILLS.filter((h) => present.has(h.type));
    if (matching.length === 0) return null;
    return matching[Math.floor(Math.random() * matching.length)];
  }

  setupLevel(levelNum, isFreshGame) {
    const mode = this.getEffectiveMode();
    const streakBonus =
      mode === "daily" || mode === "challenge" || mode === "zen"
        ? getStreakBonus(0)
        : getStreakBonus(this.winStreak);
    const mergedPerks = { ...this.perks };
    if (streakBonus.bonusWildcardPair > 0) {
      mergedPerks.extra_wildcard = (mergedPerks.extra_wildcard || 0) + streakBonus.bonusWildcardPair;
    }
    this.levelConfig = getLevelConfig(
      levelNum,
      mergedPerks,
      mode,
      this.challengeInfo?.seed ?? null
    );
    if (streakBonus.extraSec > 0 && mode !== "zen" && mode !== "move") {
      this.levelConfig.timeLimit += streakBonus.extraSec;
    }
    if (this.storyExtraSecNext > 0 && mode !== "zen" && mode !== "move") {
      this.levelConfig.timeLimit += this.storyExtraSecNext;
      this.storyExtraSecNext = 0;
    }
    if (streakBonus.bonusBombProp > 0) {
      this.levelConfig.bombPropCount = (this.levelConfig.bombPropCount || 0) + streakBonus.bonusBombProp;
    }
    this.levelConfig.streakScoreMult = streakBonus.scoreMult || 0;
    this.levelConfig.bubblePopBonus = (this.perks.bubble_pop || 0) * 2;
    this.activeGoal = getLevelGoal(levelNum, this.levelConfig, mode);
    this.levelConfig.goal = this.activeGoal;
    this.applySeason(this.levelConfig.season);
    this.dom.app.classList.toggle("golden-party", Boolean(this.levelConfig.isGoldenParty));

    this.revivedThisLevel = false;
    this.usedDockPropThisLevel = false;
    this.rushPairIds.clear();
    this.rushTimerMs = 0;
    this.rushLeftMs = 0;
    this.chainVisitedPropIds.clear();

    this.grid = generateBoard(this.levelConfig);
    this.goalProgress = 0;
    if (this.activeGoal.type === "rescue") {
      this.goalTotal = countLockedBubbles(this.grid);
      this.activeGoal.targetCount = this.goalTotal;
      this.activeGoal.label = `解救 ${this.goalTotal} 隻泡泡萌寵`;
    } else if (this.activeGoal.type === "collect" || this.activeGoal.type === "combo") {
      const available = countBoardType(this.grid, this.activeGoal.targetType);
      this.goalTotal = Math.max(2, Math.min(this.activeGoal.targetCount, available));
      this.activeGoal.targetCount = this.goalTotal;
      this.activeGoal.label =
        this.activeGoal.type === "combo"
          ? `限時收集 ${this.goalTotal} 隻${this.activeGoal.targetName}`
          : `收集 ${this.goalTotal} 隻${this.activeGoal.targetName}`;
    } else {
      this.goalTotal = 0;
    }
    this.activeHero = this.pickLevelHero();
    this.heroProgress = 0;

    // 貪吃魔王 Boss 初始化
    const totalPairs = Math.floor(countRemainingTiles(this.grid) / 2);
    this.bossMaxPairs = this.levelConfig.isBossStage ? totalPairs : 0;
    this.bossPairsLeft = this.bossMaxPairs;
    this.bossActionCounter = 0;
    this.bossMilestoneSpawned = new Set();
    this.comboPropsSpawned = 0;

    this.levelScore = 0;
    this.combo = 0;
    this.maxComboLevel = 1;
    this.lastMatchTime = 0;
    this.lastClearedAnimalType = null;
    this.lastActionTime = performance.now();
    this.armedStarPos = null;
    this.tutorialStage = 0;
    this.tutorialSteps = [];
    this.tutorialStepIdx = 0;
    this.selectedPos = null;
    this.armedStarPos = null;
    this.hintPairIds.clear();
    this.nudgePairIds.clear();
    this.removingIds.clear();
    this.isBusy = false;

    this.timeLimit = this.levelConfig.timeLimit;
    this.timeLeft = this.levelConfig.timeLimit;
    this.moveLimit =
      this.activeGoal?.type === "moves"
        ? this.activeGoal.moveLimit
        : this.levelConfig.moveLimit || totalPairs + 6;
    this.movesLeft = this.moveLimit;
    this.elapsedDailySec = 0;
    this.pendingFeverAutoBlast = false;
    this.autoFinishing = false;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.bombTickAccum = 0;
    this.pendingFeverAutoBlast = false;
    this.autoFinishing = false;
    this.urgentNotified = false;

    this.updateRecords();
    this.state = "playing";
    this.setScreenOverlay("playing");

    // 首次遊玩簡短引導
    const showOnboard = localStorage.getItem(STORAGE_KEYS.onboardingDone) !== "true";
    this.dom.onboardTip.classList.toggle("hidden", !showOnboard);

    this.calculateAndApplyLayout();
    this.renderFullBoard();
    this.updateHUD();
    this.updatePowerupUI();
    this.showGoalIntro(this.activeGoal);

    if (this.levelConfig.isChallenge) {
      this.showToast(`🏆 好友挑戰開始！道具已重置，超越 ${this.challengeInfo.target.toLocaleString()} 分！`);
    } else if (this.levelConfig.isDaily) {
      this.showToast(`📅 今日挑戰 ${this.levelConfig.dateKey}（道具重置為 3/3/2/2）`);
    } else if (this.levelConfig.isBossStage) {
      this.showToast(`⚠️ ${this.levelConfig.bossName} 現身！快消除餵飽牠！`);
    } else if (this.levelConfig.isBonusStage) {
      this.showToast("🎉 萌寵派對獎勵關！狂飆高分與星幣！");
    } else if (mode === "move" && isFreshGame) {
      this.showToast("👣 限步益智模式：配對或失誤都會消耗步數喔");
    } else if (!isFreshGame) {
      const grav = GRAVITY_LABELS[this.levelConfig.gravity] || "靜態";
      const heroNote = this.activeHero ? ` • 主角${this.activeHero.emoji}` : "";
      this.showToast(`第 ${levelNum} 關 · ${this.levelConfig.animalTypes}種萌寵 • ${grav}${heroNote}`);
    }
  }

  pauseGame() {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.audio.setUrgentTempo(false);
    this.syncPrefsUI();
    this.setScreenOverlay("paused");
  }

  resumeGame() {
    if (this.state !== "paused") return;
    this.audio.playSelect();
    this.state = "playing";
    this.lastFrameTs = performance.now();
    this.lastActionTime = performance.now();
    this.setScreenOverlay("playing");
  }

  // ==================== 雙關互動教學控制器 ====================

  isMovesGoal() {
    return this.getEffectiveMode() === "move" || this.activeGoal?.type === "moves";
  }

  isNoTimerActive() {
    return this.getEffectiveMode() === "zen" || this.isMovesGoal() || Boolean(this.levelConfig?.isTutorial);
  }

  showGoalIntro(goal) {
    if (!goal || !this.dom.goalIntroOverlay || this.levelConfig?.isTutorial) return;
    const isNewGoalType = Boolean(goal.introTip && !this.seenGoalTypes[goal.type]);
    this.dom.goalIntroBadge.textContent =
      this.levelConfig.isDaily
        ? "今日挑戰 目標"
        : this.levelConfig.isChallenge
          ? "好友挑戰 目標"
          : `第 ${formatStageCode(this.level)} 關 目標`;
    this.dom.goalIntroIcon.textContent = goal.icon || "🎯";
    this.dom.goalIntroTitle.textContent = goal.label || "全部消完";

    if (isNewGoalType) {
      this.dom.goalIntroTip.textContent = goal.introTip;
      this.dom.goalIntroTip.classList.remove("hidden");
      this.seenGoalTypes[goal.type] = true;
      this.saveJson(STORAGE_KEYS.seenGoalTypes, this.seenGoalTypes);
    } else {
      this.dom.goalIntroTip.classList.add("hidden");
    }

    this.goalIntroOpen = true;
    this.dom.goalIntroOverlay.classList.remove("hidden");
    if (!isNewGoalType) {
      this.scheduleTask(() => {
        if (this.goalIntroOpen) this.dismissGoalIntro();
      }, 2200);
    }
  }

  dismissGoalIntro() {
    if (!this.goalIntroOpen) return;
    this.goalIntroOpen = false;
    this.dom.goalIntroOverlay?.classList.add("hidden");
    this.lastActionTime = performance.now();
  }

  startTutorial(stage = 1) {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);
    this.audio.initOrUnlock();

    const data = stage === 2 ? buildTutorialLevel2() : buildTutorialLevel1();
    this.tutorialStage = stage;
    this.tutorialSteps = data.steps;
    this.tutorialStepIdx = 0;
    this.level = stage;
    this.levelConfig = data.config;
    this.grid = data.grid;
    this.score = 0;
    this.levelScore = 0;
    this.combo = 0;
    this.maxComboLevel = 1;
    this.lastMatchTime = 0;
    this.lastClearedAnimalType = null;
    this.selectedPos = null;
    this.armedStarPos = null;
    this.hintPairIds.clear();
    this.nudgePairIds.clear();
    this.removingIds.clear();
    this.isBusy = false;
    this.activeHero = null;
    this.bossMaxPairs = 0;
    this.bossPairsLeft = 0;
    this.timeLimit = 999;
    this.timeLeft = 999;
    this.movesLeft = 0;
    this.moveLimit = 0;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.feverCharge = 0;
    this.pendingFeverAutoBlast = false;
    this.autoFinishing = false;
    this.powerups = { ...INITIAL_POWERUPS };

    this.applySeason(this.levelConfig.season);
    this.state = "playing";
    this.setScreenOverlay("playing");
    this.dom.onboardTip.classList.add("hidden");
    this.dom.tutorialCoach?.classList.remove("hidden");
    this.calculateAndApplyLayout();
    this.renderFullBoard();
    this.updateHUD();
    this.updatePowerupUI();
    this.showGoalIntro(this.activeGoal);
    this.applyTutorialCoachUI();
    this.audio.startBgm(stage === 2 ? 1 : 0);
  }

  exitTutorialMode() {
    this.tutorialStage = 0;
    this.tutorialSteps = [];
    this.tutorialStepIdx = 0;
    this.goalIntroOpen = false;
    this.dom.goalIntroOverlay?.classList.add("hidden");
    this.dom.tutorialCoach?.classList.add("hidden");
    this.dom.boardGrid.classList.remove("tut-dim");
    document.querySelectorAll(".tut-focus").forEach((el) => el.classList.remove("tut-focus"));
  }

  skipTutorial() {
    this.audio.playSelect();
    this.savePref(STORAGE_KEYS.tutorialDone, "true");
    this.exitTutorialMode();
    this.challengeInfo = null;
    this.prefs.gameMode = "timed";
    this.savePref(STORAGE_KEYS.gameMode, "timed");
    this.syncPrefsUI();
    this.startAtLevel(1);
    this.showToast("已略過教學進入 1-1！（僅含🎁；💣⏳🔀 1-4 起、🌟 1-8 起登場）");
  }

  getCurrentTutorialStep() {
    if (!this.tutorialStage || this.tutorialStepIdx >= this.tutorialSteps.length) return null;
    return this.tutorialSteps[this.tutorialStepIdx];
  }

  findFirstPropPos(propType) {
    if (!this.grid || !this.levelConfig) return null;
    const { rows, cols } = this.levelConfig;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        if (this.grid[r]?.[c]?.type === propType) return { r, c };
      }
    }
    return null;
  }

  applyTutorialCoachUI() {
    this.dom.boardGrid.classList.remove("tut-dim");
    document.querySelectorAll(".tut-focus").forEach((el) => el.classList.remove("tut-focus"));
    const step = this.getCurrentTutorialStep();
    if (!step) {
      this.dom.tutorialCoach?.classList.add("hidden");
      return;
    }

    this.dom.tutorialCoach?.classList.remove("hidden");
    this.dom.tutAvatar.textContent = step.guideEmoji || "🐶";
    this.dom.tutName.textContent = step.guideName || "小隊長";
    this.dom.tutBadge.textContent = step.badge || "";

    if (step.kind === "match") {
      this.dom.tutText.textContent = step.text;
      this.dom.boardGrid.classList.add("tut-dim");
      for (const pos of step.targets || []) {
        this.getTileElementByPos(pos.r, pos.c)?.classList.add("tut-focus");
      }
    } else if (step.kind === "prop") {
      this.dom.tutText.textContent = step.text;
      const pos = this.findFirstPropPos(step.propType);
      if (pos) {
        this.dom.boardGrid.classList.add("tut-dim");
        this.getTileElementByPos(pos.r, pos.c)?.classList.add("tut-focus");
      }
    } else if (step.kind === "star") {
      if (this.armedStarPos) {
        this.dom.tutText.textContent = step.armedText || step.text;
        this.dom.boardGrid.classList.add("tut-dim");
        const targets = this.getStarTargetCoords(this.armedStarPos);
        if (targets.length > 0) {
          this.getTileElementByPos(targets[0].r, targets[0].c)?.classList.add("tut-focus");
        }
      } else {
        this.dom.tutText.textContent = step.text;
        const pos = this.findFirstPropPos(step.propType);
        if (pos) {
          this.dom.boardGrid.classList.add("tut-dim");
          this.getTileElementByPos(pos.r, pos.c)?.classList.add("tut-focus");
        }
      }
    } else if (step.kind === "dock") {
      this.dom.tutText.textContent = step.text;
      document.getElementById(step.dockId)?.classList.add("tut-focus");
    }
  }

  advanceTutorialStep() {
    if (!this.tutorialStage) return;
    this.tutorialStepIdx++;
    if (this.tutorialStepIdx < this.tutorialSteps.length) {
      this.applyTutorialCoachUI();
      this.isBusy = false;
      return;
    }

    if (this.tutorialStage === 1) {
      this.audio.playClear();
      this.effects.spawnConfettiBurst();
      this.showToast("🎉 恭喜學會基本連線！接著進入「道具實戰教學」！");
      this.scheduleTask(() => {
        if (this.tutorialStage === 1) this.startTutorial(2);
      }, 950);
    } else {
      this.audio.playClear();
      this.effects.spawnConfettiBurst();
      this.savePref(STORAGE_KEYS.tutorialDone, "true");
      this.showToast("🎓 教學完成！即將進入 1-1 暖身關！");
      this.scheduleTask(() => {
        this.exitTutorialMode();
        this.challengeInfo = null;
        this.prefs.gameMode = "timed";
        this.savePref(STORAGE_KEYS.gameMode, "timed");
        this.syncPrefsUI();
        this.startAtLevel(1);
        this.showToast("🎓 1-1 暖身關僅含🎁；💣⏳🔀 1-4 起、🌟 1-8 起登場！底部 4 道具全程常駐");
      }, 1150);
    }
  }

  returnToTitle() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.exitTutorialMode();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);
    this.audio.stopBgm();
    this.isBusy = false;
    this.pendingFeverAutoBlast = false;
    this.autoFinishing = false;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.state = "title";
    this.updateTitleStats();
    this.renderRanch();
    this.setScreenOverlay("title");
    this.updateStatusOverlays();
  }

  // ==================== 圖鑑冊 + 羈絆彩蛋 ====================

  openDex(fromState) {
    this.audio.initOrUnlock();
    this.audio.playSelect();
    this.dexReturnState = fromState;
    this.renderDexGrid();
    this.setScreenOverlay("dex");
  }

  closeDex() {
    this.audio.playSelect();
    this.setScreenOverlay(this.dexReturnState);
  }

  renderDexGrid() {
    const unlocked = this.getDexUnlockedCount();
    const bonds = this.getBondsFoundCount();
    this.dom.dexProgressText.textContent = `點擊聽叫聲！萌寵 ${unlocked}/${ANIMALS.length} · 羈絆 ${bonds}/${BOND_COMBOS.length}`;

    // 羈絆進度膠囊
    const bondFrag = document.createDocumentFragment();
    for (const b of BOND_COMBOS) {
      const found = Boolean(this.bondsFound[b.id]);
      const a1 = ANIMAL_MAP[b.from];
      const a2 = ANIMAL_MAP[b.to];
      const pill = document.createElement("span");
      pill.className = `bond-pill ${found ? "found" : ""}`;
      pill.textContent = found ? `${a1.emoji}${a2.emoji} ${b.title}` : `${a1.emoji}→${a2.emoji} ?`;
      bondFrag.appendChild(pill);
    }
    this.dom.dexBondsStrip.innerHTML = "";
    this.dom.dexBondsStrip.appendChild(bondFrag);

    // 5 大章節紀念明信片條
    if (this.dom.dexPostcardsStrip) {
      const worldProg = computeWorldProgress(this.levelStars, this.prefs.bestLevel, MAX_LEVEL);
      const pcFrag = document.createDocumentFragment();
      for (const pc of CHAPTER_POSTCARDS) {
        const unlockedPc = worldProg.highestCleared >= pc.reqLevel;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `postcard-chip ${unlockedPc ? "unlocked" : "locked"}`;
        if (unlockedPc) chip.style.background = pc.bg;
        chip.innerHTML = `<span>${unlockedPc ? pc.icon : "🔒"}</span><span>${unlockedPc ? pc.title : `通關 ${formatStageCode(pc.reqLevel)}`}</span>`;
        chip.addEventListener("click", () => {
          if (unlockedPc) {
            this.audio.playBonus();
            this.dom.dexSpotIcon.textContent = pc.icon;
            this.dom.dexSpotName.textContent = `📮 ${pc.title}`;
            this.dom.dexSpotStars.textContent = `第 ${pc.chapter} 章紀念`;
            this.dom.dexSpotBio.textContent = `「${pc.quote}」`;
          } else {
            this.audio.playFail();
            this.showToast(`通關 ${formatStageCode(pc.reqLevel)} 即可收藏「${pc.title}」明信片！`);
          }
        });
        pcFrag.appendChild(chip);
      }
      this.dom.dexPostcardsStrip.innerHTML = "";
      this.dom.dexPostcardsStrip.appendChild(pcFrag);
    }

    const frag = document.createDocumentFragment();
    for (const animal of ANIMALS) {
      const count = this.dexCounts[animal.type] || 0;
      const tier = this.getDexTier(count);
      const stars = tier === 3 ? "★★★" : tier === 2 ? "★★" : tier === 1 ? "★" : "・";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dex-item ${count > 0 ? `tier-${tier}` : "locked-dex"}`;
      btn.innerHTML = `
        <img src="${animal.img}" alt="${animal.name}" draggable="false" />
        <span class="dex-name">${animal.name}</span>
        <span class="dex-meta">${stars} ${count}</span>
      `;
      btn.addEventListener("click", () => {
        this.audio.initOrUnlock();
        this.audio.playAnimalVoice(animal.type);
        btn.classList.remove("pop");
        void btn.offsetWidth;
        btn.classList.add("pop");
        const nextTarget = tier === 0 ? 10 : tier === 1 ? 30 : tier === 2 ? 80 : null;
        const tierBonus = DEX_TIER_BONUSES[tier] || DEX_TIER_BONUSES[0];
        this.dom.dexSpotIcon.innerHTML = `<img src="${animal.img}" alt="${animal.name}" />`;
        this.dom.dexSpotName.textContent = `${animal.name} (${nextTarget ? `${count}/${nextTarget}` : `滿級 ${count}`})`;
        this.dom.dexSpotStars.textContent = `${tier > 0 ? "⭐".repeat(tier) : "🔒"} · ${tierBonus.label}`;
        this.dom.dexSpotBio.textContent = animal.bio;
      });
      frag.appendChild(btn);
    }
    this.dom.dexGrid.innerHTML = "";
    this.dom.dexGrid.appendChild(frag);
  }

  // ==================== 過關結算 ====================

  triggerLevelClear() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.isBusy = true;
    this.autoFinishing = false;
    this.state = "cleared";
    this.effects.setFeverActive(false);
    this.effects.spawnConfettiBurst();
    this.audio.setUrgentTempo(false);

    const mode = this.getEffectiveMode();
    const isDaily = mode === "daily";
    const isChallenge = mode === "challenge";
    const isBoss = Boolean(this.levelConfig.isBossStage);
    const isBonus = Boolean(this.levelConfig.isBonusStage);

    if (isBoss) {
      this.audio.playBossDefeat();
      const keys = ["hint", "shuffle", "wand", "freeze"];
      const names = { hint: "提示", shuffle: "洗牌", wand: "魔杖", freeze: "冰凍" };
      const got = [];
      for (let i = 0; i < 2; i++) {
        const k = keys[Math.floor(Math.random() * keys.length)];
        this.powerups[k]++;
        got.push(names[k]);
      }
      this.score += 500;
      this.showToast(`👑 魔王寶箱：獲得 ${got.join("＋")} 與 +500 分！`);
    } else {
      this.audio.playClear();
    }

    const extraBonus =
      this.isMovesGoal()
        ? Math.max(0, this.movesLeft) * 120
        : mode === "zen"
          ? 0
          : Math.max(0, Math.round(this.timeLeft) * SCORE_CONFIG.timeBonusPerSec);
    this.score += extraBonus;

    // 計算星等（依本關目標完成度/效率，確保彈窗與地圖星級完全一致）
    let stars = 1;
    const goalType = this.activeGoal?.type || "clear";
    if (this.isMovesGoal()) {
      stars = this.movesLeft >= 6 ? 3 : this.movesLeft >= 2 ? 2 : 1;
    } else if (mode === "zen") {
      stars = this.maxComboLevel >= 5 ? 3 : this.maxComboLevel >= 3 ? 2 : 1;
    } else {
      const ratio = this.timeLimit > 0 ? this.timeLeft / this.timeLimit : 0;
      const threeNeed = goalType === "collect" ? 0.45 : 0.4;
      stars = ratio >= threeNeed || this.maxComboLevel >= (goalType === "clear" || goalType === "combo" ? 5 : 4)
        ? 3
        : ratio >= 0.2
          ? 2
          : 1;
    }

    const coinsEarned = stars + (isBonus ? 3 : 0) + (isBoss ? 10 : 0);
    this.lastClearStars = stars;
    this.addStarCoins(coinsEarned);
    this.trackQuest("clear_1", 1);
    if (!isDaily && !isChallenge) {
      this.winStreak++;
      this.savePref(STORAGE_KEYS.winStreak, this.winStreak);
      this.bumpAchievementStat("bestStreak", this.winStreak, true);
    }
    this.bumpAchievementStat("clears", 1);
    this.bumpAchievementStat("maxCombo", this.maxComboLevel, true);
    if (!this.usedDockPropThisLevel && this.tutorialStage === 0) {
      this.bumpAchievementStat("noPropClears", 1);
    }

    let prevStars = 0;
    if (isDaily) {
      const clearSec = Math.max(1, Math.round(this.elapsedDailySec));
      const { dateKey } = getTodaySeedInfo();
      if (!this.dailyRecord[dateKey] || clearSec < this.dailyRecord[dateKey]) {
        this.dailyRecord[dateKey] = clearSec;
        this.saveJson(STORAGE_KEYS.dailyRecord, this.dailyRecord);
      }
    } else if (!isChallenge) {
      prevStars = this.levelStars[String(this.level)] || 0;
      if (stars > prevStars) {
        this.levelStars[String(this.level)] = stars;
        this.saveJson(STORAGE_KEYS.levelStars, this.levelStars);
      }
    }

    this.updateRecords();
    this.updateHUD();

    this.dom.clearStars.innerHTML = "";
    this.dom.clearHonorRibbon?.classList.add("hidden");
    const starSlots = [];
    for (let i = 0; i < 3; i++) {
      const slot = document.createElement("span");
      slot.className = `clear-star-slot ${i === 1 ? "center-star" : ""}`;
      slot.textContent = "☆";
      this.dom.clearStars.appendChild(slot);
      starSlots.push(slot);
    }
    this.dom.clearTitle.textContent = isChallenge
      ? this.score >= this.challengeInfo.target
        ? "挑戰成功！你贏囉 🏆"
        : "挑戰完成！差一點點"
      : isBoss
        ? "擊敗魔王！獲得寶箱 👑"
        : isBonus
          ? "派對獎勵關大豐收！"
          : isDaily
            ? "今日挑戰成功！"
            : "太棒啦！過關囉";
    this.dom.clearSubtitle.textContent = isChallenge
      ? `你的分數 ${this.score.toLocaleString()} / 目標 ${this.challengeInfo.target.toLocaleString()}`
      : isDaily
        ? `完成耗時 ${Math.round(this.elapsedDailySec)} 秒`
        : prevStars > stars
          ? `第 ${formatStageCode(this.level)} 關 完成（本次 ${stars}★ · 地圖最高 ${prevStars}★）`
          : `第 ${formatStageCode(this.level)} 關 完成`;
    this.dom.clearScore.textContent = this.levelScore.toLocaleString();
    this.dom.clearBonus.textContent =
      mode === "zen" ? "放空模式" : this.isMovesGoal() ? `剩${this.movesLeft}步 +${extraBonus}` : `+${extraBonus.toLocaleString()}`;
    this.dom.clearCombo.textContent = `x${this.maxComboLevel}`;
    this.dom.clearCoins.textContent = `+${coinsEarned}⭐`;

    const isFinalClear = !isDaily && !isChallenge && this.level >= MAX_LEVEL;
    const clearStory = !isDaily && !isChallenge ? getStoryForLevel(this.level) : null;

    if (isDaily || isChallenge || isFinalClear) {
      this.dom.blessingSection.classList.add("hidden");
      this.dom.btnNextLevel.classList.remove("hidden");
      this.dom.btnNextLevel.textContent = "返回首頁";
      this.dom.clearNextHint.textContent = isFinalClear
        ? "👑 恭喜你制霸全 100 關！把連結傳給朋友一起挑戰吧！"
        : isChallenge
          ? "也可以點「挑戰好友」回傳你的成績！"
          : "明天會有全新的每日挑戰棋盤喔！";
      if (isFinalClear) {
        this.dom.clearTitle.textContent = "🏆 全 100 關大通關！";
      }
    } else {
      const nextCfg = getLevelConfig(this.level + 1, this.perks, mode);
      const nextCode = formatStageCode(nextCfg.level);
      const nextDesc = nextCfg.isBossStage
        ? `下一關：${nextCode} ⚠️ ${nextCfg.bossName}！`
        : nextCfg.isBonusStage
          ? `下一關：${nextCode} 🎉 萌寵派對獎勵關！`
          : `下一關：${nextCode}（${nextCfg.season.icon} ${nextCfg.season.name} • ${GRAVITY_LABELS[nextCfg.gravity]}）${clearStory ? " · 選後看劇情📖" : ""}`;
      this.dom.clearNextHint.textContent = nextDesc;
      this.renderBlessingChoices();
      this.dom.blessingSection.classList.remove("hidden");
      this.dom.btnNextLevel.classList.add("hidden");
    }

    const launchClearCelebration = () => {
      this.setScreenOverlay("cleared");
      this.spawnClearConfetti();
      this.animateClearStars(starSlots, stars);
    };

    if (isFinalClear && clearStory) {
      this.playStory(clearStory, launchClearCelebration);
    } else {
      launchClearCelebration();
    }
  }

  /**
   * 過關畫面彩色紙花 & 閃耀星辰瀑布
   */
  spawnClearConfetti() {
    const layer = this.dom.clearConfettiLayer;
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#ff6fb5", "#fde047", "#38bdf8", "#6ee7b7", "#c494ff", "#fb923c", "#ffffff"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 34; i++) {
      const piece = document.createElement("span");
      const isStar = i % 5 === 0;
      piece.className = `clear-confetti-piece ${isStar ? "star-piece" : ""}`;
      piece.style.left = `${Math.random() * 98}%`;
      if (isStar) {
        piece.textContent = i % 10 === 0 ? "✨" : "⭐";
      } else {
        const w = 7 + Math.random() * 7;
        piece.style.width = `${w}px`;
        piece.style.height = `${w * (1.2 + Math.random() * 0.9)}px`;
        piece.style.background = colors[i % colors.length];
      }
      piece.style.setProperty("--cx", `${(Math.random() - 0.5) * 140}px`);
      piece.style.setProperty("--crot", `${(Math.random() < 0.5 ? 1 : -1) * (360 + Math.random() * 540)}deg`);
      piece.style.animationDuration = `${2.2 + Math.random() * 2.1}s`;
      piece.style.animationDelay = `${Math.random() * 1.1}s`;
      frag.appendChild(piece);
    }
    layer.appendChild(frag);
  }

  /**
   * 過關星星一顆一顆震撼登場＋金色光環爆發＋遞增榮耀音效！
   */
  animateClearStars(starSlots, earnedCount) {
    starSlots.forEach((slot, idx) => {
      const num = idx + 1;
      if (num <= earnedCount) {
        this.scheduleTask(() => {
          if (this.state !== "cleared") return;
          slot.textContent = "⭐";
          slot.classList.add("earned");

          // 金色光環衝擊波
          const ring = document.createElement("span");
          ring.className = "star-burst-ring";
          slot.appendChild(ring);
          setTimeout(() => ring.remove(), 600);

          // 6 顆放射狀閃亮星塵
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI * 2 * k) / 6;
            const spark = document.createElement("span");
            spark.className = "star-spark-dot";
            spark.style.setProperty("--sx", `${Math.round(Math.cos(ang) * 44)}px`);
            spark.style.setProperty("--sy", `${Math.round(Math.sin(ang) * 44)}px`);
            slot.appendChild(spark);
            setTimeout(() => spark.remove(), 620);
          }

          this.audio.playStarAward(num);
          this.vibrate(num === 3 ? [25, 25, 40] : 22);

          if (num === 3 && earnedCount === 3) {
            this.dom.clearHonorRibbon?.classList.remove("hidden");
            this.effects.spawnConfettiBurst();
          }
        }, 260 + idx * 380);
      } else {
        slot.classList.add("empty-dim");
      }
    });
  }

  renderBlessingChoices() {
    const pool = [...BLESSINGS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const frag = document.createDocumentFragment();
    for (const perk of pool.slice(0, 3)) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "blessing-card";
      card.innerHTML = `
        <span class="blessing-icon">${perk.icon}</span>
        <span class="blessing-text">
          <span class="blessing-name">${perk.name}</span>
          <span class="blessing-desc">${perk.desc}</span>
        </span>
      `;
      card.addEventListener("click", () => this.applyBlessingAndContinue(perk));
      frag.appendChild(card);
    }
    this.dom.blessingChoices.innerHTML = "";
    this.dom.blessingChoices.appendChild(frag);
  }

  applyBlessingAndContinue(perk) {
    this.audio.playBlessing();
    this.perks[perk.id] = (this.perks[perk.id] || 0) + 1;
    this.saveJson(STORAGE_KEYS.runPerks, this.perks);
    if (perk.id === "gift_powerup") {
      const keys = ["hint", "shuffle", "wand", "freeze"];
      const names = { hint: "提示", shuffle: "洗牌", wand: "魔杖", freeze: "冰凍" };
      const got = [];
      for (let i = 0; i < 2; i++) {
        const k = keys[Math.floor(Math.random() * keys.length)];
        this.powerups[k]++;
        got.push(names[k]);
      }
      this.updatePowerupUI();
      this.showToast(`🪄 魔法補給：獲得 ${got.join("＋")}！`);
    } else {
      this.showToast(`獲得祝福：${perk.icon} ${perk.name}！`);
    }

    // 每 4 關（4, 8, 12, ... 96）選完祝福後播放可愛萌寵對話過場劇情！
    const story = getStoryForLevel(this.level);
    if (story && this.level < MAX_LEVEL) {
      this.playStory(story, () => this.advanceToNextLevel());
    } else {
      this.advanceToNextLevel();
    }
  }

  triggerGameOver(reason = "time") {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);

    // 絕境救場續命：每局限 1 次（每日第 1 次免費，後續 3⭐）
    if (
      !this.revivedThisLevel &&
      this.tutorialStage === 0 &&
      this.dom.screenRevive
    ) {
      this.pendingReviveReason = reason;
      this.isBusy = true;
      this.state = "revive";
      const { dateKey } = getTodaySeedInfo();
      const freeReady = this.lastReviveDay !== dateKey;
      const isMoves = reason === "moves";
      if (this.dom.reviveTitle) {
        this.dom.reviveTitle.textContent = isMoves ? "差幾步就過關囉！" : "差幾秒就過關囉！";
      }
      if (this.dom.reviveDesc) {
        this.dom.reviveDesc.textContent = isMoves
          ? `立刻救場獲得 +${SCORE_CONFIG.reviveAddMoves} 步並破裂 1 顆泡泡！`
          : `立刻救場獲得 +${SCORE_CONFIG.reviveAddSec} 秒並破裂 1 顆泡泡！`;
      }
      if (this.dom.btnReviveGo) {
        this.dom.btnReviveGo.textContent = freeReady
          ? "💖 今日免費救場！"
          : `⭐ ${SCORE_CONFIG.reviveCostCoins} 救場（目前 ${this.starCoins}⭐）`;
      }
      this.setScreenOverlay("revive");
      return;
    }

    this.finalizeGameOver(reason);
  }

  handleReviveAccept() {
    const { dateKey } = getTodaySeedInfo();
    const freeReady = this.lastReviveDay !== dateKey;
    if (!freeReady && this.starCoins < SCORE_CONFIG.reviveCostCoins) {
      this.audio.playFail();
      this.showToast(`星幣不夠喔！需要 ${SCORE_CONFIG.reviveCostCoins} ⭐`);
      return;
    }
    if (freeReady) {
      this.lastReviveDay = dateKey;
      this.savePref(STORAGE_KEYS.lastReviveDay, dateKey);
    } else {
      this.addStarCoins(-SCORE_CONFIG.reviveCostCoins);
    }
    this.revivedThisLevel = true;
    const reason = this.pendingReviveReason || "time";
    this.pendingReviveReason = null;

    if (reason === "moves") {
      this.movesLeft += SCORE_CONFIG.reviveAddMoves;
      this.moveLimit = Math.max(this.moveLimit, this.movesLeft);
    } else {
      this.timeLeft += SCORE_CONFIG.reviveAddSec;
      this.timeLimit = Math.max(this.timeLimit, this.timeLeft);
    }
    // 救場附贈：自動破裂 1 顆泡泡或震裂 1 層餅乾
    const { rows, cols } = this.levelConfig;
    let cracked = false;
    for (let r = 1; r <= rows && !cracked; r++) {
      for (let c = 1; c <= cols && !cracked; c++) {
        const t = this.grid[r]?.[c];
        if (t && (t.locked || t.cookieHp > 0)) {
          const px = this.getCellCenterPx(r, c);
          if (t.locked) { t.locked = false; this.effects.spawnBubblePop(px.x, px.y); }
          else { t.cookieHp = Math.max(0, t.cookieHp - 1); this.effects.spawnCookieCrack(px.x, px.y, t.cookieHp === 0); }
          cracked = true;
        }
      }
    }
    this.audio.playBonus();
    this.isBusy = false;
    this.state = "playing";
    this.setScreenOverlay("playing");
    this.renderFullBoard();
    this.updateHUD();
    this.showToast(reason === "moves" ? `💖 救場成功！+${SCORE_CONFIG.reviveAddMoves} 步！` : `💖 救場成功！+${SCORE_CONFIG.reviveAddSec} 秒！`);
  }

  handleReviveSkip() {
    const reason = this.pendingReviveReason || "time";
    this.pendingReviveReason = null;
    this.finalizeGameOver(reason);
  }

  finalizeGameOver(reason = "time") {
    this.isBusy = true;
    this.autoFinishing = false;
    this.state = "gameover";
    this.winStreak = 0;
    this.savePref(STORAGE_KEYS.winStreak, 0);
    this.audio.playGameOver();

    this.updateRecords();
    this.dom.overTitle.textContent = reason === "moves" ? "步數用完囉！" : "時間到囉！";
    this.dom.gameoverSubtitle.textContent =
      reason === "moves" ? "下次試著減少失誤並善用主角技！" : "下次一定可以更高分";
    this.dom.overScore.textContent = this.score.toLocaleString();
    this.dom.overLevel.textContent = String(this.level);
    this.dom.overBestScore.textContent = this.prefs.bestScore.toLocaleString();
    this.dom.overBestLevel.textContent = String(this.prefs.bestLevel);
    this.dom.newRecordRibbon.classList.toggle("hidden", !this.brokeRecordThisRun);

    this.setScreenOverlay("gameover");
  }

  // ==================== 主迴圈（時間 / Fever / 冰凍 / 鬧鐘炸彈 / 閒置提示） ====================

  startMainLoop() {
    this.lastFrameTs = performance.now();
    const step = (now) => {
      const dtMs = Math.min(100, Math.max(0, now - this.lastFrameTs));
      this.lastFrameTs = now;

      if (this.state === "playing" && !this.goalIntroOpen) {
        let dirtyHud = false;
        const mode = this.getEffectiveMode();

        if (this.feverLeftMs > 0) {
          this.feverLeftMs = Math.max(0, this.feverLeftMs - dtMs);
          dirtyHud = true;
        }

        if (this.freezeLeftMs > 0) {
          this.freezeLeftMs = Math.max(0, this.freezeLeftMs - dtMs);
          dirtyHud = true;
        } else if (!this.isNoTimerActive()) {
          this.timeLeft = Math.max(0, this.timeLeft - dtMs / 1000);
          if (this.levelConfig.isDaily) this.elapsedDailySec += dtMs / 1000;
          dirtyHud = true;

          // 鬧鐘炸彈倒數（每秒更新一次）
          this.bombTickAccum += dtMs;
          if (this.bombTickAccum >= 1000) {
            this.bombTickAccum -= 1000;
            this.tickBombs();
          }

          if (this.timeLeft <= 0 && !this.isBusy) {
            this.triggerGameOver("time");
          }
        }

        const comboWindow =
          SCORE_CONFIG.comboWindowMs + (this.perks.combo_window || 0) * 1500;
        if (this.combo > 0) {
          const elapsed = now - this.lastMatchTime;
          if (elapsed > comboWindow) {
            this.combo = 0;
            this.dom.comboBadge.classList.add("hidden");
          } else if (this.dom.comboFuseFill) {
            const pct = Math.max(0, Math.min(100, (1 - elapsed / comboWindow) * 100));
            this.dom.comboFuseFill.style.width = `${pct.toFixed(1)}%`;
            this.dom.comboFuseFill.classList.toggle("low", pct <= 30);
          }
        }

        // 黃金閃光雙倍配對（每 15 秒隨機亮起 1 對 6.5 秒）
        if (this.tutorialStage === 0 && !this.isBusy && this.grid) {
          if (this.rushLeftMs > 0) {
            this.rushLeftMs = Math.max(0, this.rushLeftMs - dtMs);
            if (this.rushLeftMs === 0) this.clearRushPairUI();
          } else {
            this.rushTimerMs += dtMs;
            if (this.rushTimerMs >= (SCORE_CONFIG.rushIntervalMs || 15000)) {
              this.rushTimerMs = 0;
              const pair = findValidPair(this.grid, this.levelConfig.portalRow || 0);
              if (pair) {
                const ta = this.grid[pair.a.r]?.[pair.a.c];
                const tb = this.grid[pair.b.r]?.[pair.b.c];
                if (ta && tb) {
                  this.rushPairIds = new Set([ta.id, tb.id]);
                  this.rushLeftMs = SCORE_CONFIG.rushDurationMs || 6500;
                  this.getTileElementByPos(pair.a.r, pair.a.c)?.classList.add("is-rush-pair");
                  this.getTileElementByPos(pair.b.r, pair.b.c)?.classList.add("is-rush-pair");
                  this.effects.spawnRushHalo(
                    this.getCellCenterPx(pair.a.r, pair.a.c),
                    this.getCellCenterPx(pair.b.r, pair.b.c)
                  );
                  this.showToast("⚡ 黃金閃光配對！快消除拿 ×2 分 +2 秒！");
                }
              }
            }
          }
        }

        if (
          !this.isBusy &&
          this.hintPairIds.size === 0 &&
          this.nudgePairIds.size === 0 &&
          now - this.lastActionTime >= SCORE_CONFIG.idleHintMs
        ) {
          this.triggerIdleNudge();
        }

        if (dirtyHud) this.updateTimerAndChips();
      }

      this.loopRafId = requestAnimationFrame(step);
    };
    this.loopRafId = requestAnimationFrame(step);
  }

  tickBombs() {
    if (!this.grid) return;
    let exploded = false;
    const { rows, cols } = this.levelConfig;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r][c];
        if (!t || !t.bombSec || t.bombSec <= 0) continue;
        t.bombSec--;
        const badge = this.dom.boardGrid.querySelector(`.tile[data-id="${t.id}"] .bomb-badge`);
        if (t.bombSec <= 0) {
          t.bombSec = 0;
          badge?.remove();
          exploded = true;
        } else if (badge) {
          badge.textContent = `⏰${t.bombSec}`;
        }
      }
    }
    if (exploded) {
      this.audio.playBombExplode();
      this.vibrate(40);
      this.timeLeft = Math.max(1, this.timeLeft - SCORE_CONFIG.bombPenaltySec);
      this.showToast(`鬧鐘響啦！-${SCORE_CONFIG.bombPenaltySec} 秒 ⏰`);
    }
  }

  triggerIdleNudge() {
    const pair = findValidPair(this.grid, this.levelConfig.portalRow || 0);
    if (!pair) return;
    const tA = this.grid[pair.a.r]?.[pair.a.c];
    const tB = this.grid[pair.b.r]?.[pair.b.c];
    if (tA) this.nudgePairIds.add(tA.id);
    if (tB) this.nudgePairIds.add(tB.id);
    this.getTileElementByPos(pair.a.r, pair.a.c)?.classList.add("nudge");
    this.getTileElementByPos(pair.b.r, pair.b.c)?.classList.add("nudge");
  }

  clearNudgeUI() {
    this.nudgePairIds.clear();
    this.dom.boardGrid.querySelectorAll(".tile.nudge").forEach((el) => el.classList.remove("nudge"));
  }

  // ==================== 版面幾何計算 ====================

  calculateAndApplyLayout() {
    if (!this.levelConfig) return;
    const { cols, rows, isBossStage, portalRow } = this.levelConfig;
    const rect = this.dom.playfieldWrap.getBoundingClientRect();
    const bossReserve = isBossStage && this.state === "playing" ? 48 : 0;
    const onboardReserve =
      this.state === "playing" && !this.dom.onboardTip.classList.contains("hidden") ? 42 : 0;
    const availW = Math.max(220, rect.width - 12);
    const availH = Math.max(190, rect.height - 8 - bossReserve - onboardReserve);

    const gap = cols >= 7 ? 4 : 5;
    const padX = Math.max(12, Math.round(availW * 0.036));
    const padY = Math.max(10, Math.round(availH * 0.025));

    const maxTileW = (availW - padX * 2 - gap * (cols - 1)) / cols;
    const maxTileH = (availH - padY * 2 - gap * (rows - 1)) / rows;
    const tileSize = Math.max(28, Math.floor(Math.min(maxTileW, maxTileH, 60)));

    const gridW = tileSize * cols + gap * (cols - 1);
    const gridH = tileSize * rows + gap * (rows - 1);
    const stageW = gridW + padX * 2;
    const stageH = gridH + padY * 2;

    this.layout = { tileSize, gap, padX, padY, stageW, stageH };

    this.dom.boardStage.style.width = `${stageW}px`;
    this.dom.boardStage.style.height = `${stageH}px`;
    this.dom.boardStage.style.padding = `${padY}px ${padX}px`;

    this.dom.boardGrid.style.width = `${gridW}px`;
    this.dom.boardGrid.style.height = `${gridH}px`;
    this.dom.boardGrid.style.gridTemplateColumns = `repeat(${cols}, ${tileSize}px)`;
    this.dom.boardGrid.style.gridTemplateRows = `repeat(${rows}, ${tileSize}px)`;
    this.dom.boardGrid.style.gap = `${gap}px`;

    const radius = Math.max(8, Math.round(tileSize * 0.24));
    const emojiSize = Math.max(18, Math.round(tileSize * 0.58));
    this.dom.boardGrid.style.setProperty("--tile-radius", `${radius}px`);
    this.dom.boardGrid.style.setProperty("--tile-emoji-size", `${emojiSize}px`);

    // 雙洞傳送門位置精準對齊 portalRow
    const hasPortal = portalRow > 0 && portalRow <= rows;
    this.dom.portalLeft.classList.toggle("hidden", !hasPortal);
    this.dom.portalRight.classList.toggle("hidden", !hasPortal);
    if (hasPortal) {
      const portalY = this.getCellCenterPx(portalRow, 0).y;
      this.dom.portalLeft.style.top = `${portalY}px`;
      this.dom.portalRight.style.top = `${portalY}px`;
    }

    this.effects.resize(stageW, stageH);
  }

  getCellCenterPx(paddedR, paddedC) {
    const { tileSize, gap, padX, padY } = this.layout;
    const pitch = tileSize + gap;
    const { rows, cols } = this.levelConfig;

    let x;
    if (paddedC === 0) x = padX * 0.45;
    else if (paddedC === cols + 1) x = this.layout.stageW - padX * 0.45;
    else x = padX + (paddedC - 1) * pitch + tileSize / 2;

    let y;
    if (paddedR === 0) y = padY * 0.45;
    else if (paddedR === rows + 1) y = this.layout.stageH - padY * 0.45;
    else y = padY + (paddedR - 1) * pitch + tileSize / 2;

    return { x, y };
  }

  convertPathToPixelPoints(path) {
    if (!path || path.length === 0) return [];
    const pts = [];
    for (let i = 0; i < path.length; i++) {
      const p = this.getCellCenterPx(path[i].r, path[i].c);
      const isJump =
        i > 0 &&
        (Math.abs(path[i].c - path[i - 1].c) > 1 ||
          Math.abs(path[i].r - path[i - 1].r) > 1);
      pts.push({ x: p.x, y: p.y, isPortalJump: isJump });
    }
    return pts;
  }

  // ==================== 棋盤渲染 ====================

  renderFullBoard(movedIds = new Set()) {
    const { rows, cols } = this.levelConfig;
    const flipMoves = movedIds?.flipMoves instanceof Map ? movedIds.flipMoves : null;
    const stepPx = (this.layout.tileSize || 48) + (this.layout.gap || 5);
    const flipEls = [];
    const frag = document.createDocumentFragment();
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const slot = document.createElement("div");
        slot.className = "tile-slot";
        slot.dataset.r = String(r);
        slot.dataset.c = String(c);
        const tile = this.grid[r][c];
        if (tile) {
          const mv = flipMoves?.get(tile.id);
          const tileEl = this.createTileElement(tile, r, c, movedIds.has(tile.id) && !mv);
          if (mv && (mv.fromR !== mv.toR || mv.fromC !== mv.toC)) {
            const dx = (mv.fromC - mv.toC) * stepPx;
            const dy = (mv.fromR - mv.toR) * stepPx;
            tileEl.style.transition = "none";
            tileEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
            flipEls.push(tileEl);
          }
          slot.appendChild(tileEl);
        }
        frag.appendChild(slot);
      }
    }
    this.dom.boardGrid.innerHTML = "";
    this.dom.boardGrid.appendChild(frag);
    if (flipEls.length > 0 && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          for (const el of flipEls) {
            el.style.transition = "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)";
            el.style.transform = "";
          }
        });
      });
    }
  }

  createTileElement(tile, r, c, isSettling = false) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "tile";
    el.dataset.id = String(tile.id);
    el.dataset.type = tile.type;
    el.dataset.r = String(r);
    el.dataset.c = String(c);

    if (tile.isObstacle) {
      el.classList.add("obstacle");
      el.setAttribute("aria-label", "石頭路障");
      el.innerHTML = `<span class="obstacle-glyph">🪨</span>`;
      return el;
    }

    if (tile.isProp) {
      const isBomb = tile.type === BOMB_TILE_TYPE;
      const isStar = tile.type === STAR_TILE_TYPE;
      const isHourglass = tile.type === HOURGLASS_TILE_TYPE;
      const isShuffle = tile.type === SHUFFLE_TILE_TYPE;
      const meta = ANIMAL_MAP[tile.type] || { name: "道具", emoji: "✨", bg: "" };
      const propClass = isBomb
        ? "prop-bomb"
        : isStar
          ? "prop-star"
          : isHourglass
            ? "prop-hourglass"
            : "prop-shuffle";
      const labelText = isBomb
        ? "小炸彈（炸掉周圍 8 格萌寵）"
        : isStar
          ? "許願流星（全盤消除相鄰選中的萌寵）"
          : isHourglass
            ? "魔法沙漏（增加 8 秒時間）"
            : "旋風洗牌（重新洗牌整個盤面）";
      el.classList.add(propClass);
      el.setAttribute("aria-label", labelText);
      if (this.armedStarPos && this.armedStarPos.r === r && this.armedStarPos.c === c) {
        el.classList.add("star-armed");
      }
      if (this.removingIds.has(tile.id)) el.classList.add("removing");
      if (isSettling) el.classList.add("settling");

      const art = document.createElement("span");
      art.className = "tile-art fallback";
      art.style.background = meta.bg;
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "tile-emoji";
      emojiSpan.textContent = meta.emoji;
      art.appendChild(emojiSpan);
      el.appendChild(art);

      const badge = document.createElement("span");
      const badgeClass = isBomb
        ? "prop-bomb-badge"
        : isStar
          ? "prop-star-badge"
          : isHourglass
            ? "prop-hourglass-badge"
            : "prop-shuffle-badge";
      badge.className = `tile-corner-badge ${badgeClass}`;
      badge.textContent = isBomb ? "💥" : isStar ? "全消" : isHourglass ? "+8s" : isShuffle ? "洗牌" : "✨";
      el.appendChild(badge);
      return el;
    }

    if (tile.hidden) {
      el.classList.add("mystery");
      el.setAttribute("aria-label", "神秘問號牌");
      el.innerHTML = `<span class="mystery-face">?</span>`;
      if (isSettling) el.classList.add("settling");
      return el;
    }

    const meta = ANIMAL_MAP[tile.type] || ANIMAL_MAP[WILDCARD_TYPE];
    el.setAttribute("aria-label", meta.name);

    if (tile.type === WILDCARD_TYPE) el.classList.add("special-wildcard");
    else if (tile.special === "bonus") el.classList.add("special-bonus");
    else if (tile.special === "fever") el.classList.add("special-fever");

    if (
      (this.activeGoal?.type === "collect" || this.activeGoal?.type === "combo") &&
      tile.type === this.activeGoal.targetType
    ) {
      el.classList.add("is-goal-target");
    }

    if (tile.locked || tile.cookieHp > 0) el.classList.add("locked");
    else if (tile.type !== WILDCARD_TYPE) {
      // 為每隻萌寵賦予專屬生動微表情個性（眨眼偷看、微笑彈跳、害羞搖頭、呆萌小生氣、歪頭好奇、打瞌睡）
      const exprPool = ["expr-happy", "expr-peek", "expr-curious", "expr-shy", "expr-grumpy", "expr-sleepy"];
      const exprCls = exprPool[tile.id % exprPool.length];
      el.classList.add("expr-live", exprCls);
      const dur = 5.4 + ((tile.id * 13) % 38) * 0.1; // 5.4s ~ 9.1s 錯開節奏
      const delay = -(((tile.id * 7) % 50) * 0.17);
      el.style.setProperty("--expr-dur", `${dur.toFixed(2)}s`);
      el.style.setProperty("--expr-delay", `${delay.toFixed(2)}s`);
    }
    if (this.selectedPos && this.selectedPos.r === r && this.selectedPos.c === c) el.classList.add("selected");
    if (this.armedStarPos && this.isStarTargetCoord(this.armedStarPos, r, c)) el.classList.add("star-target");
    if (this.hintPairIds.has(tile.id)) el.classList.add("hint");
    if (this.nudgePairIds.has(tile.id)) el.classList.add("nudge");
    if (tile.goldenCoin) el.classList.add("is-golden-coin");
    if (this.rushPairIds?.has(tile.id)) el.classList.add("is-rush-pair");
    if (this.removingIds.has(tile.id)) el.classList.add("removing");
    if (isSettling) el.classList.add("settling");

    const art = document.createElement("span");
    art.className = "tile-art fallback";
    art.style.background = meta.bg;

    const emojiSpan = document.createElement("span");
    emojiSpan.className = "tile-emoji";
    emojiSpan.textContent = meta.emoji;
    art.appendChild(emojiSpan);

    if (meta.img) {
      const status = this.imageStatus.get(tile.type) || "unknown";
      if (status === "loaded") {
        const img = document.createElement("img");
        img.className = "tile-img";
        img.alt = meta.name;
        img.draggable = false;
        img.decoding = "async";
        img.src = meta.img;
        emojiSpan.style.display = "none";
        art.classList.remove("fallback");
        art.appendChild(img);
      } else if (status === "unknown") {
        this.probeAnimalImage(tile.type, meta);
      }
    }

    el.appendChild(art);

    if (tile.special === "bonus") {
      const badge = document.createElement("span");
      badge.className = "tile-corner-badge";
      badge.textContent = "🎁";
      el.appendChild(badge);
    } else if (tile.special === "fever") {
      const badge = document.createElement("span");
      badge.className = "tile-corner-badge fever-badge";
      badge.textContent = "×2";
      el.appendChild(badge);
    }

    if (tile.bombSec > 0) {
      const bomb = document.createElement("span");
      bomb.className = "bomb-badge";
      bomb.textContent = `⏰${tile.bombSec}`;
      el.appendChild(bomb);
    }

    if (tile.locked) {
      const bubble = document.createElement("span");
      bubble.className = "bubble-shell";
      el.appendChild(bubble);
    } else if (tile.cookieHp > 0) {
      const cookie = document.createElement("span");
      cookie.className = `cookie-shell ${tile.cookieHp === 1 ? "cracked" : ""}`;
      cookie.innerHTML = `🍪<span class="cookie-hp">${tile.cookieHp}</span>`;
      el.appendChild(cookie);
    }

    return el;
  }

  probeAnimalImage(type, meta) {
    if (!meta?.img || this.imageStatus.get(type)) return;
    this.imageStatus.set(type, "loading");
    const loader = new Image();
    loader.decoding = "async";
    loader.onload = () => {
      this.imageStatus.set(type, "loaded");
      this.dom.boardGrid
        .querySelectorAll(`.tile[data-type="${type}"] .tile-art`)
        .forEach((artEl) => {
          if (artEl.querySelector(".tile-img")) return;
          const emojiEl = artEl.querySelector(".tile-emoji");
          if (emojiEl) emojiEl.style.display = "none";
          const img = document.createElement("img");
          img.className = "tile-img";
          img.alt = meta.name;
          img.draggable = false;
          img.decoding = "async";
          img.src = meta.img;
          artEl.classList.remove("fallback");
          artEl.appendChild(img);
        });
    };
    loader.onerror = () => this.imageStatus.set(type, "missing");
    loader.src = meta.img;
  }

  getTileElementByPos(r, c) {
    return this.dom.boardGrid.querySelector(`.tile[data-r="${r}"][data-c="${c}"]`);
  }

  clearSelectionUI() {
    this.dom.boardGrid.querySelectorAll(".tile.selected").forEach((el) => el.classList.remove("selected"));
  }

  getStarTargetCoords(starPos) {
    if (!starPos || !this.grid) return [];
    const adj = getAdjacentCoords8(this.grid, starPos.r, starPos.c).filter(({ r, c }) => {
      const t = this.grid[r]?.[c];
      return t && !t.isObstacle && !t.isProp && !this.removingIds.has(t.id);
    });
    if (adj.length > 0) return adj;
    // 若星星孤立無相鄰萌寵，退回全場任選一隻動物避免道具卡死
    const { rows, cols } = this.levelConfig;
    const all = [];
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r]?.[c];
        if (t && !t.isObstacle && !t.isProp && !this.removingIds.has(t.id)) all.push({ r, c });
      }
    }
    return all;
  }

  isStarTargetCoord(starPos, r, c) {
    return this.getStarTargetCoords(starPos).some((p) => p.r === r && p.c === c);
  }

  clearStarArmedUI() {
    this.armedStarPos = null;
    this.dom.boardGrid
      .querySelectorAll(".tile.star-armed, .tile.star-target")
      .forEach((el) => el.classList.remove("star-armed", "star-target"));
  }

  applyStarArmedUI(starPos) {
    this.dom.boardGrid
      .querySelectorAll(".tile.star-armed, .tile.star-target")
      .forEach((el) => el.classList.remove("star-armed", "star-target"));
    this.getTileElementByPos(starPos.r, starPos.c)?.classList.add("star-armed");
    for (const pos of this.getStarTargetCoords(starPos)) {
      this.getTileElementByPos(pos.r, pos.c)?.classList.add("star-target");
    }
  }

  clearHintUI() {
    this.hintPairIds.clear();
    this.dom.boardGrid.querySelectorAll(".tile.hint").forEach((el) => el.classList.remove("hint"));
  }

  triggerBoardPunch(strong = false) {
    const cls = strong ? "punch" : "punch-soft";
    this.dom.boardStage.classList.remove("punch", "punch-soft");
    void this.dom.boardStage.offsetWidth;
    this.dom.boardStage.classList.add(cls);
    setTimeout(() => this.dom.boardStage.classList.remove(cls), strong ? 280 : 200);
  }

  triggerWrongShake(el) {
    if (!el) return;
    el.classList.remove("wrong");
    void el.offsetWidth;
    el.classList.add("wrong");
    setTimeout(() => el.classList.remove("wrong"), 320);
  }

  // ==================== 互動與消除流程 ====================

  handleTileTap(r, c) {
    if (this.state !== "playing" || this.isBusy) return;
    const tile = this.grid[r]?.[c];
    if (!tile || tile.isObstacle || this.removingIds.has(tile.id)) return;

    this.lastActionTime = performance.now();
    this.clearNudgeUI();

    // 教學關卡導引保護：引導玩家點擊目前高亮目標
    const tutStep = this.getCurrentTutorialStep();
    if (tutStep) {
      if (tutStep.kind === "dock") {
        this.audio.playSelect();
        this.showToast("👆 先點選底部發光的【🪄 魔杖】按鈕喔！");
        return;
      }
      if (tutStep.kind === "match") {
        const ok = (tutStep.targets || []).some((p) => p.r === r && p.c === c);
        if (!ok) {
          this.audio.playFail();
          this.triggerWrongShake(this.getTileElementByPos(r, c));
          this.showToast("👆 請點選發光手指指示的兩張萌寵喔！");
          return;
        }
      } else if (tutStep.kind === "prop") {
        const t = this.grid[r]?.[c];
        if (!t || t.type !== tutStep.propType) {
          this.audio.playFail();
          this.triggerWrongShake(this.getTileElementByPos(r, c));
          this.showToast("👆 先點選發光手指指示的道具來體驗看看！");
          return;
        }
      } else if (tutStep.kind === "star") {
        const t = this.grid[r]?.[c];
        if (!this.armedStarPos && (!t || t.type !== tutStep.propType)) {
          this.audio.playFail();
          this.triggerWrongShake(this.getTileElementByPos(r, c));
          this.showToast("👆 先點選發光的【🌟 許願流星】啟動它！");
          return;
        }
      }
    }

    // 若已點選「許願流星 🌟」，等待玩家選擇相鄰動物牌
    if (this.armedStarPos) {
      const sPos = this.armedStarPos;
      if (sPos.r === r && sPos.c === c) {
        this.clearStarArmedUI();
        this.audio.playSelect();
        return;
      }
      if (tile.isProp) {
        this.clearStarArmedUI();
        if (tile.type === BOMB_TILE_TYPE) {
          this.activateBombProp({ r, c });
        } else if (tile.type === HOURGLASS_TILE_TYPE) {
          this.activateHourglassProp({ r, c });
        } else if (tile.type === SHUFFLE_TILE_TYPE) {
          this.activateShuffleProp({ r, c });
        } else {
          this.armedStarPos = { r, c };
          this.applyStarArmedUI({ r, c });
          this.audio.playStarArm();
        }
        return;
      }
      if (this.isStarTargetCoord(sPos, r, c)) {
        this.activateStarProp(sPos, { r, c });
        return;
      }
      this.audio.playFail();
      this.triggerWrongShake(this.getTileElementByPos(r, c));
      this.showToast("🌟 請點選星星旁邊發光的相鄰萌寵喔！（再點星星可取消）");
      return;
    }

    // 點擊場上主動道具：小炸彈 💣 / 許願流星 🌟 / 魔法沙漏 ⏳ / 旋風洗牌 🔀
    if (tile.isProp) {
      this.selectedPos = null;
      this.clearSelectionUI();
      if (tile.type === BOMB_TILE_TYPE) {
        this.activateBombProp({ r, c });
      } else if (tile.type === HOURGLASS_TILE_TYPE) {
        this.activateHourglassProp({ r, c });
      } else if (tile.type === SHUFFLE_TILE_TYPE) {
        this.activateShuffleProp({ r, c });
      } else if (tile.type === STAR_TILE_TYPE) {
        const targets = this.getStarTargetCoords({ r, c });
        if (targets.length === 0) {
          this.audio.playFail();
          this.showToast("場上沒有可消除的萌寵囉");
          return;
        }
        this.armedStarPos = { r, c };
        this.applyStarArmedUI({ r, c });
        this.audio.playStarArm();
        const adjDirect = getAdjacentCoords8(this.grid, r, c).some(({ r: ar, c: ac }) => {
          const at = this.grid[ar]?.[ac];
          return at && !at.isObstacle && !at.isProp;
        });
        this.showToast(
          adjDirect
            ? "🌟 點選星星旁邊一隻萌寵，全盤消除該動物！"
            : "🌟 星星旁沒有萌寵，改選場上任一隻萌寵吧！"
        );
        if (this.tutorialStage) this.applyTutorialCoachUI();
      }
      return;
    }

    if (tile.hidden) {
      tile.hidden = false;
      this.audio.playFlip();
      const slot = this.dom.boardGrid.querySelector(`.tile-slot[data-r="${r}"][data-c="${c}"]`);
      if (slot) {
        const newEl = this.createTileElement(tile, r, c, false);
        newEl.classList.add("revealed");
        slot.innerHTML = "";
        slot.appendChild(newEl);
      }
      return;
    }

    if (tile.cookieHp > 0) {
      this.audio.playFail();
      this.triggerWrongShake(this.getTileElementByPos(r, c));
      this.showToast(`餅乾脆牆剩 ${tile.cookieHp} 層！消除相鄰萌寵敲裂 🍪`);
      return;
    }

    if (tile.locked) {
      this.audio.playFail();
      this.triggerWrongShake(this.getTileElementByPos(r, c));
      this.showToast("泡泡封鎖中！消除相鄰萌寵即可解鎖 🫧");
      return;
    }

    if (!this.selectedPos) {
      this.selectedPos = { r, c };
      this.audio.playSelect();
      this.getTileElementByPos(r, c)?.classList.add("selected");
      return;
    }

    if (this.selectedPos.r === r && this.selectedPos.c === c) {
      this.selectedPos = null;
      this.clearSelectionUI();
      this.audio.playSelect();
      return;
    }

    const prev = this.selectedPos;
    const prevTile = this.grid[prev.r]?.[prev.c];
    if (!prevTile || prevTile.isObstacle || prevTile.hidden || this.removingIds.has(prevTile.id)) {
      this.selectedPos = { r, c };
      this.clearSelectionUI();
      this.getTileElementByPos(r, c)?.classList.add("selected");
      return;
    }

    const path = findPath(this.grid, prev, { r, c }, this.levelConfig.portalRow || 0);
    if (path) {
      if (this.isMovesGoal()) {
        this.movesLeft = Math.max(0, this.movesLeft - 1);
      }
      this.executeMatch(prev, { r, c }, path, false, false);
    } else {
      this.audio.playFail();
      this.effects.spawnBlockedHint(
        this.getCellCenterPx(prev.r, prev.c),
        this.getCellCenterPx(r, c)
      );
      this.triggerWrongShake(this.getTileElementByPos(prev.r, prev.c));
      this.triggerWrongShake(this.getTileElementByPos(r, c));
      this.clearSelectionUI();
      this.selectedPos = { r, c };
      this.getTileElementByPos(r, c)?.classList.add("selected");

      // 限步模式／限步關卡：失誤配對消耗 1 步（道具不扣步）
      if (this.isMovesGoal()) {
        this.movesLeft = Math.max(0, this.movesLeft - 1);
        this.updateHUD();
        if (this.movesLeft <= 0) {
          this.triggerGameOver("moves");
        }
      }
    }
  }

  executeMatch(posA, posB, path, isWand = false, isFeverAuto = false) {
    if (!posA || !posB || (posA.r === posB.r && posA.c === posB.c)) return false;
    const tileA = this.grid[posA.r]?.[posA.c];
    const tileB = this.grid[posB.r]?.[posB.c];
    if (!tileA || !tileB || tileA.id === tileB.id || tileA.isObstacle || tileB.isObstacle) return false;

    this.isBusy = true;
    this.selectedPos = null;
    this.lastActionTime = performance.now();
    this.clearSelectionUI();
    this.clearHintUI();
    this.clearNudgeUI();
    this.removingIds.add(tileA.id);
    this.removingIds.add(tileB.id);

    // 首次成功配對自動關閉引導條（延後重算版面避免雷射偏移）
    const shouldDismissOnboard = !this.dom.onboardTip.classList.contains("hidden");
    if (shouldDismissOnboard) {
      this.savePref(STORAGE_KEYS.onboardingDone, "true");
    }

    const matchedAnimalType =
      tileA.type !== WILDCARD_TYPE
        ? tileA.type
        : tileB.type !== WILDCARD_TYPE
          ? tileB.type
          : WILDCARD_TYPE;
    if (tileA.type !== WILDCARD_TYPE) this.recordAnimalCleared(tileA.type);
    if (tileB.type !== WILDCARD_TYPE) this.recordAnimalCleared(tileB.type);
    const pA = this.getCellCenterPx(posA.r, posA.c);
    const pB = this.getCellCenterPx(posB.r, posB.c);
    if (this.activeGoal?.type === "collect" || this.activeGoal?.type === "combo") {
      if (tileA.type === this.activeGoal.targetType) {
        this.goalProgress++;
        this.spawnGoalFlyToken(pA, "#fde047", this.activeGoal.targetEmoji || "⭐");
      }
      if (tileB.type === this.activeGoal.targetType) {
        this.goalProgress++;
        this.spawnGoalFlyToken(pB, "#fde047", this.activeGoal.targetEmoji || "⭐");
      }
    }

    // 連擊計算
    const now = performance.now();
    const comboWindow = SCORE_CONFIG.comboWindowMs + (this.perks.combo_window || 0) * 1500;
    this.combo = now - this.lastMatchTime <= comboWindow ? this.combo + 1 : 1;
    this.lastMatchTime = now;
    if (this.combo > this.maxComboLevel) this.maxComboLevel = this.combo;
    this.trackQuest("match_15", 1);
    this.trackQuest("match_30", 1);
    if (this.combo >= 4) this.trackQuest("combo_4", 1);

    const prevAnimalType = this.lastClearedAnimalType;
    const isSameAnimalChain =
      matchedAnimalType !== WILDCARD_TYPE && matchedAnimalType === prevAnimalType && this.combo >= 2;
    this.lastClearedAnimalType = matchedAnimalType !== WILDCARD_TYPE ? matchedAnimalType : null;

    const isWildcardPair = tileA.type === WILDCARD_TYPE || tileB.type === WILDCARD_TYPE;
    const isRushPairHit =
      this.rushPairIds?.has(tileA.id) && this.rushPairIds?.has(tileB.id);
    if (isRushPairHit) this.clearRushPairUI();
    const goldenCoinsHit = (tileA.goldenCoin ? 1 : 0) + (tileB.goldenCoin ? 1 : 0);
    const isFeverActiveNow = this.feverLeftMs > 0;
    const triggeredFever = tileA.special === "fever" || tileB.special === "fever";
    const bonusCount = (tileA.special === "bonus" ? 1 : 0) + (tileB.special === "bonus" ? 1 : 0);
    const defusedBomb = (tileA.bombSec || 0) > 0 || (tileB.bombSec || 0) > 0;
    const dexBonus =
      matchedAnimalType !== WILDCARD_TYPE
        ? DEX_TIER_BONUSES[this.getDexTier(this.dexCounts[matchedAnimalType] || 0)] || DEX_TIER_BONUSES[0]
        : DEX_TIER_BONUSES[0];

    let gained = SCORE_CONFIG.baseMatch + Math.max(0, this.combo - 1) * SCORE_CONFIG.comboBonusStep;
    if (isWildcardPair) gained += SCORE_CONFIG.wildcardBonus;
    if (isSameAnimalChain) gained = Math.round(gained * SCORE_CONFIG.sameAnimalMult);
    if (defusedBomb) gained += SCORE_CONFIG.bombDefuseBonusScore;
    if (dexBonus.scoreMult > 0) gained = Math.round(gained * (1 + dexBonus.scoreMult));
    if (this.levelConfig.streakScoreMult > 0) gained = Math.round(gained * (1 + this.levelConfig.streakScoreMult));
    if (this.perks.score_mult) gained = Math.round(gained * (1 + this.perks.score_mult * 0.25));
    if (isRushPairHit) gained *= 2;
    if (isFeverActiveNow) gained *= SCORE_CONFIG.feverMultiplier;

    this.score += gained;
    this.levelScore += gained;
    this.updateRecords();

    // 鬧鐘拆彈獎勵
    const midX = (pA.x + pB.x) / 2;
    const midY = (pA.y + pB.y) / 2;

    if (goldenCoinsHit > 0) {
      this.addStarCoins(goldenCoinsHit);
      this.effects.spawnGoldenCoinBurst(midX, midY);
      this.spawnFloatingText(midX, midY - 46, `🪙 +${goldenCoinsHit}⭐`, "bonus");
      this.showToast(`🪙 幸運金幣卡！立刻獲得 +${goldenCoinsHit} 星幣！`);
    }

    if (isRushPairHit) {
      this.bumpAchievementStat("rushes", 1);
      if (this.isNoTimerActive()) {
        this.feverCharge = Math.min(100, this.feverCharge + 20);
      } else {
        this.timeLeft = Math.min(this.timeLimit, this.timeLeft + 2);
      }
      this.spawnFloatingText(midX, midY - 30, "⚡ 快閃雙倍! +2s", "fever");
      this.showToast("⚡ 黃金閃光命中！得分 ×2＋時間 +2 秒！");
    }

    if (this.combo >= 3 && !isWand && !isFeverAuto && matchedAnimalType !== WILDCARD_TYPE) {
      const qMeta = ANIMAL_MAP[matchedAnimalType];
      const quips = ["好棒！", "超讚！", "太強啦！", "咻～", "完美！"];
      if (qMeta) {
        this.spawnFloatingText(
          midX,
          midY + 24,
          `${qMeta.emoji} ${quips[this.combo % quips.length]}`,
          "bonus"
        );
      }
    }

    if (defusedBomb) {
      this.audio.playBombDefuse();
      this.triggerBoardPunch(true);
      this.effects.spawnHeroSkillBurst("⏰", "#ffbe3b");
      this.timeLeft = Math.min(this.timeLimit, this.timeLeft + SCORE_CONFIG.bombDefuseBonusSec);
      this.spawnFloatingText(midX, midY - 26, `⏰ 拆彈 +${SCORE_CONFIG.bombDefuseBonusSec}s!`, "bonus");
    }

    // 萌寵羈絆隱藏彩蛋檢查（A → B）
    if (prevAnimalType && matchedAnimalType !== WILDCARD_TYPE && prevAnimalType !== matchedAnimalType) {
      const bond = BOND_COMBOS.find(
        (b) =>
          (b.from === prevAnimalType && b.to === matchedAnimalType) ||
          (b.from === matchedAnimalType && b.to === prevAnimalType)
      );
      if (bond) {
        this.audio.playBond();
        const isNewBond = !this.bondsFound[bond.id];
        if (isNewBond) {
          this.bondsFound[bond.id] = true;
          this.saveJson(STORAGE_KEYS.bondsFound, this.bondsFound);
          this.addStarCoins(2);
        }
        if (bond.score) {
          this.score += bond.score;
          this.levelScore += bond.score;
        }
        if (bond.time && this.getEffectiveMode() !== "zen" && this.getEffectiveMode() !== "move") {
          this.timeLeft = Math.min(this.timeLimit, this.timeLeft + bond.time);
        }
        if (bond.fever) {
          this.feverCharge = Math.min(100, this.feverCharge + bond.fever);
        }
        this.showToast(`💕 羈絆彩蛋「${bond.title}」${bond.rewardText}${isNewBond ? " · 新解鎖+2⭐" : ""}`);
      }
    }

    // Fever 集氣（套用圖鑑星級集氣加成）
    if (!isFeverActiveNow && !isFeverAuto) {
      const boost = 1 + (this.perks.fever_boost || 0) * 0.4;
      const gainCharge =
        (SCORE_CONFIG.feverChargePerMatch +
          (isSameAnimalChain ? SCORE_CONFIG.feverChargeSameBonus : 0) +
          (isWildcardPair ? 8 : 0) +
          (dexBonus.feverBonus || 0)) *
        boost;
      this.feverCharge = Math.min(100, this.feverCharge + gainCharge);
      if (this.feverCharge >= 100) {
        this.feverCharge = 0;
        const extraSec = (this.perks.fever_boost || 0) * 2000;
        this.feverLeftMs = Math.max(this.feverLeftMs, SCORE_CONFIG.feverBurstDurationMs + extraSec);
        this.pendingFeverAutoBlast = true;
        this.trackQuest("fever_1", 1);
        this.audio.playFeverBurst();
        this.effects.spawnFeverBurstWave();
        this.triggerBoardPunch(true);
        this.showToast("⚡ Fever 大爆發！得分 ×2＋自動雷射！");
      }
    }

    // 本關幸運主角技能進度（每消 3 對自動施放！）
    let triggerHeroSkill = false;
    if (this.activeHero && matchedAnimalType === this.activeHero.type) {
      this.heroProgress++;
      if (this.heroProgress >= SCORE_CONFIG.heroPairsRequired) {
        this.heroProgress = 0;
        triggerHeroSkill = true;
      }
    }

    // 音效 + 震動回饋（每種道具獨立觸發音效）
    if (isWand) this.audio.playWandProp();
    else if (isFeverAuto) this.audio.playFeverAutoClear();
    else this.audio.playMatch(this.combo);
    this.audio.playAnimalVoice(matchedAnimalType);
    this.vibrate(this.combo >= 5 ? [15, 25, 15] : 12);

    // 繪製雷射光束（含雙洞傳送門拆段、雷射皮膚、高 Combo 進化）
    const metaA = ANIMAL_MAP[matchedAnimalType] || ANIMAL_MAP[WILDCARD_TYPE];
    const pixelPath = this.convertPathToPixelPoints(path || [posA, posB]);
    this.effects.spawnLaser(pixelPath, {
      isRainbow: isWand || isFeverAuto || isWildcardPair || isFeverActiveNow,
      skin: this.equippedLaser,
      combo: this.combo,
      glowColor: metaA.color || "#ff7fb0",
      width: isWand || isFeverAuto || isWildcardPair ? 10 : 8,
      duration: 0.46,
    });
    this.effects.spawnBurst(pA.x, pA.y, metaA.color || "#ffd154", 14, metaA.particle);
    this.effects.spawnBurst(pB.x, pB.y, metaA.color || "#ffd154", 14, metaA.particle);
    if (isWand || isFeverAuto || this.autoFinishing || isWildcardPair) {
      this.effects.spawnWandMagicRing(pA.x, pA.y);
      this.effects.spawnWandMagicRing(pB.x, pB.y);
      this.triggerBoardPunch(true);
    } else if (this.combo >= 3 || isSameAnimalChain) {
      this.triggerBoardPunch(false);
    }

    this.spawnFloatingText(
      midX,
      midY,
      this.autoFinishing
        ? `✨ 自動收尾! +${gained}`
        : isFeverAuto
          ? `⚡ FEVER自動消! +${gained}`
          : isWand
            ? `🪄 魔杖消! +${gained}`
            : isWildcardPair
              ? `+${gained} 彩虹!`
              : `+${gained}`,
      isFeverActiveNow || isFeverAuto || this.autoFinishing ? "fever" : "score"
    );
    if (isSameAnimalChain) {
      this.spawnFloatingText(midX, midY - 18, `🔥 雙倍${metaA.name}爆擊!`, "bonus");
    }
    if (triggeredFever) {
      const extraSec = (this.perks.fever_boost || 0) * 2000;
      this.feverLeftMs = Math.max(this.feverLeftMs, SCORE_CONFIG.feverDurationMs + extraSec);
      this.trackQuest("fever_1", 1);
      this.audio.playFeverTrigger();
      this.spawnFloatingText(midX, midY - 34, "FEVER ×2!", "fever");
    }
    for (let i = 0; i < bonusCount; i++) {
      this.grantBonusReward(midX, midY - 40 - i * 18);
    }

    // 貪吃魔王扣血
    if (this.levelConfig.isBossStage && this.bossPairsLeft > 0) {
      this.bossPairsLeft = Math.max(0, this.bossPairsLeft - 1);
      this.bossActionCounter++;
      this.dom.bossBanner.classList.remove("hit");
      void this.dom.bossBanner.offsetWidth;
      this.dom.bossBanner.classList.add("hit");
    }

    this.getTileElementByPos(posA.r, posA.c)?.classList.add("removing");
    this.getTileElementByPos(posB.r, posB.c)?.classList.add("removing");

    const { poppedBubbles, crackedCookies, revealedMysteries } =
      unlockAdjacentBubbles(this.grid, [posA, posB]);
    if (poppedBubbles.length > 0) {
      this.audio.playBubblePop();
      this.trackQuest("rescue_4", poppedBubbles.length);
      this.bumpAchievementStat("rescues", poppedBubbles.length);
      for (const b of poppedBubbles) {
        const bp = this.getCellCenterPx(b.r, b.c);
        this.effects.spawnBubblePop(bp.x, bp.y);
        if (this.activeGoal?.type === "rescue") {
          this.spawnGoalFlyToken(bp, "#7dd3fc", "🫧");
        }
      }
    }
    if (crackedCookies.length > 0) {
      this.audio.playCookieCrack(crackedCookies.some((ck) => ck.shattered));
      for (const ck of crackedCookies) {
        const cp = this.getCellCenterPx(ck.r, ck.c);
        this.effects.spawnCookieCrack(cp.x, cp.y, ck.shattered);
      }
    }
    if (revealedMysteries.length > 0) this.audio.playFlip();

    this.updateHUD(true);

    this.scheduleTask(() => {
      const curA = this.grid[posA.r]?.[posA.c];
      const curB = this.grid[posB.r]?.[posB.c];
      if (curA?.id === tileA.id && curB?.id === tileB.id) {
        this.grid[posA.r][posA.c] = null;
        this.grid[posB.r][posB.c] = null;
      }
      this.removingIds.delete(tileA.id);
      this.removingIds.delete(tileB.id);

      // 發動幸運主角技能
      let heroStartedMatch = false;
      if (triggerHeroSkill && this.activeHero) {
        heroStartedMatch = Boolean(this.activateHeroSkill(this.activeHero));
      }

      // 魔王偶爾吐 1 顆泡泡或施展專屬技能干擾（安全檢查絕不造成死局）
      if (
        !heroStartedMatch &&
        this.levelConfig.isBossStage &&
        this.bossPairsLeft > 2 &&
        this.bossActionCounter >= 4
      ) {
        this.bossActionCounter = 0;
        this.bossTossBubble();
      }

      // 連擊合成道具：每關最多 2 次（Combo x5 召喚炸彈、Combo x8 召喚沙漏／洗牌）
      if (
        !heroStartedMatch &&
        this.tutorialStage === 0 &&
        this.comboPropsSpawned < 2 &&
        (this.combo === 5 || this.combo === 8) &&
        countRemainingTiles(this.grid) > 6
      ) {
        const propType =
          this.combo === 5
            ? BOMB_TILE_TYPE
            : this.isMovesGoal()
              ? SHUFFLE_TILE_TYPE
              : HOURGLASS_TILE_TYPE;
        const spawned = spawnComboPropOnBoard(
          this.grid,
          this.levelConfig.rows,
          this.levelConfig.cols,
          propType
        );
        if (spawned) {
          this.comboPropsSpawned++;
          const label =
            propType === BOMB_TILE_TYPE
              ? "💣 小炸彈"
              : propType === SHUFFLE_TILE_TYPE
                ? "🔀 旋風洗牌"
                : "⏳ 魔法沙漏";
          this.showToast(`🔥 ${this.combo} 連擊！免費召喚【${label}】！`);
        }
      }

      if (!heroStartedMatch) this.postClearStep();
    }, 310);
    return true;
  }

  /**
   * 共同收尾流程：成對守恆修復 → 重力壓縮 → 勝負判定（自動清空殘留道具）→ 剩 4 張內自動通關 → 死局洗牌 → Fever 自動消
   */
  postClearStep() {
    if (this.tutorialStage > 0) {
      this.renderFullBoard();
      this.advanceTutorialStep();
      return;
    }

    const repairedPairs = ensureBoardParity(
      this.grid,
      this.levelConfig.rows,
      this.levelConfig.cols
    );
    if (repairedPairs > 0) {
      this.showToast("魔法配對守護！召喚彩虹星補位 🌈✨");
    }

    const movedIds = applyGravity(
      this.grid,
      this.levelConfig.gravity,
      this.levelConfig.rows,
      this.levelConfig.cols
    );
    if (
      !this.dom.onboardTip.classList.contains("hidden") &&
      localStorage.getItem(STORAGE_KEYS.onboardingDone) === "true"
    ) {
      this.dom.onboardTip.classList.add("hidden");
      this.calculateAndApplyLayout();
    }
    this.renderFullBoard(movedIds);

    const remaining = countRemainingTiles(this.grid);
    if (this.activeGoal?.type === "rescue") {
      this.goalProgress = Math.max(0, this.goalTotal - countLockedBubbles(this.grid));
      if (this.goalTotal > 0 && this.goalProgress >= this.goalTotal) {
        this.updateHUD();
        this.showToast("🎉 泡泡萌寵全部解救成功！");
        this.autoFinishing = false;
        this.triggerLevelClear();
        return;
      }
    } else if (this.activeGoal?.type === "collect" || this.activeGoal?.type === "combo") {
      if (this.goalTotal > 0 && this.goalProgress >= this.goalTotal) {
        this.updateHUD();
        this.showToast(`🎉 目標達成！收集 ${this.goalTotal} 隻${this.activeGoal.targetName}！`);
        this.autoFinishing = false;
        this.triggerLevelClear();
        return;
      }
    }

    if (remaining === 0) {
      // 若盤面已無動物，僅剩未使用的小炸彈/許願流星，自動華麗收尾通關！
      const { rows, cols } = this.levelConfig;
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const t = this.grid[r][c];
          if (t?.isProp) {
            const px = this.getCellCenterPx(r, c);
            this.effects.spawnBurst(px.x, px.y, "#fde047", 10, "✨");
            this.grid[r][c] = null;
          }
        }
      }
      this.clearStarArmedUI();
      this.renderFullBoard();
      this.autoFinishing = false;
      this.triggerLevelClear();
      return;
    }

    // 勝利收尾：剩餘 <= 4 張（2 張或 4 張）時自動成對消除並過關！
    if (remaining <= 4) {
      if (!this.autoFinishing) {
        this.autoFinishing = true;
        this.showToast(`✨ 最後 ${remaining} 張！自動消除通關！`);
      }
      const finPair = findAnyMatchablePair(this.grid, null);
      if (finPair) {
        this.pendingFeverAutoBlast = false;
        this.scheduleTask(() => {
          if (this.state !== "playing") return;
          this.clearPairWithUnlock(finPair, false, true);
        }, 180);
        return;
      }
    }

    // 限步關卡／限步模式：沒步數但還有牌 -> 結束
    if (this.isMovesGoal() && this.movesLeft <= 0) {
      this.triggerGameOver("moves");
      return;
    }

    const portalRow = this.levelConfig.portalRow || 0;
    if (!findValidPair(this.grid, portalRow)) {
      this.showToast("自動施放魔法洗牌！✨");
      this.audio.playShuffle();
      const { unlockedRescue, transformedWildcard } = shuffleRemaining(
        this.grid,
        this.levelConfig.rows,
        this.levelConfig.cols,
        portalRow
      );
      if (transformedWildcard) this.showToast("魔法補位！召喚萬能彩虹星卡 🌈✨");
      else if (unlockedRescue) this.showToast("魔法解鎖機關並重新洗牌！✨");
      this.renderFullBoard(this.getAllTileIdsSet());
    }

    if (this.pendingFeverAutoBlast) {
      this.pendingFeverAutoBlast = false;
      const autoPair = findAnyMatchablePair(this.grid, null);
      if (autoPair) {
        const autoTile = this.grid[autoPair.a.r]?.[autoPair.a.c];
        const autoName = (ANIMAL_MAP[autoTile?.type] || {}).name || "萌寵";
        this.showToast(`⚡ FEVER 自動消除！${autoName}一對！`);
        if (this.clearPairWithUnlock(autoPair, false, true)) return;
      }
    }

    this.isBusy = false;
  }

  /**
   * 道具消牌後若剩餘動物/萬能總數為奇數，補選 1 張配對夥伴一起消除，確保絕對不成單！
   */
  pickParityCompensationTile(excludedIds, anchorPos, preferredTypes = []) {
    const { rows, cols } = this.levelConfig;
    const candidates = [];
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r][c];
        if (!t || t.isObstacle || t.isProp || excludedIds.has(t.id)) continue;
        const typeScore = preferredTypes.includes(t.type) ? 0 : 1;
        const lockScore = t.locked || t.cookieHp > 0 ? 1 : 0;
        const dist = Math.hypot(r - anchorPos.r, c - anchorPos.c);
        candidates.push({ r, c, tile: t, typeScore, lockScore, dist });
      }
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.typeScore - b.typeScore || a.lockScore - b.lockScore || a.dist - b.dist);
    return { r: candidates[0].r, c: candidates[0].c, tile: candidates[0].tile };
  }

  /**
   * 主動場上道具 1：小炸彈 💣（炸掉周圍 3×3 相鄰的動物牌）
   */
  activateBombProp(pos) {
    const bombTile = this.grid[pos.r]?.[pos.c];
    if (!bombTile || bombTile.type !== BOMB_TILE_TYPE) return;

    this.isBusy = true;
    this.selectedPos = null;
    this.clearSelectionUI();
    this.clearStarArmedUI();
    this.clearHintUI();
    this.clearNudgeUI();
    this.lastActionTime = performance.now();

    const targets = [];
    const chainProps = [];
    const excludedIds = new Set([bombTile.id]);
    this.chainVisitedPropIds.add(bombTile.id);
    for (const np of getAdjacentCoords8(this.grid, pos.r, pos.c)) {
      const t = this.grid[np.r]?.[np.c];
      if (!t || t.isObstacle || this.removingIds.has(t.id)) continue;
      if (t.isProp) {
        if (!this.chainVisitedPropIds.has(t.id) && (t.type === BOMB_TILE_TYPE || t.type === HOURGLASS_TILE_TYPE || t.type === SHUFFLE_TILE_TYPE)) {
          chainProps.push({ r: np.r, c: np.c, tile: t });
          this.chainVisitedPropIds.add(t.id);
        }
      } else {
        targets.push({ r: np.r, c: np.c, tile: t });
        excludedIds.add(t.id);
      }
    }

    // 成對守恆檢查：若炸完後剩餘動物為奇數，補炸 1 張相符萌寵確保絕不留下孤牌
    const bonusTargets = [];
    const totalNonProp = countRemainingTiles(this.grid);
    const remainingAfter = totalNonProp - targets.length;
    if (remainingAfter > 0 && remainingAfter % 2 === 1) {
      const prefTypes = targets.map((item) => item.tile.type);
      const comp = this.pickParityCompensationTile(excludedIds, pos, prefTypes);
      if (comp) {
        bonusTargets.push(comp);
        excludedIds.add(comp.tile.id);
      }
    }

    const allDestroyed = [...targets, ...bonusTargets];
    const centerPx = this.getCellCenterPx(pos.r, pos.c);
    const blastPxs = targets.map((item) => this.getCellCenterPx(item.r, item.c));
    const bonusPxs = bonusTargets.map((item) => this.getCellCenterPx(item.r, item.c));

    this.removingIds.add(bombTile.id);
    this.getTileElementByPos(pos.r, pos.c)?.classList.add("removing");

    let gained = 0;
    let defusedBomb = false;
    for (const item of allDestroyed) {
      const { r, c, tile } = item;
      const px = this.getCellCenterPx(r, c);
      this.removingIds.add(tile.id);
      this.getTileElementByPos(r, c)?.classList.add("removing");
      if (tile.hidden) tile.hidden = false;
      if (tile.locked) {
        tile.locked = false;
        this.effects.spawnBubblePop(px.x, px.y);
      }
      if (tile.cookieHp > 0) {
        tile.cookieHp = 0;
        this.effects.spawnCookieCrack(px.x, px.y, true);
      }
      if (tile.bombSec > 0) defusedBomb = true;
      if (tile.type !== WILDCARD_TYPE) this.recordAnimalCleared(tile.type);
      if (
        (this.activeGoal?.type === "collect" || this.activeGoal?.type === "combo") &&
        tile.type === this.activeGoal.targetType
      ) {
        this.goalProgress++;
        this.spawnGoalFlyToken(px, "#fde047", this.activeGoal.targetEmoji || "⭐");
      }
      gained += 60;
    }
    this.trackQuest("prop_2", 1);

    if (this.perks.score_mult) gained = Math.round(gained * (1 + this.perks.score_mult * 0.25));
    if (this.feverLeftMs > 0) gained *= SCORE_CONFIG.feverMultiplier;
    this.score += gained;
    this.levelScore += gained;
    if (allDestroyed.length > 0 && this.feverLeftMs <= 0) {
      this.feverCharge = Math.min(100, this.feverCharge + Math.min(35, allDestroyed.length * 6));
    }
    this.updateRecords();

    if (defusedBomb && this.getEffectiveMode() !== "zen" && this.getEffectiveMode() !== "move") {
      this.timeLeft = Math.min(this.timeLimit, this.timeLeft + SCORE_CONFIG.bombDefuseBonusSec);
      this.spawnFloatingText(centerPx.x, centerPx.y - 34, `⏰ 拆彈 +${SCORE_CONFIG.bombDefuseBonusSec}s!`, "bonus");
    }

    if (this.levelConfig.isBossStage && this.bossPairsLeft > 0) {
      this.bossPairsLeft = Math.max(0, this.bossPairsLeft - Math.ceil(allDestroyed.length / 2));
      this.dom.bossBanner.classList.remove("hit");
      void this.dom.bossBanner.offsetWidth;
      this.dom.bossBanner.classList.add("hit");
    }

    this.audio.playBombProp();
    this.vibrate([25, 25, 35]);
    this.triggerBoardPunch(true);
    this.effects.spawnBombExplosion(centerPx.x, centerPx.y, blastPxs, bonusPxs);
    this.spawnFloatingText(
      centerPx.x,
      centerPx.y - 10,
      allDestroyed.length > 0 ? `💣 轟隆！+${gained}` : "💣 碰！",
      "bonus"
    );
    this.showToast(
      allDestroyed.length > 0
        ? `💣 炸彈引爆！炸飛 ${allDestroyed.length} 張萌寵！`
        : "💣 炸彈引爆！（周圍沒有萌寵）"
    );

    const clearedPositions = [pos, ...allDestroyed.map((it) => ({ r: it.r, c: it.c }))];
    const { poppedBubbles, crackedCookies, revealedMysteries } =
      unlockAdjacentBubbles(this.grid, clearedPositions);
    if (poppedBubbles.length > 0) {
      this.audio.playBubblePop();
      this.trackQuest("rescue_4", poppedBubbles.length);
      for (const b of poppedBubbles) {
        const bp = this.getCellCenterPx(b.r, b.c);
        this.effects.spawnBubblePop(bp.x, bp.y);
        if (this.activeGoal?.type === "rescue") this.spawnGoalFlyToken(bp, "#7dd3fc", "🫧");
      }
    }
    if (crackedCookies.length > 0) {
      this.audio.playCookieCrack(crackedCookies.some((ck) => ck.shattered));
      for (const ck of crackedCookies) this.effects.spawnCookieCrack(this.getCellCenterPx(ck.r, ck.c).x, this.getCellCenterPx(ck.r, ck.c).y, ck.shattered);
    }
    if (revealedMysteries.length > 0) this.audio.playFlip();

    this.updateHUD();

    this.scheduleTask(() => {
      if (this.grid[pos.r]?.[pos.c]?.id === bombTile.id) this.grid[pos.r][pos.c] = null;
      this.removingIds.delete(bombTile.id);
      for (const item of allDestroyed) {
        if (this.grid[item.r]?.[item.c]?.id === item.tile.id) this.grid[item.r][item.c] = null;
        this.removingIds.delete(item.tile.id);
      }
      if (chainProps.length > 0) {
        const nextChain = chainProps[0];
        const liveTile = this.grid[nextChain.r]?.[nextChain.c];
        if (liveTile && liveTile.id === nextChain.tile.id) {
          this.effects.spawnChainLink(centerPx, this.getCellCenterPx(nextChain.r, nextChain.c), "#facc15");
          this.bumpAchievementStat("chains", 1);
          this.showToast("⚡ 道具連鎖引爆！");
          if (liveTile.type === BOMB_TILE_TYPE) {
            this.activateBombProp({ r: nextChain.r, c: nextChain.c });
            return;
          }
          if (liveTile.type === HOURGLASS_TILE_TYPE) {
            this.activateHourglassProp({ r: nextChain.r, c: nextChain.c });
            return;
          }
          if (liveTile.type === SHUFFLE_TILE_TYPE) {
            this.activateShuffleProp({ r: nextChain.r, c: nextChain.c });
            return;
          }
        }
      }
      this.chainVisitedPropIds.clear();
      this.postClearStep();
    }, 280);
  }

  /**
   * 主動場上道具 3：魔法沙漏 ⏳（點擊立即增加 8 秒時間；無計時模式改贈 +150 分與 +25% Fever）
   */
  activateHourglassProp(pos) {
    const tile = this.grid[pos.r]?.[pos.c];
    if (!tile || tile.type !== HOURGLASS_TILE_TYPE) return;

    this.isBusy = true;
    this.selectedPos = null;
    this.clearSelectionUI();
    this.clearStarArmedUI();
    this.clearHintUI();
    this.clearNudgeUI();
    this.lastActionTime = performance.now();

    const px = this.getCellCenterPx(pos.r, pos.c);
    this.removingIds.add(tile.id);
    this.getTileElementByPos(pos.r, pos.c)?.classList.add("removing");

    const mode = this.getEffectiveMode();
    if (mode === "zen" || mode === "move") {
      this.score += 150;
      this.levelScore += 150;
      this.feverCharge = Math.min(100, this.feverCharge + 25);
      this.updateRecords();
      this.spawnFloatingText(px.x, px.y - 10, "⏳ +150分!", "bonus");
      this.showToast("⏳ 魔法沙漏：無計時模式，改贈 +150 分與集氣！");
    } else {
      this.timeLimit = Math.max(this.timeLimit, this.timeLeft + 8);
      this.timeLeft += 8;
      this.spawnFloatingText(px.x, px.y - 10, "⏳ +8 秒!", "bonus");
      this.showToast("⏳ 魔法沙漏發動！倒數時間增加 +8 秒！");
    }

    this.audio.playHourglassProp();
    this.trackQuest("prop_2", 1);
    this.effects.spawnHourglassBurst(px.x, px.y);
    this.triggerBoardPunch(false);
    this.vibrate(18);
    this.updateHUD();

    this.scheduleTask(() => {
      if (this.grid[pos.r]?.[pos.c]?.id === tile.id) this.grid[pos.r][pos.c] = null;
      this.removingIds.delete(tile.id);
      this.postClearStep();
    }, 240);
  }

  /**
   * 主動場上道具 4：旋風洗牌 🔀（點擊後重新洗牌整個盤面的所有動物牌）
   */
  activateShuffleProp(pos) {
    const tile = this.grid[pos.r]?.[pos.c];
    if (!tile || tile.type !== SHUFFLE_TILE_TYPE) return;

    this.isBusy = true;
    this.selectedPos = null;
    this.clearSelectionUI();
    this.clearStarArmedUI();
    this.clearHintUI();
    this.clearNudgeUI();
    this.lastActionTime = performance.now();

    const px = this.getCellCenterPx(pos.r, pos.c);
    this.removingIds.add(tile.id);
    this.getTileElementByPos(pos.r, pos.c)?.classList.add("removing");

    this.audio.playShuffleProp();
    this.trackQuest("prop_2", 1);
    this.effects.spawnShuffleSwirl();
    this.triggerBoardPunch(false);
    this.spawnFloatingText(px.x, px.y - 10, "🔀 全盤洗牌!", "bonus");
    this.showToast("🔀 旋風洗牌！全場動物重新排列完成！");
    this.vibrate(18);

    this.scheduleTask(() => {
      if (this.grid[pos.r]?.[pos.c]?.id === tile.id) this.grid[pos.r][pos.c] = null;
      this.removingIds.delete(tile.id);
      shuffleRemaining(
        this.grid,
        this.levelConfig.rows,
        this.levelConfig.cols,
        this.levelConfig.portalRow || 0
      );
      this.postClearStep();
    }, 220);
  }

  /**
   * 主動場上道具 2：許願流星 🌟（選定相鄰 1 隻萌寵，全盤消除該種類的所有萌寵！）
   */
  activateStarProp(starPos, targetPos) {
    const starTile = this.grid[starPos.r]?.[starPos.c];
    const pickedTile = this.grid[targetPos.r]?.[targetPos.c];
    if (!starTile || starTile.type !== STAR_TILE_TYPE || !pickedTile || pickedTile.isObstacle || pickedTile.isProp) {
      this.clearStarArmedUI();
      return;
    }

    const wasHidden = pickedTile.hidden;
    if (pickedTile.hidden) pickedTile.hidden = false;
    const targetType = pickedTile.type;
    const meta = ANIMAL_MAP[targetType] || ANIMAL_MAP[WILDCARD_TYPE];

    this.isBusy = true;
    this.selectedPos = null;
    this.clearSelectionUI();
    this.clearStarArmedUI();
    this.clearHintUI();
    this.clearNudgeUI();
    this.lastActionTime = performance.now();

    const { rows, cols } = this.levelConfig;
    const targets = [];
    const excludedIds = new Set([starTile.id]);
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r][c];
        if (t && !t.isObstacle && !t.isProp && t.type === targetType && !this.removingIds.has(t.id)) {
          targets.push({ r, c, tile: t });
          excludedIds.add(t.id);
        }
      }
    }

    // 保底成對守恆
    const bonusTargets = [];
    const totalNonProp = countRemainingTiles(this.grid);
    const remainingAfter = totalNonProp - targets.length;
    if (remainingAfter > 0 && remainingAfter % 2 === 1) {
      const comp = this.pickParityCompensationTile(excludedIds, starPos, []);
      if (comp) {
        bonusTargets.push(comp);
        excludedIds.add(comp.tile.id);
      }
    }

    const allDestroyed = [...targets, ...bonusTargets];
    const starPx = this.getCellCenterPx(starPos.r, starPos.c);
    const targetPxs = allDestroyed.map((it) => this.getCellCenterPx(it.r, it.c));

    this.removingIds.add(starTile.id);
    this.getTileElementByPos(starPos.r, starPos.c)?.classList.add("removing");

    let gained = 0;
    let defusedBomb = false;
    for (const item of allDestroyed) {
      const { r, c, tile } = item;
      const px = this.getCellCenterPx(r, c);
      this.removingIds.add(tile.id);
      this.getTileElementByPos(r, c)?.classList.add("removing");
      if (tile.hidden) tile.hidden = false;
      if (tile.locked) {
        tile.locked = false;
        this.effects.spawnBubblePop(px.x, px.y);
      }
      if (tile.cookieHp > 0) {
        tile.cookieHp = 0;
        this.effects.spawnCookieCrack(px.x, px.y, true);
      }
      if (tile.bombSec > 0) defusedBomb = true;
      if (tile.type !== WILDCARD_TYPE) this.recordAnimalCleared(tile.type);
      if (
        (this.activeGoal?.type === "collect" || this.activeGoal?.type === "combo") &&
        tile.type === this.activeGoal.targetType
      ) {
        this.goalProgress++;
        this.spawnGoalFlyToken(px, "#fde047", this.activeGoal.targetEmoji || "⭐");
      }
      gained += 90;
    }
    this.trackQuest("prop_2", 1);

    if (this.perks.score_mult) gained = Math.round(gained * (1 + this.perks.score_mult * 0.25));
    if (this.feverLeftMs > 0) gained *= SCORE_CONFIG.feverMultiplier;
    this.score += gained;
    this.levelScore += gained;
    if (this.feverLeftMs <= 0) {
      this.feverCharge = Math.min(100, this.feverCharge + Math.min(45, allDestroyed.length * 8));
    }
    this.updateRecords();

    if (defusedBomb && this.getEffectiveMode() !== "zen" && this.getEffectiveMode() !== "move") {
      this.timeLeft = Math.min(this.timeLimit, this.timeLeft + SCORE_CONFIG.bombDefuseBonusSec);
    }

    if (this.levelConfig.isBossStage && this.bossPairsLeft > 0) {
      this.bossPairsLeft = Math.max(0, this.bossPairsLeft - Math.ceil(allDestroyed.length / 2));
      this.dom.bossBanner.classList.remove("hit");
      void this.dom.bossBanner.offsetWidth;
      this.dom.bossBanner.classList.add("hit");
    }

    this.audio.playStarBlast();
    this.audio.playAnimalVoice(targetType);
    this.vibrate([20, 30, 20, 30]);
    this.triggerBoardPunch(true);
    this.effects.spawnStarAllClear(starPx, targetPxs, meta.color || "#facc15", meta.particle || "✨");
    this.spawnFloatingText(starPx.x, starPx.y - 12, `🌟 全盤消 ×${targets.length}! +${gained}`, "fever");
    this.showToast(
      `🌟 許願流星${wasHidden ? "揭開並" : ""}全盤消除【${meta.name}】×${targets.length}！`
    );

    const clearedPositions = [starPos, ...allDestroyed.map((it) => ({ r: it.r, c: it.c }))];
    const { poppedBubbles, crackedCookies, revealedMysteries } =
      unlockAdjacentBubbles(this.grid, clearedPositions);
    if (poppedBubbles.length > 0) {
      this.audio.playBubblePop();
      this.trackQuest("rescue_4", poppedBubbles.length);
      for (const b of poppedBubbles) {
        const bp = this.getCellCenterPx(b.r, b.c);
        this.effects.spawnBubblePop(bp.x, bp.y);
        if (this.activeGoal?.type === "rescue") this.spawnGoalFlyToken(bp, "#7dd3fc", "🫧");
      }
    }
    if (crackedCookies.length > 0) {
      this.audio.playCookieCrack(crackedCookies.some((ck) => ck.shattered));
      for (const ck of crackedCookies) this.effects.spawnCookieCrack(this.getCellCenterPx(ck.r, ck.c).x, this.getCellCenterPx(ck.r, ck.c).y, ck.shattered);
    }
    if (revealedMysteries.length > 0) this.audio.playFlip();

    this.updateHUD();

    this.scheduleTask(() => {
      if (this.grid[starPos.r]?.[starPos.c]?.id === starTile.id) this.grid[starPos.r][starPos.c] = null;
      this.removingIds.delete(starTile.id);
      for (const item of allDestroyed) {
        if (this.grid[item.r]?.[item.c]?.id === item.tile.id) this.grid[item.r][item.c] = null;
        this.removingIds.delete(item.tile.id);
      }
      this.postClearStep();
    }, 360);
  }

  clearRushPairUI() {
    this.rushPairIds.clear();
    this.rushLeftMs = 0;
    this.dom.boardGrid.querySelectorAll(".tile.is-rush-pair").forEach((el) => el.classList.remove("is-rush-pair"));
  }

  activateHeroSkill(hero) {
    this.audio.playHeroSkill();
    this.vibrate(25);
    this.triggerBoardPunch(true);
    const skillColors = {
      whale_wave: "#38bdf8",
      dino_stomp: "#10b981",
      capy_onsen: "#f59e0b",
      shiba_dig: "#fb923c",
      cat_purr: "#f472b6",
      bunny_hop: "#f472b6",
      penguin_chill: "#38bdf8",
      duck_quack: "#facc15",
      pig_cake: "#fb7185",
      panda_bamboo: "#22c55e",
      unicorn_rainbow: "#c084fc",
      bee_honey: "#eab308",
    };
    this.effects.spawnHeroSkillBurst(hero.emoji, skillColors[hero.skillId] || "#ffd154");
    this.showToast(`${hero.emoji} 發動「${hero.name}」：${hero.desc}！（進度已歸零 0/${SCORE_CONFIG.heroPairsRequired}）`);
    const { rows, cols } = this.levelConfig;

    if (hero.skillId === "whale_wave") {
      let poppedCount = 0;
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const t = this.grid[r][c];
          if (t && t.locked) {
            t.locked = false;
            poppedCount++;
            const bp = this.getCellCenterPx(r, c);
            this.effects.spawnBubblePop(bp.x, bp.y);
            if (this.activeGoal?.type === "rescue") {
              this.spawnGoalFlyToken(bp, "#7dd3fc", "🫧");
            }
          }
        }
      }
      if (poppedCount > 0) {
        this.trackQuest("rescue_4", poppedCount);
        this.bumpAchievementStat("rescues", poppedCount);
      }
    } else if (hero.skillId === "dino_stomp") {
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const t = this.grid[r][c];
          if (t && t.cookieHp > 0) {
            t.cookieHp--;
            const cp = this.getCellCenterPx(r, c);
            this.effects.spawnCookieCrack(cp.x, cp.y, t.cookieHp === 0);
          }
        }
      }
    } else if (hero.skillId === "capy_onsen") {
      if (this.getEffectiveMode() !== "zen" && this.getEffectiveMode() !== "move") {
        this.timeLeft = Math.min(this.timeLimit, this.timeLeft + 8);
      }
    } else if (hero.skillId === "shiba_dig") {
      const keys = ["hint", "shuffle", "wand", "freeze"];
      const names = { hint: "提示", shuffle: "洗牌", wand: "魔杖", freeze: "冰凍" };
      const pick = keys[Math.floor(Math.random() * keys.length)];
      this.powerups[pick]++;
      this.updatePowerupUI();
      this.showToast(`🐶 柴犬挖寶：獲得${names[pick]}！`);
    } else if (hero.skillId === "cat_purr") {
      this.feverCharge = Math.min(100, this.feverCharge + 45);
    } else if (hero.skillId === "bunny_hop") {
      const pair = findAnyMatchablePair(this.grid, null);
      if (pair && this.clearPairWithUnlock(pair, false, true)) {
        this.updateHUD();
        return true;
      }
    } else if (hero.skillId === "penguin_chill") {
      if (!this.isNoTimerActive()) {
        this.freezeLeftMs = Math.max(this.freezeLeftMs, 4000);
      } else {
        this.score += 180;
        this.levelScore += 180;
      }
    } else if (hero.skillId === "duck_quack") {
      this.feverCharge = Math.min(100, this.feverCharge + 30);
      this.score += 200;
      this.levelScore += 200;
    } else if (hero.skillId === "pig_cake") {
      if (!this.isNoTimerActive()) {
        this.timeLeft = Math.min(this.timeLimit, this.timeLeft + 6);
      }
      this.score += 180;
      this.levelScore += 180;
    } else if (hero.skillId === "panda_bamboo") {
      shuffleRemaining(this.grid, rows, cols, this.levelConfig.portalRow || 0);
      this.effects.spawnShuffleSwirl();
    } else if (hero.skillId === "unicorn_rainbow") {
      spawnComboPropOnBoard(this.grid, rows, cols, BOMB_TILE_TYPE);
    } else if (hero.skillId === "bee_honey") {
      this.score += 350;
      this.levelScore += 350;
      this.feverCharge = Math.min(100, this.feverCharge + 25);
    }
    this.updateHUD();
  }

  bossTossBubble() {
    const candidates = [];
    const { rows, cols, portalRow, bossName } = this.levelConfig;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r][c];
        if (t && !t.isObstacle && !t.isProp && !t.locked && t.cookieHp === 0 && t.type !== WILDCARD_TYPE) {
          candidates.push({ r, c, tile: t });
        }
      }
    }

    // 彩虹終極大魔王：HP 跌破 75%/50%/25% 贈送炸彈支援
    if (bossName === "彩虹終極大魔王" && this.bossMaxPairs > 0) {
      const hpRatio = this.bossPairsLeft / this.bossMaxPairs;
      for (const mark of [0.75, 0.5, 0.25]) {
        if (hpRatio <= mark && !this.bossMilestoneSpawned.has(mark)) {
          this.bossMilestoneSpawned.add(mark);
          const gift = spawnComboPropOnBoard(this.grid, rows, cols, BOMB_TILE_TYPE);
          if (gift) {
            this.showToast(`🦄 彩虹大魔王掉出【💣 支援小炸彈】！（HP ${Math.round(mark * 100)}%）`);
            return;
          }
        }
      }
    }

    if (candidates.length === 0) return;

    const useSwap =
      bossName === "暴躁浣熊魔王" ||
      (bossName === "彩虹終極大魔王" && Math.random() < 0.5);
    const useCookie = bossName === "雪球巨熊魔王";

    if (useSwap && candidates.length >= 2) {
      const i = Math.floor(Math.random() * candidates.length);
      let j = Math.floor(Math.random() * (candidates.length - 1));
      if (j >= i) j++;
      const a = candidates[i];
      const b = candidates[j];
      this.grid[a.r][a.c] = b.tile;
      this.grid[b.r][b.c] = a.tile;
      if (!findValidPair(this.grid, portalRow || 0)) {
        this.grid[a.r][a.c] = a.tile;
        this.grid[b.r][b.c] = b.tile;
      } else {
        this.showToast(`${this.levelConfig.bossEmoji || "🦝"} ${bossName} 偷換了 2 張牌的位置！`);
      }
      return;
    }

    if (useCookie) {
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.tile.cookieHp = 1;
      if (!findValidPair(this.grid, portalRow || 0)) {
        pick.tile.cookieHp = 0;
      } else {
        this.showToast(`${this.levelConfig.bossEmoji || "🐻"} 雪球巨熊丟出一塊雪餅脆殼！`);
      }
      return;
    }

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    pick.tile.locked = true;
    if (!findValidPair(this.grid, portalRow || 0)) {
      pick.tile.locked = false;
    } else {
      this.showToast(`${this.levelConfig.bossEmoji} 魔王吐了一顆泡泡！`);
    }
  }

  clearPairWithUnlock(pair, isWand = false, isFeverAuto = false) {
    if (!pair?.a || !pair?.b || (pair.a.r === pair.b.r && pair.a.c === pair.b.c)) return false;
    const tileA = this.grid[pair.a.r]?.[pair.a.c];
    const tileB = this.grid[pair.b.r]?.[pair.b.c];
    if (!tileA || !tileB || tileA.id === tileB.id || tileA.isObstacle || tileB.isObstacle) return false;

    for (const [pos, tile] of [[pair.a, tileA], [pair.b, tileB]]) {
      const px = this.getCellCenterPx(pos.r, pos.c);
      if (tile.hidden) tile.hidden = false;
      if (tile.locked) {
        tile.locked = false;
        this.effects.spawnBubblePop(px.x, px.y);
      }
      if (tile.cookieHp > 0) {
        tile.cookieHp = 0;
        this.effects.spawnCookieCrack(px.x, px.y, true);
      }
    }

    const path = findPath(this.grid, pair.a, pair.b, this.levelConfig.portalRow || 0) || [pair.a, pair.b];
    return this.executeMatch(pair.a, pair.b, path, isWand, isFeverAuto);
  }

  getAllTileIdsSet() {
    const ids = new Set();
    const { rows, cols } = this.levelConfig;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const t = this.grid[r][c];
        if (t && !t.isObstacle) ids.add(t.id);
      }
    }
    return ids;
  }

  grantBonusReward(x, y) {
    this.audio.playBonus();
    const canAddTime = this.getEffectiveMode() !== "zen" && this.getEffectiveMode() !== "move";
    const pool = canAddTime ? ["time", "hint", "shuffle", "wand", "freeze"] : ["hint", "shuffle", "wand"];
    const pick = pool[Math.floor(Math.random() * pool.length)];

    if (pick === "time") {
      this.timeLeft = Math.min(this.timeLimit, this.timeLeft + SCORE_CONFIG.bonusCardExtraSec);
      this.spawnFloatingText(x, y, `🎁 +${SCORE_CONFIG.bonusCardExtraSec}秒`, "bonus");
      this.showToast(`🎁 驚喜禮物：時間 +${SCORE_CONFIG.bonusCardExtraSec} 秒！`);
    } else {
      this.powerups[pick]++;
      const names = { hint: "提示", shuffle: "洗牌", wand: "魔杖", freeze: "冰凍" };
      this.spawnFloatingText(x, y, `🎁 獲得${names[pick]}!`, "bonus");
      this.showToast(`🎁 獲得${names[pick]}！`);
    }
    this.updatePowerupUI();
  }

  // ==================== 4 大主動道具 ====================

  useHint() {
    if (this.state !== "playing" || this.isBusy) return;
    this.lastActionTime = performance.now();
    this.clearNudgeUI();
    if (this.powerups.hint <= 0) {
      this.audio.playFail();
      this.showToast("提示放大鏡次數已用完囉");
      return;
    }

    const portalRow = this.levelConfig.portalRow || 0;
    const pair = findValidPair(this.grid, portalRow);
    if (!pair) {
      this.showToast("自動施放魔法洗牌！✨");
      shuffleRemaining(this.grid, this.levelConfig.rows, this.levelConfig.cols, portalRow);
      this.renderFullBoard(this.getAllTileIdsSet());
      return;
    }

    this.powerups.hint--;
    this.usedDockPropThisLevel = true;
    this.updatePowerupUI();
    this.audio.playHintProp();
    this.trackQuest("prop_2", 1);
    this.clearHintUI();

    const tileA = this.grid[pair.a.r][pair.a.c];
    const tileB = this.grid[pair.b.r][pair.b.c];
    if (tileA) { tileA.hidden = false; this.hintPairIds.add(tileA.id); }
    if (tileB) { tileB.hidden = false; this.hintPairIds.add(tileB.id); }
    this.renderFullBoard();

    const pHintA = this.getCellCenterPx(pair.a.r, pair.a.c);
    const pHintB = this.getCellCenterPx(pair.b.r, pair.b.c);
    this.effects.spawnHintPulse(pHintA.x, pHintA.y);
    this.effects.spawnHintPulse(pHintB.x, pHintB.y);
    this.effects.spawnLaser(this.convertPathToPixelPoints(pair.path), {
      glowColor: "#4bd8ff",
      width: 4,
      duration: 0.34,
    });
  }

  useShuffle() {
    if (this.state !== "playing" || this.isBusy) return;
    this.lastActionTime = performance.now();
    this.clearNudgeUI();
    if (this.powerups.shuffle <= 0) {
      this.audio.playFail();
      this.showToast("魔法洗牌次數已用完囉");
      return;
    }

    // 使用道具不扣步數！
    this.powerups.shuffle--;
    this.usedDockPropThisLevel = true;
    this.updatePowerupUI();
    this.trackQuest("prop_2", 1);
    this.selectedPos = null;
    this.clearSelectionUI();
    this.clearStarArmedUI();
    this.clearHintUI();
    this.isBusy = true;

    this.audio.playShuffle();
    this.effects.spawnShuffleSwirl();
    this.triggerBoardPunch(false);
    shuffleRemaining(this.grid, this.levelConfig.rows, this.levelConfig.cols, this.levelConfig.portalRow || 0);
    this.renderFullBoard(this.getAllTileIdsSet());
    this.showToast("魔法洗牌完成！✨");
    this.updateHUD();

    this.scheduleTask(() => {
      if (this.getEffectiveMode() === "move" && this.movesLeft <= 0 && countRemainingTiles(this.grid) > 0) {
        this.triggerGameOver("moves");
        return;
      }
      this.isBusy = false;
    }, 220);
  }

  useWand() {
    if (this.state !== "playing" || this.isBusy) return;
    this.lastActionTime = performance.now();
    this.clearNudgeUI();
    this.clearStarArmedUI();
    if (this.powerups.wand <= 0) {
      this.audio.playFail();
      this.showToast("彩虹魔杖次數已用完囉");
      return;
    }

    ensureBoardParity(this.grid, this.levelConfig.rows, this.levelConfig.cols);
    const preferred = this.selectedPos ? { ...this.selectedPos } : null;
    const pair = findAnyMatchablePair(this.grid, preferred);
    if (!pair) {
      this.audio.playFail();
      this.showToast("目前沒有可成對消除的卡牌囉");
      return;
    }

    const wandTileA = this.grid[pair.a.r]?.[pair.a.c];
    const wandTileB = this.grid[pair.b.r]?.[pair.b.c];
    const nameA = (ANIMAL_MAP[wandTileA?.type] || {}).name || "萌寵";
    const nameB = (ANIMAL_MAP[wandTileB?.type] || {}).name || "萌寵";
    if (this.clearPairWithUnlock(pair, true, false)) {
      this.powerups.wand--;
      this.usedDockPropThisLevel = true;
      this.updatePowerupUI();
      this.trackQuest("prop_2", 1);
      const label =
        wandTileA?.type === wandTileB?.type
          ? `${nameA}一對！`
          : `${nameA}＋${nameB}！`;
      this.showToast(`🪄 魔杖消除：${label}`);
    }
  }

  useFreeze() {
    if (this.state !== "playing" || this.isBusy) return;
    this.lastActionTime = performance.now();
    const mode = this.getEffectiveMode();
    if (mode === "zen" || mode === "move") {
      this.audio.playSelect();
      this.showToast("此模式沒有時間限制喔 🌿");
      return;
    }
    if (this.powerups.freeze <= 0) {
      this.audio.playFail();
      this.showToast("時間冰凍次數已用完囉");
      return;
    }
    this.powerups.freeze--;
    this.usedDockPropThisLevel = true;
    this.updatePowerupUI();
    this.trackQuest("prop_2", 1);
    this.freezeLeftMs = Math.max(this.freezeLeftMs, SCORE_CONFIG.freezeDurationMs);
    this.audio.playFreeze();
    this.effects.spawnFreezeBurst();
    this.triggerBoardPunch(false);
    this.showToast("時間冰凍 10 秒！❄️");
    this.updateTimerAndChips();
  }

  // ==================== UI 更新 ====================

  updateHUD(popCombo = false) {
    const isBoss = Boolean(this.levelConfig.isBossStage);
    const isBonus = Boolean(this.levelConfig.isBonusStage);
    this.dom.levelPill.classList.toggle("bonus", isBonus || isBoss);
    this.dom.levelTag.textContent = this.levelConfig.isTutorial
      ? "教學"
      : this.levelConfig.isChallenge
      ? "PK"
      : this.levelConfig.isDaily
        ? "DAY"
        : isBoss
          ? "BOSS"
          : isBonus
            ? "🎉"
            : "LV";
    this.dom.levelValue.textContent =
      this.levelConfig.isDaily || this.levelConfig.isChallenge
        ? "!"
        : this.levelConfig.isTutorial
          ? String(this.level)
          : formatStageCode(this.level);

    const isTutorial = Boolean(this.levelConfig.isTutorial);
    this.dom.scoreValue.textContent = isTutorial ? "—" : this.score.toLocaleString();
    this.dom.gravityChip.textContent = isTutorial
      ? "引導練習"
      : GRAVITY_LABELS[this.levelConfig.gravity] || "靜態";
    const th = getStarThresholds(this.levelConfig, this.getEffectiveMode());
    this.dom.starThresholdChip.textContent = th.shortText;

    // 常駐目標進度徽章
    if (this.dom.goalHudChip) {
      if (isTutorial) {
        this.dom.goalHudChip.textContent = "🎓 教學練習";
      } else if (this.activeGoal?.type === "collect" || this.activeGoal?.type === "combo") {
        const cur = Math.min(this.goalTotal, this.goalProgress);
        this.dom.goalHudChip.textContent = `${this.activeGoal.targetEmoji} ${cur}/${this.goalTotal}`;
      } else if (this.activeGoal?.type === "rescue") {
        const cur = Math.min(this.goalTotal, this.goalProgress);
        this.dom.goalHudChip.textContent = `🫧 已救 ${cur}/${this.goalTotal}`;
      } else if (this.activeGoal?.type === "moves") {
        this.dom.goalHudChip.textContent = `👣 剩 ${this.movesLeft} 步`;
      } else {
        const left = this.grid ? countRemainingTiles(this.grid) : 0;
        this.dom.goalHudChip.textContent = `✨ 剩 ${left} 張`;
      }
    }

    // Boss 血條
    this.dom.bossBanner.classList.toggle("hidden", !isBoss || this.state !== "playing");
    if (isBoss && this.bossMaxPairs > 0) {
      const pct = Math.max(0, Math.round((this.bossPairsLeft / this.bossMaxPairs) * 100));
      this.dom.bossAvatar.textContent = this.levelConfig.bossEmoji || "🦫";
      this.dom.bossName.textContent = this.levelConfig.bossName || "貪吃魔王";
      this.dom.bossHpText.textContent = `${pct}%`;
      this.dom.bossHpFill.style.width = `${pct}%`;
    }

    // 主角技進度徽章
    if (this.activeHero && this.state === "playing") {
      this.dom.heroChip.classList.remove("hidden");
      this.dom.heroChip.textContent = `${this.activeHero.emoji} ${this.heroProgress}/${SCORE_CONFIG.heroPairsRequired}`;
    } else {
      this.dom.heroChip.classList.add("hidden");
    }

    // 好友挑戰鬼影標竿
    if (this.challengeInfo && this.state === "playing") {
      this.dom.ghostChip.classList.remove("hidden");
      const diff = this.score - this.challengeInfo.target;
      this.dom.ghostChip.textContent = diff >= 0 ? "領先好友 🔥" : `差 ${Math.abs(diff).toLocaleString()}`;
    } else {
      this.dom.ghostChip.classList.add("hidden");
    }

    this.dom.feverFill.style.width = `${this.feverLeftMs > 0 ? 100 : this.feverCharge}%`;
    this.dom.feverTrack.classList.toggle("full", this.feverLeftMs > 0);

    if (!isTutorial && this.combo >= 2) {
      this.dom.comboValue.textContent = `x${this.combo}`;
      this.dom.comboBadge.classList.remove("hidden");
      if (popCombo) {
        this.dom.comboBadge.classList.remove("pop");
        void this.dom.comboBadge.offsetWidth;
        this.dom.comboBadge.classList.add("pop");
      }
    } else {
      this.dom.comboBadge.classList.add("hidden");
    }

    this.updateTimerAndChips();
  }

  updateTimerAndChips() {
    const mode = this.getEffectiveMode();
    const isFrozen = this.freezeLeftMs > 0;
    const isFever = this.feverLeftMs > 0;
    let isUrgent = false;
    let isCritical = false;

    if (this.levelConfig.isTutorial) {
      this.dom.timerTrack.classList.add("zen");
      this.dom.timerTrack.classList.remove("danger", "frozen");
      this.dom.timerFill.style.width = "100%";
      this.dom.timerIcon.textContent = "🎓";
      this.dom.timerText.textContent = `教學 ${this.levelConfig.tutorialStage}/2`;
      this.urgentNotified = false;
    } else if (mode === "zen") {
      this.dom.timerTrack.classList.add("zen");
      this.dom.timerTrack.classList.remove("danger", "frozen");
      this.dom.timerFill.style.width = "100%";
      this.dom.timerIcon.textContent = "🌿";
      this.dom.timerText.textContent = "放空模式";
      this.urgentNotified = false;
    } else if (this.isMovesGoal()) {
      const ratio = this.moveLimit > 0 ? Math.max(0, Math.min(1, this.movesLeft / this.moveLimit)) : 0;
      const isDanger = this.movesLeft <= 5;
      isUrgent = this.state === "playing" && this.movesLeft <= 5 && this.movesLeft > 0;
      this.dom.timerTrack.classList.remove("zen", "frozen");
      this.dom.timerTrack.classList.toggle("danger", isDanger);
      this.dom.timerFill.style.width = `${ratio * 100}%`;
      this.dom.timerIcon.textContent = "👣";
      this.dom.timerText.textContent = `${this.movesLeft} 步`;
    } else {
      const ratio = this.timeLimit > 0 ? Math.max(0, Math.min(1, this.timeLeft / this.timeLimit)) : 0;
      const secs = Math.ceil(this.timeLeft);
      const isDanger = ratio <= 0.2 && !isFrozen;
      isUrgent = this.state === "playing" && ratio <= 0.3 && ratio > 0 && !isFrozen;
      isCritical = isUrgent && ratio <= 0.15;

      if (ratio > 0.3) this.urgentNotified = false;
      else if (isUrgent && !this.urgentNotified) {
        this.urgentNotified = true;
        this.showToast("時間快到囉！音樂加速衝刺 ⏰");
      }

      this.dom.timerTrack.classList.remove("zen");
      this.dom.timerTrack.classList.toggle("frozen", isFrozen);
      this.dom.timerTrack.classList.toggle("danger", isDanger);
      this.dom.timerTrack.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      this.dom.timerFill.style.width = `${ratio * 100}%`;
      this.dom.timerIcon.textContent = isFrozen ? "❄️" : "⏱";
      this.dom.timerText.textContent = `${secs}s`;
    }

    this.dom.boardGrid.classList.toggle("urgent", isUrgent);
    this.dom.boardGrid.classList.toggle("critical", isCritical);
    this.dom.boardStage.classList.toggle("urgent", isUrgent);
    this.dom.boardStage.classList.toggle("critical", isCritical);
    this.audio.setUrgentTempo(isUrgent);

    this.dom.feverFill.style.width = `${isFever ? 100 : this.feverCharge}%`;
    this.dom.feverTrack.classList.toggle("full", isFever);

    this.dom.feverChip.classList.toggle("hidden", !isFever);
    if (isFever) this.dom.feverChip.textContent = `FEVER ×2 ${Math.ceil(this.feverLeftMs / 1000)}s`;
    this.dom.freezeChip.classList.toggle("hidden", !isFrozen);
    if (isFrozen) this.dom.freezeChip.textContent = `冰凍 ${Math.ceil(this.freezeLeftMs / 1000)}s`;
    if (this.dom.streakChip) {
      const showStreak = this.winStreak >= 2 && this.tutorialStage === 0;
      this.dom.streakChip.classList.toggle("hidden", !showStreak);
      if (showStreak) this.dom.streakChip.textContent = `🔥 連勝×${this.winStreak}`;
    }

    this.updateStatusOverlays();
  }

  updateStatusOverlays() {
    const isPlaying = this.state === "playing";
    const isFrozen = this.freezeLeftMs > 0 && isPlaying;
    const isFever = this.feverLeftMs > 0 && isPlaying;
    if (!isPlaying) {
      this.dom.boardGrid.classList.remove("urgent", "critical");
      this.dom.boardStage.classList.remove("urgent", "critical");
      this.audio.setUrgentTempo(false);
    }
    this.dom.freezeOverlay.classList.toggle("active", isFrozen);
    this.dom.feverOverlay.classList.toggle("active", isFever);
    this.effects.setFeverActive(isFever);
  }

  updatePowerupUI() {
    const noTimer = this.isNoTimerActive();
    // 底部 4 大道具列全程維持 4 格一致，不隱藏、不縮減、不跳版面
    this.dom.btnFreeze.classList.remove("hidden");
    this.dom.bottomDock.classList.remove("no-freeze");

    const map = [
      { btn: this.dom.btnHint, badge: this.dom.badgeHint, count: this.powerups.hint, disabledOverride: false },
      { btn: this.dom.btnShuffle, badge: this.dom.badgeShuffle, count: this.powerups.shuffle, disabledOverride: false },
      { btn: this.dom.btnWand, badge: this.dom.badgeWand, count: this.powerups.wand, disabledOverride: false },
      { btn: this.dom.btnFreeze, badge: this.dom.badgeFreeze, count: this.powerups.freeze, disabledOverride: noTimer },
    ];
    for (const item of map) {
      if (item.disabledOverride) {
        item.badge.textContent = "—";
        item.badge.classList.add("zero");
        item.btn.disabled = true;
      } else {
        item.badge.textContent = String(item.count);
        item.badge.classList.toggle("zero", item.count <= 0);
        item.btn.disabled = item.count <= 0;
      }
    }
  }

  spawnFloatingText(x, y, text, variant = "score") {
    const el = document.createElement("div");
    el.className = `float-text ${variant}`;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.dom.floatLayer.appendChild(el);
    setTimeout(() => el.remove(), 980);
  }

  showToast(message) {
    this.dom.toastBanner.textContent = message;
    this.dom.toastBanner.classList.remove("hidden");
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.dom.toastBanner.classList.add("hidden"), 2100);
  }
}

window.cuteOnetGame = new CuteOnetGame();
