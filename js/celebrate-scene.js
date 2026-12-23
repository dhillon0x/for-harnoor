/* =========================================================================
   OPENING CELEBRATION PAGE:
   Tap -> cascading flowers & petals fall from top to bottom + bold
   "HAPPY BIRTHDAY" reveal -> Continue button to explore the letter
   ========================================================================= */
(function () {
  const scene = document.getElementById("scene-celebrate");
  const canvas = document.getElementById("flower-rain-canvas");
  const ctx = canvas.getContext("2d");
  const tapArea = document.getElementById("celebrate-tap");
  const continueBtn = document.getElementById("btn-celebrate-continue");
  const heading = document.getElementById("celebrate-name");
  const dateEl = document.getElementById("celebrate-date");

  let W = 0, H = 0, DPR = 1;
  let isActive = true;
  let triggered = false;
  let rafId = null;
  let lastNow = 0;

  // Warm dried-rose, cream blossom, blush & marigold palette (matches handmade paper theme)
  const PALETTES = [
    ["#f2dfd5", "#e8c4b8"], // blush cream
    ["#d8928c", "#b86d68"], // dusty rose
    ["#f7efe2", "#e5d5bf"], // ivory blossom
    ["#e0b082", "#c88d5d"], // warm marigold
    ["#c67e7b", "#9e5856"], // deep rose
    ["#8b9676", "#647052"], // muted olive leaf
  ];

  const items = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  function spawnParticle(initialTop = true, burst = false) {
    const isLeaf = Math.random() < 0.14;
    const isFlower = !isLeaf && Math.random() < 0.34;
    const pal = isLeaf ? PALETTES[5] : PALETTES[(Math.random() * 5) | 0];
    const size = isFlower ? 10 + Math.random() * 14 : 7 + Math.random() * 12;
    return {
      kind: isFlower ? "flower" : isLeaf ? "leaf" : "petal",
      x: Math.random() * W,
      y: initialTop
        ? -(Math.random() * (burst ? H * 0.35 : H * 0.65) + 18)
        : -28,
      vy: 105 + Math.random() * 115 + (isFlower ? 16 : 0),
      vx: (Math.random() - 0.5) * 28,
      swayAmp: 18 + Math.random() * 34,
      swayFreq: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.2,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: 1.0 + Math.random() * 2.0,
      size,
      c1: pal[0],
      c2: pal[1],
      alpha: 0.78 + Math.random() * 0.22,
      petalCount: Math.random() < 0.5 ? 5 : 6,
      continuous: !burst,
    };
  }

  function drawPetal(p) {
    const s = p.size;
    const grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, p.c1);
    grad.addColorStop(1, p.c2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.95);
    ctx.bezierCurveTo(-s * 0.95, s * 0.25, -s * 0.75, -s * 0.95, 0, -s * 0.85);
    ctx.bezierCurveTo(s * 0.75, -s * 0.95, s * 0.95, s * 0.25, 0, s * 0.95);
    ctx.closePath();
    ctx.fill();
  }

  function drawLeaf(p) {
    const s = p.size * 1.05;
    ctx.fillStyle = p.c1;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.7, 0, 0, s);
    ctx.quadraticCurveTo(-s * 0.7, 0, 0, -s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,248,236,0.22)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.8);
    ctx.lineTo(0, s * 0.8);
    ctx.stroke();
  }

  function drawFlower(p) {
    const s = p.size;
    const n = p.petalCount;
    ctx.fillStyle = p.c1;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate((i / n) * Math.PI * 2);
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.56, s * 0.38, s * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#e2b56e";
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick(now) {
    if (!isActive) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const t = now / 1000;

    ctx.clearRect(0, 0, W, H);

    for (let i = items.length - 1; i >= 0; i--) {
      const p = items[i];
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.rot += p.rotSpeed * dt;
      p.tilt += p.tiltSpeed * dt;

      if (p.y > H + 40) {
        if (p.continuous && triggered) {
          items[i] = spawnParticle(false, false);
        } else {
          items.splice(i, 1);
          continue;
        }
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const scaleX = p.kind === "flower" ? 0.68 + 0.32 * Math.abs(Math.cos(p.tilt)) : 0.38 + 0.62 * Math.abs(Math.cos(p.tilt));
      ctx.scale(scaleX, 1);
      if (p.kind === "flower") drawFlower(p);
      else if (p.kind === "leaf") drawLeaf(p);
      else drawPetal(p);
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  }

  function burstFlowers(count, burstOnly) {
    for (let i = 0; i < count; i++) {
      items.push(spawnParticle(true, burstOnly));
    }
    if (!rafId && isActive) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function triggerCelebration() {
    if (!triggered) {
      triggered = true;
      scene.classList.add("revealed");
      const baseCount = window.innerWidth < 640 ? 68 : 96;
      burstFlowers(baseCount, false);
    } else {
      // Extra playful shower if she taps again
      burstFlowers(28, true);
    }
  }

  tapArea.addEventListener("click", (e) => {
    if (e.target === continueBtn || continueBtn.contains(e.target)) return;
    triggerCelebration();
  });
  tapArea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerCelebration();
    }
  });

  window.CelebrateScene = {
    init() {
      const c = window.SITE_CONFIG;
      if (heading) heading.textContent = c.recipientName || "Harnoor Kaur";
      if (dateEl) dateEl.textContent = c.dateLabel || "26 december 2026";
      isActive = scene.classList.contains("active");
      document.body.classList.toggle("on-welcome", isActive);
    },
    refresh() {
      const c = window.SITE_CONFIG;
      if (heading) heading.textContent = c.recipientName || "Harnoor Kaur";
      if (dateEl) dateEl.textContent = c.dateLabel || "26 december 2026";
    },
    setActive(active) {
      isActive = active;
      document.body.classList.toggle("on-welcome", active);
      if (active) {
        resize();
        lastNow = performance.now();
        if (triggered && items.length < 40) burstFlowers(48, false);
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    reset() {
      triggered = false;
      items.length = 0;
      ctx.clearRect(0, 0, W, H);
      scene.classList.remove("revealed");
    },
  };
})();
