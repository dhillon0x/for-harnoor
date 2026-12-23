/* =========================================================================
   REEL III: REAL HAND-HEART PHOTO -> ARCHIVAL 3D ASCII BOUQUET
   Adapted from dhillon0x/noor — re-graded to muted silver-gelatin & blush
   ========================================================================= */
(function () {
  const stage = document.getElementById("bloom-stage");
  const canvas = document.getElementById("bouquet-canvas");
  const ctx = canvas.getContext("2d");
  const headlineEl = document.getElementById("bloom-headline");
  const msgText = document.getElementById("bloom-msg-text");
  const codeWhisper = document.getElementById("code-whisper");

  const CHARS = " .,:;-=+*#%@";
  const N_CHARS = CHARS.length;

  let W = 0, H = 0, DPR = 1;
  let isActive = false, bloomed = false, rafId = null;
  let startTime = 0, lastTime = 0;
  let userYaw = 0, userPitch = 0, dragging = false, lx = 0, ly = 0;

  const rawPts = [];
  let pool = [];
  const sparkles = [];
  const motes = Array.from({ length: 34 }, () => ({
    x: (Math.random() - 0.5) * 56,
    y: (Math.random() - 0.5) * 38,
    spd: 0.2 + Math.random() * 0.42,
    ph: Math.random() * Math.PI * 2,
  }));

  function addPt(x, y, z, r, g, b, order, nx = 0, ny = -1, nz = 0) {
    rawPts.push({ x, y, z, r, g, b, order, nx, ny, nz });
  }

  function buildGeometry() {
    rawPts.length = 0;

    // 1. Archival kraft/bone pleated wrapping paper cone
    for (let layer = 0; layer < 2; layer++) {
      const corners = layer === 0 ? 5 : 6;
      const turn = layer === 0 ? 0.2 : 0.75;
      const gap = layer === 0 ? 0.0 : 1.0;
      for (let i = 0; i < 36; i++) {
        const v = i / 35;
        const y = 24 - v * 32;
        const baseRad = v < 0.34
          ? 2.2 + (1 - v / 0.34) * 4.2
          : 2.2 + ((v - 0.34) / 0.66) * 13.8 + gap;
        const steps = Math.floor(baseRad * 4.0);
        for (let j = 0; j < steps; j++) {
          const a = (j / steps) * Math.PI * 2;
          const wedge = Math.abs((((a / (Math.PI * 2)) * corners + turn) % 1) * 2 - 1);
          const fold = Math.sin(a * corners * 2 + layer * 1.4) * 1.0 + wedge * 1.15 * v;
          const rad = baseRad + fold;
          const tone = 0.48 + 0.36 * Math.cos(a - 0.8) + 0.14 * v;
          addPt(
            rad * Math.cos(a),
            y - layer * 0.75 * v,
            rad * Math.sin(a),
            Math.floor(214 * tone),
            Math.floor(204 * tone),
            Math.floor(192 * tone),
            0.02 + v * 0.28 + layer * 0.02,
            Math.cos(a), -0.15, Math.sin(a)
          );
        }
      }
    }

    // 2. Champagne-ivory silk ribbon bow
    for (let i = 0; i < 150; i++) {
      const t = (i / 150) * Math.PI * 2;
      addPt(
        Math.sin(t) * 5.0,
        12.8 + Math.sin(t * 2) * 2.0,
        4.5 + Math.cos(t * 2) * 0.85,
        236, 224, 206, 0.32, 0, 0.2, 1
      );
    }

    // 3. Muted olive-sage foliage
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      for (let i = 0; i < 28; i++) {
        const t = i / 27;
        const r = 8.4 + t * 11.0;
        addPt(
          Math.cos(ang) * r,
          -7.2 - t * 6.2 + Math.sin(t * 3) * 1.5,
          Math.sin(ang) * r * 0.78 - 2.0,
          72 + t * 44, 88 + t * 48, 68 + t * 24,
          0.34 + t * 0.12,
          Math.cos(ang) * 0.4, -0.8, Math.sin(ang) * 0.4
        );
      }
    }

    // 4. Stargazer Lilies — porcelain ivory with muted antique blush
    const lilies = [
      { cx: -7.6, cy: -13.0, cz: 3.1, s: 1.06 },
      { cx:  7.4, cy: -13.8, cz: 2.0, s: 1.0 },
      { cx:  0.0, cy: -17.8, cz: -2.0, s: 0.96 },
    ];
    for (const L of lilies) {
      for (let p = 0; p < 6; p++) {
        const baseAng = (p / 6) * Math.PI * 2 + 0.18;
        for (let u = 0; u < 18; u++) {
          const uf = u / 17;
          const r = uf * 8.2 * L.s;
          const wMax = Math.sin(uf * Math.PI) * 2.3 * L.s;
          for (let w = -2; w <= 2; w++) {
            const lw = (w / 2) * wMax;
            const px = L.cx + Math.cos(baseAng) * r - Math.sin(baseAng) * lw;
            const py = L.cy + Math.sin(baseAng) * r * 0.65 + Math.cos(baseAng) * lw * 0.4 - Math.sin(uf * Math.PI) * 2.1;
            const pz = L.cz + Math.sin(baseAng) * r * 0.48 + (w === 0 ? 0.5 : -0.2);
            const edge = Math.abs(w) === 2 || uf > 0.82;
            addPt(
              px, py, pz,
              edge ? 236 : 216,
              edge ? 226 : 168 + uf * 42,
              edge ? 216 : 172 + uf * 36,
              0.42 + uf * 0.34,
              Math.cos(baseAng) * 0.3, -0.7, 0.65
            );
          }
        }
      }
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        addPt(L.cx + Math.cos(a) * 1.4, L.cy + Math.sin(a) * 1.0, L.cz + 1.8, 152, 74, 82, 0.8, 0, 0, 1);
      }
    }

    // 5. Golden-angle dusty-ivory & warm-blush roses
    const roses = [
      { cx: -11.0, cy: -8.0,  cz: 5.0,  c: [222, 198, 190] },
      { cx:  -0.7, cy: -6.8,  cz: 7.2,  c: [236, 222, 206] },
      { cx:  10.0, cy: -7.8,  cz: 4.3,  c: [212, 178, 178] },
      { cx:  12.6, cy: -13.2, cz: -2.6, c: [228, 212, 202] },
      { cx: -12.6, cy: -13.2, cz: -2.1, c: [220, 194, 188] },
    ];
    const GOLDEN = 2.399963229728653;
    for (const R of roses) {
      for (let i = 0; i < 110; i++) {
        const t = i / 109;
        const a = i * GOLDEN;
        const rad = Math.sqrt(t) * 4.3;
        const h = (1 - t) * 2.1 - Math.sin(t * Math.PI) * 0.58;
        const shade = 0.6 + 0.4 * t;
        addPt(
          R.cx + Math.cos(a) * rad,
          R.cy + Math.sin(a) * rad * 0.72 - h * 0.5,
          R.cz + Math.cos(a) * 0.4 + h,
          Math.floor(R.c[0] * shade),
          Math.floor(R.c[1] * shade),
          Math.floor(R.c[2] * shade),
          0.46 + t * 0.34,
          Math.cos(a) * 0.5, -0.5, 0.7
        );
      }
    }

    pool = rawPts.map((p) => ({ ...p, sx: 0, sy: 0, sz: 0, ch: ".", col: "" }));
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth || 360;
    H = stage.clientHeight || 320;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  function triggerBloom() {
    bloomed = true;
    stage.classList.remove("show-hands");
    stage.classList.add("bloomed");
    sparkles.length = 0;
    startTime = performance.now();
    lastTime = startTime;
    if (isActive && !rafId) rafId = requestAnimationFrame(render);
  }

  function render(now) {
    if (!isActive) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = (now - startTime) / 1000;

    ctx.clearRect(0, 0, W, H);
    if (!bloomed) {
      rafId = requestAnimationFrame(render);
      return;
    }

    const glow = ctx.createRadialGradient(W / 2, H * 0.54, 12, W / 2, H * 0.54, Math.min(W, H) * 0.62);
    glow.addColorStop(0, "rgba(218, 198, 174, 0.08)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const buildProg = smooth(t / 3.6);
    const camZ = 66 - 10 * smooth((t - 3.6) / 3.0) + 6 * smooth((t - 7.5) / 2.8);
    const yaw = Math.sin(t * 0.4) * 0.28 + userYaw;
    const pitch = 0.08 + Math.sin(t * 0.32) * 0.05 + userPitch;

    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    const fov = Math.min(W, H) * 0.96;
    const cx = W / 2;
    const cy = H * 0.56;
    const lxV = 0.45, lyV = -0.65, lzV = 0.61;

    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (p.order > buildProg) {
        p.sz = -1;
        continue;
      }
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosP - z1 * sinP;
      const z2 = p.y * sinP + z1 * cosP;
      const dz = camZ - z2;
      if (dz <= 4) {
        p.sz = -1;
        continue;
      }
      const sc = fov / dz;
      p.sx = cx + x1 * sc;
      p.sy = cy + y2 * sc;
      p.sz = dz;

      const ndl = Math.max(0, p.nx * lxV + p.ny * lyV + p.nz * lzV);
      const depthFade = Math.max(0.28, Math.min(1, 1.32 - dz / 86));
      const lum = Math.max(0.18, Math.min(1, (0.38 + 0.62 * ndl) * depthFade));
      p.ch = CHARS[(lum * (N_CHARS - 1)) | 0];
      const boost = 0.62 + 0.44 * lum;
      p.col = `rgb(${Math.min(255, (p.r * boost) | 0)},${Math.min(255, (p.g * boost) | 0)},${Math.min(255, (p.b * boost) | 0)})`;
    }

    pool.sort((a, b) => b.sz - a.sz);
    const fontSize = Math.max(7, Math.min(11, Math.floor(Math.min(W, H) / 42)));
    ctx.font = `400 ${fontSize}px "IBM Plex Mono", "Courier New", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (p.sz <= 4) continue;
      ctx.fillStyle = p.col;
      ctx.fillText(p.ch, p.sx, p.sy);
    }

    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mx = cx + (m.x + Math.sin(t * m.spd + m.ph) * 4) * (fov / camZ);
      const my = cy + (m.y - ((t * m.spd * 6) % 38) + 18) * (fov / camZ);
      const a = 0.14 + 0.28 * Math.abs(Math.sin(t * 1.8 + m.ph));
      ctx.fillStyle = `rgba(236, 231, 222, ${a.toFixed(3)})`;
      ctx.fillText(".", mx, my);
    }

    // Subtle steel-silver blue morpho butterfly
    const bAng = t * 1.1;
    const bx = cx + Math.sin(bAng) * Math.min(W * 0.3, 165);
    const by = cy - H * 0.24 + Math.cos(bAng * 1.7) * 26;
    const flap = Math.abs(Math.sin(t * 13));
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r = (1.5 + Math.sin(a * 2) * 1.05) * (fov / camZ);
      const wx = Math.cos(a) * r * flap;
      const wy = Math.sin(a) * r * 0.7;
      ctx.fillStyle = i % 3 === 0 ? "#dde8f0" : "#8fb0c9";
      ctx.fillText("*", bx + wx, by + wy);
      ctx.fillText("*", bx - wx, by + wy);
    }

    if (sparkles.length < 48) {
      sparkles.push({
        x: bx + (Math.random() - 0.5) * 4,
        y: by + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7 + 0.2,
        life: 1,
      });
    }
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= dt * 1.5;
      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(220, 214, 200, ${s.life.toFixed(3)})`;
      ctx.fillText(s.life > 0.5 ? "*" : ".", s.x, s.y);
    }

    rafId = requestAnimationFrame(render);
  }

  function applyConfig() {
    const cfg = window.SITE_CONFIG.bloomScene;
    document.getElementById("bloom-label").textContent = `IV / ${cfg.label || "FLOWERS"}`;
    document.getElementById("bloom-prompt").textContent = cfg.prompt || "tap to open";
    headlineEl.textContent = cfg.headline || "";
    msgText.textContent = cfg.message || "";
  }

  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    lx = e.clientX;
    ly = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging || !isActive || !bloomed) return;
    userYaw = Math.max(-1.2, Math.min(1.2, userYaw + (e.clientX - lx) * 0.008));
    userPitch = Math.max(-0.5, Math.min(0.5, userPitch + (e.clientY - ly) * 0.005));
    lx = e.clientX;
    ly = e.clientY;
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  stage.addEventListener("click", () => {
    if (!bloomed || stage.classList.contains("show-hands")) triggerBloom();
  });
  stage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerBloom();
    }
  });

  document.getElementById("btn-bloom-bouquet").addEventListener("click", triggerBloom);
  document.getElementById("btn-bloom-hands").addEventListener("click", () => stage.classList.add("show-hands"));
  document.getElementById("btn-bloom-replay").addEventListener("click", () => {
    userYaw = 0;
    userPitch = 0;
    triggerBloom();
  });
  document.getElementById("btn-bloom-code").addEventListener("click", () => codeWhisper.classList.toggle("open"));

  window.addEventListener("resize", () => {
    if (isActive) resize();
  });

  window.BloomScene = {
    init() {
      buildGeometry();
      applyConfig();
      resize();
    },
    refresh() {
      applyConfig();
    },
    setActive(active) {
      isActive = active;
      if (active) {
        resize();
        lastTime = performance.now();
        if (!rafId) rafId = requestAnimationFrame(render);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
})();
