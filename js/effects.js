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

      // 沿著雷射光束噴灑璀璨微星塵
      const sparkPalette = options.isRainbow
        ? ["#ff6fb5", "#ffd452", "#6ee7b7", "#67c8ff", "#c494ff"]
        : [options.glowColor || "#ff7fb0", "#fff5b8", "#ffffff"];
      for (let i = 0; i < seg.length - 1; i++) {
        const a = seg[i];
        const b = seg[i + 1];
        const count = options.combo >= 3 ? 5 : 3;
        for (let k = 1; k <= count; k++) {
          const frac = k / (count + 1);
          const sx = a.x + (b.x - a.x) * frac + (Math.random() - 0.5) * 6;
          const sy = a.y + (b.y - a.y) * frac + (Math.random() - 0.5) * 6;
          const ang = Math.random() * Math.PI * 2;
          const spd = 24 + Math.random() * 68;
          this.particles.push({
            x: sx,
            y: sy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 14,
            size: 3 + Math.random() * 3.5,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 12,
            color: sparkPalette[Math.floor(Math.random() * sparkPalette.length)],
            shape: Math.random() < 0.65 ? "star" : "circle",
            gravity: 60,
            life: 0,
            maxLife: 0.26 + Math.random() * 0.2,
          });
        }
      }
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

    // 3. 發光雷射連線
    for (const laser of this.lasers) {
      const t = laser.life / laser.maxLife;
      const alpha = Math.max(0, 1 - t * t);
      const pts = laser.points;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = alpha;

      // 外層光暈
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }

      const start = pts[0];
      const end = pts[pts.length - 1];
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);

      if (laser.isRainbow || laser.combo >= 5) {
        grad.addColorStop(0, "#ff6fb5");
        grad.addColorStop(0.25, "#ffd452");
        grad.addColorStop(0.5, "#6ee7b7");
        grad.addColorStop(0.75, "#67c8ff");
        grad.addColorStop(1, "#c494ff");
        ctx.strokeStyle = grad;
      } else if (laser.skin === "sakura") {
        grad.addColorStop(0, "#ff7eb3");
        grad.addColorStop(0.5, "#ffd6e8");
        grad.addColorStop(1, "#ff4f9a");
        ctx.strokeStyle = grad;
      } else if (laser.skin === "aurora") {
        grad.addColorStop(0, "#38f9d7");
        grad.addColorStop(0.5, "#43c6ff");
        grad.addColorStop(1, "#9b72ff");
        ctx.strokeStyle = grad;
      } else if (laser.skin === "gold") {
        grad.addColorStop(0, "#ffe57f");
        grad.addColorStop(0.5, "#ffae2b");
        grad.addColorStop(1, "#fff6b3");
        ctx.strokeStyle = grad;
      } else if (laser.combo >= 3) {
        grad.addColorStop(0, laser.glowColor);
        grad.addColorStop(1, "#ffd154");
        ctx.strokeStyle = grad;
      } else {
        ctx.strokeStyle = laser.glowColor;
      }

      const comboBoost = laser.combo >= 5 ? 1.32 : laser.combo >= 3 ? 1.15 : 1;
      ctx.lineWidth = laser.width * comboBoost * (1.8 - t * 0.6);
      ctx.shadowColor =
        laser.isRainbow || laser.combo >= 5
          ? "#ff9be0"
          : laser.skin === "aurora"
            ? "#43e9ff"
            : laser.skin === "gold"
              ? "#ffbe3b"
              : laser.glowColor;
      ctx.shadowBlur = laser.combo >= 3 ? 22 : 16;
      ctx.stroke();

      // 內層亮芯
      ctx.shadowBlur = 6;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.8, laser.width * 0.55 * (1 - t * 0.35));
      ctx.stroke();

      // 轉折點亮晶點
      for (const p of pts) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2, 5 * (1 - t)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. 消除星星粒子
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);
      const scale = 1 - t * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === "emoji" && p.symbol) {
        ctx.font = `${Math.round(p.size * (0.9 + 0.25 * (1 - t)))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.symbol, 0, 0);
      } else if (p.shape === "star") {
        this.drawStar(ctx, 0, 0, 4, p.size * scale, p.size * scale * 0.42);
        ctx.fill();
      } else {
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
