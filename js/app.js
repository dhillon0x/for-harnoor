/* =========================================================================
   APP CONTROLLER — Editorial Reel Navigation, Content Hydration,
   Tape Player, Ambient Audio & ?customize=1 Editor
   ========================================================================= */
(function () {
  const PAGE_NAMES = ["cover", "notes", "memories", "flowers", "today"];
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const reelNav = document.getElementById("reel-index");
  const bottomBar = document.getElementById("bottombar");
  const navPrev = document.getElementById("nav-prev");
  const navNext = document.getElementById("nav-next");
  const soundBtn = document.getElementById("sound-toggle");

  let current = 0;

  reelNav.innerHTML = "";
  const reelLinks = PAGE_NAMES.map((name, i) => {
    const targetScene = i + 1;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "reel-link";
    b.textContent = name;
    b.setAttribute("aria-label", `Go to ${name}`);
    b.addEventListener("click", () => goTo(targetScene));
    reelNav.appendChild(b);
    return b;
  });

  function goTo(idx) {
    if (idx < 0 || idx >= scenes.length) return;
    current = idx;
    scenes.forEach((s, i) => s.classList.toggle("active", i === idx));
    reelLinks.forEach((b, i) => b.classList.toggle("active", i + 1 === idx));

    bottomBar.classList.toggle("hidden", idx <= 1);
    navPrev.disabled = idx <= 1;
    navNext.disabled = idx === scenes.length - 1;
    navNext.textContent = idx === scenes.length - 2 ? "for today →" : "next →";

    if (window.CelebrateScene) window.CelebrateScene.setActive(idx === 0);
    if (window.VoidScene) window.VoidScene.setActive(idx === 3);
    if (window.BloomScene) window.BloomScene.setActive(idx === 4);
  }

  document.getElementById("btn-celebrate-continue").addEventListener("click", () => goTo(1));
  document.getElementById("btn-begin").addEventListener("click", () => goTo(2));
  navPrev.addEventListener("click", () => goTo(current - 1));
  navNext.addEventListener("click", () => goTo(current + 1));
  document.getElementById("btn-replay-all").addEventListener("click", () => {
    if (window.CelebrateScene) window.CelebrateScene.reset();
    goTo(0);
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (window.VoidScene && window.VoidScene.isModalOpen()) {
      if (e.key === "Escape") window.VoidScene.closeModal();
      return;
    }
    if (e.key === "ArrowRight") goTo(current + 1);
    if (e.key === "ArrowLeft") goTo(current - 1);
  });

  function fmtTime(sec) {
    if (!Number.isFinite(sec)) return "--:--";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function hydrate() {
    const c = window.SITE_CONFIG;
    document.title = `for ${(c.recipientName || "harnoor").split(" ")[0].toLowerCase()}`;
    document.getElementById("brand-mark").textContent = `for ${(c.recipientName || "harnoor").split(" ")[0].toLowerCase()}`;

    // Intro title (italicize last word for editorial typography)
    const parts = (c.recipientName || "Harnoor Kaur").trim().split(/\s+/);
    const last = parts.pop();
    const nameEl = document.getElementById("intro-name");
    nameEl.innerHTML = `${parts.join(" ")} <em>${last}</em>`;
    document.getElementById("intro-slate").textContent = c.intro.slate || "REEL 01";
    document.getElementById("intro-date").textContent = c.dateLabel || "";
    document.getElementById("intro-subtitle").textContent = c.intro.subtitle || "";
    document.getElementById("btn-begin").textContent = `${c.intro.buttonText || "Enter"} →`;
    const introBg = document.getElementById("intro-backdrop-img");
    if (introBg && c.intro.backdropImage) introBg.src = c.intro.backdropImage;

    // Editorial Notes Grid
    const grid = document.getElementById("notes-grid");
    grid.innerHTML = "";
    (c.notes || []).forEach((n) => {
      const row = document.createElement("article");
      row.className = "note-row";

      const meta = document.createElement("div");
      meta.className = "note-meta";
      meta.innerHTML = `<span class="micro-label warm">${n.label || ""}</span>`;

      const body = document.createElement("div");
      const p = document.createElement("p");
      p.className = "note-copy";
      p.textContent = n.text || "";
      body.appendChild(p);

      if (n.whisperText) {
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "text-control note-whisper-trigger";
        trigger.textContent = n.whisperLabel || "one more line";

        const panel = document.createElement("div");
        panel.className = "note-whisper";
        const wp = document.createElement("p");
        wp.textContent = n.whisperText;
        panel.appendChild(wp);

        trigger.addEventListener("click", () => panel.classList.toggle("open"));
        body.appendChild(trigger);
        body.appendChild(panel);
      }

      if (n.index === "02" && Array.isArray(c.childhoodPair) && c.childhoodPair.length) {
        const pair = document.createElement("div");
        pair.className = "childhood-pair";
        c.childhoodPair.forEach((item) => {
          const fig = document.createElement("div");
          fig.className = "childhood-item";
          const img = document.createElement("img");
          img.src = item.src;
          img.alt = item.label || "";
          const cap = document.createElement("span");
          cap.textContent = item.label || "";
          fig.appendChild(img);
          fig.appendChild(cap);
          pair.appendChild(fig);
        });
        body.appendChild(pair);
      }

      row.appendChild(meta);
      row.appendChild(body);
      grid.appendChild(row);
    });

    // Closing Scene
    const cl = c.closingScene;
    document.getElementById("final-label").textContent = cl.label || "for today";
    document.getElementById("final-title").textContent = cl.title || "";
    document.getElementById("closing-message").textContent = cl.closingMessage || "";
    document.getElementById("closing-sign").textContent = c.senderName || c.dateLabel || "";

    const dayGrid = document.getElementById("day-grid");
    dayGrid.innerHTML = "";
    (cl.moments || []).forEach((m) => {
      const col = document.createElement("div");
      col.className = "day-col";
      col.innerHTML = `
        <div class="day-head"><span>${m.label}</span><span>${m.time || ""}</span></div>
        <p class="day-text"></p>`;
      col.querySelector(".day-text").textContent = m.text || "";
      dayGrid.appendChild(col);
    });

    const songLink = document.getElementById("song-link");
    if (cl.song && cl.song.url) {
      songLink.href = cl.song.url;
      songLink.textContent = `♪ ${cl.song.title || "listen"}`;
      songLink.style.display = "inline-flex";
    } else {
      songLink.style.display = "none";
    }

    setupTape(cl.voiceNote);
  }

  // Minimal Tape Player
  const vAudio = document.getElementById("voice-audio");
  const vBtn = document.getElementById("voice-play-btn");
  const vTitle = document.getElementById("voice-title");
  const vSub = document.getElementById("voice-sub");
  const vTrack = document.getElementById("voice-progress");
  const vFill = document.getElementById("voice-progress-fill");
  const vTime = document.getElementById("voice-time");

  function setupTape(vn) {
    vTitle.textContent = vn.title || "voice note";
    if (!vn.url) {
      vBtn.disabled = true;
      vSub.textContent = vn.emptyText || "no recording attached yet";
      vTime.textContent = "--:--";
      return;
    }
    vSub.textContent = vn.durationHint || "";
    vAudio.src = vn.url;
    vAudio.onloadedmetadata = () => {
      vBtn.disabled = false;
      vTime.textContent = `00:00 / ${fmtTime(vAudio.duration)}`;
    };
    vAudio.onerror = () => {
      vBtn.disabled = true;
      vSub.textContent = vn.emptyText || "no recording attached yet";
      vTime.textContent = "--:--";
    };
  }

  vBtn.addEventListener("click", () => {
    if (vAudio.paused) {
      vAudio.play().then(() => { vBtn.textContent = "❚❚"; }).catch(() => {});
    } else {
      vAudio.pause();
      vBtn.textContent = "▶";
    }
  });
  vAudio.addEventListener("timeupdate", () => {
    if (!vAudio.duration) return;
    vFill.style.width = `${(vAudio.currentTime / vAudio.duration) * 100}%`;
    vTime.textContent = `${fmtTime(vAudio.currentTime)} / ${fmtTime(vAudio.duration)}`;
  });
  vAudio.addEventListener("ended", () => {
    vBtn.textContent = "▶";
    vFill.style.width = "0%";
  });
  vTrack.addEventListener("click", (e) => {
    if (!vAudio.duration) return;
    const r = vTrack.getBoundingClientRect();
    vAudio.currentTime = ((e.clientX - r.left) / r.width) * vAudio.duration;
  });

  // Soft Ambient Tape Pad (off by default)
  let ac = null, mg = null, on = false;
  soundBtn.addEventListener("click", () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      mg = ac.createGain();
      mg.gain.value = 0;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      lp.connect(mg);
      mg.connect(ac.destination);
      [110, 164.81, 220, 246.94].forEach((f, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        g.gain.value = 0.075 / (i + 1);
        osc.connect(g);
        g.connect(lp);
        osc.start();
      });
    }
    if (ac.state === "suspended") ac.resume();
    on = !on;
    mg.gain.setTargetAtTime(on ? 0.14 : 0, ac.currentTime, 0.4);
    soundBtn.textContent = on ? "music on" : "music off";
    soundBtn.classList.toggle("on", on);
  });

  // Hidden ?customize=1 editor
  if (new URLSearchParams(window.location.search).get("customize") === "1") {
    document.body.classList.add("customize-mode");
    const drawer = document.getElementById("customize-drawer");
    const body = document.getElementById("drawer-body");
    const fields = [
      { key: "recipientName", label: "recipient name", type: "input" },
      { key: "senderName", label: "sign-off", type: "input" },
      { key: "intro.subtitle", label: "opening line", type: "textarea" },
      { key: "notes.0.text", label: "note 01", type: "textarea" },
      { key: "notes.1.text", label: "note 02", type: "textarea" },
      { key: "notes.1.whisperText", label: "hidden whisper", type: "textarea" },
      { key: "voidScene.bottomQuote", label: "archive bottom quote", type: "textarea" },
      { key: "bloomScene.message", label: "flowers caption", type: "textarea" },
      { key: "closingScene.song.url", label: "song link url", type: "input" },
      { key: "closingScene.voiceNote.url", label: "voice note url", type: "input" },
      { key: "closingScene.closingMessage", label: "closing line", type: "textarea" },
    ];
    const getP = (o, p) => p.split(".").reduce((a, k) => (a ? a[k] : ""), o);
    const setP = (o, p, v) => {
      const ks = p.split(".");
      const last = ks.pop();
      const t = ks.reduce((a, k) => a[k], o);
      if (t) t[last] = v;
    };
    const inputs = {};
    fields.forEach((f) => {
      const w = document.createElement("div");
      w.className = "drawer-field";
      const l = document.createElement("label");
      l.textContent = f.label;
      const el = document.createElement(f.type === "textarea" ? "textarea" : "input");
      if (f.type === "textarea") el.rows = 3;
      el.value = getP(window.SITE_CONFIG, f.key) || "";
      w.appendChild(l);
      w.appendChild(el);
      body.appendChild(w);
      inputs[f.key] = el;
    });
    (window.SITE_CONFIG.voidScene.memories || []).forEach((m, i) => {
      const w = document.createElement("div");
      w.className = "drawer-field";
      w.innerHTML = `<label>frame ${m.frame} (${m.title})</label>`;
      const el = document.createElement("textarea");
      el.rows = 2;
      el.value = m.message || "";
      w.appendChild(el);
      body.appendChild(w);
      inputs[`m_${i}`] = el;
    });
    const apply = () => {
      fields.forEach((f) => setP(window.SITE_CONFIG, f.key, inputs[f.key].value));
      (window.SITE_CONFIG.voidScene.memories || []).forEach((m, i) => { m.message = inputs[`m_${i}`].value; });
      hydrate();
      if (window.CelebrateScene) window.CelebrateScene.refresh();
      if (window.VoidScene) window.VoidScene.refresh();
      if (window.BloomScene) window.BloomScene.refresh();
    };
    document.getElementById("customize-fab").addEventListener("click", () => drawer.classList.add("open"));
    document.getElementById("drawer-close").addEventListener("click", () => drawer.classList.remove("open"));
    document.getElementById("drawer-apply").addEventListener("click", apply);
    document.getElementById("drawer-download").addEventListener("click", () => {
      apply();
      const blob = new Blob([`window.SITE_CONFIG = ${JSON.stringify(window.SITE_CONFIG, null, 2)};\n`], { type: "text/javascript" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "config.js";
      a.click();
    });
  }

  hydrate();
  if (window.CelebrateScene) window.CelebrateScene.init();
  if (window.VoidScene) window.VoidScene.init();
  if (window.BloomScene) window.BloomScene.init();
})();
