/**
 * 萌寵連連看 Cute Animal Onet — 遊戲主控制器（完整 1~3 波擴充版）
 * 狀態機：title / playing / paused / cleared / gameover
 * 包含：
 * - 四季場景主題輪替與飄落微粒
 * - Fever 集氣能量條與自動爆發免費雷射
 * - 連萌爆擊（連續同種動物 ×1.5）、閒置 6 秒悄悄提示、≤30% BGM 加速與震動
 * - 肉鴿三選一萌寵祝福、每 5 關派對獎勵關
 * - 餅乾脆牆（2 層）、固定石頭路障、神秘問號牌、泡泡封鎖
 * - 20 種萌寵互動圖鑑冊（點擊聽叫聲＋銅銀金星）、三星評價、今日挑戰
 */

import {
  ANIMALS,
  ANIMAL_MAP,
  BGM_STYLES,
  BLESSINGS,
  GRAVITY_LABELS,
  INITIAL_POWERUPS,
  SCORE_CONFIG,
  STORAGE_KEYS,
  WILDCARD_TYPE,
  getLevelConfig,
  getTodaySeedInfo,
} from "./config.js";
import {
  applyGravity,
  countRemainingTiles,
  ensureBoardParity,
  generateBoard,
  shuffleRemaining,
  unlockAdjacentBubbles,
} from "./board.js";
import {
  findAnyMatchablePair,
  findPath,
  findValidPair,
} from "./pathfinder.js";
import { EffectsEngine } from "./effects.js";
import { AudioEngine } from "./audio.js";

class CuteOnetGame {
  constructor() {
    this.dom = {
      app: document.getElementById("app"),
      seasonParticles: document.getElementById("season-particles"),
      playfieldWrap: document.getElementById("playfield-wrap"),
      boardStage: document.getElementById("board-stage"),
      boardGrid: document.getElementById("board-grid"),
      fxCanvas: document.getElementById("fx-canvas"),
      floatLayer: document.getElementById("float-layer"),
      toastBanner: document.getElementById("toast-banner"),
      freezeOverlay: document.getElementById("freeze-overlay"),
      feverOverlay: document.getElementById("fever-overlay"),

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
      gravityChip: document.getElementById("gravity-chip"),
      feverChip: document.getElementById("fever-chip"),
      freezeChip: document.getElementById("freeze-chip"),
      scoreValue: document.getElementById("score-value"),
      comboBadge: document.getElementById("combo-badge"),
      comboValue: document.getElementById("combo-value"),

      // Bottom Dock
      btnHint: document.getElementById("btn-hint"),
      btnShuffle: document.getElementById("btn-shuffle"),
      btnWand: document.getElementById("btn-wand"),
      btnFreeze: document.getElementById("btn-freeze"),
      badgeHint: document.getElementById("badge-hint"),
      badgeShuffle: document.getElementById("badge-shuffle"),
      badgeWand: document.getElementById("badge-wand"),
      badgeFreeze: document.getElementById("badge-freeze"),

      // Screens
      screenTitle: document.getElementById("screen-title"),
      screenPause: document.getElementById("screen-pause"),
      screenClear: document.getElementById("screen-clear"),
      screenDex: document.getElementById("screen-dex"),
      screenGameOver: document.getElementById("screen-gameover"),

      // Title
      titleBestScore: document.getElementById("title-best-score"),
      titleBestLevel: document.getElementById("title-best-level"),
      titleTotalStars: document.getElementById("title-total-stars"),
      titleDexCount: document.getElementById("title-dex-count"),
      dailyDesc: document.getElementById("daily-desc"),
      modeTimed: document.getElementById("mode-timed"),
      modeDaily: document.getElementById("mode-daily"),
      modeZen: document.getElementById("mode-zen"),
      btnStart: document.getElementById("btn-start"),
      btnOpenDex: document.getElementById("btn-open-dex"),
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

      // Clear + Blessings
      clearStars: document.getElementById("clear-stars"),
      clearTitle: document.getElementById("clear-title"),
      clearSubtitle: document.getElementById("clear-subtitle"),
      clearScore: document.getElementById("clear-score"),
      clearBonus: document.getElementById("clear-bonus"),
      clearCombo: document.getElementById("clear-combo"),
      clearTotal: document.getElementById("clear-total"),
      blessingSection: document.getElementById("blessing-section"),
      blessingChoices: document.getElementById("blessing-choices"),
      clearNextHint: document.getElementById("clear-next-hint"),
      btnNextLevel: document.getElementById("btn-next-level"),

      // Collection Book (Dex)
      btnCloseDex: document.getElementById("btn-close-dex"),
      dexProgressText: document.getElementById("dex-progress-text"),
      dexSpotIcon: document.getElementById("dex-spot-icon"),
      dexSpotName: document.getElementById("dex-spot-name"),
      dexSpotStars: document.getElementById("dex-spot-stars"),
      dexSpotBio: document.getElementById("dex-spot-bio"),
      dexGrid: document.getElementById("dex-grid"),

      // Game Over
      overScore: document.getElementById("over-score"),
      overLevel: document.getElementById("over-level"),
      overBestScore: document.getElementById("over-best-score"),
      overBestLevel: document.getElementById("over-best-level"),
      newRecordRibbon: document.getElementById("new-record-ribbon"),
      btnRetry: document.getElementById("btn-retry"),
      btnOverHome: document.getElementById("btn-over-home"),
    };

    this.effects = new EffectsEngine(this.dom.fxCanvas);
    this.audio = new AudioEngine();

    // 持久化資料
    this.prefs = this.loadPrefs();
    this.dexCounts = this.loadJson(STORAGE_KEYS.dexCounts, {});
    this.levelStars = this.loadJson(STORAGE_KEYS.levelStars, {});
    this.dailyRecord = this.loadJson(STORAGE_KEYS.dailyRecord, {});

    this.audio.setBgmMuted(this.prefs.bgmMuted);
    this.audio.setSfxMuted(this.prefs.sfxMuted);
    this.audio.setStyle(this.prefs.bgmStyle);

    // 狀態機與執行資料
    this.state = "title";
    this.dexReturnState = "title";
    this.level = 1;
    this.levelConfig = getLevelConfig(1, {}, this.prefs.gameMode);
    this.currentSeasonId = "";
    this.grid = null;
    this.score = 0;
    this.levelScore = 0;
    this.combo = 0;
    this.maxComboLevel = 1;
    this.lastMatchTime = 0;
    this.lastClearedAnimalType = null;
    this.lastActionTime = performance.now();

    this.timeLeft = 0;
    this.timeLimit = 95;
    this.elapsedDailySec = 0;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.feverCharge = 0;
    this.pendingFeverAutoBlast = false;
    this.urgentNotified = false;
    this.brokeRecordThisRun = false;

    this.powerups = { ...INITIAL_POWERUPS };
    this.perks = {}; // 肉鴿祝福累計
    this.selectedPos = null;
    this.hintPairIds = new Set();
    this.nudgePairIds = new Set();
    this.removingIds = new Set();

    // 競態防護
    this.isBusy = false;
    this.sessionToken = 0;
    this.pendingTimers = new Set();
    this.toastTimer = null;

    // 動物圖片探測快取
    this.imageStatus = new Map();

    // 版面幾何快取
    this.layout = {
      tileSize: 48,
      gap: 5,
      padX: 12,
      padY: 12,
      stageW: 0,
      stageH: 0,
    };

    this.loopRafId = null;
    this.lastFrameTs = 0;
    this.resizeObserver = null;

    this.bindEvents();
    this.syncPrefsUI();
    this.updateTitleStats();
    this.renderPlaceholderLevel();
    this.startMainLoop();
  }

