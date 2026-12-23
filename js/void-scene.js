/* =========================================================================
   PROCEDURAL 35MM FILM GRAIN + THE VOID (Real Silhouette, 6 Hero Prints,
   Full 16-Photo + 3-Video Contact Sheet & Exhibition Plate Viewer)
   ========================================================================= */
(function () {
  // 1. Organic 35mm film grain (~16 fps)
  const grainCanvas = document.getElementById("grain-canvas");
  const gCtx = grainCanvas.getContext("2d");
  const tile = document.createElement("canvas");
  tile.width = 256;
  tile.height = 256;
  const tCtx = tile.getContext("2d");
  const tileData = tCtx.createImageData(256, 256);
  for (let i = 0; i < tileData.data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    tileData.data[i] = tileData.data[i + 1] = tileData.data[i + 2] = v;
    tileData.data[i + 3] = 255;
  }
  tCtx.putImageData(tileData, 0, 0);

  let gW = 0, gH = 0;
  function resizeGrain() {
    gW = window.innerWidth;
    gH = window.innerHeight;
    grainCanvas.width = gW;
    grainCanvas.height = gH;
  }
  resizeGrain();
  window.addEventListener("resize", resizeGrain);

  let lastGrain = 0;
  (function tickGrain(now) {
    if (now - lastGrain > 62) {
      lastGrain = now;
      const ox = -((Math.random() * 256) | 0);
      const oy = -((Math.random() * 256) | 0);
      gCtx.save();
      gCtx.clearRect(0, 0, gW, gH);
      gCtx.translate(ox, oy);
      gCtx.fillStyle = gCtx.createPattern(tile, "repeat");
      gCtx.fillRect(-ox, -oy, gW, gH);
      gCtx.restore();
    }
    requestAnimationFrame(tickGrain);
  })(0);

  // 2. Void Scene & Full Contact Sheet
  const sceneEl = document.getElementById("scene-void");
  const voidCanvas = document.getElementById("void-canvas");
  const vCtx = voidCanvas.getContext("2d");
  const stageEl = document.getElementById("void-stage");
  const worldEl = document.getElementById("void-world");
  const lightshaft = document.getElementById("void-lightshaft");
  const observer = document.getElementById("observer-figure");

  const rollOverlay = document.getElementById("roll-overlay");
  const rollPhotoGrid = document.getElementById("roll-photo-grid");
  const rollVideoGrid = document.getElementById("roll-video-grid");
  const rollCount = document.getElementById("roll-count");

  const modal = document.getElementById("exhibition-modal");
  const plateImg = document.getElementById("plate-img");
  const plateVideo = document.getElementById("plate-video");
  const plateRotate = document.getElementById("plate-rotate");
  const plateFrame = document.getElementById("plate-frame");
  const plateDate = document.getElementById("plate-date");
  const plateTitle = document.getElementById("plate-title");
  const plateMsg = document.getElementById("plate-message");

  let vW = 0, vH = 0, vDpr = 1;
  let dust = [];
  let allMemories = [];
  let prints = [];
  let seen = new Set();
  let focusedAllIdx = -1;
  let currentRotation = 0;
  let isActive = false;
  let rafId = null;

  let targetRotY = 0, targetRotX = 0, curRotY = 0, curRotX = 0;
  let dragging = false, sx = 0, sy = 0, brY = 0, brX = 0, moveDist = 0;

  function getLayout(count, width, height) {
    const mobile = width < 720;
    if (mobile) {
      const kx = Math.min(1.08, Math.max(0.76, width / 390));
      const ky = Math.min(1.05, Math.max(0.74, height / 840));
      return [
        { x: -118 * kx, y: -136 * ky, z: -40, r: -4.5 },
        { x:    0,      y: -176 * ky, z:  46, r:  0.8 },
        { x:  118 * kx, y: -130 * ky, z: -55, r:  4.2 },
        { x: -112 * kx, y:   30 * ky, z:  32, r: -3.2 },
        { x:    2,      y:   64 * ky, z:  58, r:  1.2 },
        { x:  112 * kx, y:   26 * ky, z:   8, r:  3.5 },
      ].slice(0, count);
    }
    const kx = Math.min(1.22, Math.max(0.76, width / 1040));
    const ky = Math.min(1.08, Math.max(0.66, height / 900));
    return [
      { x: -378 * kx, y:  -26 * ky, z: -50, r: -5.5 },
      { x: -206 * kx, y: -132 * ky, z:  28, r: -2.6 },
      { x:    0,      y: -112 * ky, z:  88, r:  0.4 },
      { x:  206 * kx, y: -130 * ky, z:  22, r:  2.8 },
      { x:  378 * kx, y:  -20 * ky, z: -55, r:  5.2 },
      { x:    0,      y:  124 * ky, z:  42, r: -1.1 },
    ].slice(0, count);
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function resizeVoid() {
    vDpr = Math.min(window.devicePixelRatio || 1, 2);
    vW = sceneEl.clientWidth || window.innerWidth;
    vH = sceneEl.clientHeight || window.innerHeight;
    voidCanvas.width = Math.floor(vW * vDpr);
    voidCanvas.height = Math.floor(vH * vDpr);
    vCtx.setTransform(vDpr, 0, 0, vDpr, 0, 0);

    dust = Array.from({ length: 64 }, () => ({
      x: Math.random() * vW,
      y: Math.random() * vH,
      z: 0.3 + Math.random() * 1.25,
      r: 0.45 + Math.random() * 1.15,
      sp: 0.1 + Math.random() * 0.28,
      ph: Math.random() * Math.PI * 2,
    }));

    const layout = getLayout(prints.length, vW, vH);
    prints.forEach((p, i) => {
      if (layout[i]) p.base = layout[i];
    });
  }

  function setObserverGaze(deg) {
    const clamped = Math.max(-24, Math.min(24, deg));
    lightshaft.style.setProperty("--beam-deg", `${clamped.toFixed(1)}deg`);
    observer.style.setProperty("--lean-x", `${(clamped * 0.85).toFixed(1)}px`);
    observer.style.setProperty("--lean-rot", `${(clamped * 0.14).toFixed(2)}deg`);
  }

  function applyVideoRotation() {
    const deg = ((currentRotation % 360) + 360) % 360;
    const isSideways = deg === 90 || deg === 270;
    plateVideo.style.transform = deg ? `rotate(${deg}deg)` : "none";
    plateVideo.style.maxHeight = isSideways ? "320px" : "56vh";
    plateVideo.style.maxWidth = isSideways ? "52vh" : "100%";
  }

  function buildAll() {
    const cfg = window.SITE_CONFIG.voidScene;
    allMemories = cfg.memories || [];
    document.getElementById("void-label").textContent = cfg.label || "memories";
    document.getElementById("void-hint").textContent = cfg.hint || "";
    const eyesImg = document.getElementById("void-eyes-img");
    if (eyesImg && cfg.backgroundImage) eyesImg.src = cfg.backgroundImage;
    const bottomQuote = document.getElementById("void-bottom-quote");
    if (bottomQuote) bottomQuote.textContent = cfg.bottomQuote || "";

    const imgCount = allMemories.filter((m) => m.type !== "video").length;
    const vidCount = allMemories.filter((m) => m.type === "video").length;
    document.getElementById("btn-open-roll").textContent = `see all (${imgCount} · ${vidCount})`;
    rollCount.textContent = `all ${imgCount} photos & ${vidCount} clips`;

    // 1. Build 6 Hero Floating Prints in The Void
    const featured = allMemories
      .map((mem, allIdx) => ({ mem, allIdx }))
      .filter(({ mem }) => mem.featured && mem.type !== "video")
      .slice(0, 6);
    const heroList = featured.length ? featured : allMemories.slice(0, 6).map((mem, allIdx) => ({ mem, allIdx }));

    worldEl.innerHTML = "";
    const layout = getLayout(heroList.length, sceneEl.clientWidth || window.innerWidth, sceneEl.clientHeight || window.innerHeight);

    prints = heroList.map(({ mem, allIdx }, idx) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "memory-print" + (seen.has(mem.id) ? " seen" : "");
      el.setAttribute("aria-label", `Open ${mem.title}`);
      el.innerHTML = `
        <div class="print-photo"><img src="${escapeHtml(mem.src || mem.image)}" alt="${escapeHtml(mem.title)}" loading="eager" /></div>
        <div class="print-meta">
          <span class="print-title">${escapeHtml(mem.title)}</span>
          <span class="print-code">${escapeHtml(mem.frame || String(idx + 1).padStart(2, "0"))}</span>
        </div>`;

      el.addEventListener("pointerenter", () => {
        if (focusedAllIdx !== -1) return;
        setObserverGaze((prints[idx].base.x / Math.max(200, vW * 0.4)) * 20);
      });
      el.addEventListener("pointerup", () => {
        if (moveDist < 10) openItem(allIdx);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItem(allIdx);
        }
      });

      worldEl.appendChild(el);
      return {
        el,
        mem,
        allIdx,
        base: layout[idx] || { x: 0, y: -120, z: 0, r: 0 },
        ph: idx * 1.3 + 0.5,
      };
    });

    // 2. Build Full Contact Sheet Grid (all 16 photos + 3 videos)
    rollPhotoGrid.innerHTML = "";
    rollVideoGrid.innerHTML = "";
    allMemories.forEach((mem, allIdx) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "roll-cell";
      if (mem.type === "video") {
        cell.innerHTML = `
          <div class="roll-thumb" style="aspect-ratio:4/5">
            <video src="${escapeHtml(mem.src)}#t=0.4" muted playsinline preload="metadata" style="${mem.rotate ? `transform:rotate(${mem.rotate}deg) scale(1.35)` : ''}"></video>
            <span class="roll-play-badge">play</span>
          </div>
          <div class="roll-cell-meta">
            <span class="print-title">${escapeHtml(mem.title)}</span>
            <span class="print-code">${escapeHtml(mem.frame)}</span>
          </div>`;
        rollVideoGrid.appendChild(cell);
      } else {
        cell.innerHTML = `
          <div class="roll-thumb">
            <img src="${escapeHtml(mem.src || mem.image)}" alt="${escapeHtml(mem.title)}" loading="lazy" />
          </div>
          <div class="roll-cell-meta">
            <span class="print-title">${escapeHtml(mem.title)}</span>
            <span class="print-code">${escapeHtml(mem.frame)}</span>
          </div>`;
        rollPhotoGrid.appendChild(cell);
      }
      cell.addEventListener("click", () => openItem(allIdx));
    });
  }

  function syncModalBodyClass() {
    const anyOpen = modal.classList.contains("open") || rollOverlay.classList.contains("open");
    document.body.classList.toggle("modal-open", anyOpen);
  }

  function openItem(allIdx) {
    const mem = allMemories[allIdx];
    if (!mem) return;
    focusedAllIdx = allIdx;
    seen.add(mem.id);
    prints.forEach((p) => {
      if (p.mem.id === mem.id) p.el.classList.add("seen");
      p.el.classList.toggle("dimmed", p.allIdx !== allIdx);
    });
    sceneEl.classList.add("has-focus");

    plateVideo.pause();
    if (mem.type === "video") {
      plateImg.style.display = "none";
      plateVideo.style.display = "block";
      plateRotate.style.display = "inline-block";
      plateVideo.src = mem.src;
      currentRotation = mem.rotate || 0;
      applyVideoRotation();
    } else {
      plateVideo.removeAttribute("src");
      plateVideo.load();
      plateVideo.style.display = "none";
      plateRotate.style.display = "none";
      plateImg.style.display = "block";
      plateImg.src = mem.src || mem.image;
      plateImg.alt = mem.title || "";
    }

    plateFrame.textContent = mem.frame || `FRAME ${allIdx + 1}`;
    plateDate.textContent = mem.date || "";
    plateTitle.textContent = mem.title || "";
    plateMsg.textContent = mem.message || "";
    plateMsg.style.display = mem.message ? "block" : "none";
    modal.classList.add("open");
    syncModalBodyClass();
  }

  function closeItem() {
    focusedAllIdx = -1;
    plateVideo.pause();
    modal.classList.remove("open");
    sceneEl.scrollTop = 0;
    if (!rollOverlay.classList.contains("open")) {
      sceneEl.classList.remove("has-focus");
    }
    prints.forEach((p) => p.el.classList.remove("dimmed"));
    syncModalBodyClass();
  }

  document.getElementById("btn-open-roll").addEventListener("click", () => {
    rollOverlay.classList.add("open");
    sceneEl.classList.add("has-focus");
    syncModalBodyClass();
  });
  document.getElementById("roll-close").addEventListener("click", () => {
    rollOverlay.classList.remove("open");
    sceneEl.scrollTop = 0;
    if (focusedAllIdx === -1) sceneEl.classList.remove("has-focus");
    syncModalBodyClass();
  });

  document.getElementById("plate-close").addEventListener("click", closeItem);
  document.getElementById("plate-prev").addEventListener("click", () => {
    if (!allMemories.length) return;
    openItem((focusedAllIdx - 1 + allMemories.length) % allMemories.length);
  });
  document.getElementById("plate-next").addEventListener("click", () => {
    if (!allMemories.length) return;
    openItem((focusedAllIdx + 1) % allMemories.length);
  });
  plateRotate.addEventListener("click", () => {
    currentRotation += 90;
    applyVideoRotation();
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeItem();
  });

  stageEl.addEventListener("pointerdown", (e) => {
    dragging = true;
    sx = e.clientX;
    sy = e.clientY;
    brY = targetRotY;
    brX = targetRotX;
    moveDist = 0;
  });
  window.addEventListener("pointermove", (e) => {
    if (!isActive || focusedAllIdx !== -1 || rollOverlay.classList.contains("open")) return;
    if (dragging) {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      moveDist = Math.hypot(dx, dy);
      targetRotY = Math.max(-24, Math.min(24, brY + dx * 0.085));
      targetRotX = Math.max(-10, Math.min(10, brX - dy * 0.045));
      setObserverGaze(-targetRotY * 0.85);
    } else if (e.pointerType === "mouse") {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY = -nx * 10;
      targetRotX = ny * 5;
      setObserverGaze(nx * 14);
    }
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  function tick(now) {
    if (!isActive) return;
    const t = now / 1000;

    vCtx.clearRect(0, 0, vW, vH);
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      d.y -= d.sp * d.z;
      if (d.y < -8) {
        d.y = vH + 8;
        d.x = Math.random() * vW;
      }
      const x = (d.x + Math.sin(t * 0.28 + d.ph) * 14 * d.z - curRotY * 1.1 * d.z + vW) % vW;
      const distCenter = Math.abs(x - vW * 0.5) / (vW * 0.5);
      const beamBoost = Math.max(0.2, 1.0 - distCenter * 0.9);
      const a = (0.09 + 0.34 * Math.abs(Math.sin(t * 0.7 + d.ph))) * beamBoost;
      vCtx.fillStyle = `rgba(232, 220, 200, ${a.toFixed(3)})`;
      vCtx.beginPath();
      vCtx.arc(x, d.y, d.r, 0, Math.PI * 2);
      vCtx.fill();
    }

    curRotY += (targetRotY - curRotY) * 0.05;
    curRotX += (targetRotX - curRotX) * 0.05;

    for (let i = 0; i < prints.length; i++) {
      const p = prints[i];
      const bx = Math.sin(t * 0.42 + p.ph) * 7;
      const by = Math.cos(t * 0.58 + p.ph * 1.2) * 9;
      const bz = Math.sin(t * 0.34 + p.ph) * 14;

      const rad = (curRotY * Math.PI) / 180;
      const px = p.base.x + bx;
      const pz = p.base.z + bz;
      const rx = px * Math.cos(rad) - pz * Math.sin(rad);
      const rz = px * Math.sin(rad) + pz * Math.cos(rad);
      const py = p.base.y + by + curRotX * 1.3;

      const sc = Math.max(0.72, Math.min(1.16, 1 + rz / 520));
      const ry = p.base.r * 1.1 - curRotY * 0.25;
      const rxx = -curRotX * 0.4 + Math.sin(t * 0.4 + p.ph) * 1.8;

      p.el.style.zIndex = String(Math.round(50 + rz));
      if (focusedAllIdx === -1) {
        const blurPx = rz < -15 ? Math.min(1.5, Math.abs(rz + 15) / 60) : 0;
        p.el.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "none";
        p.el.style.opacity = String(Math.max(0.56, Math.min(0.98, 0.78 + rz / 380)));
      }
      p.el.style.transform =
        `translate(-50%, -50%) translate3d(${rx.toFixed(1)}px, ${py.toFixed(1)}px, ${rz.toFixed(1)}px) ` +
        `rotateY(${ry.toFixed(1)}deg) rotateX(${rxx.toFixed(1)}deg) rotateZ(${(p.base.r * 0.4).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    }

    rafId = requestAnimationFrame(tick);
  }

  window.VoidScene = {
    init() { buildAll(); resizeVoid(); },
    refresh() { buildAll(); resizeVoid(); },
    setActive(active) {
      isActive = active;
      if (active) {
        resizeVoid();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        closeItem();
        rollOverlay.classList.remove("open");
        syncModalBodyClass();
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      }
    },
    closeModal() {
      if (modal.classList.contains("open")) closeItem();
      else {
        rollOverlay.classList.remove("open");
        syncModalBodyClass();
      }
    },
    isModalOpen: () => modal.classList.contains("open") || rollOverlay.classList.contains("open"),
  };

  window.addEventListener("resize", () => { if (isActive) resizeVoid(); });
})();
