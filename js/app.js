/* =========================================================================
   APP CONTROLLER — Scene Routing, Content Hydration, Ambient Sound,
   Voice Note Player, Day Moments & ?customize=1 Live Studio Drawer
   ========================================================================= */
(function () {
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const dotsNav = document.getElementById("progress-dots");
  const bottomChrome = document.getElementById("chrome-bottom");
  const navPrev = document.getElementById("nav-prev");
  const navNext = document.getElementById("nav-next");
  const soundBtn = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");

  let current = 0;
  let maxVisited = 0;

  // Build progress dots
  dotsNav.innerHTML = "";
  const dots = scenes.map((_, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "progress-dot" + (idx === 0 ? " active" : "");
    b.setAttribute("aria-label", `Go to chapter ${idx + 1}`);
    b.addEventListener("click", () => goTo(idx));
    dotsNav.appendChild(b);
    return b;
  });

  function goTo(idx) {
    if (idx < 0 || idx >= scenes.length) return;
    current = idx;
    if (idx > maxVisited) maxVisited = idx;

    scenes.forEach((s, i) => s.classList.toggle("active", i === idx));
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === idx);
      d.classList.toggle("visited", i < maxVisited && i !== idx);
    });

    bottomChrome.classList.toggle("hidden", idx === 0);
    navPrev.disabled = idx === 0;
    navNext.disabled = idx === scenes.length - 1;
    navNext.textContent = idx === scenes.length - 2 ? "One last thing →" : "Continue →";

    if (window.VoidScene) window.VoidScene.setActive(idx === 3);
    if (window.BloomScene) window.BloomScene.setActive(idx === 4);
    if (window.AsciiScene) window.AsciiScene.setActive(idx === 5);

    if (idx === 4 && window.BloomScene) {
      // keep hands waiting gently on first visit; replay button triggers anytime
    }
  }

  document.getElementById("btn-begin").addEventListener("click", () => goTo(1));
  navPrev.addEventListener("click", () => goTo(current - 1));
  navNext.addEventListener("click", () => goTo(current + 1));
  document.getElementById("btn-replay-all").addEventListener("click", () => goTo(0));

  document.getElementById("whisper-btn").addEventListener("click", () => {
    document.getElementById("whisper-panel").classList.toggle("open");
  });

  // Keyboard navigation
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (window.VoidScene && window.VoidScene.isModalOpen()) {
      if (e.key === "Escape") window.VoidScene.closeModal();
      return;
    }
    if (e.key === "ArrowRight") goTo(current + 1);
    if (e.key === "ArrowLeft") goTo(current - 1);
  });

  // Hydrate text content from SITE_CONFIG
  function hydrate() {
    const c = window.SITE_CONFIG;
    document.title = `For ${c.recipientName}`;
    document.getElementById("brand-mark").textContent = `for ${(c.recipientName || "you").split(" ")[0].toLowerCase()}`;

    // Intro
    document.getElementById("intro-eyebrow").textContent = c.intro.eyebrow;
    document.getElementById("intro-name").textContent = c.recipientName;
    document.getElementById("intro-subtitle").textContent = c.intro.subtitle;
    document.getElementById("btn-begin").textContent = c.intro.buttonText;

    // Note 1
    document.getElementById("note1-eyebrow").textContent = c.noteOne.eyebrow;
    document.getElementById("note1-title").textContent = c.noteOne.title;
    const n1 = document.getElementById("note1-body");
    n1.innerHTML = "";
    (c.noteOne.body || []).forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      n1.appendChild(p);
    });
    document.getElementById("note1-footer").textContent = c.noteOne.footer;

    // Note 2
    document.getElementById("note2-eyebrow").textContent = c.noteTwo.eyebrow;
    document.getElementById("note2-title").textContent = c.noteTwo.title;
    const n2 = document.getElementById("note2-body");
    n2.innerHTML = "";
    (c.noteTwo.body || []).forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      n2.appendChild(p);
    });
    document.getElementById("whisper-btn").textContent = c.noteTwo.whisperLabel;
    document.getElementById("whisper-text").textContent = c.noteTwo.whisperText;

    // Closing Scene
    const cl = c.closingScene;
    document.getElementById("final-eyebrow").textContent = cl.eyebrow;
    document.getElementById("final-title").textContent = cl.title;
    document.getElementById("closing-message").textContent = cl.closingMessage;
    document.getElementById("closing-sign").textContent = c.senderName || c.dateLabel || "";

    // Day-pacing tabs
    const tabsWrap = document.getElementById("moment-tabs");
    const mTime = document.getElementById("moment-time");
    const mText = document.getElementById("moment-text");
    tabsWrap.innerHTML = "";
    const moments = cl.moments || [];
    const selectMoment = (i) => {
      Array.from(tabsWrap.children).forEach((btn, bi) => btn.classList.toggle("active", bi === i));
      if (moments[i]) {
        mTime.textContent = moments[i].time;
        mText.textContent = moments[i].text;
      }
    };
    moments.forEach((m, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "moment-tab" + (i === 0 ? " active" : "");
      btn.textContent = m.label;
      btn.addEventListener("click", () => selectMoment(i));
      tabsWrap.appendChild(btn);
    });
    selectMoment(0);

    // Optional song link
    const songLink = document.getElementById("song-link");
    const songLinkText = document.getElementById("song-link-text");
    if (cl.song && cl.song.enabled && cl.song.url) {
      songLink.href = cl.song.url;
      songLinkText.textContent = `${cl.song.title}${cl.song.artist ? " · " + cl.song.artist : ""}`;
      songLink.style.display = "inline-flex";
    } else {
      songLink.style.display = "none";
    }

    // Voice note player
    setupVoiceNote(cl.voiceNote);
  }

  // -------------------------------------------------------------------------
  // Voice Note Player (graceful placeholder if audio/voice-note.mp3 absent)
  // -------------------------------------------------------------------------
  const voiceCard = document.getElementById("voice-card");
  const voiceBtn = document.getElementById("voice-play-btn");
  const voiceTitle = document.getElementById("voice-title");
  const voiceSub = document.getElementById("voice-sub");
  const voiceProg = document.getElementById("voice-progress");
  const voiceFill = document.getElementById("voice-progress-fill");
  const voicePlaceholder = document.getElementById("voice-placeholder");
  const voiceAudio = document.getElementById("voice-audio");

  function setupVoiceNote(vn) {
    voiceTitle.textContent = vn.title || "Voice note";
    voiceSub.textContent = vn.durationHint || "";
    voicePlaceholder.textContent = vn.placeholderText || "";

    if (!vn.url) {
      voiceBtn.disabled = true;
      voicePlaceholder.style.display = "block";
      return;
    }
    voiceAudio.src = vn.url;
    voiceAudio.onerror = () => {
      voiceBtn.disabled = true;
      voicePlaceholder.style.display = "block";
    };
    voiceAudio.oncanplay = () => {
      voiceBtn.disabled = false;
      voicePlaceholder.style.display = "none";
    };
  }

  voiceBtn.addEventListener("click", () => {
    if (voiceAudio.paused) {
      voiceAudio.play().then(() => {
        voiceBtn.textContent = "❚❚";
        voiceCard.classList.add("playing");
      }).catch(() => {
        voiceBtn.disabled = true;
        voicePlaceholder.style.display = "block";
      });
    } else {
      voiceAudio.pause();
      voiceBtn.textContent = "▶";
      voiceCard.classList.remove("playing");
    }
  });
  voiceAudio.addEventListener("timeupdate", () => {
    if (!voiceAudio.duration) return;
    voiceFill.style.width = `${(voiceAudio.currentTime / voiceAudio.duration) * 100}%`;
  });
  voiceAudio.addEventListener("ended", () => {
    voiceBtn.textContent = "▶";
    voiceCard.classList.remove("playing");
    voiceFill.style.width = "0%";
  });
  voiceProg.addEventListener("click", (e) => {
    if (!voiceAudio.duration) return;
    const rect = voiceProg.getBoundingClientRect();
    voiceAudio.currentTime = ((e.clientX - rect.left) / rect.width) * voiceAudio.duration;
  });

  // -------------------------------------------------------------------------
  // Soft Web Audio Ambient Drone (off by default — starts only on user tap)
  // -------------------------------------------------------------------------
  let audioCtx = null;
  let masterGain = null;
  let soundOn = false;

  function toggleSound() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 520;
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      // Gentle warm fifth + maj9 pad
      [130.81, 196.0, 246.94, 293.66].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        g.gain.value = 0.08 / (i + 1);
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });
    }

    if (audioCtx.state === "suspended") audioCtx.resume();
    soundOn = !soundOn;
    masterGain.gain.setTargetAtTime(soundOn ? 0.14 : 0, audioCtx.currentTime, 0.35);
    soundBtn.classList.toggle("sound-on", soundOn);
    soundIcon.innerHTML = soundOn
      ? '<path d="M11 5L6 9H2v6h4l5 4V5z"></path><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>'
      : '<path d="M11 5L6 9H2v6h4l5 4V5z"></path><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
  }
  soundBtn.addEventListener("click", toggleSound);

  // -------------------------------------------------------------------------
  // Hidden Customize Studio (?customize=1) — completely invisible to her
  // -------------------------------------------------------------------------
  const params = new URLSearchParams(window.location.search);
  if (params.get("customize") === "1") {
    document.body.classList.add("customize-mode");
    const drawer = document.getElementById("customize-drawer");
    const body = document.getElementById("drawer-body");

    const fields = [
      { key: "recipientName", label: "Recipient Name", type: "input" },
      { key: "senderName", label: "Sign-off / Your Name", type: "input" },
      { key: "intro.subtitle", label: "Intro Line", type: "textarea" },
      { key: "noteOne.title", label: "Note 1 Title", type: "input" },
      { key: "noteOne.body.0", label: "Note 1 Paragraph 1", type: "textarea" },
      { key: "noteOne.body.1", label: "Note 1 Paragraph 2", type: "textarea" },
      { key: "noteTwo.body.0", label: "Note 2 Body", type: "textarea" },
      { key: "noteTwo.whisperText", label: "Note 2 Whisper (Hidden Note)", type: "textarea" },
      { key: "bloomScene.headline", label: "Bouquet Headline", type: "input" },
      { key: "bloomScene.message", label: "Bouquet Message", type: "textarea" },
      { key: "asciiScene.words", label: "ASCII Portrait Words", type: "input" },
      { key: "closingScene.song.url", label: "Song Link URL (Spotify/YouTube)", type: "input" },
      { key: "closingScene.closingMessage", label: "Closing Message", type: "textarea" },
    ];

    function getPath(obj, path) {
      return path.split(".").reduce((acc, k) => (acc ? acc[k] : ""), obj);
    }
    function setPath(obj, path, val) {
      const parts = path.split(".");
      const last = parts.pop();
      const target = parts.reduce((acc, k) => acc[k], obj);
      if (target) target[last] = val;
    }

    const inputs = {};
    fields.forEach((f) => {
      const wrap = document.createElement("div");
      wrap.className = "drawer-field";
      const lbl = document.createElement("label");
      lbl.textContent = f.label;
      const el = document.createElement(f.type === "textarea" ? "textarea" : "input");
      if (f.type === "textarea") el.rows = 3;
      el.value = getPath(window.SITE_CONFIG, f.key) || "";
      wrap.appendChild(lbl);
      wrap.appendChild(el);
      body.appendChild(wrap);
      inputs[f.key] = el;
    });

    (window.SITE_CONFIG.voidScene.memories || []).forEach((m, i) => {
      const wrap = document.createElement("div");
      wrap.className = "drawer-field";
      wrap.innerHTML = `<label>Void Frame ${i + 1} Message (${m.title})</label>`;
      const el = document.createElement("textarea");
      el.rows = 2;
      el.value = m.message || "";
      wrap.appendChild(el);
      body.appendChild(wrap);
      inputs[`mem_${i}`] = el;
    });

    const applyEdits = () => {
      fields.forEach((f) => setPath(window.SITE_CONFIG, f.key, inputs[f.key].value));
      (window.SITE_CONFIG.voidScene.memories || []).forEach((m, i) => {
        m.message = inputs[`mem_${i}`].value;
      });
      hydrate();
      if (window.VoidScene) window.VoidScene.refresh();
      if (window.BloomScene) window.BloomScene.refresh();
      if (window.AsciiScene) window.AsciiScene.refresh();
    };

    document.getElementById("customize-fab").addEventListener("click", () => drawer.classList.add("open"));
    document.getElementById("drawer-close").addEventListener("click", () => drawer.classList.remove("open"));
    document.getElementById("drawer-apply").addEventListener("click", applyEdits);
    document.getElementById("drawer-download").addEventListener("click", () => {
      applyEdits();
      const content = `window.SITE_CONFIG = ${JSON.stringify(window.SITE_CONFIG, null, 2)};\n`;
      const blob = new Blob([content], { type: "text/javascript" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "config.js";
      a.click();
    });
  }

  // Boot everything cleanly
  hydrate();
  if (window.VoidScene) window.VoidScene.init();
  if (window.BloomScene) window.BloomScene.init();
  if (window.AsciiScene) window.AsciiScene.init();
})();
