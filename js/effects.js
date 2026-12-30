/**
 * 萌寵連連看 Cute Animal Onet — Canvas 特效引擎
 * 負責繪製：
 * - 發光雷射連線光束（含彩虹魔杖 / Fever 金色效果）
 * - 消除星星粒子與爆破光環
 * - 泡泡破裂水滴粒子
 * - Fever 模式畫面微光星塵
 */

export class EffectsEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.lasers = [];
    this.particles = [];
    this.rings = [];
    this.feverSparkles = [];
    this.flyingTokens = [];
    this.blockedHints = [];
    this.feverActive = false;

    this.rafId = null;
    this.lastTime = 0;
    this.feverSpawnAccum = 0;
  }

  resize(width, height) {
    const safeW = Math.max(1, Math.round(width));
    const safeH = Math.max(1, Math.round(height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    this.width = safeW;
    this.height = safeH;
    this.dpr = dpr;

    this.canvas.width = Math.round(safeW * dpr);
    this.canvas.height = Math.round(safeH * dpr);
    this.canvas.style.width = `${safeW}px`;
    this.canvas.style.height = `${safeH}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  setFeverActive(active) {
    this.feverActive = Boolean(active);
    if (this.feverActive) {
      this.ensureLoop();
    }
  }

  clearAll() {
    this.lasers = [];
    this.particles = [];
    this.rings = [];
    this.feverSparkles = [];
    this.flyingTokens = [];
    this.blockedHints = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  spawnLaser(points, options = {}) {
    if (!points || points.length < 2) return;
    // 若路徑含雙洞傳送門跳躍（isPortalJump 標記），自動拆成兩段獨立光束不橫切棋盤！
    const segments = [];
    let current = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const pt = points[i];
      if (pt.isPortalJump) {
        if (current.length >= 2) segments.push(current);
        current = [{ x: pt.x, y: pt.y }];
      } else {
        current.push({ x: pt.x, y: pt.y });
      }
    }
    if (current.length >= 2) segments.push(current);

    for (const seg of segments) {
      this.lasers.push({
        points: seg,
        color: options.color || "#fff7a8",
        glowColor: options.glowColor || "#ff7fb0",
        skin: options.skin || "classic",
        combo: options.combo || 1,
        isRainbow: Boolean(options.isRainbow),
        width: options.width || 6,
        life: 0,
        maxLife: options.duration || 0.28,
      });

      // 沿著雷射光束噴灑高密度發光星塵與柔光粒子
      const sparkPalette = options.isRainbow
        ? ["#ff6fb5", "#ffd452", "#6ee7b7", "#67c8ff", "#c494ff", "#ffffff"]
        : [options.glowColor || "#ff7fb0", "#fff5b8", "#ffffff", "#ffe08a"];
      for (let i = 0; i < seg.length - 1; i++) {
        const a = seg[i];
        const b = seg[i + 1];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        const count = Math.max(5, Math.min(20, Math.round(segLen / 16) + (options.combo >= 3 ? 4 : 2)));
        for (let k = 0; k <= count; k++) {
          const frac = k / count;
          const sx = a.x + (b.x - a.x) * frac + (Math.random() - 0.5) * 9;
          const sy = a.y + (b.y - a.y) * frac + (Math.random() - 0.5) * 9;
          const ang = Math.random() * Math.PI * 2;
          const spd = 18 + Math.random() * 82;
          const isOrb = Math.random() < 0.36;
          this.particles.push({
            x: sx,
            y: sy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 16,
            size: isOrb ? 4.2 + Math.random() * 4.5 : 4.5 + Math.random() * 4.5,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 14,
            color: sparkPalette[Math.floor(Math.random() * sparkPalette.length)],
            shape: isOrb ? "glowOrb" : "star",
            glow: true,
            gravity: isOrb ? -12 : 48,
            life: 0,
            maxLife: 0.34 + Math.random() * 0.28,
          });
        }
      }
      // 起點與終點補上發光光環
      const pStart = seg[0];
      const pEnd = seg[seg.length - 1];
      this.rings.push({ x: pStart.x, y: pStart.y, radius: 6, maxRadius: 34, color: options.isRainbow ? "#ffe066" : (options.glowColor || "#ff7fb0"), life: 0, maxLife: 0.36 });
      this.rings.push({ x: pEnd.x, y: pEnd.y, radius: 6, maxRadius: 34, color: options.isRainbow ? "#67e8f9" : (options.glowColor || "#ff7fb0"), life: 0, maxLife: 0.36 });
    }
    this.ensureLoop();
  }

  // 提示放大鏡：青藍聚光雷達雙環
  spawnHintPulse(x, y) {
    this.rings.push({ x, y, radius: 10, maxRadius: 42, color: "#38bdf8", life: 0, maxLife: 0.42 });
    this.rings.push({ x, y, radius: 4, maxRadius: 28, color: "#ffffff", life: -0.08, maxLife: 0.36 });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      this.particles.push({
        x: x + Math.cos(a) * 12,
        y: y + Math.sin(a) * 12,
        vx: Math.cos(a) * 38,
        vy: Math.sin(a) * 38,
        size: 4 + Math.random() * 2.5,
        rotation: a,
        rotSpeed: 6,
        color: i % 2 === 0 ? "#7dd3fc" : "#ffffff",
        shape: "star",
        gravity: 0,
        life: 0,
        maxLife: 0.38,
      });
    }
    this.ensureLoop();
  }

  // 魔法洗牌：全場旋風星塵爆發
  spawnShuffleSwirl() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    const colors = ["#6be0b5", "#ffd154", "#ff99c8", "#7dd3fc", "#ffffff"];
    this.rings.push({ x: cx, y: cy, radius: 18, maxRadius: Math.min(this.width, this.height) * 0.56, color: "#6be0b5", life: 0, maxLife: 0.48 });
    this.rings.push({ x: cx, y: cy, radius: 10, maxRadius: Math.min(this.width, this.height) * 0.4, color: "#ffe066", life: -0.06, maxLife: 0.44 });
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      const dist = 20 + Math.random() * 35;
      const speed = 110 + Math.random() * 145;
      this.particles.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: Math.cos(angle + 0.55) * speed,
        vy: Math.sin(angle + 0.55) * speed,
        size: i % 7 === 0 ? 14 : 4.5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        shape: i % 7 === 0 ? "emoji" : "star",
        symbol: i % 7 === 0 ? "✨" : null,
        gravity: 35,
        life: 0,
        maxLife: 0.46 + Math.random() * 0.28,
      });
    }
    this.ensureLoop();
  }

  // 時間冰凍：全場冰晶雪花驟降
  spawnFreezeBurst() {
    const colors = ["#bae6fd", "#38bdf8", "#e0f2fe", "#ffffff"];
    this.rings.push({
      x: this.width / 2,
      y: this.height * 0.25,
      radius: 16,
      maxRadius: Math.max(this.width, this.height) * 0.58,
      color: "#7dd3fc",
      life: 0,
      maxLife: 0.55,
    });
    for (let i = 0; i < 26; i++) {
      const isFlake = i % 3 === 0;
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.35,
        vx: (Math.random() - 0.5) * 55,
        vy: 85 + Math.random() * 135,
        size: isFlake ? 13 + Math.random() * 5 : 4 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
        color: colors[i % colors.length],
        shape: isFlake ? "emoji" : "star",
        symbol: isFlake ? "❄️" : null,
        gravity: 40,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
      });
    }
    this.ensureLoop();
  }

  // 彩虹魔杖：雙目標彩虹魔法光環
  spawnWandMagicRing(x, y) {
    this.rings.push({ x, y, radius: 10, maxRadius: 48, color: "#ff7fb0", life: 0, maxLife: 0.38 });
    this.rings.push({ x, y, radius: 6, maxRadius: 34, color: "#ffd452", life: -0.05, maxLife: 0.36 });
    const palette = ["#ff6fb5", "#ffd452", "#6ee7b7", "#67c8ff", "#c494ff"];
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      const spd = 65 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: i % 5 === 0 ? 13 : 5 + Math.random() * 3.5,
        rotation: a,
        rotSpeed: 8,
        color: palette[i % palette.length],
        shape: i % 5 === 0 ? "emoji" : "star",
        symbol: i % 5 === 0 ? "🌈" : null,
        gravity: 110,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.24,
      });
    }
    this.ensureLoop();
  }

  // 主角技能 / Fever 爆發震盪波
  spawnHeroSkillBurst(symbol = "✨", color = "#ffd154") {
    const cx = this.width / 2;
    const cy = this.height / 2;
    this.rings.push({ x: cx, y: cy, radius: 14, maxRadius: Math.max(this.width, this.height) * 0.52, color, life: 0, maxLife: 0.48 });
    this.rings.push({ x: cx, y: cy, radius: 8, maxRadius: Math.max(this.width, this.height) * 0.36, color: "#ffffff", life: -0.06, maxLife: 0.42 });
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * 2 * i) / 18;
      const spd = 85 + Math.random() * 145;
      const isSym = i % 3 === 0;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        size: isSym ? 17 : 5 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
        color: i % 2 === 0 ? color : "#ffffff",
        shape: isSym ? "emoji" : "star",
        symbol: isSym ? symbol : null,
        gravity: 120,
        life: 0,
        maxLife: 0.56 + Math.random() * 0.26,
      });
    }
    this.ensureLoop();
  }

  spawnFeverBurstWave() {
    this.spawnHeroSkillBurst("⚡", "#ffbe3b");
    this.spawnConfettiBurst();
  }

  // 收集／解救目標飛向 HUD 的發光拋物線粒子球
  spawnFlyingGoalToken(fromX, fromY, toX, toY, color = "#fde047", symbol = "⭐") {
    this.flyingTokens.push({
      fromX,
      fromY,
      toX,
      toY,
      ctrlX: (fromX + toX) / 2 + (Math.random() - 0.5) * 68,
      ctrlY: Math.min(fromY, toY) - 48,
      color,
      symbol,
      life: 0,
      maxLife: 0.48,
    });
    this.ensureLoop();
  }

  // 配對失敗柔和粉紅虛線 X 提示（一眼看懂為何連不上）
  spawnBlockedHint(pA, pB) {
    if (!pA || !pB) return;
    this.blockedHints.push({ pA, pB, life: 0, maxLife: 0.36 });
    this.ensureLoop();
  }

  // 道具連鎖引爆電弧跳線
  spawnChainLink(fromPx, toPx, color = "#facc15") {
    if (!fromPx || !toPx) return;
    const midX = (fromPx.x + toPx.x) / 2 + (Math.random() - 0.5) * 26;
    const midY = (fromPx.y + toPx.y) / 2 + (Math.random() - 0.5) * 26;
    this.lasers.push({
      points: [fromPx, { x: midX, y: midY }, toPx],
      color: "#fff8c5",
      glowColor: color,
      skin: "gold",
      combo: 6,
      isRainbow: false,
      width: 6,
      life: 0,
      maxLife: 0.38,
    });
    this.rings.push({ x: toPx.x, y: toPx.y, radius: 6, maxRadius: 48, color, life: 0, maxLife: 0.32 });
    this.ensureLoop();
  }

  // 黃金幸運星幣卡消除爆散金幣
  spawnGoldenCoinBurst(x, y) {
    this.rings.push({ x, y, radius: 6, maxRadius: 56, color: "#fbbf24", life: 0, maxLife: 0.38 });
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      const spd = 48 + Math.random() * 88;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: i % 3 === 0 ? 18 : 6,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 10,
        color: i % 2 === 0 ? "#fde047" : "#f59e0b",
        shape: i % 3 === 0 ? "emoji" : "star",
        symbol: i % 3 === 0 ? "🪙" : null,
        gravity: 210,
        life: 0,
        maxLife: 0.52 + Math.random() * 0.22,
      });
    }
    this.ensureLoop();
  }

  // 黃金閃光雙倍配對脈動光環
  spawnRushHalo(pA, pB) {
    if (pA) this.rings.push({ x: pA.x, y: pA.y, radius: 12, maxRadius: 46, color: "#facc15", life: 0, maxLife: 0.45 });
    if (pB) this.rings.push({ x: pB.x, y: pB.y, radius: 12, maxRadius: 46, color: "#facc15", life: 0, maxLife: 0.45 });
    this.ensureLoop();
  }

  // 小炸彈爆破：火焰衝擊波 + 周圍爆散火花 + 補位閃電弧
  spawnBombExplosion(cx, cy, blastPoints = [], bonusPoints = []) {
    this.rings.push({ x: cx, y: cy, radius: 10, maxRadius: 88, color: "#ff7a2b", life: 0, maxLife: 0.42 });
    this.rings.push({ x: cx, y: cy, radius: 6, maxRadius: 62, color: "#ffe066", life: -0.05, maxLife: 0.36 });
    const palette = ["#ff5f40", "#ff9f2e", "#ffe066", "#fff7d6", "#ff3b6b"];
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const spd = 80 + Math.random() * 145;
      const isEmoji = i % 6 === 0;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: isEmoji ? 16 : 5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 12,
        color: palette[i % palette.length],
        shape: isEmoji ? "emoji" : i % 2 === 0 ? "star" : "circle",
        symbol: isEmoji ? (i % 12 === 0 ? "💥" : "🔥") : null,
        gravity: 160,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.25,
      });
    }
    for (const pt of blastPoints) {
      this.spawnBurst(pt.x, pt.y, "#ff8b3d", 9, "✨");
    }
    for (const pt of bonusPoints) {
      this.spawnLaser([{ x: cx, y: cy }, pt], {
        glowColor: "#ff9f2e",
        width: 5,
        duration: 0.3,
      });
      this.spawnBurst(pt.x, pt.y, "#ffd154", 10, "⚡");
    }
    this.ensureLoop();
  }

  // 魔法沙漏：清透青金時光粒子漣漪
  spawnHourglassBurst(x, y) {
    this.rings.push({ x, y, radius: 8, maxRadius: 70, color: "#38bdf8", life: 0, maxLife: 0.45 });
    this.rings.push({ x, y, radius: 4, maxRadius: 46, color: "#fde047", life: -0.06, maxLife: 0.4 });
    const palette = ["#38bdf8", "#bae6fd", "#fde047", "#ffffff"];
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * 2 * i) / 18;
      const spd = 55 + Math.random() * 110;
      const isEmoji = i % 6 === 0;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 36,
        size: isEmoji ? 15 : 4.5 + Math.random() * 3.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 10,
        color: palette[i % palette.length],
        shape: isEmoji ? "emoji" : i % 2 === 0 ? "glowOrb" : "star",
        symbol: isEmoji ? "⏳" : null,
        glow: true,
        gravity: 80,
        life: 0,
        maxLife: 0.46 + Math.random() * 0.24,
      });
    }
    this.ensureLoop();
  }

  // 許願流星全盤消除：由星星射出金彩星軌連向場上每一隻同種萌寵
  spawnStarAllClear(starPt, targetPoints = [], color = "#facc15", symbol = "⭐") {
    this.rings.push({ x: starPt.x, y: starPt.y, radius: 12, maxRadius: Math.max(this.width, this.height) * 0.58, color: "#fde047", life: 0, maxLife: 0.56 });
    this.rings.push({ x: starPt.x, y: starPt.y, radius: 8, maxRadius: 72, color: "#ffffff", life: -0.05, maxLife: 0.4 });
    for (const pt of targetPoints) {
      this.spawnLaser([starPt, pt], {
        isRainbow: true,
        glowColor: color,
        width: 6,
        duration: 0.38,
      });
      this.spawnBurst(pt.x, pt.y, color, 12, symbol);
    }
    const palette = ["#fde047", "#ffffff", "#ff99c8", "#67e8f9", "#c494ff"];
    for (let i = 0; i < 22; i++) {
      const ang = (Math.PI * 2 * i) / 22;
      const spd = 75 + Math.random() * 145;
      const isEmoji = i % 5 === 0;
      this.particles.push({
        x: starPt.x,
        y: starPt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 26,
        size: isEmoji ? 17 : 5 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 10,
        color: palette[i % palette.length],
        shape: isEmoji ? "emoji" : "star",
        symbol: isEmoji ? "🌟" : null,
        gravity: 95,
        life: 0,
        maxLife: 0.52 + Math.random() * 0.25,
      });
    }
    this.ensureLoop();
  }

  spawnBurst(x, y, color = "#ffd154", count = 14, themeSymbol = null) {
    const palette = [color, "#ffffff", "#ffe680", "#ff99c8", "#80e5ff"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 55 + Math.random() * 145;
      const useSymbol = themeSymbol && i < 3;
      const isStar = !useSymbol && Math.random() < 0.58;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (useSymbol ? 48 : 18),
        size: useSymbol ? 14 + Math.random() * 4 : isStar ? 5 + Math.random() * 5 : 2.8 + Math.random() * 3.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (useSymbol ? 4 : 10),
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: useSymbol ? "emoji" : isStar ? "star" : "circle",
        symbol: useSymbol ? themeSymbol : null,
        gravity: useSymbol ? 185 : 210,
        life: 0,
        maxLife: (useSymbol ? 0.52 : 0.36) + Math.random() * 0.24,
      });
    }

    this.rings.push({
      x,
      y,
      radius: 8,
      maxRadius: 34,
      color,
      life: 0,
      maxLife: 0.28,
    });

    this.ensureLoop();
  }

  spawnCookieCrack(x, y, shattered = false) {
    const colors = ["#d9944e", "#b87333", "#f2c98a", "#8c5422"];
    const count = shattered ? 14 : 7;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 40 + Math.random() * (shattered ? 130 : 80);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3.5 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        shape: "circle",
        gravity: 280,
        life: 0,
        maxLife: 0.36 + Math.random() * 0.2,
      });
    }
    if (shattered) {
      this.rings.push({
        x,
        y,
        radius: 10,
        maxRadius: 42,
        color: "#f2b866",
        life: 0,
        maxLife: 0.3,
      });
    }
    this.ensureLoop();
  }

  spawnConfettiBurst() {
    const colors = ["#ff7fa8", "#ffd154", "#62c6ff", "#6be0b5", "#b592ff", "#ff9b70"];
    const cx = this.width / 2;
    const cy = this.height * 0.38;
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.3;
      const speed = 90 + Math.random() * 210;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: 5 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        shape: Math.random() < 0.5 ? "star" : "circle",
        gravity: 240,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
      });
    }
    this.ensureLoop();
  }

  spawnBubblePop(x, y) {
    const colors = ["#c2f0ff", "#ffffff", "#7bd6ff", "#e8d8ff"];
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.3;
      const speed = 45 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 10,
        size: 2.5 + Math.random() * 3.8,
        rotation: 0,
        rotSpeed: 0,
        color: colors[i % colors.length],
        shape: "circle",
        gravity: 130,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.18,
      });
    }
    this.rings.push({
      x,
      y,
      radius: 10,
      maxRadius: 38,
      color: "#8ce2ff",
      life: 0,
      maxLife: 0.26,
    });
    this.ensureLoop();
  }

  ensureLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.draw();

      const hasWork =
        this.lasers.length > 0 ||
        this.particles.length > 0 ||
        this.rings.length > 0 ||
        this.feverSparkles.length > 0 ||
        this.flyingTokens.length > 0 ||
        this.blockedHints.length > 0 ||
        this.feverActive;

      if (hasWork) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    // Lasers
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].life += dt;
      if (this.lasers[i].life >= this.lasers[i].maxLife) {
        this.lasers.splice(i, 1);
      }
    }

    // Rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].life += dt;
      if (this.rings[i].life >= this.rings[i].maxLife) {
        this.rings.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.vx *= 0.98;
      p.rotation += p.rotSpeed * dt;
    }

    // Fever ambient sparkles
    if (this.feverActive && this.width > 0 && this.height > 0) {
      this.feverSpawnAccum += dt;
      while (this.feverSpawnAccum >= 0.09) {
        this.feverSpawnAccum -= 0.09;
        const onEdge = Math.random() < 0.7;
        const x = onEdge
          ? Math.random() < 0.5
            ? Math.random() * 24
            : this.width - Math.random() * 24
          : Math.random() * this.width;
        const y = Math.random() * this.height;
        this.feverSparkles.push({
          x,
          y,
          vy: -22 - Math.random() * 26,
          size: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.6,
          color: Math.random() < 0.5 ? "#ffe375" : "#ff9ecf",
        });
      }
    }

    for (let i = this.feverSparkles.length - 1; i >= 0; i--) {
      const s = this.feverSparkles[i];
      s.life += dt;
      s.y += s.vy * dt;
      if (s.life >= s.maxLife) {
        this.feverSparkles.splice(i, 1);
      }
    }

    for (let i = this.flyingTokens.length - 1; i >= 0; i--) {
      this.flyingTokens[i].life += dt;
      if (this.flyingTokens[i].life >= this.flyingTokens[i].maxLife) {
        this.flyingTokens.splice(i, 1);
      }
    }

    for (let i = this.blockedHints.length - 1; i >= 0; i--) {
      this.blockedHints[i].life += dt;
      if (this.blockedHints[i].life >= this.blockedHints[i].maxLife) {
        this.blockedHints.splice(i, 1);
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Fever 微光星塵
    for (const s of this.feverSparkles) {
      const t = s.life / s.maxLife;
      const alpha = Math.sin(t * Math.PI) * 0.85;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      this.drawStar(ctx, s.x, s.y, 4, s.size, s.size * 0.42);
      ctx.fill();
      ctx.restore();
    }

    // 1b. 配對失敗柔和粉紅虛線 X 提示
    for (const bh of this.blockedHints) {
      const t = bh.life / bh.maxLife;
      const alpha = Math.max(0, 1 - t);
      const mx = (bh.pA.x + bh.pB.x) / 2;
      const my = (bh.pA.y + bh.pB.y) / 2;
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 3.5;
      if (ctx.setLineDash) ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(bh.pA.x, bh.pA.y);
      ctx.lineTo(bh.pB.x, bh.pB.y);
      ctx.stroke();
      if (ctx.setLineDash) ctx.setLineDash([]);
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.arc(mx, my, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e11d48";
      ctx.font = "900 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✕", mx, my + 1);
      ctx.restore();
    }

    // 1c. 飛向 HUD 目標欄的收集粒子
    for (const ft of this.flyingTokens) {
      const t = Math.min(1, ft.life / ft.maxLife);
      const e = this.easeOutCubic(t);
      const u = 1 - e;
      const x = u * u * ft.fromX + 2 * u * e * ft.ctrlX + e * e * ft.toX;
      const y = u * u * ft.fromY + 2 * u * e * ft.ctrlY + e * e * ft.toY;
      ctx.save();
      ctx.globalAlpha = 1 - t * 0.15;
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, 14 * (1 - t * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `${Math.round(18 * (1 - t * 0.15))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ft.symbol, x, y + 1);
      ctx.restore();
    }

    // 2. 擴散光環
    for (const ring of this.rings) {
      if (ring.life < 0) continue;
      const t = ring.life / ring.maxLife;
      const radius = ring.radius + (ring.maxRadius - ring.radius) * this.easeOutCubic(t);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.8;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = Math.max(1, 5 * (1 - t));
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 發光雷射連線（三層霓虹光暈 + 行進光球 + 轉折星芒）
    for (const laser of this.lasers) {
      const t = laser.life / laser.maxLife;
      const alpha = Math.max(0, 1 - Math.pow(t, 1.7));
      const pts = laser.points;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const tracePath = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
      };

      const start = pts[0];
      const end = pts[pts.length - 1];
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);

      if (laser.isRainbow || laser.combo >= 5) {
        grad.addColorStop(0, "#ff6fb5");
        grad.addColorStop(0.25, "#ffd452");
        grad.addColorStop(0.5, "#6ee7b7");
        grad.addColorStop(0.75, "#67c8ff");
        grad.addColorStop(1, "#c494ff");
      } else if (laser.skin === "sakura") {
        grad.addColorStop(0, "#ff7eb3");
        grad.addColorStop(0.5, "#ffd6e8");
        grad.addColorStop(1, "#ff4f9a");
      } else if (laser.skin === "aurora") {
        grad.addColorStop(0, "#38f9d7");
        grad.addColorStop(0.5, "#43c6ff");
        grad.addColorStop(1, "#9b72ff");
      } else if (laser.skin === "gold") {
        grad.addColorStop(0, "#ffe57f");
        grad.addColorStop(0.5, "#ffae2b");
        grad.addColorStop(1, "#fff6b3");
      } else if (laser.combo >= 3) {
        grad.addColorStop(0, laser.glowColor);
        grad.addColorStop(0.5, "#fff49c");
        grad.addColorStop(1, "#ffd154");
      } else {
        grad.addColorStop(0, laser.glowColor);
        grad.addColorStop(0.5, "#fff6a8");
        grad.addColorStop(1, laser.glowColor);
      }

      const shadowCol =
        laser.isRainbow || laser.combo >= 5
          ? "#ff9be0"
          : laser.skin === "aurora"
            ? "#43e9ff"
            : laser.skin === "gold"
              ? "#ffbe3b"
              : laser.glowColor;
      const comboBoost = laser.combo >= 5 ? 1.32 : laser.combo >= 3 ? 1.16 : 1;

      // 第 1 層：超寬柔和發光光暈
      tracePath();
      ctx.globalAlpha = alpha * 0.42;
      ctx.strokeStyle = shadowCol;
      ctx.lineWidth = laser.width * comboBoost * (3.1 - t * 0.8);
      ctx.shadowColor = shadowCol;
      ctx.shadowBlur = 28;
      ctx.stroke();

      // 第 2 層：飽和漸層主光束
      tracePath();
      ctx.globalAlpha = alpha * 0.96;
      ctx.strokeStyle = grad;
      ctx.lineWidth = laser.width * comboBoost * (1.85 - t * 0.55);
      ctx.shadowColor = shadowCol;
      ctx.shadowBlur = 18;
      ctx.stroke();

      // 第 3 層：高亮度純白能量芯
      tracePath();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 8;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2.2, laser.width * 0.65 * (1.05 - t * 0.35));
      ctx.stroke();

      // 沿著路徑雙向行進的發光能量粒子珠（由兩張牌往中央匯聚）
      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        segLens.push(len);
        totalLen += len;
      }
      if (totalLen > 1) {
        const samplePoint = (dist) => {
          let acc = 0;
          for (let i = 0; i < segLens.length; i++) {
            const len = segLens[i];
            if (acc + len >= dist || i === segLens.length - 1) {
              const frac = len > 0 ? Math.max(0, Math.min(1, (dist - acc) / len)) : 0;
              return {
                x: pts[i].x + (pts[i + 1].x - pts[i].x) * frac,
                y: pts[i].y + (pts[i + 1].y - pts[i].y) * frac,
              };
            }
            acc += len;
          }
          return pts[0];
        };
        const progress = this.easeOutCubic(Math.min(1, t * 1.15));
        for (const frac of [progress * 0.52, 1 - progress * 0.52]) {
          const orb = samplePoint(totalLen * frac);
          const rOrb = Math.max(4, (10.5 - t * 4) * comboBoost);
          const orbGrad = ctx.createRadialGradient(orb.x, orb.y, 1, orb.x, orb.y, rOrb * 1.8);
          orbGrad.addColorStop(0, "#ffffff");
          orbGrad.addColorStop(0.45, "#fff3a6");
          orbGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.globalAlpha = alpha;
          ctx.shadowBlur = 14;
          ctx.shadowColor = "#ffffff";
          ctx.fillStyle = orbGrad;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, rOrb * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 轉折點與起終點發光星芒
      ctx.globalAlpha = alpha;
      for (const p of pts) {
        ctx.shadowColor = shadowCol;
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#ffffff";
        const starR = Math.max(3.5, 9 * (1 - t * 0.45));
        this.drawStar(ctx, p.x, p.y, 4, starR, starR * 0.36);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. 消除星星粒子（支援發光柔光圓點 glowOrb）
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);
      const scale = 1 - t * 0.45;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === "emoji" && p.symbol) {
        ctx.fillStyle = p.color;
        ctx.font = `${Math.round(p.size * (0.9 + 0.25 * (1 - t)))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.symbol, 0, 0);
      } else if (p.shape === "glowOrb") {
        const rad = Math.max(2, p.size * scale * 1.65);
        const og = ctx.createRadialGradient(0, 0, 0.5, 0, 0, rad);
        og.addColorStop(0, "#ffffff");
        og.addColorStop(0.38, p.color);
        og.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "star") {
        if (p.glow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }
        ctx.fillStyle = p.color;
        this.drawStar(ctx, 0, 0, 4, p.size * scale, p.size * scale * 0.4);
        ctx.fill();
      } else {
        if (p.glow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }
}