  // ==================== 持久化 ====================

  loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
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
    const safeMode = mode === "zen" || mode === "daily" ? mode : "timed";

    return {
      bestScore: readInt(STORAGE_KEYS.bestScore, 0),
      bestLevel: Math.max(1, readInt(STORAGE_KEYS.bestLevel, 1)),
      bgmMuted: readBool(STORAGE_KEYS.bgmMuted, false),
      sfxMuted: readBool(STORAGE_KEYS.sfxMuted, false),
      bgmStyle: readInt(STORAGE_KEYS.bgmStyle, 0) % BGM_STYLES.length,
      gameMode: safeMode,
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

  getTotalStars() {
    return Object.values(this.levelStars).reduce((sum, s) => sum + (Number(s) || 0), 0);
  }

  getDexUnlockedCount() {
    return ANIMALS.filter((a) => (this.dexCounts[a.type] || 0) > 0).length;
  }

  updateRecords() {
    let brokeRecord = false;
    if (this.prefs.gameMode !== "daily") {
      if (this.score > this.prefs.bestScore) {
        this.prefs.bestScore = this.score;
        this.savePref(STORAGE_KEYS.bestScore, this.score);
        brokeRecord = true;
        this.brokeRecordThisRun = true;
      }
      if (this.level > this.prefs.bestLevel) {
        this.prefs.bestLevel = this.level;
        this.savePref(STORAGE_KEYS.bestLevel, this.level);
        brokeRecord = true;
        this.brokeRecordThisRun = true;
      }
    }
    return brokeRecord;
  }

  // ==================== 四季場景主題 ====================

  applySeason(season) {
    if (!season || season.id === this.currentSeasonId) return;
    this.currentSeasonId = season.id;
    this.dom.app.setAttribute("data-season", season.id);
    this.dom.seasonChip.textContent = `${season.icon} ${season.name.slice(0, 1)}`;

    // 生成輕量四季飄落微粒
    const frag = document.createDocumentFragment();
    const flakes = season.particles || ["🌸"];
    const count = 9;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "season-flake";
      span.textContent = flakes[i % flakes.length];
      span.style.left = `${(i * 11 + 4) % 96}%`;
      span.style.fontSize = `${11 + (i % 3) * 4}px`;
      span.style.animationDuration = `${8 + (i % 4) * 2.8}s`;
      span.style.animationDelay = `${-(i * 1.4)}s`;
      frag.appendChild(span);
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
      if (document.hidden && this.state === "playing") {
        this.pauseGame();
      }
    });

    // 標題畫面模式
    this.dom.modeTimed.addEventListener("click", () => this.selectMode("timed"));
    this.dom.modeDaily.addEventListener("click", () => this.selectMode("daily"));
    this.dom.modeZen.addEventListener("click", () => this.selectMode("zen"));
    this.dom.btnStart.addEventListener("click", () => {
      this.audio.initOrUnlock();
      this.audio.playSelect();
      this.startNewGame();
    });

    // 圖鑑
    this.dom.btnOpenDex.addEventListener("click", () => this.openDex("title"));
    this.dom.btnPauseDex.addEventListener("click", () => this.openDex("paused"));
    this.dom.btnCloseDex.addEventListener("click", () => this.closeDex());

    // 音量切換
    this.dom.titleToggleBgm.addEventListener("click", () => this.toggleBgmMute());
    this.dom.titleToggleSfx.addEventListener("click", () => this.toggleSfxMute());
    this.dom.pauseToggleBgm.addEventListener("click", () => this.toggleBgmMute());
    this.dom.pauseToggleSfx.addEventListener("click", () => this.toggleSfxMute());

    // 曲風切換
    this.dom.btnMusicStyle.addEventListener("click", () => this.cycleBgmStyle());
    this.dom.pauseCycleBgm.addEventListener("click", () => this.cycleBgmStyle());

    // 暫停選單
    this.dom.btnPause.addEventListener("click", () => {
      if (this.state === "playing") this.pauseGame();
      else if (this.state === "paused") this.resumeGame();
    });
    this.dom.btnResume.addEventListener("click", () => this.resumeGame());
    this.dom.btnRestart.addEventListener("click", () => this.startNewGame());
    this.dom.btnHome.addEventListener("click", () => this.returnToTitle());

    // 結算與結束按鈕
    this.dom.btnNextLevel.addEventListener("click", () => {
      this.audio.playSelect();
      if (this.prefs.gameMode === "daily") {
        this.returnToTitle();
      } else {
        this.advanceToNextLevel();
      }
    });
    this.dom.btnRetry.addEventListener("click", () => {
      this.audio.playSelect();
      this.startNewGame();
    });
    this.dom.btnOverHome.addEventListener("click", () => this.returnToTitle());

    // 底部 4 大主動道具
    this.dom.btnHint.addEventListener("click", () => this.useHint());
    this.dom.btnShuffle.addEventListener("click", () => this.useShuffle());
    this.dom.btnWand.addEventListener("click", () => this.useWand());
    this.dom.btnFreeze.addEventListener("click", () => this.useFreeze());

