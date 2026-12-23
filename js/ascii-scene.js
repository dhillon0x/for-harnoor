/* =========================================================================
   WORD-ASCII & SKETCH REVEAL STUDIO
   Combines dhillon0x's FOR-UN (Word-ASCII), FOR-U-NOOR (Projection sweep),
   and for-u (Sobel sketch reveal + typewriter quote)
   ========================================================================= */
(function () {
  const canvas = document.getElementById("ascii-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const btnWords = document.getElementById("ascii-mode-words");
  const btnSketch = document.getElementById("ascii-mode-sketch");
  const paletteSelect = document.getElementById("ascii-palette");
  const wordsInput = document.getElementById("ascii-words-input");
  const fileInput = document.getElementById("ascii-file-input");
  const replayBtn = document.getElementById("ascii-replay");
  const saveBtn = document.getElementById("ascii-save");

  const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/*tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

  let mode = "words"; // 'words' | 'sketch'
  let sourceImg = null;
  let isActive = false;
  let animId = null;
  let animStart = 0;

  // Word-ASCII cached buffers
  let cols = 0, rows = 0;
  let cellW = 7, cellH = 11;
  let grid = [];

  // Sketch-Reveal cached buffers
  let sEdges = [];
  let sFillCanvas = document.createElement("canvas");
  let sSketchCanvas = document.createElement("canvas");
  let sDrawn = 0;
  let sImgW = 0, sImgH = 0, sOffX = 0, sOffY = 0;
  const SW = 800, SH = 600;

  // Procedural high-contrast rose + crescent moon portrait fallback (zero broken images!)
  function createDefaultArtCanvas() {
    const c = document.createElement("canvas");
    c.width = 720;
    c.height = 540;
    const g = c.getContext("2d");

    g.fillStyle = "#04050a";
    g.fillRect(0, 0, c.width, c.height);

    // Subtle moonlight halo
    const bg = g.createRadialGradient(360, 260, 18, 360, 260, 280);
    bg.addColorStop(0, "rgba(255, 224, 232, 0.42)");
    bg.addColorStop(0.45, "rgba(218, 128, 162, 0.24)");
    bg.addColorStop(0.75, "rgba(85, 130, 190, 0.14)");
    bg.addColorStop(1, "rgba(4, 5, 10, 0)");
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);

    // Crescent moon arc behind bloom
    g.save();
    g.fillStyle = "#e8f2ff";
    g.beginPath();
    g.arc(360, 230, 132, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#060812";
    g.beginPath();
    g.arc(402, 210, 118, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Glowing layered rose petals
    const cx = 335, cy = 282;
    for (let layer = 5; layer >= 1; layer--) {
      const petals = layer * 4 + 2;
      const rad = layer * 23;
      for (let i = 0; i < petals; i++) {
        const ang = (i / petals) * Math.PI * 2 + layer * 0.37;
        g.save();
        g.translate(cx + Math.cos(ang) * (rad * 0.42), cy + Math.sin(ang) * (rad * 0.38));
        g.rotate(ang);
        const lum = Math.round(135 + (6 - layer) * 24);
        const gr = Math.round(62 + (6 - layer) * 26);
        const bl = Math.round(96 + (6 - layer) * 24);
        g.fillStyle = `rgb(${Math.min(255, lum + 55)}, ${Math.min(255, gr + 25)}, ${Math.min(255, bl + 35)})`;
        g.strokeStyle = "rgba(32, 10, 22, 0.65)";
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(0, 0, rad * 0.56, rad * 0.36, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
    }

    // Center highlight
    const core = g.createRadialGradient(cx, cy, 4, cx, cy, 28);
    core.addColorStop(0, "#fff6f8");
    core.addColorStop(1, "#f29ab4");
    g.fillStyle = core;
    g.beginPath();
    g.arc(cx, cy, 26, 0, Math.PI * 2);
    g.fill();

    // Stars & delicate orbits
    g.fillStyle = "#fff4f8";
    [
      [148, 120, 3], [568, 134, 3.2], [516, 398, 2.5], [166, 372, 2.4],
      [212, 188, 1.8], [520, 224, 2.2], [448, 104, 2.4], [254, 434, 2.1],
    ].forEach(([x, y, r]) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    });

    // Subtle stem & leaves
    g.strokeStyle = "#88d4b4";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx, cy + 100);
    g.quadraticCurveTo(cx - 12, cy + 165, cx - 22, 515);
    g.stroke();

    return c;
  }

  function loadDefaultSource() {
    const cfg = window.SITE_CONFIG.asciiScene;
    const useFallback = () => {
      sourceImg = createDefaultArtCanvas();
      rebuildAndPlay();
    };
    if (!cfg.image) {
      useFallback();
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      sourceImg = img;
      rebuildAndPlay();
    };
    img.onerror = useFallback;
    img.src = cfg.image;
  }

  function prepareWordAscii() {
    if (!sourceImg) return;
    const iw = sourceImg.naturalWidth || sourceImg.width;
    const ih = sourceImg.naturalHeight || sourceImg.height;
    const aspect = ih / Math.max(1, iw);
    cols = 112;
    rows = Math.max(32, Math.min(72, Math.round(cols * aspect * 0.62)));

    const sample = document.createElement("canvas");
    sample.width = cols;
    sample.height = rows;
    const sc = sample.getContext("2d");
    sc.drawImage(sourceImg, 0, 0, cols, rows);
    const { data } = sc.getImageData(0, 0, cols, rows);

    const lumArr = new Float32Array(cols * rows);
    let minL = 255, maxL = 0;
    for (let i = 0; i < cols * rows; i++) {
      const p = i * 4;
      const l = 0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2];
      lumArr[i] = l;
      if (l < minL) minL = l;
      if (l > maxL) maxL = l;
    }
    const range = Math.max(1, maxL - minL);
    const pal = paletteSelect.value;
    const stream = (wordsInput.value || window.SITE_CONFIG.asciiScene.words || "HARNOOR KAUR  ").toUpperCase();

    grid = new Array(cols * rows);
    let wCursor = 0;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const p = i * 4;
        let norm = (lumArr[i] - minL) / range;
        norm = Math.pow(Math.max(0, Math.min(1, norm)), 0.88);

        let ch = " ";
        if (norm > 0.14) {
          ch = stream[wCursor % stream.length];
          if (ch === " ") ch = RAMP[Math.min(RAMP.length - 1, Math.floor(norm * 20))];
          wCursor++;
        }

        let r = data[p], g = data[p + 1], b = data[p + 2];
        if (pal === "rose") {
          r = Math.floor(252 * Math.pow(norm, 0.72));
          g = Math.floor(172 * Math.pow(norm, 0.92));
          b = Math.floor(194 * Math.pow(norm, 0.86));
        } else if (pal === "cyan") {
          r = Math.floor(88 * norm);
          g = Math.floor(224 * Math.pow(norm, 0.84));
          b = Math.floor(255 * Math.pow(norm, 0.72));
        } else if (pal === "silver") {
          const v = Math.floor(245 * Math.pow(norm, 0.82));
          r = v; g = v; b = v;
        } else {
          r = Math.min(255, Math.floor(r * 1.16));
          g = Math.min(255, Math.floor(g * 1.16));
          b = Math.min(255, Math.floor(b * 1.16));
        }

        grid[i] = { ch, r, g, b, norm };
      }
    }

    cellW = 8;
    cellH = 12;
    canvas.width = cols * cellW;
    canvas.height = rows * cellH;
  }

  function prepareSketch() {
    if (!sourceImg) return;
    const iw = sourceImg.naturalWidth || sourceImg.width;
    const ih = sourceImg.naturalHeight || sourceImg.height;
    canvas.width = SW;
    canvas.height = SH;

    const sc = Math.min((SW * 0.82) / iw, (SH * 0.72) / ih);
    sImgW = Math.floor(iw * sc);
    sImgH = Math.floor(ih * sc);
    sOffX = Math.floor((SW - sImgW) / 2);
    sOffY = Math.floor((SH - sImgH) / 2) + 34;

    const temp = document.createElement("canvas");
    temp.width = sImgW;
    temp.height = sImgH;
    const tCtx = temp.getContext("2d");
    tCtx.drawImage(sourceImg, 0, 0, sImgW, sImgH);
    const data = tCtx.getImageData(0, 0, sImgW, sImgH).data;

    const gray = new Float32Array(sImgW * sImgH);
    for (let i = 0; i < sImgW * sImgH; i++) {
      const p = i * 4;
      gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    }

    sFillCanvas.width = sImgW;
    sFillCanvas.height = sImgH;
    const fCtx = sFillCanvas.getContext("2d");
    const fImg = fCtx.createImageData(sImgW, sImgH);
    const fData = fImg.data;
    const pal = paletteSelect.value;

    const rawEdges = [];
    const cx = sImgW * 0.5, cy = sImgH * 0.5;
    const rx = sImgW * 0.5, ry = sImgH * 0.5;

    for (let y = 1; y < sImgH - 1; y++) {
      const gyNorm = y / sImgH;
      let rt, gt, bt;
      if (pal === "rose") {
        rt = 248 * (1 - gyNorm) + 178 * gyNorm;
        gt = 164 * (1 - gyNorm) + 188 * gyNorm;
        bt = 188 * (1 - gyNorm) + 245 * gyNorm;
      } else if (pal === "silver") {
        rt = gt = bt = 235;
      } else {
        rt = 85 * (1 - gyNorm) + 52 * gyNorm;
        gt = 220 * (1 - gyNorm) + 148 * gyNorm;
        bt = 205 * (1 - gyNorm) + 242 * gyNorm;
      }

      for (let x = 1; x < sImgW - 1; x++) {
        const i = y * sImgW + x;
        const gx =
          -gray[(y - 1) * sImgW + (x - 1)] + gray[(y - 1) * sImgW + (x + 1)] +
          -2 * gray[y * sImgW + (x - 1)] + 2 * gray[y * sImgW + (x + 1)] +
          -gray[(y + 1) * sImgW + (x - 1)] + gray[(y + 1) * sImgW + (x + 1)];
        const gy =
          -gray[(y - 1) * sImgW + (x - 1)] - 2 * gray[(y - 1) * sImgW + x] - gray[(y - 1) * sImgW + (x + 1)] +
          gray[(y + 1) * sImgW + (x - 1)] + 2 * gray[(y + 1) * sImgW + x] + gray[(y + 1) * sImgW + (x + 1)];
        const mag = Math.hypot(gx, gy);
        const isEdge = mag > 62;
        const dist = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const vig = Math.max(0, Math.min(1, 1 - Math.pow(dist, 3.2)));

        if (isEdge && vig > 0.14) {
          rawEdges.push({ x, y, k: y + (Math.random() - 0.5) * 20 });
        }

        const p = i * 4;
        if (isEdge) {
          fData[p] = 10; fData[p + 1] = 12; fData[p + 2] = 20;
        } else if (pal === "color") {
          fData[p] = data[p]; fData[p + 1] = data[p + 1]; fData[p + 2] = data[p + 2];
        } else {
          const sh = Math.pow(gray[i] / 255, 1.15);
          fData[p] = Math.min(255, rt * sh);
          fData[p + 1] = Math.min(255, gt * sh);
          fData[p + 2] = Math.min(255, bt * sh);
        }
        fData[p + 3] = Math.floor(vig * 255);
      }
    }

    fCtx.putImageData(fImg, 0, 0);
    rawEdges.sort((a, b) => a.k - b.k);
    sEdges = rawEdges;

    sSketchCanvas.width = SW;
    sSketchCanvas.height = SH;
    sSketchCanvas.getContext("2d").clearRect(0, 0, SW, SH);
    sDrawn = 0;
  }

  function renderWordFrame(progress, timeSec) {
    ctx.fillStyle = "#030408";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const visibleRows = Math.floor(rows * progress);
    ctx.font = `700 ${cellH}px "Courier New", Courier, monospace`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    for (let y = 0; y < visibleRows; y++) {
      const py = y * cellH;
      const ro = y * cols;
      for (let x = 0; x < cols; x++) {
        const cell = grid[ro + x];
        if (cell.ch === " ") continue;
        const wave = 0.88 + 0.12 * Math.sin(timeSec * 2.2 + x * 0.08 + y * 0.05);
        ctx.fillStyle = `rgb(${(cell.r * wave) | 0},${(cell.g * wave) | 0},${(cell.b * wave) | 0})`;
        ctx.fillText(cell.ch, x * cellW, py);
      }
    }

    if (progress < 1) {
      const scanY = visibleRows * cellH;
      const grad = ctx.createLinearGradient(0, scanY - 14, 0, scanY + 14);
      grad.addColorStop(0, "rgba(242, 166, 184, 0)");
      grad.addColorStop(0.5, "rgba(255, 224, 236, 0.78)");
      grad.addColorStop(1, "rgba(164, 213, 245, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 14, canvas.width, 28);
    }
  }

  function renderSketchFrame(elapsed) {
    ctx.fillStyle = "#04060d";
    ctx.fillRect(0, 0, SW, SH);

    const sketchDur = 3.2;
    const fillDur = 2.4;
    const skProg = Math.min(1, elapsed / sketchDur);
    const eased = skProg * skProg * (3 - 2 * skProg);
    const targetCount = Math.floor(sEdges.length * eased);
    const skCtx = sSketchCanvas.getContext("2d");

    if (targetCount > sDrawn) {
      skCtx.fillStyle = "rgba(242, 232, 240, 0.88)";
      for (let i = sDrawn; i < targetCount; i++) {
        const pt = sEdges[i];
        skCtx.fillRect(sOffX + pt.x, sOffY + pt.y, 1.6, 1.6);
      }
      sDrawn = targetCount;
    }

    ctx.save();
    ctx.globalAlpha = elapsed > sketchDur ? Math.max(0.24, 1 - ((elapsed - sketchDur) / fillDur) * 0.76) : 1;
    ctx.drawImage(sSketchCanvas, 0, 0);
    ctx.restore();

    if (elapsed > sketchDur && sImgH > 0) {
      const fp = Math.min(1, (elapsed - sketchDur) / fillDur);
      const rh = Math.floor(sImgH * fp);
      if (rh > 0) {
        ctx.drawImage(sFillCanvas, 0, 0, sImgW, rh, sOffX, sOffY, sImgW, rh);
        if (fp < 1) {
          const sy = sOffY + rh;
          const grad = ctx.createLinearGradient(sOffX, sy - 8, sOffX, sy + 8);
          grad.addColorStop(0, "rgba(242, 166, 184, 0)");
          grad.addColorStop(0.5, "rgba(255, 236, 244, 0.85)");
          grad.addColorStop(1, "rgba(164, 213, 245, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(sOffX, sy - 8, sImgW, 16);
        }
      }
    }

    const textStart = sketchDur + fillDur - 0.6;
    if (elapsed > textStart) {
      const cfg = window.SITE_CONFIG.asciiScene;
      const chars = Math.floor((elapsed - textStart) / 0.048);
      const l1 = (cfg.quoteLine1 || "").slice(0, chars);
      const rem = Math.max(0, chars - (cfg.quoteLine1 || "").length - 4);
      const l2 = (cfg.quoteLine2 || "").slice(0, rem);

      ctx.save();
      ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(242, 166, 184, 0.72)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#f4efe8";
      ctx.fillText(l1, SW / 2, 46);
      ctx.fillText(l2, SW / 2, 82);
      ctx.restore();
    }
  }

  function loop(now) {
    if (!isActive) {
      animId = null;
      return;
    }
    const elapsed = (now - animStart) / 1000;
    if (mode === "words") {
      const prog = 1 - Math.pow(1 - Math.min(1, elapsed / 2.2), 2.2);
      renderWordFrame(prog, elapsed);
    } else {
      renderSketchFrame(elapsed);
    }
    animId = requestAnimationFrame(loop);
  }

  function rebuildAndPlay() {
    if (!sourceImg) return;
    if (mode === "words") prepareWordAscii();
    else prepareSketch();
    animStart = performance.now();
    if (isActive && !animId) animId = requestAnimationFrame(loop);
  }

  function applyConfig() {
    const cfg = window.SITE_CONFIG.asciiScene;
    document.getElementById("ascii-eyebrow").textContent = cfg.eyebrow || "";
    document.getElementById("ascii-title").textContent = cfg.title || "";
    document.getElementById("ascii-subtitle").textContent = cfg.subtitle || "";
    wordsInput.value = cfg.words || "HARNOOR KAUR  ";
  }

  btnWords.addEventListener("click", () => {
    mode = "words";
    btnWords.classList.add("active");
    btnSketch.classList.remove("active");
    rebuildAndPlay();
  });
  btnSketch.addEventListener("click", () => {
    mode = "sketch";
    btnSketch.classList.add("active");
    btnWords.classList.remove("active");
    rebuildAndPlay();
  });
  paletteSelect.addEventListener("change", rebuildAndPlay);
  wordsInput.addEventListener("input", () => {
    if (mode === "words" && sourceImg) prepareWordAscii();
  });
  replayBtn.addEventListener("click", () => {
    if (mode === "sketch") prepareSketch();
    animStart = performance.now();
    if (isActive && !animId) animId = requestAnimationFrame(loop);
  });
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        sourceImg = img;
        rebuildAndPlay();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
  saveBtn.addEventListener("click", () => {
    if (!sourceImg) return;
    if (mode === "words") renderWordFrame(1.0, 0);
    else renderSketchFrame(12.0);
    const a = document.createElement("a");
    a.download = `for-${(window.SITE_CONFIG.recipientName || "harnoor").toLowerCase().replace(/\s+/g, "-")}-ascii.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  });

  window.AsciiScene = {
    init() {
      applyConfig();
      loadDefaultSource();
    },
    refresh() {
      applyConfig();
      rebuildAndPlay();
    },
    setActive(active) {
      isActive = active;
      if (active) {
        if (!sourceImg) loadDefaultSource();
        animStart = performance.now();
        if (mode === "sketch" && sourceImg) prepareSketch();
        if (!animId) animId = requestAnimationFrame(loop);
      } else if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    },
  };
})();
