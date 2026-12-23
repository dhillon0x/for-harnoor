/* =========================================================================
   REEL IV: WORD-ASCII & SKETCH STUDY (Powered by real 35mm rose still)
   Combines FOR-UN (Word-ASCII), FOR-U-NOOR (Projection), and for-u (Sketch)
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

  let mode = "words";
  let sourceImg = null;
  let isActive = false;
  let animId = null;
  let animStart = 0;

  let cols = 0, rows = 0, cellW = 7, cellH = 11, grid = [];

  let sEdges = [], sDrawn = 0, sImgW = 0, sImgH = 0, sOffX = 0, sOffY = 0;
  const sFillCanvas = document.createElement("canvas");
  const sSketchCanvas = document.createElement("canvas");
  const SW = 800, SH = 600;

  function loadDefaultSource() {
    const cfg = window.SITE_CONFIG.asciiScene;
    const src = cfg.image || "assets/memory-03-rose.jpg";
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      sourceImg = img;
      rebuildAndPlay();
    };
    img.onerror = () => {
      if (src !== "assets/memory-03-rose.jpg") {
        const fb = new Image();
        fb.onload = () => {
          sourceImg = fb;
          rebuildAndPlay();
        };
        fb.src = "assets/memory-03-rose.jpg";
      }
    };
    img.src = src;
  }

  function prepareWordAscii() {
    if (!sourceImg) return;
    const iw = sourceImg.naturalWidth || sourceImg.width;
    const ih = sourceImg.naturalHeight || sourceImg.height;
    const aspect = ih / Math.max(1, iw);
    cols = 118;
    rows = Math.max(36, Math.min(82, Math.round(cols * aspect * 0.62)));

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
    let cursor = 0;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const p = i * 4;
        let norm = (lumArr[i] - minL) / range;
        norm = Math.pow(Math.max(0, Math.min(1, norm)), 0.85);

        let ch = " ";
        if (norm > 0.1) {
          ch = stream[cursor % stream.length];
          if (ch === " ") ch = RAMP[Math.min(RAMP.length - 1, Math.floor(norm * 18))];
          cursor++;
        }

        let r = data[p], g = data[p + 1], b = data[p + 2];
        if (pal === "bone") {
          const v = Math.floor(236 * Math.pow(norm, 0.78));
          r = v; g = Math.floor(v * 0.98); b = Math.floor(v * 0.94);
        } else if (pal === "rose") {
          r = Math.floor(228 * Math.pow(norm, 0.76));
          g = Math.floor(178 * Math.pow(norm, 0.92));
          b = Math.floor(182 * Math.pow(norm, 0.88));
        } else if (pal === "tungsten") {
          r = Math.floor(224 * Math.pow(norm, 0.74));
          g = Math.floor(188 * Math.pow(norm, 0.88));
          b = Math.floor(144 * Math.pow(norm, 0.96));
        } else {
          r = Math.min(255, Math.floor(r * 1.12));
          g = Math.min(255, Math.floor(g * 1.12));
          b = Math.min(255, Math.floor(b * 1.12));
        }
        grid[i] = { ch, r, g, b };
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

    const sc = Math.min((SW * 0.82) / iw, (SH * 0.74) / ih);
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
    const rx = sImgW * 0.52, ry = sImgH * 0.52;

    for (let y = 1; y < sImgH - 1; y++) {
      const gn = y / sImgH;
      let rt, gt, bt;
      if (pal === "rose") {
        rt = 224 * (1 - gn) + 168 * gn;
        gt = 180 * (1 - gn) + 148 * gn;
        bt = 180 * (1 - gn) + 156 * gn;
      } else if (pal === "tungsten") {
        rt = 220; gt = 184; bt = 138;
      } else {
        rt = 228; gt = 222; bt = 212;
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
        const isEdge = Math.hypot(gx, gy) > 52;
        const dist = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const vig = Math.max(0, Math.min(1, 1 - Math.pow(dist, 3.4)));

        if (isEdge && vig > 0.1) rawEdges.push({ x, y, k: y + (Math.random() - 0.5) * 18 });

        const p = i * 4;
        if (isEdge) {
          fData[p] = 8; fData[p + 1] = 8; fData[p + 2] = 8;
        } else if (pal === "color") {
          fData[p] = data[p]; fData[p + 1] = data[p + 1]; fData[p + 2] = data[p + 2];
        } else {
          const sh = Math.pow(gray[i] / 255, 1.08);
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

  function renderWordFrame(progress, tSec) {
    ctx.fillStyle = "#040404";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const vis = Math.floor(rows * progress);
    ctx.font = `400 ${cellH}px "IBM Plex Mono", "Courier New", monospace`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    for (let y = 0; y < vis; y++) {
      const py = y * cellH;
      const ro = y * cols;
      for (let x = 0; x < cols; x++) {
        const c = grid[ro + x];
        if (c.ch === " ") continue;
        const w = 0.9 + 0.1 * Math.sin(tSec * 2 + x * 0.08 + y * 0.05);
        ctx.fillStyle = `rgb(${(c.r * w) | 0},${(c.g * w) | 0},${(c.b * w) | 0})`;
        ctx.fillText(c.ch, x * cellW, py);
      }
    }

    if (progress < 1) {
      const sy = vis * cellH;
      ctx.fillStyle = "rgba(200, 168, 130, 0.45)";
      ctx.fillRect(0, sy, canvas.width, 2);
    }
  }

  function renderSketchFrame(elapsed) {
    ctx.fillStyle = "#040404";
    ctx.fillRect(0, 0, SW, SH);

    const skDur = 3.0, fDur = 2.2;
    const sp = Math.min(1, elapsed / skDur);
    const eased = sp * sp * (3 - 2 * sp);
    const target = Math.floor(sEdges.length * eased);
    const skCtx = sSketchCanvas.getContext("2d");

    if (target > sDrawn) {
      skCtx.fillStyle = "rgba(236, 231, 222, 0.86)";
      for (let i = sDrawn; i < target; i++) {
        const pt = sEdges[i];
        skCtx.fillRect(sOffX + pt.x, sOffY + pt.y, 1.4, 1.4);
      }
      sDrawn = target;
    }

    ctx.save();
    ctx.globalAlpha = elapsed > skDur ? Math.max(0.22, 1 - ((elapsed - skDur) / fDur) * 0.78) : 1;
    ctx.drawImage(sSketchCanvas, 0, 0);
    ctx.restore();

    if (elapsed > skDur && sImgH > 0) {
      const fp = Math.min(1, (elapsed - skDur) / fDur);
      const rh = Math.floor(sImgH * fp);
      if (rh > 0) {
        ctx.drawImage(sFillCanvas, 0, 0, sImgW, rh, sOffX, sOffY, sImgW, rh);
        if (fp < 1) {
          ctx.fillStyle = "rgba(200, 168, 130, 0.65)";
          ctx.fillRect(sOffX, sOffY + rh, sImgW, 1.5);
        }
      }
    }

    const tStart = skDur + fDur - 0.5;
    if (elapsed > tStart) {
      const cfg = window.SITE_CONFIG.asciiScene;
      const chars = Math.floor((elapsed - tStart) / 0.045);
      const l1 = (cfg.quoteLine1 || "").slice(0, chars);
      const l2 = (cfg.quoteLine2 || "").slice(0, Math.max(0, chars - (cfg.quoteLine1 || "").length - 4));
      ctx.save();
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#ece7de";
      ctx.fillText(l1, SW / 2, 42);
      ctx.fillText(l2, SW / 2, 76);
      ctx.restore();
    }
  }

  function loop(now) {
    if (!isActive) {
      animId = null;
      return;
    }
    const elapsed = (now - animStart) / 1000;
    if (mode === "words") renderWordFrame(1 - Math.pow(1 - Math.min(1, elapsed / 2.2), 2.2), elapsed);
    else renderSketchFrame(elapsed);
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
    document.getElementById("ascii-label").textContent = `V / ${cfg.label || "TYPE STUDY"}`;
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
    a.download = `harnoor-study.png`;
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
