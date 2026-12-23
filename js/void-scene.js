/* =========================================================================
   GLOBAL STARFIELD + VOID SCENE (3D Floating Memories & Gaze Silhouette)
   ========================================================================= */
(function () {
  // -------------------------------------------------------------------------
  // 1. Global subtle ambient starlight canvas (all scenes)
  // -------------------------------------------------------------------------
  const starCanvas = document.getElementById("starfield-canvas");
  const sCtx = starCanvas.getContext("2d");
  let sW = 0, sH = 0, sDpr = 1;
  let stars = [];

  function resizeStars() {
    sDpr = Math.min(window.devicePixelRatio || 1, 2);
    sW = window.innerWidth;
    sH = window.innerHeight;
    starCanvas.width = Math.floor(sW * sDpr);
    starCanvas.height = Math.floor(sH * sDpr);
    sCtx.setTransform(sDpr, 0, 0, sDpr, 0, 0);

    const count = Math.min(130, Math.floor((sW * sH) / 7200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * sW,
      y: Math.random() * sH,
      r: 0.4 + Math.random() * 1.35,
      a: 0.14 + Math.random() * 0.56,
      vy: 0.04 + Math.random() * 0.14,
      tw: Math.random() * Math.PI * 2,
      sp: 0.5 + Math.random() * 1.4,
      tint: Math.random() > 0.72 ? "#f2a6b8" : Math.random() > 0.5 ? "#a8d8f5" : "#fff7f0",
    }));
  }

  resizeStars();
  window.addEventListener("resize", resizeStars);

  let starT0 = performance.now();
  function drawStars(now) {
    const t = (now - starT0) / 1000;
    sCtx.clearRect(0, 0, sW, sH);
    const inVoid = document.body.classList.contains("in-void");
    const mult = inVoid ? 0.45 : 1;

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      st.y -= st.vy;
      if (st.y < -4) {
        st.y = sH + 4;
        st.x = Math.random() * sW;
      }
      const alpha = st.a * mult * (0.58 + 0.42 * Math.sin(t * st.sp + st.tw));
      sCtx.globalAlpha = alpha;
      sCtx.fillStyle = st.tint;
      sCtx.beginPath();
      sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      sCtx.fill();
    }
    sCtx.globalAlpha = 1;
    requestAnimationFrame(drawStars);
  }
  requestAnimationFrame(drawStars);

  // -------------------------------------------------------------------------
  // 2. Atmospheric placeholder artwork (when real photos aren't added yet)
  // -------------------------------------------------------------------------
  function buildPresetSVG(preset, mood, accent) {
    const m = mood || "#f2a6b8";
    const a = accent || "#ffe7ef";
    const id = `g_${preset}_${Math.random().toString(36).slice(2, 7)}`;

    const artMap = {
      moon: `
        <svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#070a14"/>
              <stop offset="65%" stop-color="#141828"/>
              <stop offset="100%" stop-color="#04050a"/>
            </linearGradient>
            <radialGradient id="${id}r" cx="50%" cy="38%" r="48%">
              <stop offset="0%" stop-color="${a}" stop-opacity="0.72"/>
              <stop offset="38%" stop-color="${m}" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="200" height="250" fill="url(#${id}b)"/>
          <circle cx="100" cy="96" r="78" fill="url(#${id}r)"/>
          <circle cx="100" cy="96" r="28" fill="${a}" opacity="0.9"/>
          <circle cx="111" cy="90" r="25" fill="#101424"/>
          <circle cx="44" cy="54" r="1.4" fill="#fff" opacity="0.8"/>
          <circle cx="156" cy="48" r="1.2" fill="#fff" opacity="0.7"/>
          <circle cx="62" cy="142" r="1" fill="#fff" opacity="0.6"/>
          <circle cx="144" cy="134" r="1.6" fill="${a}" opacity="0.8"/>
          <path d="M0 192 Q50 176 100 188 T200 182 L200 250 L0 250 Z" fill="#04050a"/>
          <path d="M0 206 Q62 194 128 206 T200 200 L200 250 L0 250 Z" fill="#020306"/>
          <line x1="78" y1="210" x2="122" y2="210" stroke="${m}" stroke-opacity="0.45" stroke-width="1"/>
          <line x1="88" y1="218" x2="112" y2="218" stroke="${m}" stroke-opacity="0.25" stroke-width="1"/>
        </svg>`,
      waves: `
        <svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#050812"/>
              <stop offset="55%" stop-color="#0f1d30"/>
              <stop offset="100%" stop-color="#04060c"/>
            </linearGradient>
          </defs>
          <rect width="200" height="250" fill="url(#${id}b)"/>
          <circle cx="100" cy="108" r="62" fill="${m}" opacity="0.1"/>
          <path d="M-10 124 Q35 90 78 122 T164 120 T220 118" fill="none" stroke="${a}" stroke-opacity="0.72" stroke-width="1.3"/>
          <path d="M-10 138 Q42 104 92 138 T182 136 T220 134" fill="none" stroke="${m}" stroke-opacity="0.55" stroke-width="1.2"/>
          <path d="M-10 152 Q52 122 102 152 T192 150 T220 148" fill="none" stroke="${a}" stroke-opacity="0.34" stroke-width="1"/>
          <path d="M-10 166 Q60 142 112 168 T220 162" fill="none" stroke="${m}" stroke-opacity="0.22" stroke-width="1"/>
          <circle cx="100" cy="122" r="2.5" fill="${a}"/>
          <circle cx="100" cy="122" r="14" fill="none" stroke="${a}" stroke-opacity="0.24" stroke-width="0.9"/>
        </svg>`,
      aurora: `
        <svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b0810"/>
              <stop offset="50%" stop-color="#1f1620"/>
              <stop offset="100%" stop-color="#050408"/>
            </linearGradient>
            <radialGradient id="${id}g" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stop-color="${a}" stop-opacity="0.55"/>
              <stop offset="45%" stop-color="${m}" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="200" height="250" fill="url(#${id}b)"/>
          <ellipse cx="100" cy="112" rx="88" ry="64" fill="url(#${id}g)"/>
          <path d="M0 165 C55 110, 125 180, 200 100 L200 250 L0 250 Z" fill="#08060b" opacity="0.72"/>
          <circle cx="100" cy="108" r="34" fill="none" stroke="${a}" stroke-opacity="0.32" stroke-width="1"/>
          <circle cx="100" cy="108" r="50" fill="none" stroke="${m}" stroke-opacity="0.18" stroke-width="0.8"/>
          <circle cx="100" cy="108" r="4" fill="${a}" opacity="0.9"/>
        </svg>`,
      rain: `
        <svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#070713"/>
              <stop offset="60%" stop-color="#141328"/>
              <stop offset="100%" stop-color="#05050b"/>
            </linearGradient>
          </defs>
          <rect width="200" height="250" fill="url(#${id}b)"/>
          <g stroke="${a}" stroke-opacity="0.38" stroke-width="1" stroke-linecap="round">
            <line x1="28" y1="20" x2="22" y2="56"/><line x1="58" y1="54" x2="52" y2="96"/>
            <line x1="92" y1="14" x2="86" y2="62"/><line x1="126" y1="42" x2="120" y2="88"/>
            <line x1="162" y1="24" x2="156" y2="70"/><line x1="42" y1="120" x2="36" y2="164"/>
            <line x1="112" y1="108" x2="106" y2="148"/><line x1="148" y1="118" x2="142" y2="160"/>
            <line x1="176" y1="96" x2="170" y2="136"/><line x1="74" y1="138" x2="68" y2="174"/>
          </g>
          <circle cx="100" cy="186" r="56" fill="${m}" opacity="0.16"/>
          <ellipse cx="100" cy="200" rx="54" ry="8" fill="none" stroke="${a}" stroke-opacity="0.45" stroke-width="1"/>
          <ellipse cx="100" cy="200" rx="28" ry="4" fill="none" stroke="${m}" stroke-opacity="0.55" stroke-width="1"/>
        </svg>`,
      constellation: `
        <svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="250" fill="#050a0d"/>
          <circle cx="100" cy="118" r="82" fill="${m}" opacity="0.08"/>
          <polyline points="38,94 74,66 116,88 158,60 144,118 98,148 56,136 38,94" fill="none" stroke="${a}" stroke-opacity="0.42" stroke-width="0.9"/>
          <g fill="${a}">
            <circle cx="38" cy="94" r="2.3"/><circle cx="74" cy="66" r="2.8"/>
            <circle cx="116" cy="88" r="2.1"/><circle cx="158" cy="60" r="3.1"/>
            <circle cx="144" cy="118" r="2.4"/><circle cx="98" cy="148" r="2.9"/>
            <circle cx="56" cy="136" r="2"/>
          </g>
          <circle cx="100" cy="118" r="46" fill="none" stroke="${m}" stroke-opacity="0.18" stroke-dasharray="3 6"/>
        </svg>`,
      rose: `
        <svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${id}r" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stop-color="${a}" stop-opacity="0.42"/>
              <stop offset="50%" stop-color="${m}" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#060408" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="200" height="250" fill="#09050b"/>
          <circle cx="100" cy="116" r="84" fill="url(#${id}r)"/>
          <g fill="none" stroke="${m}" stroke-width="1.4" stroke-opacity="0.78">
            <path d="M100 116 m-6 0 a6 6 0 1 0 12 0 a9 9 0 1 0 -18 0 a14 14 0 1 0 28 0 a20 20 0 1 0 -40 0 a28 28 0 1 0 56 0"/>
            <path d="M100 144 C100 174, 96 202, 92 226" stroke-opacity="0.45"/>
            <path d="M98 182 C80 172, 68 176, 62 186 C76 188, 88 188, 98 182 Z" stroke-opacity="0.45"/>
            <path d="M96 196 C114 186, 128 190, 134 198 C120 201, 108 201, 96 196 Z" stroke-opacity="0.45"/>
          </g>
        </svg>`,
    };
    return artMap[preset] || artMap.moon;
  }

  // -------------------------------------------------------------------------
  // 3. Void Scene Controller
  // -------------------------------------------------------------------------
  const sceneEl = document.getElementById("scene-void");
  const voidCanvas = document.getElementById("void-canvas");
  const vCtx = voidCanvas.getContext("2d");
  const worldEl = document.getElementById("void-world");
  const stageEl = document.getElementById("void-stage");
  const gazeBeam = document.getElementById("gaze-beam");
  const observerHead = document.getElementById("observer-head");

  const modal = document.getElementById("memory-modal");
  const modalCard = document.getElementById("modal-frame-card");
  const modalMedia = document.getElementById("modal-frame-media");
  const modalTitle = document.getElementById("modal-title");
  const modalDate = document.getElementById("modal-date");
  const modalCaption = document.getElementById("modal-caption");
  const modalMessage = document.getElementById("modal-message");

  let vW = 0, vH = 0, vDpr = 1;
  let dust = [];
  let frames = [];
  let viewedIds = new Set();
  let focusedIdx = -1;
  let isActive = false;
  let rafId = null;

  // Camera drag / parallax state
  let targetRotY = 0, targetRotX = 0;
  let curRotY = 0, curRotX = 0;
  let isDragging = false;
  let startX = 0, startY = 0, baseRotY = 0, baseRotX = 0, movedDist = 0;

  // Cinematic 3D constellation layout — clears top header and bottom silhouette with zero occlusion
  function getLayoutPositions(count, width, height) {
    const isMobile = width < 640;
    if (isMobile) {
      const sx = Math.min(1.08, Math.max(0.76, width / 390));
      const sy = Math.min(1.08, Math.max(0.74, height / 820));
      return [
        { x: -116 * sx, y: -124 * sy, z: -30, r: -7 },
        { x:    0,      y: -158 * sy, z:  48, r:  1 },
        { x:  116 * sx, y: -118 * sy, z: -45, r:  7 },
        { x: -108 * sx, y:   42 * sy, z:  28, r: -5 },
        { x:    2,      y:   76 * sy, z:  55, r:  2 },
        { x:  110 * sx, y:   38 * sy, z:  16, r:  6 },
      ].slice(0, count);
    }
    const sx = Math.min(1.16, Math.max(0.74, width / 960));
    const sy = Math.min(1.08, Math.max(0.68, height / 900));
    return [
      { x: -356 * sx, y:  -22 * sy, z: -35, r: -8 },
      { x: -204 * sx, y: -126 * sy, z:  26, r: -4 },
      { x:    0,      y: -108 * sy, z:  84, r:  0 },
      { x:  204 * sx, y: -124 * sy, z:  22, r:  4 },
      { x:  356 * sx, y:  -18 * sy, z: -40, r:  8 },
      { x:    0,      y:  124 * sy, z:  44, r: -2 },
    ].slice(0, count);
  }

  function resizeVoid() {
    vDpr = Math.min(window.devicePixelRatio || 1, 2);
    vW = sceneEl.clientWidth || window.innerWidth;
    vH = sceneEl.clientHeight || window.innerHeight;
    voidCanvas.width = Math.floor(vW * vDpr);
    voidCanvas.height = Math.floor(vH * vDpr);
    vCtx.setTransform(vDpr, 0, 0, vDpr, 0, 0);

    dust = Array.from({ length: 75 }, () => ({
      x: Math.random() * vW,
      y: Math.random() * vH,
      z: 0.25 + Math.random() * 1.4,
      r: 0.6 + Math.random() * 1.6,
      sp: 0.14 + Math.random() * 0.35,
      ph: Math.random() * Math.PI * 2,
    }));

    const layout = getLayoutPositions(frames.length, vW, vH);
    frames.forEach((f, i) => {
      if (layout[i]) f.base = layout[i];
    });
  }

  function populateMedia(container, memory) {
    container.innerHTML = "";
    const renderFallback = () => {
      container.innerHTML = buildPresetSVG(memory.artPreset, memory.moodColor, memory.accentColor);
    };
    if (!memory.image) {
      renderFallback();
      return;
    }
    const img = document.createElement("img");
    img.alt = memory.title || "Memory frame";
    img.loading = "eager";
    img.onerror = renderFallback;
    img.src = memory.image;
    container.appendChild(img);
  }

  function buildFrames() {
    const cfg = window.SITE_CONFIG.voidScene;
    document.getElementById("void-eyebrow").textContent = cfg.eyebrow || "";
    document.getElementById("void-title").textContent = cfg.title || "";
    document.getElementById("void-hint").textContent = cfg.hint || "";

    worldEl.innerHTML = "";
    const memories = cfg.memories || [];
    const w = sceneEl.clientWidth || window.innerWidth;
    const h = sceneEl.clientHeight || window.innerHeight;
    const layout = getLayoutPositions(memories.length, w, h);

    frames = memories.map((mem, idx) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "memory-frame";
      if (viewedIds.has(mem.id)) el.classList.add("viewed");
      el.style.setProperty("--frame-glow", hexToRgba(mem.moodColor || "#f2a6b8", 0.24));
      el.setAttribute("aria-label", `Open memory: ${mem.title}`);

      const media = document.createElement("div");
      media.className = "frame-media";
      populateMedia(media, mem);

      const meta = document.createElement("div");
      meta.className = "frame-meta";
      meta.innerHTML = `<span class="frame-title">${escapeHtml(mem.title)}</span><span class="frame-badge">${escapeHtml(String(idx + 1).padStart(2, "0"))}</span>`;

      el.appendChild(media);
      el.appendChild(meta);

      el.addEventListener("pointerup", () => {
        if (movedDist < 10) openMemory(idx);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openMemory(idx);
        }
      });

      worldEl.appendChild(el);
      return {
        el,
        mem,
        base: layout[idx] || { x: 0, y: -120, z: 0, r: 0 },
        phase: idx * 1.17 + 0.4,
      };
    });
  }

  function hexToRgba(hex, alpha) {
    if (!hex || !hex.startsWith("#") || hex.length !== 7) return `rgba(242,166,184,${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function updateGaze(angleDeg, color) {
    const clamped = Math.max(-28, Math.min(28, angleDeg));
    gazeBeam.style.setProperty("--gaze-angle", `${clamped.toFixed(1)}deg`);
    if (color) {
      gazeBeam.style.setProperty("--gaze-color", hexToRgba(color, 0.16));
    }
    observerHead.style.setProperty("--head-tilt", `${(clamped * 0.42).toFixed(1)}deg`);
    observerHead.style.setProperty("--head-lift", `${(-Math.abs(clamped) * 0.08).toFixed(1)}px`);
  }

  function openMemory(idx) {
    if (!frames[idx]) return;
    focusedIdx = idx;
    const item = frames[idx];
    const mem = item.mem;
    viewedIds.add(mem.id);
    item.el.classList.add("viewed");

    frames.forEach((f, i) => f.el.classList.toggle("dimmed", i !== idx));
    sceneEl.classList.add("has-focus");

    populateMedia(modalMedia, mem);
    modalTitle.textContent = mem.title || "";
    modalDate.textContent = mem.date || mem.label || "";
    modalCaption.textContent = mem.caption || "";
    modalMessage.textContent = mem.message || "";
    modalCard.style.setProperty("--modal-glow", hexToRgba(mem.moodColor || "#f2a6b8", 0.34));
    modal.classList.add("open");

    const gazeAngle = (item.base.x / Math.max(180, vW * 0.38)) * 22;
    updateGaze(gazeAngle, mem.moodColor);
  }

  function closeMemory() {
    focusedIdx = -1;
    modal.classList.remove("open");
    sceneEl.classList.remove("has-focus");
    frames.forEach((f) => f.el.classList.remove("dimmed"));
  }

  document.getElementById("modal-close").addEventListener("click", closeMemory);
  document.getElementById("modal-prev").addEventListener("click", () => {
    if (!frames.length) return;
    openMemory((focusedIdx - 1 + frames.length) % frames.length);
  });
  document.getElementById("modal-next").addEventListener("click", () => {
    if (!frames.length) return;
    openMemory((focusedIdx + 1) % frames.length);
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeMemory();
  });

  // Drag / pointer parallax
  stageEl.addEventListener("pointerdown", (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    baseRotY = targetRotY;
    baseRotX = targetRotX;
    movedDist = 0;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isActive || focusedIdx !== -1) return;
    if (isDragging) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      movedDist = Math.hypot(dx, dy);
      targetRotY = Math.max(-28, Math.min(28, baseRotY + dx * 0.1));
      targetRotX = Math.max(-14, Math.min(14, baseRotX - dy * 0.06));
      updateGaze(-targetRotY * 0.9, "#f2a6b8");
    } else if (e.pointerType === "mouse") {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY = -nx * 14;
      targetRotX = ny * 7;
      updateGaze(nx * 18, nx < -0.2 ? "#a4d5f5" : "#f2a6b8");
    }
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  // Animation loop (runs only while Void scene is visible)
  function tick(now) {
    if (!isActive) return;
    const t = now / 1000;

    // 1. Drifting void dust / light motes
    vCtx.clearRect(0, 0, vW, vH);
    const radial = vCtx.createRadialGradient(vW * 0.5, vH * 0.86, 12, vW * 0.5, vH * 0.72, Math.max(vW, vH) * 0.65);
    radial.addColorStop(0, "rgba(242, 166, 184, 0.07)");
    radial.addColorStop(0.35, "rgba(110, 148, 210, 0.03)");
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    vCtx.fillStyle = radial;
    vCtx.fillRect(0, 0, vW, vH);

    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      d.y -= d.sp * d.z;
      const xShift = Math.sin(t * 0.35 + d.ph) * 14 * d.z - curRotY * 1.4 * d.z;
      if (d.y < -10) {
        d.y = vH + 10;
        d.x = Math.random() * vW;
      }
      const a = (0.15 + 0.42 * Math.abs(Math.sin(t * 0.9 + d.ph))) * Math.min(1, d.z);
      vCtx.fillStyle = `rgba(240, 232, 244, ${a.toFixed(3)})`;
      vCtx.beginPath();
      vCtx.arc((d.x + xShift + vW) % vW, d.y, d.r * (0.65 + 0.35 * d.z), 0, Math.PI * 2);
      vCtx.fill();
    }

    // 2. Smooth 3D camera ease
    curRotY += (targetRotY - curRotY) * 0.065;
    curRotX += (targetRotX - curRotX) * 0.065;
    if (!isDragging && focusedIdx === -1) {
      targetRotY *= 0.996;
      targetRotX *= 0.996;
    }

    // 3. Position floating frames in 3D space above the silhouette
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      const bobX = Math.sin(t * 0.55 + f.phase) * 9;
      const bobY = Math.cos(t * 0.72 + f.phase * 1.3) * 11;
      const bobZ = Math.sin(t * 0.42 + f.phase) * 16;

      const rad = (curRotY * Math.PI) / 180;
      const px = f.base.x + bobX;
      const pz = f.base.z + bobZ;
      const rx = px * Math.cos(rad) - pz * Math.sin(rad);
      const rz = px * Math.sin(rad) + pz * Math.cos(rad);
      const py = f.base.y + bobY + curRotX * 1.4;

      const depthScale = Math.max(0.68, Math.min(1.16, 1 + rz / 480));
      const tiltY = f.base.r * 1.15 - curRotY * 0.35;
      const tiltX = -curRotX * 0.45 + Math.sin(t * 0.5 + f.phase) * 2.4;

      f.el.style.zIndex = String(Math.round(50 + rz));
      if (focusedIdx === -1) {
        f.el.style.opacity = String(Math.max(0.55, Math.min(0.98, 0.72 + rz / 360)));
      }
      f.el.style.transform =
        `translate(-50%, -50%) translate3d(${rx.toFixed(1)}px, ${py.toFixed(1)}px, ${rz.toFixed(1)}px) ` +
        `rotateY(${tiltY.toFixed(1)}deg) rotateX(${tiltX.toFixed(1)}deg) rotateZ(${(f.base.r * 0.45).toFixed(1)}deg) scale(${depthScale.toFixed(3)})`;
    }

    rafId = requestAnimationFrame(tick);
  }

  window.VoidScene = {
    init() {
      buildFrames();
      resizeVoid();
    },
    refresh() {
      buildFrames();
      resizeVoid();
    },
    setActive(active) {
      isActive = active;
      document.body.classList.toggle("in-void", active);
      if (active) {
        resizeVoid();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        closeMemory();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    },
    closeModal: closeMemory,
    isModalOpen: () => modal.classList.contains("open"),
  };

  window.addEventListener("resize", () => {
    if (isActive) resizeVoid();
  });
})();