    // 棋盤點擊事件委派
    this.dom.boardGrid.addEventListener("pointerdown", (e) => {
      const tileEl = e.target.closest(".tile");
      if (!tileEl) return;
      e.preventDefault();
      const r = parseInt(tileEl.dataset.r, 10);
      const c = parseInt(tileEl.dataset.c, 10);
      if (Number.isFinite(r) && Number.isFinite(c)) {
        this.handleTileTap(r, c);
      }
    });
  }

  // ==================== 計時器與狀態管理 ====================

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
    for (const id of this.pendingTimers) {
      clearTimeout(id);
    }
    this.pendingTimers.clear();
  }

  selectMode(mode) {
    this.prefs.gameMode = mode === "zen" || mode === "daily" ? mode : "timed";
    this.savePref(STORAGE_KEYS.gameMode, this.prefs.gameMode);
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
    const m = this.prefs.gameMode;
    this.dom.modeTimed.classList.toggle("active", m === "timed");
    this.dom.modeDaily.classList.toggle("active", m === "daily");
    this.dom.modeZen.classList.toggle("active", m === "zen");

    const modeLabels = {
      timed: "闖關模式（倒數）",
      daily: "今日挑戰（同盤）",
      zen: "放空模式（無時限）",
    };
    this.dom.pauseModeText.textContent = modeLabels[m];

    const { dateKey } = getTodaySeedInfo();
    const bestToday = this.dailyRecord[dateKey];
    this.dom.dailyDesc.textContent = bestToday ? `最佳 ${bestToday}s` : "每日同盤";

    const bgmOn = !this.prefs.bgmMuted;
    const sfxOn = !this.prefs.sfxMuted;
    this.dom.titleToggleBgm.textContent = `🎵 ${bgmOn ? "開" : "關"}`;
    this.dom.titleToggleSfx.textContent = `🔔 ${sfxOn ? "開" : "關"}`;
    this.dom.bgmIcon.textContent = bgmOn ? "🎵" : "🔇";

    this.dom.pauseToggleBgm.textContent = bgmOn ? "開" : "關";
    this.dom.pauseToggleBgm.classList.toggle("on", bgmOn);
    this.dom.pauseToggleSfx.textContent = sfxOn ? "開" : "關";
    this.dom.pauseToggleSfx.classList.toggle("on", sfxOn);

    const styleMeta = this.audio.getStyleMeta();
    this.dom.bgmLabel.textContent = styleMeta.code;
    this.dom.pauseCycleBgm.textContent = styleMeta.name;

    // 暫停畫面顯示已獲肉鴿祝福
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
    this.dom.titleBestLevel.textContent = String(this.prefs.bestLevel);
    this.dom.titleTotalStars.textContent = `⭐${this.getTotalStars()}`;
    this.dom.titleDexCount.textContent = `${this.getDexUnlockedCount()}/20`;
    this.syncPrefsUI();
  }

  setScreenOverlay(state) {
    this.dom.screenTitle.classList.toggle("hidden", state !== "title");
    this.dom.screenPause.classList.toggle("hidden", state !== "paused");
    this.dom.screenClear.classList.toggle("hidden", state !== "cleared");
    this.dom.screenDex.classList.toggle("hidden", state !== "dex");
    this.dom.screenGameOver.classList.toggle("hidden", state !== "gameover");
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

  startNewGame() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);

    this.level = 1;
    this.score = 0;
    this.perks = {};
    this.feverCharge = 0;
    this.brokeRecordThisRun = false;
    this.powerups = { ...INITIAL_POWERUPS };
    this.setupLevel(this.level, true);
    this.audio.startBgm(this.prefs.bgmStyle);
  }

  advanceToNextLevel() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);

    this.level++;
    if ((this.level - 1) % 3 === 0) {
      const nextStyle = this.audio.cycleStyle();
      this.prefs.bgmStyle = nextStyle.id;
      this.savePref(STORAGE_KEYS.bgmStyle, nextStyle.id);
      this.syncPrefsUI();
    }

    this.setupLevel(this.level, false);
  }

  setupLevel(levelNum, isFreshGame) {
    this.levelConfig = getLevelConfig(levelNum, this.perks, this.prefs.gameMode);
    this.levelConfig.bubblePopBonus = (this.perks.bubble_pop || 0) * 2;
    this.applySeason(this.levelConfig.season);

    this.grid = generateBoard(this.levelConfig);
    this.levelScore = 0;
    this.combo = 0;
    this.maxComboLevel = 1;
    this.lastMatchTime = 0;
    this.lastClearedAnimalType = null;
    this.lastActionTime = performance.now();
    this.selectedPos = null;
    this.hintPairIds.clear();
    this.nudgePairIds.clear();
    this.removingIds.clear();
    this.isBusy = false;

    this.timeLimit = this.levelConfig.timeLimit;
    this.timeLeft = this.levelConfig.timeLimit;
    this.elapsedDailySec = 0;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.pendingFeverAutoBlast = false;
    this.urgentNotified = false;

    this.updateRecords();
    this.state = "playing";
    this.setScreenOverlay("playing");
    this.calculateAndApplyLayout();
    this.renderFullBoard();
    this.updateHUD();
    this.updatePowerupUI();

    if (this.levelConfig.isDaily) {
      this.showToast(`📅 今日挑戰 ${this.levelConfig.dateKey} 開始！`);
    } else if (this.levelConfig.isBonusStage) {
      this.showToast("🎉 萌寵派對獎勵關！狂飆高分與道具！");
    } else if (!isFreshGame) {
      const grav = GRAVITY_LABELS[this.levelConfig.gravity] || "靜態";
      const seasonText = this.levelConfig.season?.name || "";
      this.showToast(`第 ${levelNum} 關 • ${seasonText} • ${grav}`);
    } else if (this.prefs.gameMode === "zen") {
      this.showToast("放空模式啟動，享受四季萌寵連線 🌿");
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

  returnToTitle() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.effects.clearAll();
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);
    this.audio.stopBgm();
    this.isBusy = false;
    this.freezeLeftMs = 0;
    this.feverLeftMs = 0;
    this.state = "title";
    this.updateTitleStats();
    this.setScreenOverlay("title");
    this.updateStatusOverlays();
  }

  // ==================== 20 種萌寵互動圖鑑冊 ====================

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
    this.dom.dexProgressText.textContent = `點擊萌寵聽牠的叫聲！（已解鎖 ${unlocked}/20）`;

    const frag = document.createDocumentFragment();
    for (const animal of ANIMALS) {
      const count = this.dexCounts[animal.type] || 0;
      const tier = this.getDexTier(count);
      const stars = tier === 3 ? "★★★" : tier === 2 ? "★★" : tier === 1 ? "★" : "・";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dex-item ${count > 0 ? `tier-${tier}` : "locked-dex"}`;

      const img = document.createElement("img");
      img.src = animal.img;
      img.alt = animal.name;
      img.draggable = false;
      btn.appendChild(img);

      const nameEl = document.createElement("span");
      nameEl.className = "dex-name";
      nameEl.textContent = animal.name;
      btn.appendChild(nameEl);

      const metaEl = document.createElement("span");
      metaEl.className = "dex-meta";
      metaEl.textContent = `${stars} ${count}`;
      btn.appendChild(metaEl);

      btn.addEventListener("click", () => {
        this.audio.initOrUnlock();
        this.audio.playAnimalVoice(animal.type);
        btn.classList.remove("pop");
        void btn.offsetWidth;
        btn.classList.add("pop");

        const nextTarget = tier === 0 ? 10 : tier === 1 ? 30 : tier === 2 ? 80 : null;
        const progressLabel = nextTarget ? `已消除 ${count}/${nextTarget}` : `大師滿級 (${count}次)`;

        this.dom.dexSpotIcon.innerHTML = `<img src="${animal.img}" alt="${animal.name}" />`;
        this.dom.dexSpotName.textContent = `${animal.name} (${progressLabel})`;
        this.dom.dexSpotStars.textContent = tier > 0 ? "⭐".repeat(tier) : "🔒";
        this.dom.dexSpotBio.textContent = animal.bio;
      });

      frag.appendChild(btn);
    }

    this.dom.dexGrid.innerHTML = "";
    this.dom.dexGrid.appendChild(frag);
  }

  // ==================== 過關結算 + 三星評分 + 三選一祝福 ====================

  triggerLevelClear() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.isBusy = true;
    this.state = "cleared";
    this.effects.setFeverActive(false);
    this.effects.spawnConfettiBurst();
    this.audio.setUrgentTempo(false);
    this.audio.playClear();

    const isDaily = Boolean(this.levelConfig.isDaily);
    const isZen = this.prefs.gameMode === "zen";
    const timeBonus = !isZen
      ? Math.max(0, Math.round(this.timeLeft) * SCORE_CONFIG.timeBonusPerSec)
      : 0;
    this.score += timeBonus;

    // 計算三星評分
    const ratio = this.timeLimit > 0 ? this.timeLeft / this.timeLimit : 0;
    let stars = 1;
    if (isZen) {
      stars = this.maxComboLevel >= 5 ? 3 : this.maxComboLevel >= 3 ? 2 : 1;
    } else {
      stars = ratio >= 0.4 || this.maxComboLevel >= 5 ? 3 : ratio >= 0.2 ? 2 : 1;
    }

    if (isDaily) {
      const clearSec = Math.max(1, Math.round(this.elapsedDailySec));
      const { dateKey } = getTodaySeedInfo();
      if (!this.dailyRecord[dateKey] || clearSec < this.dailyRecord[dateKey]) {
        this.dailyRecord[dateKey] = clearSec;
        this.saveJson(STORAGE_KEYS.dailyRecord, this.dailyRecord);
      }
    } else {
      const prevStars = this.levelStars[String(this.level)] || 0;
      if (stars > prevStars) {
        this.levelStars[String(this.level)] = stars;
        this.saveJson(STORAGE_KEYS.levelStars, this.levelStars);
      }
    }

    this.updateRecords();
    this.updateHUD();

    this.dom.clearStars.textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    this.dom.clearTitle.textContent = isDaily
      ? "今日挑戰成功！"
      : this.levelConfig.isBonusStage
        ? "派對獎勵關大豐收！"
        : "太棒啦！過關囉";
    this.dom.clearSubtitle.textContent = isDaily
      ? `完成耗時 ${Math.round(this.elapsedDailySec)} 秒`
      : `第 ${this.level} 關 完成`;
    this.dom.clearScore.textContent = this.levelScore.toLocaleString();
    this.dom.clearBonus.textContent = isZen ? "放空模式" : `+${timeBonus.toLocaleString()}`;
    this.dom.clearCombo.textContent = `x${this.maxComboLevel}`;
    this.dom.clearTotal.textContent = this.score.toLocaleString();

    if (isDaily) {
      this.dom.blessingSection.classList.add("hidden");
      this.dom.btnNextLevel.classList.remove("hidden");
      this.dom.btnNextLevel.textContent = "返回首頁 ➡️";
      this.dom.clearNextHint.textContent = "明天會有全新的每日挑戰棋盤喔！";
    } else {
      const nextCfg = getLevelConfig(this.level + 1, this.perks, this.prefs.gameMode);
      const nextGrav = GRAVITY_LABELS[nextCfg.gravity] || "靜態";
      const nextDesc = nextCfg.isBonusStage
        ? `下一關：第 ${nextCfg.level} 關 🎉 萌寵派對獎勵關！`
        : `下一關：第 ${nextCfg.level} 關（${nextCfg.season.icon} ${nextCfg.season.name} • ${nextGrav}）`;
      this.dom.clearNextHint.textContent = nextDesc;

      this.renderBlessingChoices();
      this.dom.blessingSection.classList.remove("hidden");
      this.dom.btnNextLevel.classList.add("hidden");
    }

    this.setScreenOverlay("cleared");
  }

  renderBlessingChoices() {
    const pool = [...BLESSINGS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picks = pool.slice(0, 3);
    const frag = document.createDocumentFragment();

    for (const perk of picks) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "blessing-card";
      card.innerHTML = `
        <span class="blessing-icon">${perk.icon}</span>
        <span class="blessing-name">${perk.name}</span>
        <span class="blessing-desc">${perk.desc}</span>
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

    if (perk.id === "gift_powerup") {
      const keys = ["hint", "shuffle", "wand", "freeze"];
      for (let i = 0; i < 2; i++) {
        const k = keys[Math.floor(Math.random() * keys.length)];
        this.powerups[k]++;
      }
      this.updatePowerupUI();
    }

    this.showToast(`獲得祝福：${perk.icon} ${perk.name}！`);
    this.advanceToNextLevel();
  }

  triggerGameOver() {
    this.sessionToken++;
    this.clearPendingTasks();
    this.isBusy = true;
    this.state = "gameover";
    this.effects.setFeverActive(false);
    this.audio.setUrgentTempo(false);
    this.audio.playGameOver();

    this.updateRecords();
    const brokeRecord = this.brokeRecordThisRun;

    this.dom.overScore.textContent = this.score.toLocaleString();
    this.dom.overLevel.textContent = String(this.level);
    this.dom.overBestScore.textContent = this.prefs.bestScore.toLocaleString();
    this.dom.overBestLevel.textContent = String(this.prefs.bestLevel);
    this.dom.newRecordRibbon.classList.toggle("hidden", !brokeRecord);

    this.setScreenOverlay("gameover");
  }

  // ==================== 主迴圈（時間 / Fever / 冰凍 / 閒置提示） ====================

  startMainLoop() {
    this.lastFrameTs = performance.now();
    const step = (now) => {
      const dtMs = Math.min(100, Math.max(0, now - this.lastFrameTs));
      this.lastFrameTs = now;

      if (this.state === "playing") {
        let dirtyHud = false;

        if (this.feverLeftMs > 0) {
          this.feverLeftMs = Math.max(0, this.feverLeftMs - dtMs);
          dirtyHud = true;
        }

        if (this.freezeLeftMs > 0) {
          this.freezeLeftMs = Math.max(0, this.freezeLeftMs - dtMs);
          dirtyHud = true;
        } else if (this.prefs.gameMode !== "zen") {
          this.timeLeft = Math.max(0, this.timeLeft - dtMs / 1000);
          if (this.levelConfig.isDaily) this.elapsedDailySec += dtMs / 1000;
          dirtyHud = true;
          if (this.timeLeft <= 0 && !this.isBusy) {
            this.triggerGameOver();
          }
        }

        const comboWindow =
          SCORE_CONFIG.comboWindowMs + (this.perks.combo_window || 0) * 1500;
        if (this.combo > 0 && now - this.lastMatchTime > comboWindow) {
          this.combo = 0;
          this.dom.comboBadge.classList.add("hidden");
        }

        // 閒置 6 秒悄悄提示一對合法卡牌
        if (
          !this.isBusy &&
          this.hintPairIds.size === 0 &&
          this.nudgePairIds.size === 0 &&
          now - this.lastActionTime >= SCORE_CONFIG.idleHintMs
        ) {
          this.triggerIdleNudge();
        }

        if (dirtyHud) {
          this.updateTimerAndChips();
        }
      }

      this.loopRafId = requestAnimationFrame(step);
    };
    this.loopRafId = requestAnimationFrame(step);
  }

  triggerIdleNudge() {
    const pair = findValidPair(this.grid);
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
    this.dom.boardGrid
      .querySelectorAll(".tile.nudge")
      .forEach((el) => el.classList.remove("nudge"));
  }

  // ==================== 版面幾何計算 ====================

  calculateAndApplyLayout() {
    if (!this.levelConfig) return;
    const { cols, rows } = this.levelConfig;
    const rect = this.dom.playfieldWrap.getBoundingClientRect();
    const availW = Math.max(220, rect.width - 12);
    const availH = Math.max(220, rect.height - 8);

    const gap = cols >= 7 ? 4 : 5;
    const padX = Math.max(10, Math.round(availW * 0.032));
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

  // ==================== 棋盤渲染 ====================

  renderFullBoard(movedIds = new Set()) {
    const { rows, cols } = this.levelConfig;
    const frag = document.createDocumentFragment();

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const slot = document.createElement("div");
        slot.className = "tile-slot";
        slot.dataset.r = String(r);
        slot.dataset.c = String(c);

        const tile = this.grid[r][c];
        if (tile) {
          slot.appendChild(this.createTileElement(tile, r, c, movedIds.has(tile.id)));
        }
        frag.appendChild(slot);
      }
    }

    this.dom.boardGrid.innerHTML = "";
    this.dom.boardGrid.appendChild(frag);
  }

  createTileElement(tile, r, c, isSettling = false) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "tile";
    el.dataset.id = String(tile.id);
    el.dataset.type = tile.type;
    el.dataset.r = String(r);
    el.dataset.c = String(c);

    // 固定石頭路障
    if (tile.isObstacle) {
      el.classList.add("obstacle");
      el.setAttribute("aria-label", "石頭路障");
      const stone = document.createElement("span");
      stone.className = "obstacle-glyph";
      stone.textContent = "🪨";
      el.appendChild(stone);
      return el;
    }

    // 神秘問號牌背面
    if (tile.hidden) {
      el.classList.add("mystery");
      el.setAttribute("aria-label", "神秘問號牌");
      const q = document.createElement("span");
      q.className = "mystery-face";
      q.textContent = "?";
      el.appendChild(q);
      if (isSettling) el.classList.add("settling");
      return el;
    }

    const meta = ANIMAL_MAP[tile.type] || ANIMAL_MAP[WILDCARD_TYPE];
    el.setAttribute("aria-label", meta.name);

    if (tile.type === WILDCARD_TYPE) el.classList.add("special-wildcard");
    else if (tile.special === "bonus") el.classList.add("special-bonus");
    else if (tile.special === "fever") el.classList.add("special-fever");

    if (tile.locked || tile.cookieHp > 0) el.classList.add("locked");
    if (this.selectedPos && this.selectedPos.r === r && this.selectedPos.c === c) {
      el.classList.add("selected");
    }
    if (this.hintPairIds.has(tile.id)) el.classList.add("hint");
    if (this.nudgePairIds.has(tile.id)) el.classList.add("nudge");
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
    loader.onerror = () => {
      this.imageStatus.set(type, "missing");
    };
    loader.src = meta.img;
  }

  getTileElementByPos(r, c) {
    return this.dom.boardGrid.querySelector(`.tile[data-r="${r}"][data-c="${c}"]`);
  }

  clearSelectionUI() {
    this.dom.boardGrid
      .querySelectorAll(".tile.selected")
      .forEach((el) => el.classList.remove("selected"));
  }

  clearHintUI() {
    this.hintPairIds.clear();
    this.dom.boardGrid
      .querySelectorAll(".tile.hint")
      .forEach((el) => el.classList.remove("hint"));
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

    // 神秘問號牌：點擊翻開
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

    // 餅乾脆牆或泡泡封鎖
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

    const path = findPath(this.grid, prev, { r, c });
    if (path) {
      this.executeMatch(prev, { r, c }, path, false);
    } else {
      this.audio.playFail();
      this.triggerWrongShake(this.getTileElementByPos(prev.r, prev.c));
      this.triggerWrongShake(this.getTileElementByPos(r, c));
      this.clearSelectionUI();
      this.selectedPos = { r, c };
      this.getTileElementByPos(r, c)?.classList.add("selected");
    }
  }

  executeMatch(posA, posB, path, isWand = false, isFeverAuto = false) {
    if (!posA || !posB) return false;
    if (posA.r === posB.r && posA.c === posB.c) return false;
    const tileA = this.grid[posA.r]?.[posA.c];
    const tileB = this.grid[posB.r]?.[posB.c];
    if (!tileA || !tileB) return false;
    if (tileA.id === tileB.id) return false;
    if (tileA.isObstacle || tileB.isObstacle) return false;

    this.isBusy = true;
    this.selectedPos = null;
    this.lastActionTime = performance.now();
    this.clearSelectionUI();
    this.clearHintUI();
    this.clearNudgeUI();
    this.removingIds.add(tileA.id);
    this.removingIds.add(tileB.id);

    // 記錄圖鑑累計次數
    const matchedAnimalType =
      tileA.type !== WILDCARD_TYPE
        ? tileA.type
        : tileB.type !== WILDCARD_TYPE
          ? tileB.type
          : WILDCARD_TYPE;
    if (tileA.type !== WILDCARD_TYPE) this.recordAnimalCleared(tileA.type);
    if (tileB.type !== WILDCARD_TYPE) this.recordAnimalCleared(tileB.type);

    // 連擊計算（受「連擊延續」祝福加成）
    const now = performance.now();
    const comboWindow =
      SCORE_CONFIG.comboWindowMs + (this.perks.combo_window || 0) * 1500;
    if (now - this.lastMatchTime <= comboWindow) {
      this.combo++;
    } else {
      this.combo = 1;
    }
    this.lastMatchTime = now;
    if (this.combo > this.maxComboLevel) this.maxComboLevel = this.combo;

    // 連萌爆擊（連續消除同一種動物！）
    const isSameAnimalChain =
      matchedAnimalType !== WILDCARD_TYPE &&
      matchedAnimalType === this.lastClearedAnimalType &&
      this.combo >= 2;
    this.lastClearedAnimalType =
      matchedAnimalType !== WILDCARD_TYPE ? matchedAnimalType : null;

    const isWildcardPair =
      tileA.type === WILDCARD_TYPE || tileB.type === WILDCARD_TYPE;
    const isFeverActiveNow = this.feverLeftMs > 0;
    const triggeredFever = tileA.special === "fever" || tileB.special === "fever";
    const bonusCount =
      (tileA.special === "bonus" ? 1 : 0) + (tileB.special === "bonus" ? 1 : 0);

    let gained =
      SCORE_CONFIG.baseMatch + Math.max(0, this.combo - 1) * SCORE_CONFIG.comboBonusStep;
    if (isWildcardPair) gained += SCORE_CONFIG.wildcardBonus;
    if (isSameAnimalChain) gained = Math.round(gained * SCORE_CONFIG.sameAnimalMult);
    if (this.perks.score_mult) {
      gained = Math.round(gained * (1 + this.perks.score_mult * 0.25));
    }
    if (isFeverActiveNow) gained *= SCORE_CONFIG.feverMultiplier;

    this.score += gained;
    this.levelScore += gained;
    this.updateRecords();

    // Fever 集氣條計算（若非 Fever 自動爆破才累積）
    if (!isFeverActiveNow && !isFeverAuto) {
      const boost = 1 + (this.perks.fever_boost || 0) * 0.4;
      const gainCharge =
        (SCORE_CONFIG.feverChargePerMatch +
          (isSameAnimalChain ? SCORE_CONFIG.feverChargeSameBonus : 0) +
          (isWildcardPair ? 8 : 0)) *
        boost;
      this.feverCharge = Math.min(100, this.feverCharge + gainCharge);
      if (this.feverCharge >= 100) {
        this.feverCharge = 0;
        const extraSec = (this.perks.fever_boost || 0) * 2000;
        this.feverLeftMs = Math.max(
          this.feverLeftMs,
          SCORE_CONFIG.feverBurstDurationMs + extraSec
        );
        this.pendingFeverAutoBlast = true;
        this.audio.playFeverBurst();
        this.showToast("⚡ Fever 大爆發！得分 ×2＋自動雷射！");
      }
    }

    // 播放配對鈴聲 + 該動物專屬可愛叫聲
    if (isWand || isFeverAuto) {
      this.audio.playPowerup();
    } else {
      this.audio.playMatch(this.combo);
    }
    this.audio.playAnimalVoice(matchedAnimalType);

    // 繪製雷射光束與專屬主題消除粒子
    const metaA = ANIMAL_MAP[matchedAnimalType] || ANIMAL_MAP[WILDCARD_TYPE];
    const pA = this.getCellCenterPx(posA.r, posA.c);
    const pB = this.getCellCenterPx(posB.r, posB.c);
    const pixelPath = path
      ? path.map((pt) => this.getCellCenterPx(pt.r, pt.c))
      : [pA, pB];

    this.effects.spawnLaser(pixelPath, {
      isRainbow: isWand || isFeverAuto || isWildcardPair || isFeverActiveNow,
      glowColor: metaA.color || "#ff7fb0",
      width: isWand || isFeverAuto || isWildcardPair ? 8 : 6,
      duration: 0.28,
    });
    this.effects.spawnBurst(pA.x, pA.y, metaA.color || "#ffd154", 12, metaA.particle);
    this.effects.spawnBurst(pB.x, pB.y, metaA.color || "#ffd154", 12, metaA.particle);

    // 浮動文字
    const midX = (pA.x + pB.x) / 2;
    const midY = (pA.y + pB.y) / 2;
    this.spawnFloatingText(
      midX,
      midY,
      isFeverAuto ? `⚡ +${gained}` : isWildcardPair ? `+${gained} 彩虹!` : `+${gained}`,
      isFeverActiveNow || isFeverAuto ? "fever" : "score"
    );

    if (isSameAnimalChain) {
      this.spawnFloatingText(midX, midY - 18, `🔥 雙倍${metaA.name}爆擊!`, "bonus");
    }

    if (triggeredFever) {
      const extraSec = (this.perks.fever_boost || 0) * 2000;
      this.feverLeftMs = Math.max(
        this.feverLeftMs,
        SCORE_CONFIG.feverDurationMs + extraSec
      );
      this.audio.playBonus();
      this.spawnFloatingText(midX, midY - 34, "FEVER ×2!", "fever");
    }

    for (let i = 0; i < bonusCount; i++) {
      this.grantBonusReward(midX, midY - 40 - i * 18);
    }

    // 消除動畫
    this.getTileElementByPos(posA.r, posA.c)?.classList.add("removing");
    this.getTileElementByPos(posB.r, posB.c)?.classList.add("removing");

    // 解除相鄰泡泡、敲裂餅乾脆牆、翻開神秘問號牌
    const { poppedBubbles, crackedCookies, revealedMysteries } =
      unlockAdjacentBubbles(this.grid, [posA, posB]);

    if (poppedBubbles.length > 0) {
      this.audio.playBubblePop();
      for (const b of poppedBubbles) {
        const bp = this.getCellCenterPx(b.r, b.c);
        this.effects.spawnBubblePop(bp.x, bp.y);
        this.getTileElementByPos(b.r, b.c)
          ?.querySelector(".bubble-shell")
          ?.classList.add("popping");
      }
    }

    if (crackedCookies.length > 0) {
      const anyShattered = crackedCookies.some((ck) => ck.shattered);
      this.audio.playCookieCrack(anyShattered);
      for (const ck of crackedCookies) {
        const cp = this.getCellCenterPx(ck.r, ck.c);
        this.effects.spawnCookieCrack(cp.x, cp.y, ck.shattered);
      }
    }

    if (revealedMysteries.length > 0) {
      this.audio.playFlip();
    }

    this.updateHUD(true);

    // 原子化更新棋盤資料與重力位移（嚴格確保兩張成對同步消除）
    this.scheduleTask(() => {
      const curA = this.grid[posA.r]?.[posA.c];
      const curB = this.grid[posB.r]?.[posB.c];
      if (curA?.id === tileA.id && curB?.id === tileB.id) {
        this.grid[posA.r][posA.c] = null;
        this.grid[posB.r][posB.c] = null;
      }
      this.removingIds.delete(tileA.id);
      this.removingIds.delete(tileB.id);

      // 立即維護「成對守恆」，避免萬能卡交叉配對留下單張孤牌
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

      this.renderFullBoard(movedIds);

      const remaining = countRemainingTiles(this.grid);
      if (remaining === 0) {
        this.triggerLevelClear();
        return;
      }

      // 死局偵測與自動魔法洗牌
      if (!findValidPair(this.grid)) {
        this.showToast("自動施放魔法洗牌！✨");
        this.audio.playShuffle();
        const { unlockedRescue, transformedWildcard } = shuffleRemaining(
          this.grid,
          this.levelConfig.rows,
          this.levelConfig.cols
        );
        if (transformedWildcard) {
          this.showToast("魔法補位！召喚萬能彩虹星卡 🌈✨");
        } else if (unlockedRescue) {
          this.showToast("魔法解鎖機關並重新洗牌！✨");
        }
        this.renderFullBoard(this.getAllTileIdsSet());
      }

      // 若剛集滿 Fever 能量，接力自動雷射炸飛 1 對「完全同種」萌寵（絕不拆對！）
      if (this.pendingFeverAutoBlast) {
        this.pendingFeverAutoBlast = false;
        const autoPair = findAnyMatchablePair(this.grid, null);
        if (autoPair && this.clearPairWithUnlock(autoPair, false, true)) {
          return;
        }
      }

      this.isBusy = false;
    }, 235);
    return true;
  }

  /**
   * 專供魔杖 / Fever 自動爆破使用：
   * 若目標配對內含泡泡、餅乾或問號牌，先同步解除鎖定並觸發特效，再成對原子消除。
   */
  clearPairWithUnlock(pair, isWand = false, isFeverAuto = false) {
    if (!pair?.a || !pair?.b) return false;
    if (pair.a.r === pair.b.r && pair.a.c === pair.b.c) return false;
    const tileA = this.grid[pair.a.r]?.[pair.a.c];
    const tileB = this.grid[pair.b.r]?.[pair.b.c];
    if (!tileA || !tileB || tileA.id === tileB.id) return false;
    if (tileA.isObstacle || tileB.isObstacle) return false;

    for (const [pos, tile] of [
      [pair.a, tileA],
      [pair.b, tileB],
    ]) {
      const px = this.getCellCenterPx(pos.r, pos.c);
      if (tile.hidden) {
        tile.hidden = false;
      }
      if (tile.locked) {
        tile.locked = false;
        this.effects.spawnBubblePop(px.x, px.y);
      }
      if (tile.cookieHp > 0) {
        tile.cookieHp = 0;
        this.effects.spawnCookieCrack(px.x, px.y, true);
      }
    }

    const path = findPath(this.grid, pair.a, pair.b) || [pair.a, pair.b];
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
    const canAddTime = this.prefs.gameMode !== "zen";
    const pool = canAddTime
      ? ["time", "hint", "shuffle", "wand", "freeze"]
      : ["hint", "shuffle", "wand"];
    const pick = pool[Math.floor(Math.random() * pool.length)];

    if (pick === "time") {
      this.timeLeft = Math.min(this.timeLimit, this.timeLeft + SCORE_CONFIG.bonusCardExtraSec);
      this.spawnFloatingText(x, y, `🎁 +${SCORE_CONFIG.bonusCardExtraSec}秒`, "bonus");
    } else {
      this.powerups[pick]++;
      const names = {
        hint: "提示 +1",
        shuffle: "洗牌 +1",
        wand: "魔杖 +1",
        freeze: "冰凍 +1",
      };
      this.spawnFloatingText(x, y, `🎁 ${names[pick]}`, "bonus");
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

    const pair = findValidPair(this.grid);
    if (!pair) {
      this.showToast("自動施放魔法洗牌！✨");
      shuffleRemaining(this.grid, this.levelConfig.rows, this.levelConfig.cols);
      this.renderFullBoard(this.getAllTileIdsSet());
      return;
    }

    this.powerups.hint--;
    this.updatePowerupUI();
    this.audio.playPowerup();

    this.clearHintUI();
    const tileA = this.grid[pair.a.r][pair.a.c];
    const tileB = this.grid[pair.b.r][pair.b.c];
    if (tileA) {
      tileA.hidden = false;
      this.hintPairIds.add(tileA.id);
    }
    if (tileB) {
      tileB.hidden = false;
      this.hintPairIds.add(tileB.id);
    }

    this.renderFullBoard();

    const pts = pair.path.map((pt) => this.getCellCenterPx(pt.r, pt.c));
    this.effects.spawnLaser(pts, {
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

    this.powerups.shuffle--;
    this.updatePowerupUI();
    this.selectedPos = null;
    this.clearSelectionUI();
    this.clearHintUI();
    this.isBusy = true;

    this.audio.playShuffle();
    shuffleRemaining(this.grid, this.levelConfig.rows, this.levelConfig.cols);
    this.renderFullBoard(this.getAllTileIdsSet());
    this.showToast("魔法洗牌完成！✨");

    this.scheduleTask(() => {
      this.isBusy = false;
    }, 220);
  }

  useWand() {
    if (this.state !== "playing" || this.isBusy) return;
    this.lastActionTime = performance.now();
    this.clearNudgeUI();
    if (this.powerups.wand <= 0) {
      this.audio.playFail();
      this.showToast("彩虹魔杖次數已用完囉");
      return;
    }

    // 優先確保全場成對守恆
    ensureBoardParity(this.grid, this.levelConfig.rows, this.levelConfig.cols);

    // 若玩家已先選取 1 張卡牌，魔杖優先消除「該張牌＋它的同種雙胞胎」！
    const preferred = this.selectedPos ? { ...this.selectedPos } : null;
    const pair = findAnyMatchablePair(this.grid, preferred);
    if (!pair) {
      this.audio.playFail();
      this.showToast("目前沒有可成對消除的卡牌囉");
      return;
    }

    if (this.clearPairWithUnlock(pair, true, false)) {
      this.powerups.wand--;
      this.updatePowerupUI();
    }
  }

  useFreeze() {
    if (this.state !== "playing" || this.isBusy) return;
    this.lastActionTime = performance.now();
    if (this.prefs.gameMode === "zen") {
      this.audio.playSelect();
      this.showToast("放空模式沒有時間限制喔 🌿");
      return;
    }
    if (this.powerups.freeze <= 0) {
      this.audio.playFail();
      this.showToast("時間冰凍次數已用完囉");
      return;
    }

    this.powerups.freeze--;
    this.updatePowerupUI();
    this.freezeLeftMs = Math.max(this.freezeLeftMs, SCORE_CONFIG.freezeDurationMs);
    this.audio.playFreeze();
    this.showToast("時間冰凍 10 秒！❄️");
    this.updateTimerAndChips();
  }

  // ==================== UI 更新與回饋 ====================

  updateHUD(popCombo = false) {
    this.dom.levelPill.classList.toggle("bonus", Boolean(this.levelConfig.isBonusStage));
    this.dom.levelTag.textContent = this.levelConfig.isDaily
      ? "DAY"
      : this.levelConfig.isBonusStage
        ? "🎉"
        : "LV";
    this.dom.levelValue.textContent = this.levelConfig.isDaily ? "!" : String(this.level);
    this.dom.scoreValue.textContent = this.score.toLocaleString();
    this.dom.gravityChip.textContent = GRAVITY_LABELS[this.levelConfig.gravity] || "靜態";

    // Fever 集氣條
    this.dom.feverFill.style.width = `${this.feverLeftMs > 0 ? 100 : this.feverCharge}%`;
    this.dom.feverTrack.classList.toggle("full", this.feverLeftMs > 0);

    if (this.combo >= 2) {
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
    const isZen = this.prefs.gameMode === "zen";
    const isFrozen = this.freezeLeftMs > 0;
    const isFever = this.feverLeftMs > 0;
    let isUrgent = false;
    let isCritical = false;

    if (isZen) {
      this.dom.timerTrack.classList.add("zen");
      this.dom.timerTrack.classList.remove("danger", "frozen");
      this.dom.timerFill.style.width = "100%";
      this.dom.timerIcon.textContent = "🌿";
      this.dom.timerText.textContent = "放空模式";
      this.urgentNotified = false;
    } else {
      const ratio = this.timeLimit > 0 ? Math.max(0, Math.min(1, this.timeLeft / this.timeLimit)) : 0;
      const secs = Math.ceil(this.timeLeft);
      const isDanger = ratio <= 0.2 && !isFrozen;
      isUrgent = this.state === "playing" && ratio <= 0.3 && ratio > 0 && !isFrozen;
      isCritical = isUrgent && ratio <= 0.15;

      if (ratio > 0.3) {
        this.urgentNotified = false;
      } else if (isUrgent && !this.urgentNotified) {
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
    if (isFever) {
      this.dom.feverChip.textContent = `FEVER ×2 ${Math.ceil(this.feverLeftMs / 1000)}s`;
    }

    this.dom.freezeChip.classList.toggle("hidden", !isFrozen);
    if (isFrozen) {
      this.dom.freezeChip.textContent = `冰凍 ${Math.ceil(this.freezeLeftMs / 1000)}s`;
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
    const map = [
      { btn: this.dom.btnHint, badge: this.dom.badgeHint, count: this.powerups.hint },
      { btn: this.dom.btnShuffle, badge: this.dom.badgeShuffle, count: this.powerups.shuffle },
      { btn: this.dom.btnWand, badge: this.dom.badgeWand, count: this.powerups.wand },
      { btn: this.dom.btnFreeze, badge: this.dom.badgeFreeze, count: this.powerups.freeze },
    ];
    for (const item of map) {
      item.badge.textContent = String(item.count);
      item.badge.classList.toggle("zero", item.count <= 0);
      item.btn.disabled = item.count <= 0;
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
    this.toastTimer = setTimeout(() => {
      this.dom.toastBanner.classList.add("hidden");
    }, 2000);
  }
}

window.cuteOnetGame = new CuteOnetGame();
