/**
 * 萌寵連連看 Cute Animal Onet — 可愛戰績成就海報 PNG 生成器（免後端 Canvas）
 */

export async function generateVictoryPosterDataUrl({
  stageCode = "1-1",
  score = 0,
  stars = 3,
  maxCombo = 1,
  totalStars = 0,
  favoriteName = "柴犬",
  favoriteImg = "./assets/animals/animal_10.png",
}) {
  const W = 720;
  const H = 960;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // 背景粉彩漸層
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#ffe4f3");
  bg.addColorStop(0.52, "#e8f7ff");
  bg.addColorStop(1, "#fff5d9");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 光芒底紋
  ctx.save();
  ctx.translate(W / 2, 340);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.42)" : "rgba(255,224,130,0.16)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -520);
    ctx.lineTo(42, -520);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 白色圓角海報卡
  const drawRoundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  ctx.fillStyle = "rgba(255, 253, 249, 0.94)";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  drawRoundRect(54, 62, W - 108, H - 124, 48);
  ctx.fill();
  ctx.stroke();

  // 頂部標題
  ctx.textAlign = "center";
  ctx.fillStyle = "#eb4780";
  ctx.font = "900 56px 'Noto Sans TC', 'PingFang TC', sans-serif";
  ctx.fillText("萌寵連連看", W / 2, 165);

  ctx.fillStyle = "#7c5840";
  ctx.font = "800 26px 'Noto Sans TC', 'PingFang TC', sans-serif";
  ctx.fillText(`🏆 第 ${stageCode} 關 榮耀通關紀錄`, W / 2, 222);

  // 中央萌寵圓框
  ctx.save();
  ctx.fillStyle = "#fff5d9";
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(W / 2, 378, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = favoriteImg;
    });
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, 378, 106, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, W / 2 - 96, 378 - 96, 192, 192);
    ctx.restore();
  } catch {
    ctx.font = "110px sans-serif";
    ctx.fillText("🐾", W / 2, 412);
  }

  // 星等
  ctx.font = "68px sans-serif";
  ctx.fillText("⭐".repeat(Math.max(1, Math.min(3, stars))), W / 2, 560);

  // 數據格
  const stats = [
    ["本局總分", score.toLocaleString()],
    ["最大連擊", `x${maxCombo}`],
    ["收集總星", `⭐ ${totalStars}`],
    ["招牌萌寵", favoriteName],
  ];
  stats.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 98 + col * 274;
    const by = 602 + row * 108;
    ctx.fillStyle = "#fff7eb";
    ctx.strokeStyle = "#f2d8c2";
    ctx.lineWidth = 4;
    drawRoundRect(bx, by, 250, 88, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#9a7660";
    ctx.font = "800 22px 'Noto Sans TC', 'PingFang TC', sans-serif";
    ctx.fillText(label, bx + 125, by + 34);
    ctx.fillStyle = "#5c3400";
    ctx.font = "900 30px 'Noto Sans TC', 'PingFang TC', sans-serif";
    ctx.fillText(val, bx + 125, by + 70);
  });

  // 底部網址
  ctx.fillStyle = "#c93b6b";
  ctx.font = "900 24px 'Noto Sans TC', 'PingFang TC', sans-serif";
  ctx.fillText("快來跟我一起挑戰 100 關！", W / 2, 850);
  ctx.fillStyle = "#7c5840";
  ctx.font = "700 18px sans-serif";
  ctx.fillText("agi1217.github.io/cute-animal-onet/", W / 2, 882);

  return canvas.toDataURL("image/png");
}
