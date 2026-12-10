(() => {
  "use strict";

  const MAX_HP = 1000;
  const COMBO_WINDOW = 2.0;
  const SWIPE_COOLDOWN_MS = 105;
  const MAX_PROPS = 14;

  const GRAVITY_MODES = [
    { mult: 1.0, label: "Yerçekimi: 1G", badge: null },
    { mult: 0.35, label: "Yerçekimi: Ay", badge: "0.35G AY" },
    { mult: 0.0, label: "Yerçekimi: 0G", badge: "0G UZAY" },
  ];

  const WEAPONS = {
    glove: {
      id: "glove",
      name: "Boks Eldiveni",
      damage: 34,
      knockback: 520,
      headSnap: 0.85,
      bellyForce: 450,
      ultiGain: 9,
      hitstop: 0.035,
      popups: ["BAM!", "KÜT!", "POW!", "ÇAT!"],
    },
    terlik: {
      id: "terlik",
      name: "Anne Terliği",
      damage: 48,
      knockback: 590,
      headSnap: 1.05,
      bellyForce: 510,
      ultiGain: 12,
      hitstop: 0.048,
      popups: ["ŞLAK!", "PAT!", "KRİTİK!", "TERLİK!"],
    },
    oklava: {
      id: "oklava",
      name: "Börek Oklavası",
      damage: 44,
      knockback: 920,
      headSnap: 1.15,
      bellyForce: 680,
      ultiGain: 11,
      hitstop: 0.055,
      popups: ["TAK!", "HOMERUN!", "SAVURDU!", "GÜM!"],
    },
    zap: {
      id: "zap",
      name: "Şok Raketi",
      damage: 28,
      knockback: 260,
      headSnap: 0.5,
      bellyForce: 290,
      ultiGain: 13,
      hitstop: 0.042,
      popups: ["ZZZZT!", "ÇARPTI!", "VOLT!", "ŞOK!"],
    },
    pie: {
      id: "pie",
      name: "Kremalı Pasta",
      damage: 24,
      knockback: 270,
      headSnap: 0.55,
      bellyForce: 360,
      ultiGain: 10,
      hitstop: 0.025,
      popups: ["ŞAP!", "KREMA!", "VICIQ!", "PASTA!"],
    },
    grab: {
      id: "grab",
      name: "Fizik Eli",
      damage: 0,
      knockback: 0,
      headSnap: 0,
      bellyForce: 0,
      ultiGain: 12,
      hitstop: 0.04,
      popups: ["GÜM!", "ÇARP!", "SAVUR!", "BUM!"],
    },
  };

  const SPEECH_POOLS = {
    idle: [
      "Pazartesi diyete başlıyorum dedim ya!",
      "Saçımın buklelerine dokunma yeter!",
      "Bu göbek değil, stratejik yakıt deposu.",
      "Vur da görelim, Adana dürüm zırhım var!",
      "Kıvırcık saçım rüzgarda bile bozulmaz.",
    ],
    head: [
      "Ağğ! Kıvırcıklarım düzleşti!",
      "Kafaya vurma beyin hücresi zaten iki tane!",
      "Yanağım şişti zaten tombulum!",
      "Buklelerimin hacmi gitti!",
    ],
    belly: [
      "Göbeğe vurma dürüm var orada!",
      "BOİNG! Jöle kıvamında korumalıyım!",
      "Baklava değil ama aile boyu güllaç!",
      "Midem çalkalandı, ayranım köpürdü!",
    ],
    uppercut: [
      "UÇUYORUM! Kuşlara selam söyle!",
      "Aparkatla tavanı öptüm yahu!",
      "Yerçekimi unuttu beni!",
    ],
    oklava: [
      "Börek hamuru muyum be oklavayla vuruyorsun?!",
      "İplere yapıştım, omurgam sapan oldu!",
      "Anneanne oklavası bu, şakası yok!",
    ],
    zap: [
      "BZZZZT! İskeletim göründü mü?!",
      "Kıvırcıklarım karahindibaya döndü!",
      "220 volt yedik, akşam faturayı ödersin!",
    ],
    terlik: [
      "Anne terliği hedef şaşmazmış doğruymuş!",
      "ŞLAK diye yapıştı, yanak alev aldı!",
      "Tam alnımın ortasına terlik izi çıktı!",
    ],
    pie: [
      "Çilekli miydi bari? Gözüme girdi!",
      "Diyetteydim, kalorisi yüzümden süzülüyor!",
      "Yüzüm düğün pastasına döndü!",
    ],
    grab: [
      "Bırak beni 110 kiloyum belin tutulur!",
      "İplere çarpınca göbeğim titreşti!",
      "Ağır siklet fırlatma olimpiyatı mı bu?!",
    ],
    karpuz: [
      "Diyarbakır karpuzu kafamda yarıldı!",
      "Çekirdekleri kulağıma kaçtı be!",
    ],
    bomba: [
      "Öhö öhö... Kaşlarım duruyor mu?!",
      "Çizgi film gibi is oldum!",
    ],
    dambil: [
      "50 kilo dambıl mı?! Kağıt gibi ezildim!",
      "Boyum iki karış kısaldı akordeon oldum!",
    ],
    pilates: [
      "Zıp zıp topu üzerime salma!",
      "Langırt topuna döndüm ringde!",
    ],
    durum: [
      "Adamsın! Acılıymış ama göbek bayram etti!",
      "İşte gerçek terapi! +1000 enerji geldi!",
      "Soğanlı bol acılı dürüm gibisi yok!",
    ],
    dizzy: [
      "Dünya dönüyor, kebaplar halay çekiyor...",
      "Pazartesi diyeti Salı'ya erteledim...",
    ],
    ko: [
      "Tamam pes... bir porsiyon künefe getirin...",
      "Ringde uyuyakaldım sayın hakem...",
    ],
  };

  // DOM Elements
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const hpFillEl = document.getElementById("hp-bar-fill");
  const hpTrailEl = document.getElementById("hp-bar-trail");
  const hpTrackEl = document.getElementById("hp-bar-track");
  const hpTextEl = document.getElementById("hp-text");
  const roundBadgeEl = document.getElementById("round-badge");
  const koCountEl = document.getElementById("ko-count");
  const ultiMeterFillEl = document.getElementById("ulti-meter-fill");
  const ultiBtnEl = document.getElementById("btn-ulti");
  const ultiPercentEl = document.getElementById("ulti-percent");
  const durumBtnEl = document.getElementById("btn-durum");
  const resetBtnEl = document.getElementById("btn-reset");
  const soundBtnEl = document.getElementById("btn-sound");
  const soundLabelEl = document.getElementById("sound-label");
  const modeBtnEl = document.getElementById("btn-mode");
  const gravityBtnEl = document.getElementById("btn-gravity");
  const slowmoBtnEl = document.getElementById("btn-slowmo");
  const clearPropsBtnEl = document.getElementById("btn-clear-props");
  const downloadBtnEl = document.getElementById("btn-download");

  const weaponButtons = Array.from(document.querySelectorAll(".weapon-btn"));
  const propButtons = Array.from(document.querySelectorAll(".prop-btn"));

  // Procedural Web Audio Synthesizer v2
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    }

    playNoise(duration, freq, type = "bandpass", gainVal = 0.25, delay = 0) {
      const c = this.ensureContext();
      if (!c || !this.noiseBuffer) return;
      const now = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = c.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(freq, now);

      const gain = c.createGain();
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(now);
      src.stop(now + duration);
    }

    playTone(type, f1, f2, duration, gainVal = 0.2, delay = 0) {
      const c = this.ensureContext();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + duration);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    playWeapon(id, isUppercut = false) {
      if (this.muted) return;
      if (id === "glove") {
        if (isUppercut) {
          this.playTone("triangle", 140, 480, 0.2, 0.24);
          this.playTone("sine", 160, 40, 0.18, 0.36);
          this.playNoise(0.12, 520, "bandpass", 0.26);
        } else {
          this.playTone("sine", 155, 42, 0.14, 0.34);
          this.playNoise(0.09, 380, "lowpass", 0.24);
        }
      } else if (id === "terlik") {
        this.playNoise(0.11, 1700, "bandpass", 0.34);
        this.playTone("triangle", 480, 120, 0.1, 0.24);
      } else if (id === "oklava") {
        this.playTone("triangle", 380, 95, 0.13, 0.35);
        this.playTone("square", 210, 80, 0.08, 0.15);
        this.playNoise(0.1, 780, "bandpass", 0.26);
      } else if (id === "zap") {
        this.playTone("sawtooth", 190, 95, 0.26, 0.16);
        this.playTone("square", 620, 430, 0.22, 0.1);
        this.playNoise(0.24, 2400, "highpass", 0.18);
      } else if (id === "pie") {
        this.playNoise(0.18, 950, "bandpass", 0.28);
        this.playTone("sine", 340, 140, 0.14, 0.16);
      }
    }

    bellyBoing() {
      if (this.muted) return;
      const c = this.ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const gain = c.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(112, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.19);
      lfo.frequency.setValueAtTime(24, now);
      lfoGain.gain.setValueAtTime(32, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.26);
      osc.stop(now + 0.26);
    }

    ropeSlingshot() {
      if (this.muted) return;
      this.playTone("triangle", 130, 260, 0.18, 0.22);
      this.playTone("sine", 95, 45, 0.16, 0.26);
    }

    wallSlam() {
      if (this.muted) return;
      this.playTone("triangle", 115, 36, 0.18, 0.34);
      this.playNoise(0.14, 420, "lowpass", 0.28);
    }

    karpuzSplat() {
      if (this.muted) return;
      this.playTone("sine", 240, 65, 0.16, 0.28);
      this.playNoise(0.22, 1100, "bandpass", 0.34);
    }

    bombBeep() {
      if (this.muted) return;
      this.playTone("square", 880, 880, 0.05, 0.08);
    }

    bombBoom() {
      if (this.muted) return;
      this.playTone("sine", 140, 24, 0.48, 0.42);
      this.playNoise(0.45, 320, "lowpass", 0.45);
    }

    anvilWhistle() {
      if (this.muted) return;
      this.playTone("sine", 980, 320, 0.32, 0.11);
    }

    anvilClang() {
      if (this.muted) return;
      this.playTone("triangle", 420, 140, 0.32, 0.3);
      this.playTone("square", 635, 610, 0.24, 0.16);
      this.playTone("sine", 1220, 1190, 0.38, 0.12);
    }

    pilatesBounce() {
      if (this.muted) return;
      this.playTone("sine", 170, 340, 0.14, 0.2);
    }

    durumHeal() {
      if (this.muted) return;
      this.playTone("sine", 330, 440, 0.12, 0.18, 0);
      this.playTone("sine", 440, 587, 0.12, 0.18, 0.09);
      this.playTone("sine", 587, 784, 0.22, 0.2, 0.18);
    }

    ultiLaunch() {
      if (this.muted) return;
      this.playTone("sawtooth", 260, 660, 0.28, 0.16, 0);
      this.playTone("triangle", 390, 880, 0.25, 0.18, 0.08);
    }

    knockoutBell() {
      if (this.muted) return;
      [660, 990, 1320, 1980].forEach((f, idx) => {
        this.playTone("sine", f, f * 0.99, 0.9, 0.14 / (idx + 1), 0);
        this.playTone("sine", f, f * 0.99, 0.9, 0.1 / (idx + 1), 0.24);
      });
    }
  }

  const sfx = new SoundFX();

  // Simulation State
  let nextPropId = 1;

  const state = {
    width: 640,
    height: 400,
    scale: 1,
    anchorX: 320,
    floorY: 344,

    hp: MAX_HP,
    round: 1,
    score: 0,
    koCount: 0,
    combo: 0,
    comboTimer: 0,
    comboPunch: 0,
    lastHitZoneLabel: "",
    recentDmgEvents: [],
    dps: 0,

    ulti: 0,
    activeWeapon: "glove",

    // Sandbox modifiers
    infiniteHp: false,
    gravityIdx: 0,
    slowMo: false,

    // Hitstop & Shake
    hitstopTimer: 0,
    shakeTimer: 0,
    shakeIntensity: 0,

    // Special character status
    isKO: false,
    koTimer: 0,
    hitTimer: 0,
    shockTimer: 0,
    frizzTimer: 0,
    crushTimer: 0,
    sootAlpha: 0,
    blinkTimer: 2.2,
    isBlinking: false,
    idleLineTimer: 4.5,
    bumpGrowth: 0,
    bellyFeedBonus: 0,

    // Whole body 2D arena physics (offset from standing anchor)
    bodyX: 0,
    bodyY: 0,
    bodyVx: 0,
    bodyVy: 0,
    bodyAngle: 0,
    bodyAngularVel: 0,
    squashX: 1,
    squashY: 1,

    // Head & Hair springs
    headAngle: 0,
    headVel: 0,
    hairLagX: 0,
    hairLagY: 0,
    hairVx: 0,
    hairVy: 0,

    // Belly jelly spring
    bellyX: 0,
    bellyY: 0,
    bellyVx: 0,
    bellyVy: 0,

    // Arm springs
    leftArmAngle: 0.18,
    leftArmVel: 0,
    rightArmAngle: -0.18,
    rightArmVel: 0,

    // Cheek bruises
    cheekBruiseLeft: 0,
    cheekBruiseRight: 0,

    // Elastic ring ropes
    ropeBendLeft: 0,
    ropeBendRight: 0,
    ropeShake: 0,

    // Pointer / Swipe / Grab
    pointerInCanvas: false,
    pointerDown: false,
    pointerId: null,
    pointerX: 0,
    pointerY: 0,
    grabTarget: null, // null | { kind: "burak" } | { kind: "prop", id }
    swipeSamples: [],
    lastSwipeHitAt: 0,

    // Ultimate barrage
    ultiActive: false,
    ultiShotsRemaining: 0,
    ultiShotTimer: 0,

    // Speech bubble
    speechText: SPEECH_POOLS.idle[0],
    speechTimer: 4.2,

    // VFX & Sandbox props
    props: [],
    particles: [],
    popups: [],
    projectiles: [],
    decals: [],
    slashArcs: [],
    shockwaves: [],

    palette: {
      isLight: true,
      bgTop: "#F6EDE0",
      bgBottom: "#E7D3B8",
      matTop: "#DEC5A3",
      matBottom: "#C3A17B",
      postColor: "#B8382A",
      ropeColor: "#C5442D",
      ropeHighlight: "#F5B882",
      crowdDot: "rgba(92, 71, 56, 0.11)",
      bubbleBg: "#FFFDF9",
      bubbleBorder: "#1C1613",
      bubbleText: "#1C1613",
      hudBg: "rgba(251, 246, 238, 0.92)",
      hudBorder: "#1C1613",
      hudText: "#1C1613",
      hudMuted: "#65584E",
    },
  };

  function updatePalette() {
    let isLight = true;
    if (document.documentElement.classList.contains("dark")) {
      isLight = false;
    } else if (document.documentElement.classList.contains("light")) {
      isLight = true;
    } else {
      const bg = getComputedStyle(document.body).backgroundColor;
      const m = bg && bg.match(/\d+/g);
      if (m && m.length >= 3 && !(m.length === 4 && Number(m[3]) === 0)) {
        const lum = (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) / 255;
        isLight = lum > 0.48;
      } else if (window.matchMedia) {
        isLight = !window.matchMedia("(prefers-color-scheme: dark)").matches;
      }
    }

    state.palette = isLight
      ? {
          isLight: true,
          bgTop: "#F6EDE0",
          bgBottom: "#E7D3B8",
          matTop: "#DEC5A3",
          matBottom: "#C3A17B",
          postColor: "#B8382A",
          ropeColor: "#C5442D",
          ropeHighlight: "#F5B882",
          crowdDot: "rgba(92, 71, 56, 0.11)",
          bubbleBg: "#FFFDF9",
          bubbleBorder: "#1C1613",
          bubbleText: "#1C1613",
          hudBg: "rgba(251, 246, 238, 0.92)",
          hudBorder: "#1C1613",
          hudText: "#1C1613",
          hudMuted: "#65584E",
        }
      : {
          isLight: false,
          bgTop: "#27201C",
          bgBottom: "#1A1512",
          matTop: "#443730",
          matBottom: "#302621",
          postColor: "#B84333",
          ropeColor: "#D1583E",
          ropeHighlight: "#F39C6B",
          crowdDot: "rgba(255, 232, 210, 0.08)",
          bubbleBg: "#FFF9F0",
          bubbleBorder: "#1A1411",
          bubbleText: "#1A1411",
          hudBg: "rgba(38, 31, 27, 0.92)",
          hudBorder: "#E8DDD0",
          hudText: "#FAF5EE",
          hudMuted: "#C2B5A8",
        };
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    state.width = w;
    state.height = h;
    // Better proportional framing on both mobile & desktop
    state.scale = Math.max(0.76, Math.min(1.18, Math.min(w / 460, h / 340)));
    state.anchorX = w * 0.5;
    state.floorY = h * 0.895;
  }

  function syncHud() {
    const clampedHp = Math.max(0, Math.round(state.hp));
    const pct = state.infiniteHp ? 100 : (clampedHp / MAX_HP) * 100;
    hpFillEl.style.width = `${pct}%`;
    hpTrailEl.style.width = `${pct}%`;
    hpTrackEl.setAttribute("aria-valuenow", String(clampedHp));
    hpTextEl.textContent = state.infiniteHp ? "SONSUZ HP (Kum Torbası)" : `${clampedHp} / ${MAX_HP} HP`;

    roundBadgeEl.textContent = state.infiniteHp ? "Sandbox" : `Raund ${state.round}`;
    koCountEl.textContent = String(state.koCount);

    const ultiPct = Math.min(100, Math.round(state.ulti));
    ultiMeterFillEl.style.width = `${ultiPct}%`;
    ultiPercentEl.textContent = `%${ultiPct}`;
    const ready = ultiPct >= 100 && !state.ultiActive;
    ultiBtnEl.disabled = !ready;
    ultiBtnEl.classList.toggle("ready", ready);

    modeBtnEl.textContent = state.infiniteHp ? "Kum Torbası: Açık" : "Kum Torbası: Kapalı";
    modeBtnEl.setAttribute("aria-pressed", String(state.infiniteHp));
    modeBtnEl.classList.toggle("toggled", state.infiniteHp);

    gravityBtnEl.textContent = GRAVITY_MODES[state.gravityIdx].label;
    gravityBtnEl.classList.toggle("toggled", state.gravityIdx !== 0);

    slowmoBtnEl.textContent = state.slowMo ? "Ağır Çekim: 0.35x" : "Ağır Çekim";
    slowmoBtnEl.setAttribute("aria-pressed", String(state.slowMo));
    slowmoBtnEl.classList.toggle("toggled", state.slowMo);
  }

  function setSpeech(poolName, duration = 2.7) {
    const pool = SPEECH_POOLS[poolName] || SPEECH_POOLS.idle;
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && pick === state.speechText) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    state.speechText = pick;
    state.speechTimer = duration;
  }

  function selectWeapon(weaponId) {
    if (!WEAPONS[weaponId]) return;
    state.activeWeapon = weaponId;
    weaponButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.weapon === weaponId);
    });
    canvas.classList.toggle("grab-mode", weaponId === "grab");
    if (weaponId !== "grab") {
      state.grabTarget = null;
      canvas.classList.remove("grabbing");
    }
  }

  function getBurakMetrics() {
    const s = state.scale;
    const cx = state.anchorX + state.bodyX;
    const footY = state.floorY + state.bodyY;
    const bellyScale = 1 + state.bellyFeedBonus;
    const crushY = state.crushTimer > 0 ? 0.48 : 1;
    const crushX = state.crushTimer > 0 ? 1.36 : 1;

    const torsoCenterY = footY - 114 * s * crushY;
    const torsoRx = 88 * s * bellyScale * state.squashX * crushX;
    const torsoRy = 78 * s * bellyScale * state.squashY * crushY;
    const headCenterY = footY - 216 * s * crushY;
    const headRadius = 50 * s;

    return {
      s,
      cx,
      footY,
      bellyScale,
      crushY,
      crushX,
      torsoCenterY,
      torsoRx,
      torsoRy,
      headCenterY,
      headRadius,
    };
  }

  function localPointOnBurak(px, py) {
    const m = getBurakMetrics();
    const pivotX = m.cx;
    const pivotY = m.footY - 96 * m.s;
    const dx = px - pivotX;
    const dy = py - pivotY;
    const cos = Math.cos(-state.bodyAngle);
    const sin = Math.sin(-state.bodyAngle);
    return {
      x: pivotX + dx * cos - dy * sin,
      y: pivotY + dx * sin + dy * cos,
      metrics: m,
    };
  }

  function detectHitZone(px, py) {
    const pt = localPointOnBurak(px, py);
    const m = pt.metrics;

    const hx = m.cx;
    const hy = m.headCenterY;
    const headDist = Math.hypot(pt.x - hx, pt.y - (hy - 8 * m.s));
    if (headDist <= m.headRadius * 1.35) {
      return { zone: "head", hitX: px, hitY: py, relX: pt.x - hx, relY: pt.y - hy };
    }

    const bx = m.cx + state.bellyX * 0.35;
    const by = m.torsoCenterY + 18 * m.s + state.bellyY * 0.35;
    const bellyNorm =
      Math.pow((pt.x - bx) / (m.torsoRx * 0.96), 2) +
      Math.pow((pt.y - by) / (m.torsoRy * 0.84), 2);
    if (bellyNorm <= 1.0) {
      return { zone: "belly", hitX: px, hitY: py, relX: pt.x - m.cx, relY: pt.y - m.torsoCenterY };
    }

    const torsoNorm =
      Math.pow((pt.x - m.cx) / (m.torsoRx * 1.24), 2) +
      Math.pow((pt.y - m.torsoCenterY) / (m.torsoRy * 1.15), 2);
    if (torsoNorm <= 1.0) {
      return { zone: "torso", hitX: px, hitY: py, relX: pt.x - m.cx, relY: pt.y - m.torsoCenterY };
    }

    return null;
  }

  function findPropAt(px, py) {
    for (let i = state.props.length - 1; i >= 0; i--) {
      const p = state.props[i];
      if (Math.hypot(px - p.x, py - p.y) <= p.radius + 12) {
        return p;
      }
    }
    return null;
  }

  // VFX Spawners
  function spawnSlashArc(x, y, angle, color, width = 10, radius = 56) {
    state.slashArcs.push({
      x,
      y,
      angle,
      color,
      width,
      radius,
      life: 0.18,
      maxLife: 0.18,
    });
  }

  function spawnShockwave(x, y, maxR, color, spikes = 8) {
    state.shockwaves.push({
      x,
      y,
      maxR,
      color,
      spikes,
      life: 0.28,
      maxLife: 0.28,
    });
  }

  function spawnParticles(kind, x, y, dirX = 0) {
    if (kind === "dust") {
      for (let i = 0; i < 8; i++) {
        state.particles.push({
          type: "dust",
          x: x + (Math.random() - 0.5) * 60,
          y: y - 4,
          vx: (Math.random() - 0.5) * 140,
          vy: -25 - Math.random() * 55,
          size: 8 + Math.random() * 9,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color: "rgba(218, 198, 172, 0.75)",
        });
      }
      return;
    }

    if (kind === "karpuz") {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 110 + Math.random() * 260;
        const isSeed = i % 4 === 0;
        const isRind = i % 5 === 0;
        state.particles.push({
          type: isSeed ? "seed" : "chunk",
          x,
          y,
          vx: Math.cos(ang) * spd + dirX * 0.2,
          vy: Math.sin(ang) * spd - 120,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 12,
          size: isSeed ? 3.5 : 6 + Math.random() * 6,
          life: 0.9 + Math.random() * 0.4,
          maxLife: 1.3,
          color: isSeed ? "#1C1613" : isRind ? "#15803D" : "#EF4444",
        });
      }
      return;
    }

    if (kind === "explosion") {
      const colors = ["#F97316", "#FACC15", "#EF4444", "#292524"];
      for (let i = 0; i < 28; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 130 + Math.random() * 340;
        state.particles.push({
          type: i % 3 === 0 ? "dust" : "spark",
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          size: 6 + Math.random() * 10,
          life: 0.5 + Math.random() * 0.45,
          maxLife: 0.95,
          color: colors[i % colors.length],
        });
      }
      return;
    }

    if (kind === "spark_zap") {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 240;
        state.particles.push({
          type: "spark",
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3.5 + Math.random() * 3.5,
          life: 0.35 + Math.random() * 0.2,
          maxLife: 0.55,
          color: i % 2 === 0 ? "#FDE047" : "#38BDF8",
        });
      }
      return;
    }

    if (kind === "pie") {
      const colors = ["#FFFDF9", "#FBCFE8", "#F472B6", "#E11D48"];
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 230;
        state.particles.push({
          type: "cream",
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 95,
          size: 4 + Math.random() * 6,
          life: 0.75 + Math.random() * 0.35,
          maxLife: 1.1,
          color: colors[i % colors.length],
        });
      }
      return;
    }

    if (kind === "confetti") {
      const colors = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#EC4899"];
      for (let i = 0; i < 36; i++) {
        const ang = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
        const spd = 140 + Math.random() * 320;
        state.particles.push({
          type: "confetti",
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 80,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          size: 6 + Math.random() * 5,
          life: 1.5 + Math.random() * 0.7,
          maxLife: 2.2,
          color: colors[i % colors.length],
        });
      }
      return;
    }

    if (kind === "heal") {
      for (let i = 0; i < 16; i++) {
        state.particles.push({
          type: "spark",
          x: x + (Math.random() - 0.5) * 90,
          y: y + (Math.random() - 0.5) * 90,
          vx: (Math.random() - 0.5) * 70,
          vy: -70 - Math.random() * 120,
          size: 5 + Math.random() * 4,
          life: 0.9 + Math.random() * 0.4,
          maxLife: 1.3,
          color: i % 2 === 0 ? "#22C55E" : "#F59E0B",
        });
      }
      return;
    }

    const count = kind === "crit" ? 15 : 10;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 230;
      state.particles.push({
        type: i % 3 === 0 ? "sweat" : "spark",
        x,
        y,
        vx: Math.cos(ang) * spd + dirX * 0.25,
        vy: Math.sin(ang) * spd - 75,
        size: 3.5 + Math.random() * 4.5,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        color: i % 3 === 0 ? "#60A5FA" : kind === "crit" ? "#EF4444" : "#F59E0B",
      });
    }
  }

  function spawnPopup(text, x, y, color = "#DC2626", scale = 1) {
    state.popups.push({
      text,
      x: Math.max(58, Math.min(state.width - 58, x)),
      y: Math.max(46, Math.min(state.height - 42, y)),
      vy: -78,
      life: 0.85,
      maxLife: 0.85,
      color,
      scale,
      rot: (Math.random() - 0.5) * 0.2,
    });
  }

  function addDecal(type, zone, relX, relY) {
    if (state.decals.length >= 18) state.decals.shift();
    state.decals.push({
      type,
      zone,
      relX,
      relY,
      drip: 0,
      rot: (Math.random() - 0.5) * 0.9,
      alpha: 1,
      size: 16 + Math.random() * 8,
    });
  }

  function recordDamage(dmg, zoneLabel) {
    const now = performance.now();
    state.recentDmgEvents.push({ t: now, dmg });
    state.lastHitZoneLabel = zoneLabel;

    if (!state.infiniteHp) {
      state.hp = Math.max(0, state.hp - dmg);
    }

    state.combo += 1;
    state.comboTimer = COMBO_WINDOW;
    state.comboPunch = 1.0;

    const mult = 1 + Math.min(3, Math.floor(state.combo / 5) * 0.25);
    state.score += Math.round(dmg * mult);
  }

  function triggerKnockout() {
    if (state.isKO || state.infiniteHp) return;
    state.isKO = true;
    state.hp = 0;
    state.koCount += 1;
    state.koTimer = 2.6;
    state.bodyAngularVel = -4.5;
    state.bodyVx = (Math.random() > 0.5 ? 1 : -1) * 200;
    state.ropeShake = 1.0;
    state.shakeTimer = 0.36;
    state.shakeIntensity = 10;
    state.hitstopTimer = 0.065;
    setSpeech("ko", 2.6);
    sfx.knockoutBell();
    const m = getBurakMetrics();
    spawnParticles("confetti", m.cx, m.headCenterY);
    spawnShockwave(m.cx, m.torsoCenterY, 130, "#DC2626", 10);
    spawnPopup("NAKAVT!", m.cx, m.headCenterY - 24, "#DC2626", 1.45);
    syncHud();
  }

  function startNewRound(incrementRound = true) {
    if (incrementRound) state.round += 1;
    state.hp = MAX_HP;
    state.isKO = false;
    state.koTimer = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.lastHitZoneLabel = "";
    state.bumpGrowth = 0;
    state.cheekBruiseLeft = 0;
    state.cheekBruiseRight = 0;
    state.shockTimer = 0;
    state.frizzTimer = 0;
    state.crushTimer = 0;
    state.sootAlpha = 0;
    state.decals = [];
    state.bodyX = 0;
    state.bodyY = 0;
    state.bodyVx = 0;
    state.bodyVy = 0;
    state.bodyAngle = 0;
    state.bodyAngularVel = 0;
    state.squashX = 1;
    state.squashY = 1;
    state.headAngle = 0;
    state.headVel = 0;
    state.bellyX = 0;
    state.bellyY = 0;
    state.bellyVx = 0;
    state.bellyVy = 0;
    setSpeech("idle", 3.5);
    syncHud();
  }

  function applyDamageHit(weaponId, hitInfo, swipeDx = 0, swipeDy = 0, isUlti = false) {
    if (state.isKO) return;
    const weapon = WEAPONS[weaponId] || WEAPONS.glove;
    const m = getBurakMetrics();
    const zone = hitInfo.zone;

    // Detect upward uppercut swipe on Boks Eldiveni
    const isUppercut = weaponId === "glove" && swipeDy < -14 && Math.abs(swipeDy) > Math.abs(swipeDx) * 0.9;
    let dmg = weapon.damage;
    if (zone === "head") dmg = Math.round(dmg * 1.25);
    if (isUppercut) dmg = Math.round(dmg * 1.45);
    if (weaponId === "terlik" && Math.random() < 0.35) dmg = Math.round(dmg * 1.2);
    if (isUlti) dmg = 42;

    const zoneTag = isUppercut
      ? "SÜPER APARKAT"
      : zone === "head"
      ? "KAFA KRİTİK"
      : zone === "belly"
      ? "GÖBEK BOİNG"
      : "GÖVDE";

    recordDamage(dmg, zoneTag);
    if (!isUlti) {
      state.ulti = Math.min(100, state.ulti + weapon.ultiGain);
    }

    state.hitTimer = 0.28;
    state.hitstopTimer = isUppercut ? 0.055 : weapon.hitstop;
    state.shakeTimer = isUppercut || weaponId === "oklava" ? 0.2 : 0.12;
    state.shakeIntensity = isUppercut || weaponId === "oklava" ? 8.5 : weaponId === "terlik" ? 6.5 : 4.5;

    const pushDir =
      Math.abs(swipeDx) > 4
        ? Math.sign(swipeDx)
        : hitInfo.hitX < m.cx
        ? 1
        : -1;

    // Squash & stretch deformation
    if (isUppercut) {
      state.squashX = 0.84;
      state.squashY = 1.2;
      state.bodyVy = -580;
      state.bodyVx += pushDir * 220;
      state.headVel += pushDir * 14;
    } else if (weaponId === "oklava") {
      state.squashX = 0.82;
      state.squashY = 1.18;
      state.bodyVx += pushDir * weapon.knockback;
      state.bodyVy -= 210;
      state.bodyAngularVel += pushDir * 4.5;
      state.headVel += pushDir * 16;
    } else if (zone === "head") {
      state.squashX = 1.1;
      state.squashY = 0.9;
      state.headVel += pushDir * weapon.headSnap * 15;
      state.hairVx += -pushDir * 320;
      state.hairVy -= 210;
      state.bumpGrowth = Math.min(1.4, state.bumpGrowth + 0.18);
      if (hitInfo.hitX < m.cx) state.cheekBruiseLeft = Math.min(1, state.cheekBruiseLeft + 0.25);
      else state.cheekBruiseRight = Math.min(1, state.cheekBruiseRight + 0.25);
      state.bodyVx += pushDir * weapon.knockback * 0.42;
    } else if (zone === "belly") {
      state.squashX = 1.18;
      state.squashY = 0.84;
      state.bellyVx += pushDir * weapon.bellyForce;
      state.bellyVy += 220;
      state.bodyVx += pushDir * weapon.knockback * 0.46;
      sfx.bellyBoing();
    } else {
      state.squashX = 1.1;
      state.squashY = 0.92;
      state.bodyVx += pushDir * weapon.knockback * 0.52;
      state.bellyVx += pushDir * weapon.bellyForce * 0.45;
      state.headVel += pushDir * weapon.headSnap * 7;
    }

    state.leftArmVel += (Math.random() - 0.5) * 16 - pushDir * 7;
    state.rightArmVel += (Math.random() - 0.5) * 16 - pushDir * 7;

    if (weaponId === "zap") {
      state.shockTimer = 0.52;
      state.frizzTimer = 2.6;
      spawnParticles("spark_zap", hitInfo.hitX, hitInfo.hitY);
      spawnShockwave(hitInfo.hitX, hitInfo.hitY, 68, "#38BDF8", 10);
    }

    sfx.playWeapon(weaponId, isUppercut);

    if (weaponId === "pie") {
      spawnParticles("pie", hitInfo.hitX, hitInfo.hitY, pushDir * 100);
      addDecal("cream", zone === "head" ? "head" : "torso", hitInfo.relX, hitInfo.relY);
    } else if (weaponId === "terlik") {
      spawnParticles("crit", hitInfo.hitX, hitInfo.hitY, pushDir * 160);
      addDecal("terlik", zone === "head" ? "head" : "torso", hitInfo.relX, hitInfo.relY);
      spawnShockwave(hitInfo.hitX, hitInfo.hitY, 54, "#EC4899", 8);
    } else if (weaponId === "oklava") {
      spawnParticles("crit", hitInfo.hitX, hitInfo.hitY, pushDir * 240);
      spawnSlashArc(hitInfo.hitX, hitInfo.hitY, pushDir > 0 ? -0.3 : Math.PI + 0.3, "#D97706", 14, 72);
      spawnShockwave(hitInfo.hitX, hitInfo.hitY, 72, "#F59E0B", 9);
    } else if (weaponId === "glove") {
      spawnParticles(zone === "head" || isUppercut ? "crit" : "hit", hitInfo.hitX, hitInfo.hitY, pushDir * 160);
      const slashAngle = isUppercut ? -Math.PI * 0.5 : pushDir > 0 ? 0.1 : Math.PI - 0.1;
      spawnSlashArc(hitInfo.hitX, hitInfo.hitY, slashAngle, isUppercut ? "#DC2626" : "#EA580C", 11, 56);
      if (isUppercut) spawnShockwave(hitInfo.hitX, hitInfo.hitY, 75, "#EF4444", 10);
    }

    if (!isUlti && (weaponId === "glove" || weaponId === "terlik" || weaponId === "oklava")) {
      state.projectiles.push({
        type: weaponId,
        x: hitInfo.hitX - pushDir * 54,
        y: hitInfo.hitY - (isUppercut ? -42 : 18),
        targetX: hitInfo.hitX,
        targetY: hitInfo.hitY,
        progress: 0,
        duration: 0.15,
        dir: pushDir,
      });
    }

    const word = isUppercut
      ? "APARKAT!"
      : weapon.popups[Math.floor(Math.random() * weapon.popups.length)];
    const popColor =
      isUppercut || weaponId === "terlik" || zone === "head"
        ? "#DC2626"
        : weaponId === "zap"
        ? "#0284C7"
        : weaponId === "pie"
        ? "#DB2777"
        : "#D97706";
    spawnPopup(`${word} -${dmg}`, hitInfo.hitX, hitInfo.hitY - 14, popColor, isUppercut || zone === "head" ? 1.2 : 1);

    if (!state.infiniteHp && state.hp <= 0) {
      triggerKnockout();
      return;
    }

    if (!state.infiniteHp && state.hp < MAX_HP * 0.32 && Math.random() < 0.4) {
      setSpeech("dizzy", 2.7);
    } else if (isUppercut) {
      setSpeech("uppercut", 2.6);
    } else if (weaponId === "oklava") {
      setSpeech("oklava", 2.6);
    } else if (weaponId === "zap") {
      setSpeech("zap", 2.6);
    } else if (weaponId === "terlik") {
      setSpeech("terlik", 2.6);
    } else if (weaponId === "pie") {
      setSpeech("pie", 2.6);
    } else if (zone === "belly") {
      setSpeech("belly", 2.6);
    } else if (zone === "head") {
      setSpeech("head", 2.6);
    }

    syncHud();
  }

  // Sandbox Props Spawner & Explosion
  function spawnProp(kind) {
    if (state.props.length >= MAX_PROPS) {
      state.props.shift();
    }
    const s = state.scale;
    const m = getBurakMetrics();
    const id = nextPropId++;

    if (kind === "karpuz") {
      const fromLeft = Math.random() < 0.5;
      state.props.push({
        id,
        kind: "karpuz",
        x: fromLeft ? 48 : state.width - 48,
        y: 64,
        vx: (fromLeft ? 1 : -1) * (190 + Math.random() * 140),
        vy: -110,
        radius: 23 * s,
        rot: 0,
        vrot: (fromLeft ? 1 : -1) * 5,
        mass: 2.2,
        restitution: 0.52,
        hitCooldown: 0,
      });
    } else if (kind === "bomba") {
      const fromLeft = Math.random() < 0.5;
      state.props.push({
        id,
        kind: "bomba",
        x: fromLeft ? 64 : state.width - 64,
        y: 72,
        vx: (fromLeft ? 1 : -1) * (150 + Math.random() * 120),
        vy: -80,
        radius: 21 * s,
        rot: 0,
        vrot: (fromLeft ? 1 : -1) * 4,
        mass: 2.0,
        restitution: 0.65,
        fuse: 2.6,
        maxFuse: 2.6,
        beepBucket: 5,
        hitCooldown: 0,
      });
    } else if (kind === "dambil") {
      sfx.anvilWhistle();
      state.props.push({
        id,
        kind: "dambil",
        x: Math.max(55, Math.min(state.width - 55, m.cx + (Math.random() - 0.5) * 40)),
        y: -25,
        vx: 0,
        vy: 140,
        radius: 26 * s,
        rot: 0,
        vrot: 0,
        mass: 5.5,
        restitution: 0.2,
        hitCooldown: 0,
        crushedOnce: false,
      });
    } else if (kind === "pilates") {
      const fromLeft = Math.random() < 0.5;
      state.props.push({
        id,
        kind: "pilates",
        x: fromLeft ? 56 : state.width - 56,
        y: 76,
        vx: (fromLeft ? 1 : -1) * (280 + Math.random() * 150),
        vy: -130,
        radius: 33 * s,
        rot: 0,
        vrot: (fromLeft ? 1 : -1) * 6,
        mass: 1.5,
        restitution: 0.92,
        hitCooldown: 0,
      });
    }
  }

  function detonateBomb(bomb) {
    sfx.bombBoom();
    state.hitstopTimer = 0.055;
    state.shakeTimer = 0.36;
    state.shakeIntensity = 12;
    state.ropeShake = 1.0;

    spawnParticles("explosion", bomb.x, bomb.y);
    spawnShockwave(bomb.x, bomb.y, 145, "#F97316", 12);
    spawnPopup("BOOM!", bomb.x, bomb.y - 26, "#DC2626", 1.4);

    // Blast Burak
    const m = getBurakMetrics();
    const dx = m.cx - bomb.x;
    const dy = m.torsoCenterY - bomb.y;
    const dist = Math.max(30, Math.hypot(dx, dy));
    if (dist < 280) {
      const power = (1 - dist / 280) * 950 + 250;
      const nx = dx / dist;
      const ny = (dy - 40) / dist;
      state.bodyVx += nx * power;
      state.bodyVy += ny * power - 240;
      state.bodyAngularVel += nx * 6;
      state.headVel += nx * 16;
      state.hairVx -= nx * 380;
      state.hairVy -= 260;
      state.hitTimer = 0.4;
      state.sootAlpha = Math.min(1, state.sootAlpha + 0.9);
      const dmg = Math.round(45 + (1 - dist / 280) * 55);
      recordDamage(dmg, "BOMBA PATLADI");
      spawnPopup(`-${dmg}`, m.cx, m.headCenterY - 12, "#EA580C", 1.15);
      setSpeech("bomba", 2.8);
      if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
      syncHud();
    }

    // Blast nearby props
    state.props.forEach((other) => {
      if (other.id === bomb.id) return;
      const ox = other.x - bomb.x;
      const oy = other.y - bomb.y;
      const od = Math.max(25, Math.hypot(ox, oy));
      if (od < 250) {
        const force = (1 - od / 250) * 850 + 200;
        other.vx += (ox / od) * force;
        other.vy += (oy / od) * force - 220;
        other.vrot += (Math.random() - 0.5) * 14;
      }
    });
  }

  function shatterWatermelon(melon) {
    sfx.karpuzSplat();
    spawnParticles("karpuz", melon.x, melon.y, melon.vx);
    spawnShockwave(melon.x, melon.y, 62, "#EF4444", 8);
    spawnPopup("KARPUZ ŞLAK!", melon.x, melon.y - 18, "#16A34A", 1.1);
  }

  function launchUltimate() {
    if (state.ulti < 100 || state.ultiActive) return;
    if (state.isKO) startNewRound(true);

    state.ulti = 0;
    state.ultiActive = true;
    state.ultiShotsRemaining = 12;
    state.ultiShotTimer = 0.02;
    sfx.ultiLaunch();
    setSpeech("terlik", 3.0);
    spawnPopup("TERLİK FIRTINASI!", state.width * 0.5, 72, "#DC2626", 1.35);
    syncHud();
  }

  function feedDurum() {
    if (state.isKO) startNewRound(false);
    const m = getBurakMetrics();
    state.projectiles.push({
      type: "durum",
      x: 40,
      y: state.height * 0.65,
      targetX: m.cx,
      targetY: m.headCenterY + 26 * m.s,
      progress: 0,
      duration: 0.34,
      onComplete: () => {
        state.hp = MAX_HP;
        state.decals = [];
        state.bumpGrowth = 0;
        state.cheekBruiseLeft = 0;
        state.cheekBruiseRight = 0;
        state.sootAlpha = 0;
        state.frizzTimer = 0;
        state.crushTimer = 0;
        state.bellyFeedBonus = Math.min(0.14, state.bellyFeedBonus + 0.06);
        state.squashX = 1.16;
        state.squashY = 0.88;
        state.bellyVy += 150;
        sfx.durumHeal();
        const cur = getBurakMetrics();
        spawnParticles("heal", cur.cx, cur.torsoCenterY);
        spawnPopup("+1000 DÜRÜM GÜCÜ!", cur.cx, cur.headCenterY - 18, "#15803D", 1.15);
        setSpeech("durum", 3.4);
        syncHud();
      },
    });
  }

  // Pointer & Swipe Input
  function getCanvasCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
    };
  }

  canvas.addEventListener("pointerenter", () => {
    state.pointerInCanvas = true;
  });

  canvas.addEventListener("pointerleave", () => {
    state.pointerInCanvas = false;
  });

  canvas.addEventListener("pointerdown", (ev) => {
    sfx.ensureContext();
    const pos = getCanvasCoords(ev);
    state.pointerDown = true;
    state.pointerInCanvas = true;
    state.pointerId = ev.pointerId;
    state.pointerX = pos.x;
    state.pointerY = pos.y;
    state.swipeSamples = [{ x: pos.x, y: pos.y, t: performance.now() }];

    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch (_) {}
    }

    const propHit = findPropAt(pos.x, pos.y);
    const burakHit = detectHitZone(pos.x, pos.y);

    if (state.activeWeapon === "grab") {
      if (propHit) {
        state.grabTarget = { kind: "prop", id: propHit.id };
        canvas.classList.add("grabbing");
      } else if (burakHit && !state.isKO) {
        state.grabTarget = { kind: "burak" };
        canvas.classList.add("grabbing");
        setSpeech("grab", 2.4);
      }
      return;
    }

    // Smack a sandbox prop with active weapon!
    if (propHit) {
      const dir = pos.x < propHit.x ? -1 : 1;
      propHit.vx += dir * 420;
      propHit.vy -= 260;
      propHit.vrot += dir * 10;
      sfx.playWeapon(state.activeWeapon);
      spawnParticles("hit", pos.x, pos.y, dir * 180);
      spawnSlashArc(pos.x, pos.y, dir > 0 ? 0 : Math.PI, "#EA580C", 9, 44);
      state.lastSwipeHitAt = performance.now();
      return;
    }

    if (burakHit && !state.isKO) {
      applyDamageHit(state.activeWeapon, burakHit, 0, 0, false);
      state.lastSwipeHitAt = performance.now();
    } else if (!state.isKO) {
      sfx.playNoise(0.06, 900, "highpass", 0.08);
    }
  });

  canvas.addEventListener("pointermove", (ev) => {
    const pos = getCanvasCoords(ev);
    const dx = pos.x - state.pointerX;
    const dy = pos.y - state.pointerY;
    state.pointerX = pos.x;
    state.pointerY = pos.y;
    state.pointerInCanvas = true;

    if (!state.pointerDown || ev.pointerId !== state.pointerId) return;

    const now = performance.now();
    state.swipeSamples.push({ x: pos.x, y: pos.y, t: now });
    while (state.swipeSamples.length > 6) state.swipeSamples.shift();

    if (state.activeWeapon === "grab" && state.grabTarget) {
      if (state.grabTarget.kind === "prop") {
        const prop = state.props.find((p) => p.id === state.grabTarget.id);
        if (prop) {
          prop.vx = (pos.x - prop.x) * 18;
          prop.vy = (pos.y - prop.y) * 18;
          prop.x = pos.x;
          prop.y = pos.y;
        }
      } else if (state.grabTarget.kind === "burak" && !state.isKO) {
        const targetBodyX = pos.x - state.anchorX;
        const targetBodyY = Math.min(18, pos.y - (state.floorY - 120 * state.scale));
        state.bodyVx = (targetBodyX - state.bodyX) * 14;
        state.bodyVy = (targetBodyY - state.bodyY) * 14;
        state.bodyX = Math.max(-state.width * 0.43, Math.min(state.width * 0.43, targetBodyX));
        state.bodyY = Math.max(-state.height * 0.56, Math.min(18, targetBodyY));
        state.bodyAngle = Math.max(-0.58, Math.min(0.58, dx * 0.015));
      }
      return;
    }

    const speed = Math.hypot(dx, dy);
    if (speed > 7 && now - state.lastSwipeHitAt >= SWIPE_COOLDOWN_MS && !state.isKO) {
      const propHit = findPropAt(pos.x, pos.y);
      if (propHit) {
        propHit.vx += dx * 28;
        propHit.vy += dy * 28 - 90;
        sfx.playWeapon(state.activeWeapon);
        spawnSlashArc(pos.x, pos.y, Math.atan2(dy, dx), "#EA580C", 8, 42);
        state.lastSwipeHitAt = now;
        return;
      }

      const hit = detectHitZone(pos.x, pos.y);
      if (hit) {
        applyDamageHit(state.activeWeapon, hit, dx, dy, false);
        state.lastSwipeHitAt = now;
      }
    }
  });

  function endPointer(ev) {
    if (!state.pointerDown || ev.pointerId !== state.pointerId) return;
    if (state.grabTarget) {
      const samples = state.swipeSamples;
      let vx = 0;
      let vy = 0;
      if (samples.length >= 2) {
        const first = samples[0];
        const last = samples[samples.length - 1];
        const dt = Math.max(0.016, (last.t - first.t) / 1000);
        vx = Math.max(-1450, Math.min(1450, (last.x - first.x) / dt));
        vy = Math.max(-1250, Math.min(1250, (last.y - first.y) / dt));
      }

      if (state.grabTarget.kind === "prop") {
        const prop = state.props.find((p) => p.id === state.grabTarget.id);
        if (prop) {
          prop.vx = vx * 0.9;
          prop.vy = vy * 0.9;
          prop.vrot = (vx / 140);
        }
      } else if (state.grabTarget.kind === "burak") {
        state.bodyVx = vx * 0.9;
        state.bodyVy = vy * 0.9;
        state.bodyAngularVel = (vx / 620) * 4;
      }

      state.grabTarget = null;
      canvas.classList.remove("grabbing");
    }
    state.pointerDown = false;
    state.pointerId = null;
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  // Button Events
  weaponButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.ensureContext();
      selectWeapon(btn.dataset.weapon);
    });
  });

  propButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.ensureContext();
      spawnProp(btn.dataset.prop);
    });
  });

  ultiBtnEl.addEventListener("click", () => {
    sfx.ensureContext();
    launchUltimate();
  });

  durumBtnEl.addEventListener("click", () => {
    sfx.ensureContext();
    feedDurum();
  });

  resetBtnEl.addEventListener("click", () => {
    sfx.ensureContext();
    startNewRound(true);
  });

  soundBtnEl.addEventListener("click", () => {
    sfx.muted = !sfx.muted;
    soundLabelEl.textContent = sfx.muted ? "Sessiz" : "Ses Açık";
    soundBtnEl.setAttribute("aria-pressed", String(!sfx.muted));
    soundBtnEl.classList.toggle("toggled", sfx.muted);
    if (!sfx.muted) sfx.ensureContext();
  });

  modeBtnEl.addEventListener("click", () => {
    state.infiniteHp = !state.infiniteHp;
    if (state.infiniteHp && state.isKO) startNewRound(false);
    syncHud();
  });

  gravityBtnEl.addEventListener("click", () => {
    state.gravityIdx = (state.gravityIdx + 1) % GRAVITY_MODES.length;
    syncHud();
  });

  slowmoBtnEl.addEventListener("click", () => {
    state.slowMo = !state.slowMo;
    syncHud();
  });

  clearPropsBtnEl.addEventListener("click", () => {
    state.props = [];
    state.decals = [];
    state.sootAlpha = 0;
    state.crushTimer = 0;
    state.frizzTimer = 0;
    state.shockTimer = 0;
    state.bodyX = 0;
    state.bodyY = 0;
    state.bodyVx = 0;
    state.bodyVy = 0;
    state.bodyAngle = 0;
    state.bodyAngularVel = 0;
  });

  if (downloadBtnEl) {
    downloadBtnEl.addEventListener("click", () => {
      const clone = document.documentElement.cloneNode(true);
      clone.className = "";
      const dlBtn = clone.querySelector("#btn-download");
      if (dlBtn) dlBtn.remove();

      const cRound = clone.querySelector("#round-badge");
      if (cRound) cRound.textContent = "Raund 1";
      const cKo = clone.querySelector("#ko-count");
      if (cKo) cKo.textContent = "0";
      const cHpText = clone.querySelector("#hp-text");
      if (cHpText) cHpText.textContent = "1000 / 1000 HP";
      const cHpFill = clone.querySelector("#hp-bar-fill");
      if (cHpFill) cHpFill.style.width = "100%";
      const cHpTrail = clone.querySelector("#hp-bar-trail");
      if (cHpTrail) cHpTrail.style.width = "100%";
      const cHpTrack = clone.querySelector("#hp-bar-track");
      if (cHpTrack) cHpTrack.setAttribute("aria-valuenow", "1000");
      const cUltiFill = clone.querySelector("#ulti-meter-fill");
      if (cUltiFill) cUltiFill.style.width = "0%";
      const cUltiPct = clone.querySelector("#ulti-percent");
      if (cUltiPct) cUltiPct.textContent = "%0";
      const cUltiBtn = clone.querySelector("#btn-ulti");
      if (cUltiBtn) {
        cUltiBtn.disabled = true;
        cUltiBtn.classList.remove("ready");
      }
      const cSoundLbl = clone.querySelector("#sound-label");
      if (cSoundLbl) cSoundLbl.textContent = "Ses Açık";
      const cSound = clone.querySelector("#btn-sound");
      if (cSound) {
        cSound.setAttribute("aria-pressed", "true");
        cSound.classList.remove("toggled");
      }
      const cMode = clone.querySelector("#btn-mode");
      if (cMode) {
        cMode.textContent = "Kum Torbası: Kapalı";
        cMode.setAttribute("aria-pressed", "false");
        cMode.classList.remove("toggled");
      }
      const cGrav = clone.querySelector("#btn-gravity");
      if (cGrav) {
        cGrav.textContent = "Yerçekimi: 1G";
        cGrav.classList.remove("toggled");
      }
      const cSlow = clone.querySelector("#btn-slowmo");
      if (cSlow) {
        cSlow.textContent = "Ağır Çekim";
        cSlow.setAttribute("aria-pressed", "false");
        cSlow.classList.remove("toggled");
      }

      clone.querySelectorAll(".weapon-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.id === "weapon-glove");
      });

      const cCanvas = clone.querySelector("#game-canvas");
      if (cCanvas) {
        cCanvas.removeAttribute("width");
        cCanvas.removeAttribute("height");
        cCanvas.className = "";
      }

      const htmlContent = "<!DOCTYPE html>\n" + clone.outerHTML;
      const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "burak-dovme-simulatoru.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
  }

  window.addEventListener("keydown", (ev) => {
    const k = ev.key.toLowerCase();
    if (k >= "1" && k <= "6") {
      const order = ["glove", "terlik", "oklava", "zap", "pie", "grab"];
      selectWeapon(order[Number(k) - 1]);
    } else if (k === "q") {
      sfx.ensureContext();
      spawnProp("karpuz");
    } else if (k === "w") {
      sfx.ensureContext();
      spawnProp("bomba");
    } else if (k === "e") {
      sfx.ensureContext();
      spawnProp("dambil");
    } else if (k === "r") {
      sfx.ensureContext();
      spawnProp("pilates");
    } else if (ev.code === "Space") {
      if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
      ev.preventDefault();
      launchUltimate();
    }
  });

  // Physics Step
  function stepSpring(pos, vel, target, stiffness, damping, dt) {
    const force = (target - pos) * stiffness;
    const nextVel = (vel + force * dt) * Math.exp(-damping * dt);
    const nextPos = pos + nextVel * dt;
    return [nextPos, nextVel];
  }

  function update(rawDt) {
    // Hitstop freeze frames!
    if (state.hitstopTimer > 0) {
      state.hitstopTimer = Math.max(0, state.hitstopTimer - rawDt);
      if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - rawDt);
      return;
    }

    const dt = rawDt * (state.slowMo ? 0.35 : 1.0);
    const gravMult = GRAVITY_MODES[state.gravityIdx].mult;
    const gAccel = 1120 * gravMult;

    // DPS tracker (rolling 1.5s window)
    const nowMs = performance.now();
    state.recentDmgEvents = state.recentDmgEvents.filter((e) => nowMs - e.t <= 1500);
    const sumRecent = state.recentDmgEvents.reduce((acc, e) => acc + e.dmg, 0);
    state.dps = Math.round(sumRecent / 1.5);

    if (state.hitTimer > 0) state.hitTimer = Math.max(0, state.hitTimer - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - rawDt);
    if (state.shockTimer > 0) state.shockTimer = Math.max(0, state.shockTimer - dt);
    if (state.frizzTimer > 0) state.frizzTimer = Math.max(0, state.frizzTimer - dt);
    if (state.crushTimer > 0) state.crushTimer = Math.max(0, state.crushTimer - dt);
    if (state.sootAlpha > 0) state.sootAlpha = Math.max(0, state.sootAlpha - dt * 0.035);
    if (state.ropeShake > 0) state.ropeShake = Math.max(0, state.ropeShake - dt * 2.4);
    if (state.ropeBendLeft > 0) state.ropeBendLeft = Math.max(0, state.ropeBendLeft - dt * 4.5);
    if (state.ropeBendRight > 0) state.ropeBendRight = Math.max(0, state.ropeBendRight - dt * 4.5);
    if (state.bellyFeedBonus > 0) state.bellyFeedBonus = Math.max(0, state.bellyFeedBonus - dt * 0.008);
    if (state.comboPunch > 0) state.comboPunch = Math.max(0, state.comboPunch - rawDt * 4.5);

    if (state.combo > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.lastHitZoneLabel = "";
      }
    }

    if (state.speechTimer > 0) {
      state.speechTimer -= dt;
    } else {
      state.idleLineTimer -= dt;
      if (state.idleLineTimer <= 0 && !state.isKO) {
        setSpeech(state.hp < MAX_HP * 0.35 && !state.infiniteHp ? "dizzy" : "idle", 3.6);
        state.idleLineTimer = 5.5 + Math.random() * 3.5;
      }
    }

    state.blinkTimer -= rawDt;
    if (state.blinkTimer <= 0) {
      state.isBlinking = !state.isBlinking;
      state.blinkTimer = state.isBlinking ? 0.12 : 2.2 + Math.random() * 2.5;
    }

    // Ultimate barrage
    if (state.ultiActive) {
      state.ultiShotTimer -= dt;
      if (state.ultiShotTimer <= 0 && state.ultiShotsRemaining > 0) {
        state.ultiShotsRemaining -= 1;
        state.ultiShotTimer = 0.1;

        const m = getBurakMetrics();
        const fromLeft = state.ultiShotsRemaining % 2 === 0;
        const startX = fromLeft ? -30 : state.width + 30;
        const startY = 45 + Math.random() * (state.height * 0.6);
        const targetX = m.cx + (Math.random() - 0.5) * 70 * m.s;
        const targetY =
          Math.random() < 0.5
            ? m.headCenterY + (Math.random() - 0.5) * 35 * m.s
            : m.torsoCenterY + (Math.random() - 0.5) * 45 * m.s;

        state.projectiles.push({
          type: "ultiTerlik",
          x: startX,
          y: startY,
          targetX,
          targetY,
          progress: 0,
          duration: 0.15,
          dir: fromLeft ? 1 : -1,
          onComplete: () => {
            if (!state.isKO) {
              const zone = targetY < m.headCenterY + 35 * m.s ? "head" : "belly";
              applyDamageHit(
                "terlik",
                {
                  zone,
                  hitX: targetX,
                  hitY: targetY,
                  relX: targetX - m.cx,
                  relY: targetY - m.torsoCenterY,
                },
                fromLeft ? 22 : -22,
                0,
                true
              );
            }
          },
        });

        if (state.ultiShotsRemaining === 0) {
          state.ultiActive = false;
          syncHud();
        }
      }
    }

    if (state.isKO) {
      state.koTimer -= dt;
      if (state.koTimer <= 0) startNewRound(true);
    }

    // Burak 2D Arena Physics
    const isGrabbingBurak = state.grabTarget && state.grabTarget.kind === "burak";
    if (!isGrabbingBurak) {
      if (state.isKO) {
        state.bodyX += state.bodyVx * dt;
        state.bodyVx *= Math.exp(-4.5 * dt);
        [state.bodyY, state.bodyVy] = stepSpring(state.bodyY, state.bodyVy, 24 * state.scale, 90, 9, dt);
        [state.bodyAngle, state.bodyAngularVel] = stepSpring(
          state.bodyAngle,
          state.bodyAngularVel,
          -1.36,
          68,
          7.2,
          dt
        );
      } else {
        const wallLimit = Math.max(115, state.width * 0.41);
        const topLimit = -(state.floorY - 220 * state.scale);

        state.bodyX += state.bodyVx * dt;
        state.bodyY += state.bodyVy * dt;

        // Gravity or zero-G floating
        if (gravMult > 0) {
          if (state.bodyY < 0) {
            state.bodyVy += gAccel * dt;
          } else {
            state.bodyVy += -state.bodyY * 80 * dt;
          }
          // Gentle horizontal centering when standing near floor
          if (Math.abs(state.bodyY) < 18) {
            state.bodyVx += -state.bodyX * 14 * dt;
          }
          state.bodyVx *= Math.exp(-2.8 * dt);
          state.bodyVy *= Math.exp(-2.2 * dt);
        } else {
          // 0G Space float
          state.bodyVx *= Math.exp(-0.45 * dt);
          state.bodyVy *= Math.exp(-0.45 * dt);
        }

        // Elastic ring ropes rebound
        if (state.bodyX < -wallLimit) {
          const spd = Math.abs(state.bodyVx);
          state.bodyX = -wallLimit;
          state.bodyVx = Math.max(200, spd * 0.78);
          state.ropeBendLeft = Math.min(1.4, 0.35 + spd / 650);
          state.ropeShake = 0.85;
          if (spd > 240) {
            sfx.ropeSlingshot();
            state.squashX = 0.82;
            state.squashY = 1.2;
            const m = getBurakMetrics();
            const slamDmg = Math.min(78, Math.max(18, Math.round(spd * 0.068)));
            recordDamage(slamDmg, "İP ÇARPMASI");
            spawnParticles("hit", m.cx - 40, m.torsoCenterY);
            spawnPopup(`İP SAPANI! -${slamDmg}`, m.cx, m.headCenterY, "#DC2626", 1.12);
            if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
            syncHud();
          }
        } else if (state.bodyX > wallLimit) {
          const spd = Math.abs(state.bodyVx);
          state.bodyX = wallLimit;
          state.bodyVx = -Math.max(200, spd * 0.78);
          state.ropeBendRight = Math.min(1.4, 0.35 + spd / 650);
          state.ropeShake = 0.85;
          if (spd > 240) {
            sfx.ropeSlingshot();
            state.squashX = 0.82;
            state.squashY = 1.2;
            const m = getBurakMetrics();
            const slamDmg = Math.min(78, Math.max(18, Math.round(spd * 0.068)));
            recordDamage(slamDmg, "İP ÇARPMASI");
            spawnParticles("hit", m.cx + 40, m.torsoCenterY);
            spawnPopup(`İP SAPANI! -${slamDmg}`, m.cx, m.headCenterY, "#DC2626", 1.12);
            if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
            syncHud();
          }
        }

        // Ceiling bonk
        if (state.bodyY < topLimit) {
          state.bodyY = topLimit;
          const spd = Math.abs(state.bodyVy);
          state.bodyVy = Math.max(140, spd * 0.55);
          if (spd > 220) {
            sfx.wallSlam();
            state.squashX = 1.22;
            state.squashY = 0.78;
            spawnParticles("dust", state.anchorX + state.bodyX, 16);
            spawnPopup("TAVAN GÜM!", state.anchorX + state.bodyX, 42, "#EA580C", 1.05);
          }
        }

        // Floor mat landing & bounce
        if (state.bodyY > 12) {
          const spd = state.bodyVy;
          state.bodyY = 12;
          if (spd > 240) {
            state.bodyVy = -spd * 0.42;
            state.squashX = 1.24;
            state.squashY = 0.78;
            spawnParticles("dust", state.anchorX + state.bodyX, state.floorY);
            if (spd > 440) {
              sfx.wallSlam();
              const floorDmg = Math.min(68, Math.max(16, Math.round(spd * 0.06)));
              recordDamage(floorDmg, "MİNDER ÇARPMASI");
              spawnPopup(`MİNDER GÜM! -${floorDmg}`, state.anchorX + state.bodyX, state.floorY - 90, "#EA580C", 1.08);
              if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
              syncHud();
            }
          } else {
            state.bodyVy = 0;
          }
        }

        const tiltTarget = Math.max(-0.38, Math.min(0.38, state.bodyVx * 0.00065));
        [state.bodyAngle, state.bodyAngularVel] = stepSpring(
          state.bodyAngle,
          state.bodyAngularVel,
          tiltTarget,
          115,
          8.5,
          dt
        );
      }
    }

    // Recover squash & stretch smoothly back to 1
    state.squashX += (1 - state.squashX) * Math.min(1, dt * 12);
    state.squashY += (1 - state.squashY) * Math.min(1, dt * 12);

    // Head, Hair, Belly & Arm springs
    [state.headAngle, state.headVel] = stepSpring(state.headAngle, state.headVel, 0, 175, 10.5, dt);
    [state.hairLagX, state.hairVx] = stepSpring(state.hairLagX, state.hairVx, -state.headAngle * 16, 145, 9.2, dt);
    [state.hairLagY, state.hairVy] = stepSpring(state.hairLagY, state.hairVy, Math.abs(state.headAngle) * 7, 145, 9.2, dt);

    [state.bellyX, state.bellyVx] = stepSpring(state.bellyX, state.bellyVx, 0, 130, 5.8, dt);
    [state.bellyY, state.bellyVy] = stepSpring(state.bellyY, state.bellyVy, 0, 140, 6.2, dt);

    const guardPose = !state.infiniteHp && state.hp < MAX_HP * 0.42 && !state.isKO ? 0.56 : 0.18;
    [state.leftArmAngle, state.leftArmVel] = stepSpring(state.leftArmAngle, state.leftArmVel, guardPose, 110, 8.2, dt);
    [state.rightArmAngle, state.rightArmVel] = stepSpring(state.rightArmAngle, state.rightArmVel, -guardPose, 110, 8.2, dt);

    // Update Sandbox Props Physics & Collisions
    const burakM = getBurakMetrics();
    const burakColX = burakM.cx;
    const burakColY = burakM.torsoCenterY - 12 * burakM.s;
    const burakColR = 72 * burakM.s;

    for (let i = state.props.length - 1; i >= 0; i--) {
      const p = state.props[i];
      if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);

      if (p.kind === "bomba") {
        p.fuse -= dt;
        const bucket = Math.ceil(p.fuse * 3);
        if (bucket !== p.beepBucket && p.fuse > 0 && p.fuse < 1.2) {
          p.beepBucket = bucket;
          sfx.bombBeep();
        }
        if (p.fuse <= 0) {
          state.props.splice(i, 1);
          detonateBomb(p);
          continue;
        }
      }

      const isGrabbed = state.grabTarget && state.grabTarget.kind === "prop" && state.grabTarget.id === p.id;
      if (!isGrabbed) {
        p.vy += gAccel * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        const airDrag = gravMult === 0 ? 0.25 : 0.65;
        p.vx *= Math.exp(-airDrag * dt);
        p.vrot *= Math.exp(-0.9 * dt);

        // Floor collision
        if (p.y + p.radius > state.floorY + 6) {
          const impactVy = Math.abs(p.vy);
          p.y = state.floorY + 6 - p.radius;
          if (p.kind === "karpuz" && impactVy > 520) {
            state.props.splice(i, 1);
            shatterWatermelon(p);
            continue;
          }
          p.vy = -impactVy * p.restitution;
          p.vx *= 0.88;
          p.vrot = p.vx / Math.max(10, p.radius);
          if (impactVy > 150 && p.kind === "pilates") sfx.pilatesBounce();
          if (impactVy > 180 && p.kind === "dambil") {
            sfx.anvilClang();
            spawnParticles("dust", p.x, state.floorY);
          }
        }

        // Ceiling
        if (p.y - p.radius < 8) {
          p.y = 8 + p.radius;
          p.vy = Math.abs(p.vy) * p.restitution;
        }

        // Left & Right Ring Ropes
        const minX = 24 + p.radius;
        const maxX = state.width - 24 - p.radius;
        if (p.x < minX) {
          p.x = minX;
          p.vx = Math.abs(p.vx) * p.restitution;
          if (Math.abs(p.vx) > 180) state.ropeBendLeft = Math.max(state.ropeBendLeft, 0.45);
          if (p.kind === "pilates") sfx.pilatesBounce();
        } else if (p.x > maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx) * p.restitution;
          if (Math.abs(p.vx) > 180) state.ropeBendRight = Math.max(state.ropeBendRight, 0.45);
          if (p.kind === "pilates") sfx.pilatesBounce();
        }
      }

      // Collision with Burak!
      if (!state.isKO && p.hitCooldown <= 0) {
        const dx = p.x - burakColX;
        const dy = p.y - burakColY;
        const dist = Math.hypot(dx, dy);
        const minD = p.radius + burakColR;
        if (dist < minD) {
          const nx = dist > 0.01 ? dx / dist : 0;
          const ny = dist > 0.01 ? dy / dist : -1;
          const relVx = p.vx - state.bodyVx;
          const relVy = p.vy - state.bodyVy;
          const impactSpeed = Math.hypot(relVx, relVy);

          // Separate
          p.x = burakColX + nx * (minD + 2);
          p.y = burakColY + ny * (minD + 2);

          if (p.kind === "karpuz" && impactSpeed > 185) {
            state.props.splice(i, 1);
            shatterWatermelon(p);
            const dmg = 46;
            recordDamage(dmg, "KARPUZ ÇARPTI");
            state.bodyVx += -nx * 360;
            state.bodyVy += -ny * 200 - 110;
            state.bellyVx += -nx * 440;
            state.hitstopTimer = 0.045;
            state.shakeTimer = 0.16;
            state.shakeIntensity = 6.5;
            state.hitTimer = 0.3;
            setSpeech("karpuz", 2.6);
            spawnPopup(`-${dmg}`, burakM.cx, burakM.headCenterY - 12, "#16A34A", 1.15);
            if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
            syncHud();
            continue;
          }

          if (p.kind === "dambil" && p.vy > 120 && ny < -0.15) {
            p.hitCooldown = 0.45;
            p.vy = -190;
            p.vx += (Math.random() - 0.5) * 160;
            sfx.anvilClang();
            state.crushTimer = 1.75;
            state.hitstopTimer = 0.055;
            state.shakeTimer = 0.28;
            state.shakeIntensity = 10;
            state.hitTimer = 0.35;
            const dmg = 68;
            recordDamage(dmg, "50 KG EZİLME");
            spawnParticles("crit", burakM.cx, burakM.headCenterY);
            spawnShockwave(burakM.cx, burakM.torsoCenterY, 85, "#52525B", 9);
            spawnPopup(`CLANG! -${dmg}`, burakM.cx, burakM.headCenterY - 16, "#DC2626", 1.25);
            setSpeech("dambil", 2.8);
            if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
            syncHud();
            continue;
          }

          if (impactSpeed > 155) {
            p.hitCooldown = 0.24;
            const bounce = p.kind === "pilates" ? 1.05 : 0.72;
            p.vx = nx * Math.max(220, impactSpeed * bounce);
            p.vy = ny * Math.max(180, impactSpeed * bounce) - 70;

            const push = p.kind === "pilates" ? 310 : 210;
            state.bodyVx += -nx * push;
            state.bellyVx += -nx * 360;
            state.hitTimer = 0.2;

            if (p.kind === "pilates") {
              sfx.pilatesBounce();
              const dmg = 22;
              recordDamage(dmg, "PİLATES ÇARPMASI");
              spawnPopup(`BOİNG! -${dmg}`, burakM.cx, burakM.torsoCenterY - 30, "#EA580C", 1.05);
              if (Math.random() < 0.45) setSpeech("pilates", 2.4);
              if (!state.infiniteHp && state.hp <= 0) triggerKnockout();
              syncHud();
            }
          }
        }
      }
    }

    // Decals drip
    for (let i = state.decals.length - 1; i >= 0; i--) {
      const d = state.decals[i];
      if (d.type === "cream") d.drip = Math.min(20, d.drip + dt * 5);
      else if (d.type === "terlik") {
        d.alpha -= dt * 0.06;
        if (d.alpha <= 0.05) state.decals.splice(i, 1);
      }
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.progress += dt / p.duration;
      if (p.progress >= 1) {
        if (typeof p.onComplete === "function") p.onComplete();
        state.projectiles.splice(i, 1);
      }
    }

    // Slash Arcs & Shockwaves
    for (let i = state.slashArcs.length - 1; i >= 0; i--) {
      state.slashArcs[i].life -= rawDt;
      if (state.slashArcs[i].life <= 0) state.slashArcs.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      state.shockwaves[i].life -= rawDt;
      if (state.shockwaves[i].life <= 0) state.shockwaves.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      if (pt.type === "dust") {
        pt.vx *= Math.exp(-3 * dt);
        pt.size += dt * 10;
      } else if (pt.type === "spark") {
        pt.vy += 260 * dt;
      } else {
        pt.vy += Math.max(120, gAccel * 0.6) * dt;
        if (pt.rot !== undefined) pt.rot += pt.vrot * dt;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }

    // Popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= rawDt;
      if (pop.life <= 0) {
        state.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * rawDt;
      pop.vy *= Math.exp(-3.6 * rawDt);
    }
  }

  // Drawing Helpers
  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawVectorStar(cx, cy, outerR, innerR, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawArenaBackdrop(nowSec) {
    const { width: w, height: h, palette, floorY } = state;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    bgGrad.addColorStop(0, palette.bgTop);
    bgGrad.addColorStop(1, palette.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Arena crowd silhouettes
    ctx.fillStyle = palette.crowdDot;
    const step = 34;
    for (let x = 18; x < w; x += step) {
      const bob = Math.sin(nowSec * 2 + x * 0.05) * 2;
      ctx.beginPath();
      ctx.arc(x, floorY - 122 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, floorY - 99 + bob, 16, 12, 0, Math.PI, 0);
      ctx.fill();
    }

    // Ring mat floor
    const matY = floorY - 44;
    const matGrad = ctx.createLinearGradient(0, matY, 0, h);
    matGrad.addColorStop(0, palette.matTop);
    matGrad.addColorStop(1, palette.matBottom);
    ctx.fillStyle = matGrad;
    ctx.fillRect(0, matY, w, h - matY);

    ctx.strokeStyle = "rgba(28, 22, 19, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, matY);
    ctx.lineTo(w, matY);
    ctx.stroke();

    // Corner posts
    const postW = 14;
    ctx.fillStyle = palette.postColor;
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 10, matY - 146, postW, 150, 4);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, w - 10 - postW, matY - 146, postW, 150, 4);
    ctx.fill();
    ctx.stroke();

    // Elastic ring ropes (bend asymmetrically when Burak hits left or right ropes)
    const ropeYs = [matY - 122, matY - 83, matY - 44];
    const bendOffset = (state.ropeBendRight - state.ropeBendLeft) * 26;
    ropeYs.forEach((ry, idx) => {
      const vib = Math.sin(nowSec * 42 + idx * 1.4) * state.ropeShake * 8;
      const midX = w * 0.5 + bendOffset;
      ctx.strokeStyle = palette.ropeColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(18, ry);
      ctx.quadraticCurveTo(midX, ry + vib + 4, w - 18, ry);
      ctx.stroke();

      ctx.strokeStyle = palette.ropeHighlight;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(18, ry - 1.5);
      ctx.quadraticCurveTo(midX, ry + vib + 2.5, w - 18, ry - 1.5);
      ctx.stroke();
    });
  }

  function drawCurlyHair(s, hx, hy, headR, nowSec) {
    const isFrizzy = state.frizzTimer > 0;
    const lx = state.hairLagX * s * 0.4;
    const ly = state.hairLagY * s * 0.36;
    const frizzScale = isFrizzy ? 1.24 : 1.0;

    const puffs = [
      [-43, -24, 19, 1.2],
      [-33, -43, 21, 1.3],
      [-15, -52, 24, 1.15],
      [5, -54, 24, 1.15],
      [25, -48, 22, 1.3],
      [40, -34, 20, 1.25],
      [46, -15, 17, 1.35],
      [-47, -6, 17, 1.35],
      [-26, -33, 20, 1.0],
      [-5, -40, 22, 1.0],
      [16, -38, 21, 1.0],
      [33, -23, 18, 1.05],
      [-37, -15, 17, 1.05],
      [-23, -24, 15, 0.9],
      [-8, -28, 16, 0.85],
      [9, -28, 16, 0.85],
      [24, -22, 15, 0.9],
      [-45, 4, 13, 1.2],
      [45, 4, 13, 1.2],
    ];

    // Outer silhouette
    ctx.fillStyle = "#15100E";
    puffs.forEach(([px, py, r, lagMult], i) => {
      const wobble = isFrizzy
        ? Math.sin(nowSec * 36 + i * 2) * 2.4 * s
        : Math.sin(nowSec * 3.5 + i) * 0.8 * s;
      ctx.beginPath();
      ctx.arc(
        hx + px * s * frizzScale + lx * lagMult,
        hy + py * s * frizzScale + ly * lagMult + wobble,
        r * s * (isFrizzy ? 1.12 : 1),
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // Mid curl depth
    ctx.fillStyle = "#261E1A";
    puffs.forEach(([px, py, r, lagMult], i) => {
      if (i % 2 === 0) return;
      ctx.beginPath();
      ctx.arc(
        hx + px * s * frizzScale + lx * lagMult,
        hy + (py - 2) * s * frizzScale + ly * lagMult,
        r * 0.72 * s,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // Crisp spiral highlights
    ctx.strokeStyle = isFrizzy ? "#78665D" : "#4D3F39";
    ctx.lineWidth = Math.max(1.8, 2.2 * s);
    ctx.lineCap = "round";
    puffs.slice(0, 15).forEach(([px, py, r, lagMult], idx) => {
      const cx = hx + px * s * frizzScale + lx * lagMult;
      const cy = hy + py * s * frizzScale + ly * lagMult;
      const startA = idx * 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.52 * s, startA, startA + Math.PI * 1.15);
      ctx.stroke();
    });

    // Forehead S-ringlets
    ctx.strokeStyle = "#15100E";
    ctx.lineWidth = Math.max(2.4, 3.2 * s);
    [-16, -2, 13].forEach((fx, idx) => {
      const rx = hx + fx * s + lx * 1.3;
      const ry = hy - 20 * s + ly * 1.3;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.bezierCurveTo(rx - 5 * s, ry + 6 * s, rx + 5 * s, ry + 10 * s, rx + (idx - 1) * 2 * s, ry + 14 * s);
      ctx.stroke();
    });

    // Static frizz lightning strands when shocked
    if (isFrizzy) {
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 1.8 * s;
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * 0.88 + (i / 5) * Math.PI * 0.76;
        const x1 = hx + Math.cos(ang) * 62 * s;
        const y1 = hy - 14 * s + Math.sin(ang) * 56 * s;
        const x2 = hx + Math.cos(ang) * 78 * s;
        const y2 = hy - 14 * s + Math.sin(ang) * 72 * s;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo((x1 + x2) * 0.5 + 4 * s, (y1 + y2) * 0.5 - 3 * s);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    // Swelling cartoon bump on head
    if (state.bumpGrowth > 0.15) {
      const bumpH = state.bumpGrowth * 15 * s;
      ctx.fillStyle = "#C96B4B";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.ellipse(hx + 12 * s, hy - headR - bumpH * 0.35, 13 * s, bumpH, 0.15, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawDecalsForZone(zone, originX, originY) {
    state.decals.forEach((d) => {
      if (d.zone !== zone) return;
      ctx.save();
      ctx.translate(originX + d.relX, originY + d.relY);
      ctx.rotate(d.rot);
      ctx.globalAlpha = d.alpha;

      if (d.type === "terlik") {
        ctx.fillStyle = "rgba(219, 39, 119, 0.58)";
        ctx.beginPath();
        ctx.ellipse(0, 0, d.size * 0.44, d.size * 0.88, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(131, 24, 67, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Sole tread stripes
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(-d.size * 0.28, k * 5);
          ctx.lineTo(d.size * 0.28, k * 5);
          ctx.stroke();
        }
      } else if (d.type === "cream") {
        ctx.fillStyle = "#FFFDF9";
        ctx.strokeStyle = "rgba(28, 22, 19, 0.25)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, d.size * 0.56, 0, Math.PI * 2);
        ctx.arc(-d.size * 0.4, d.size * 0.2, d.size * 0.34, 0, Math.PI * 2);
        ctx.arc(d.size * 0.42, -d.size * 0.18, d.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, d.drip + d.size * 0.4, d.size * 0.18, d.size * 0.26 + d.drip * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#E11D48";
        ctx.beginPath();
        ctx.arc(2, -3, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawXRaySkeleton(m, s, bx, by, hx, hy) {
    // Dark x-ray silhouette flash with comic bones + dürüm inside belly!
    ctx.fillStyle = "rgba(18, 22, 32, 0.9)";
    ctx.beginPath();
    ctx.ellipse(bx, by + 6 * s, m.torsoRx * 0.92, m.torsoRy * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy, m.headRadius * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#F8FAFC";
    ctx.fillStyle = "#F8FAFC";
    ctx.lineWidth = 3 * s;
    ctx.lineCap = "round";

    // Skull
    ctx.beginPath();
    ctx.arc(hx, hy - 4 * s, 26 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx - 9 * s, hy - 6 * s, 5 * s, 0, Math.PI * 2);
    ctx.arc(hx + 9 * s, hy - 6 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Spine & wide obese ribcage
    ctx.beginPath();
    ctx.moveTo(hx, hy + 22 * s);
    ctx.lineTo(bx, by + 56 * s);
    ctx.stroke();
    for (let r = -1; r <= 2; r++) {
      const ry = by - 14 * s + r * 14 * s;
      const rw = (38 + (2 - Math.abs(r)) * 10) * s;
      ctx.beginPath();
      ctx.ellipse(bx, ry, rw, 6 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Comical little dürüm inside his stomach!
    ctx.fillStyle = "#F59E0B";
    ctx.save();
    ctx.translate(bx + 12 * s, by + 34 * s);
    ctx.rotate(-0.35);
    drawRoundedRect(ctx, -14 * s, -5 * s, 28 * s, 10 * s, 4 * s);
    ctx.fill();
    ctx.restore();
  }

  function drawBurak(nowSec) {
    const m = getBurakMetrics();
    const s = m.s;

    // Contact shadow on ring mat
    const airRatio = Math.max(0.35, 1 - Math.abs(state.bodyY) / 220);
    ctx.fillStyle = "rgba(22, 16, 12, 0.25)";
    ctx.beginPath();
    ctx.ellipse(
      m.cx,
      state.floorY + 6 * s,
      88 * s * m.bellyScale * airRatio * m.crushX,
      15 * s * airRatio,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const pivotX = m.cx;
    const pivotY = m.footY - 96 * s * m.crushY;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(state.bodyAngle);
    ctx.translate(-pivotX, -pivotY);

    const breath = state.isKO ? 0 : Math.sin(nowSec * 3.2) * 2.4 * s;

    // === 1. LEGS, SWEATPANTS WAISTBAND & CHUNKY SNEAKERS ===
    const legH = 44 * s * m.crushY;
    const legY = m.footY - legH - 6 * s;
    [-34, 34].forEach((lx) => {
      const cxLeg = m.cx + lx * s * m.crushX;
      ctx.fillStyle = "#292E36";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 2.4 * s;
      drawRoundedRect(ctx, cxLeg - 21 * s, legY, 42 * s, legH, 12 * s);
      ctx.fill();
      ctx.stroke();

      // Chunky sneakers
      ctx.fillStyle = "#C93B2B";
      ctx.beginPath();
      ctx.ellipse(cxLeg, m.footY - 5 * s, 26 * s, 12 * s, 0, Math.PI, 0);
      ctx.lineTo(cxLeg + 26 * s, m.footY);
      ctx.lineTo(cxLeg - 26 * s, m.footY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FAF5EE";
      drawRoundedRect(ctx, cxLeg - 26 * s, m.footY - 4 * s, 52 * s, 5 * s, 2.5 * s);
      ctx.fill();
      ctx.stroke();
    });

    // === 2. ARTICULATED TAPERED ARMS ===
    function drawArticulatedArm(side) {
      const shoulderX = m.cx + side * (m.torsoRx * 0.82);
      const shoulderY = m.torsoCenterY - 36 * s * m.crushY + breath;
      const angle = side === -1 ? state.leftArmAngle : state.rightArmAngle;

      ctx.save();
      ctx.translate(shoulderX, shoulderY);
      ctx.rotate(angle);

      // T-shirt sleeve
      ctx.fillStyle = "#C87629";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.ellipse(side * 10 * s, 9 * s, 23 * s, 18 * s, side * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Continuous tapered chubby upper arm -> forearm path
      ctx.fillStyle = "#8C583A";
      ctx.beginPath();
      ctx.moveTo(side * 2 * s, 16 * s);
      ctx.quadraticCurveTo(side * 29 * s, 26 * s, side * 26 * s, 60 * s);
      ctx.lineTo(side * 6 * s, 62 * s);
      ctx.quadraticCurveTo(side * 3 * s, 32 * s, side * 2 * s, 16 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Arm highlight
      ctx.strokeStyle = "#AA704D";
      ctx.lineWidth = 3 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(side * 16 * s, 26 * s);
      ctx.lineTo(side * 18 * s, 52 * s);
      ctx.stroke();

      // Sculpted chubby fist + thumb
      ctx.fillStyle = "#855235";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.arc(side * 16 * s, 68 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(side * 6 * s, 65 * s, 6 * s, 8 * s, side * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    drawArticulatedArm(-1);

    // === 3. OBEZ OVERHANGING BELLY & STRETCHED T-SHIRT ===
    const bx = m.cx + state.bellyX * 0.35;
    const by = m.torsoCenterY + breath + state.bellyY * 0.25;
    const rx = m.torsoRx;
    const ry = m.torsoRy;

    // Sweatpants waistband tucked under belly overhang
    ctx.fillStyle = "#292E36";
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.ellipse(bx, by + 56 * s * m.crushY, rx * 0.78, 22 * s * m.crushY, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Exposed esmer belly overhang below tight T-shirt
    const bellyGrad = ctx.createRadialGradient(
      bx - 16 * s,
      by + 36 * s * m.crushY,
      8 * s,
      bx,
      by + 42 * s * m.crushY,
      rx * 0.92
    );
    bellyGrad.addColorStop(0, "#AA704D");
    bellyGrad.addColorStop(0.6, "#8C583A");
    bellyGrad.addColorStop(1, "#663C23");

    ctx.fillStyle = bellyGrad;
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.ellipse(bx, by + 26 * s * m.crushY, rx * 0.95, ry * 0.74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly button crease
    ctx.strokeStyle = "#4D2C18";
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.arc(bx, by + 62 * s * m.crushY, 4.5 * s, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Stretched mustard-amber T-shirt riding up
    const shirtGrad = ctx.createRadialGradient(
      bx - 18 * s,
      by - 20 * s * m.crushY,
      12 * s,
      bx,
      by,
      rx * 1.15
    );
    shirtGrad.addColorStop(0, "#E89E44");
    shirtGrad.addColorStop(0.65, "#C87629");
    shirtGrad.addColorStop(1, "#955117");

    ctx.fillStyle = shirtGrad;
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(m.cx - 56 * s * m.crushX, by - 70 * s * m.crushY);
    ctx.bezierCurveTo(
      bx - rx * 1.18,
      by - 26 * s * m.crushY,
      bx - rx * 1.08,
      by + 46 * s * m.crushY,
      bx - rx * 0.88,
      by + 48 * s * m.crushY
    );
    ctx.quadraticCurveTo(bx, by + 35 * s * m.crushY, bx + rx * 0.88, by + 48 * s * m.crushY);
    ctx.bezierCurveTo(
      bx + rx * 1.08,
      by + 46 * s * m.crushY,
      bx + rx * 1.18,
      by - 26 * s * m.crushY,
      m.cx + 56 * s * m.crushX,
      by - 70 * s * m.crushY
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shirt fabric tension fold lines & tiny kebab sauce stain
    ctx.strokeStyle = "rgba(74, 41, 14, 0.35)";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(bx - rx * 0.72, by + 18 * s * m.crushY);
    ctx.quadraticCurveTo(bx - rx * 0.35, by + 28 * s * m.crushY, bx - rx * 0.1, by + 25 * s * m.crushY);
    ctx.stroke();

    ctx.fillStyle = "rgba(185, 48, 32, 0.45)";
    ctx.beginPath();
    ctx.arc(bx + 36 * s, by + 22 * s * m.crushY, 3.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Stretched chest typography
    ctx.save();
    ctx.translate(bx, by - 10 * s * m.crushY);
    ctx.scale(1, m.crushY);
    ctx.fillStyle = "rgba(35, 20, 8, 0.84)";
    ctx.font = `900 ${Math.max(12, Math.round(13 * s))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PAZARTESİ", 0, -9 * s);
    ctx.font = `900 ${Math.max(12, Math.round(16 * s))}px system-ui, sans-serif`;
    ctx.fillText("DİYET", 0, 9 * s);
    ctx.restore();

    drawDecalsForZone("torso", bx, by);
    drawArticulatedArm(1);

    // === 4. HEAD, ESMER SCULPTED SHADING, STUBBLE & KIVIRCIK SAÇ ===
    const hx = m.cx;
    const hy = m.headCenterY + breath * 0.8;
    const headR = m.headRadius;

    ctx.save();
    ctx.translate(hx, hy + 26 * s);
    ctx.rotate(state.headAngle);
    ctx.translate(-hx, -(hy + 26 * s));

    // Double chin / thick neck
    ctx.fillStyle = "#6F4228";
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 2.3 * s;
    ctx.beginPath();
    ctx.ellipse(hx, hy + 43 * s, 38 * s, 19 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears with inner fold
    [-1, 1].forEach((side) => {
      const earX = hx + side * (headR - 2 * s);
      const earY = hy + 4 * s;
      ctx.fillStyle = "#824F32";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.ellipse(earX, earY, 10 * s, 14 * s, side * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#5B341E";
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.arc(earX - side * 2 * s, earY + 1 * s, 4.5 * s, 0, Math.PI);
      ctx.stroke();
    });

    // Chubby round head with rich esmer key-light gradient
    const skinGrad = ctx.createRadialGradient(
      hx - 15 * s,
      hy - 14 * s,
      8 * s,
      hx + 4 * s,
      hy + 8 * s,
      headR * 1.18
    );
    skinGrad.addColorStop(0, "#AA704D");
    skinGrad.addColorStop(0.55, "#8C583A");
    skinGrad.addColorStop(1, "#663C23");

    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.88, hy - 14 * s);
    ctx.bezierCurveTo(hx - headR * 0.92, hy - headR * 1.05, hx + headR * 0.92, hy - headR * 1.05, hx + headR * 0.88, hy - 14 * s);
    ctx.bezierCurveTo(hx + headR * 1.08, hy + 22 * s, hx + headR * 0.72, hy + headR * 1.02, hx, hy + headR * 1.02);
    ctx.bezierCurveTo(hx - headR * 0.72, hy + headR * 1.02, hx - headR * 1.08, hy + 22 * s, hx - headR * 0.88, hy - 14 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Textured dark beard stubble shadow along lower jaw
    ctx.fillStyle = "rgba(26, 16, 11, 0.22)";
    ctx.beginPath();
    ctx.ellipse(hx, hy + 28 * s, 39 * s, 20 * s, 0, 0.1, Math.PI - 0.1);
    ctx.fill();

    // Subtle stubble dots
    ctx.fillStyle = "rgba(24, 15, 10, 0.36)";
    for (let sx = -26; sx <= 26; sx += 6.5) {
      const sy = 26 + Math.abs(sx) * 0.16;
      ctx.beginPath();
      ctx.arc(hx + sx * s, hy + sy * s, 0.9 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Double-chin crease
    ctx.strokeStyle = "#4D2C18";
    ctx.lineWidth = 2 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(hx, hy + 36 * s, 23 * s, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Cheek bruises
    if (state.cheekBruiseLeft > 0.05) {
      ctx.fillStyle = `rgba(185, 55, 88, ${0.5 * state.cheekBruiseLeft})`;
      ctx.beginPath();
      ctx.ellipse(hx - 27 * s, hy + 11 * s, 13 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (state.cheekBruiseRight > 0.05) {
      ctx.fillStyle = `rgba(185, 55, 88, ${0.5 * state.cheekBruiseRight})`;
      ctx.beginPath();
      ctx.ellipse(hx + 27 * s, hy + 11 * s, 13 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soot face after bomb explosion
    if (state.sootAlpha > 0.04) {
      ctx.fillStyle = `rgba(28, 24, 22, ${0.68 * state.sootAlpha})`;
      ctx.beginPath();
      ctx.ellipse(hx, hy + 5 * s, 36 * s, 34 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Band-aid when damaged
    if (!state.infiniteHp && state.hp < MAX_HP * 0.7 && !state.isKO) {
      ctx.save();
      ctx.translate(hx + 26 * s, hy + 14 * s);
      ctx.rotate(-0.28);
      ctx.fillStyle = "#F4D6B8";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 1.4 * s;
      drawRoundedRect(ctx, -10 * s, -4.5 * s, 20 * s, 9 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    const isHit = state.hitTimer > 0;
    const isDizzy = !state.infiniteHp && state.hp > 0 && state.hp <= MAX_HP * 0.35;

    // Thick dark eyebrows
    ctx.strokeStyle = "#15100E";
    ctx.lineWidth = Math.max(3, 4.3 * s);
    ctx.lineCap = "round";
    [-1, 1].forEach((side) => {
      const ex = hx + side * 18 * s;
      const ey = hy - 14 * s;
      const tilt = isHit ? side * -4 * s : isDizzy ? side * 3 * s : side === -1 ? -2 * s : 0;
      ctx.beginPath();
      ctx.moveTo(ex - 10 * s, ey + tilt);
      ctx.quadraticCurveTo(ex, ey - 5 * s, ex + 10 * s, ey - tilt);
      ctx.stroke();
    });

    // Eyes
    [-1, 1].forEach((side) => {
      const ex = hx + side * 18 * s;
      const ey = hy - 3 * s;

      if (state.isKO) {
        ctx.strokeStyle = "#15100E";
        ctx.lineWidth = 2.6 * s;
        ctx.beginPath();
        ctx.moveTo(ex - 6 * s, ey - 6 * s);
        ctx.lineTo(ex + 6 * s, ey + 6 * s);
        ctx.moveTo(ex + 6 * s, ey - 6 * s);
        ctx.lineTo(ex - 6 * s, ey + 6 * s);
        ctx.stroke();
      } else if (isHit) {
        ctx.strokeStyle = "#15100E";
        ctx.lineWidth = 2.8 * s;
        ctx.beginPath();
        if (side === -1) {
          ctx.moveTo(ex - 6 * s, ey - 5 * s);
          ctx.lineTo(ex + 5 * s, ey);
          ctx.lineTo(ex - 6 * s, ey + 5 * s);
        } else {
          ctx.moveTo(ex + 6 * s, ey - 5 * s);
          ctx.lineTo(ex - 5 * s, ey);
          ctx.lineTo(ex + 6 * s, ey + 5 * s);
        }
        ctx.stroke();
      } else if (isDizzy) {
        ctx.fillStyle = "#FFFDF9";
        ctx.strokeStyle = "#15100E";
        ctx.lineWidth = 1.8 * s;
        ctx.beginPath();
        ctx.arc(ex, ey, 9.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        for (let a = 0; a < 11; a++) {
          const r = (a / 11) * 7.5 * s;
          const ang = a * 0.9 + nowSec * 10 * side;
          const px = ex + Math.cos(ang) * r;
          const py = ey + Math.sin(ang) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (state.isBlinking) {
        ctx.strokeStyle = "#15100E";
        ctx.lineWidth = 2.6 * s;
        ctx.beginPath();
        ctx.moveTo(ex - 7 * s, ey);
        ctx.lineTo(ex + 7 * s, ey);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#FFFDF9";
        ctx.strokeStyle = "#15100E";
        ctx.lineWidth = 1.9 * s;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 8.6 * s, 7.2 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#19120F";
        ctx.beginPath();
        ctx.arc(ex + (side === 1 ? -1 : 1) * 1.2 * s, ey + 0.5 * s, 4.2 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(ex - 1.5 * s, ey - 1.8 * s, 1.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Broad warm nose
    ctx.fillStyle = "#7D482D";
    ctx.strokeStyle = "#1C1613";
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.ellipse(hx, hy + 9 * s, 7.6 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mouth with teeth & tongue detail on shout
    const my = hy + 24 * s;
    if (state.isKO) {
      ctx.fillStyle = "#3E1B16";
      ctx.beginPath();
      ctx.ellipse(hx, my, 12 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F472B6";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(hx + 4 * s, my + 8 * s, 6.5 * s, 8 * s, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isHit) {
      ctx.fillStyle = "#3B1311";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.ellipse(hx, my + 1 * s, 12 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Upper teeth strip
      ctx.fillStyle = "#FAF5EE";
      ctx.beginPath();
      ctx.ellipse(hx, my - 7 * s, 8 * s, 3 * s, 0, 0, Math.PI);
      ctx.fill();
      // Tongue
      ctx.fillStyle = "#FB7185";
      ctx.beginPath();
      ctx.ellipse(hx, my + 8 * s, 6.5 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isDizzy || (!state.infiniteHp && state.hp < MAX_HP * 0.7)) {
      ctx.strokeStyle = "#24120D";
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(hx - 14 * s, my);
      ctx.bezierCurveTo(hx - 5 * s, my - 5 * s, hx + 5 * s, my + 5 * s, hx + 14 * s, my);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#24120D";
      ctx.lineWidth = 2.8 * s;
      ctx.beginPath();
      ctx.moveTo(hx - 13 * s, my - 1 * s);
      ctx.quadraticCurveTo(hx + 2 * s, my + 8 * s, hx + 16 * s, my - 4 * s);
      ctx.stroke();
    }

    drawDecalsForZone("head", hx, hy);
    drawCurlyHair(s, hx, hy, headR, nowSec);

    // Vector orbiting stars when dizzy / KO
    if (isDizzy || state.isKO) {
      for (let i = 0; i < 4; i++) {
        const ang = nowSec * 4.5 + (i * Math.PI) / 2;
        const sx = hx + Math.cos(ang) * 44 * s;
        const sy = hy - 58 * s + Math.sin(ang) * 11 * s;
        ctx.fillStyle = i % 2 === 0 ? "#FACC15" : "#FB923C";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 1.5;
        drawVectorStar(sx, sy, 7 * s, 3.2 * s, 5);
        ctx.fill();
        ctx.stroke();
      }
    }

    // X-Ray skeleton overlay flash when electrocuted
    if (state.shockTimer > 0 && Math.floor(nowSec * 30) % 2 === 0) {
      drawXRaySkeleton(m, s, bx, by, hx, hy);
    }

    ctx.restore();
    ctx.restore();
  }

  function drawProps(nowSec) {
    state.props.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === "karpuz") {
        ctx.fillStyle = "#15803D";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Dark stripes
        ctx.strokeStyle = "#052E16";
        ctx.lineWidth = 3.2;
        [-0.45, 0, 0.45].forEach((offset) => {
          ctx.beginPath();
          ctx.arc(offset * p.radius, 0, p.radius * 0.85, -0.8, 0.8);
          ctx.stroke();
        });
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.ellipse(-p.radius * 0.3, -p.radius * 0.35, p.radius * 0.25, p.radius * 0.14, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "bomba") {
        const urgent = p.fuse < 0.85 && Math.floor(nowSec * 14) % 2 === 0;
        ctx.fillStyle = urgent ? "#991B1B" : "#27272A";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 2, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Brass fuse cap
        ctx.fillStyle = "#D97706";
        drawRoundedRect(ctx, -6, -p.radius - 3, 12, 8, 2);
        ctx.fill();
        ctx.stroke();

        // Fuse rope + spark
        ctx.strokeStyle = "#D6C5B3";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -p.radius - 3);
        ctx.quadraticCurveTo(9, -p.radius - 13, 14, -p.radius - 7);
        ctx.stroke();

        ctx.fillStyle = urgent ? "#EF4444" : "#FACC15";
        drawVectorStar(14, -p.radius - 7, 7, 3, 5);
        ctx.fill();
      } else if (p.kind === "dambil") {
        ctx.fillStyle = "#52525B";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-p.radius * 0.9, p.radius * 0.72);
        ctx.lineTo(-p.radius * 0.58, -p.radius * 0.52);
        ctx.lineTo(p.radius * 0.58, -p.radius * 0.52);
        ctx.lineTo(p.radius * 0.9, p.radius * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Handle
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, -p.radius * 0.52, p.radius * 0.34, Math.PI, 0);
        ctx.stroke();

        ctx.fillStyle = "#FAF5EE";
        ctx.font = "900 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("50KG", 0, 5);
      } else if (p.kind === "pilates") {
        const grad = ctx.createRadialGradient(-8, -10, 4, 0, 0, p.radius);
        grad.addColorStop(0, "#FDBA74");
        grad.addColorStop(0.55, "#F97316");
        grad.addColorStop(1, "#C2410C");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Ribbed gym ball stripes
        ctx.strokeStyle = "rgba(255, 247, 237, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 0.96, p.radius * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  function drawProjectiles() {
    state.projectiles.forEach((p) => {
      const t = Math.min(1, p.progress);
      const ease = 1 - Math.pow(1 - t, 2);
      const x = p.x + (p.targetX - p.x) * ease;
      const y = p.y + (p.targetY - p.y) * ease - Math.sin(t * Math.PI) * 28;

      ctx.save();
      ctx.translate(x, y);

      if (p.type === "terlik" || p.type === "ultiTerlik") {
        ctx.rotate(t * Math.PI * 3.5 * (p.dir || 1));
        ctx.fillStyle = "#EC4899";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FBCFE8";
        ctx.beginPath();
        ctx.ellipse(0, -4, 11, 8, 0, Math.PI, 0);
        ctx.fill();
      } else if (p.type === "glove") {
        ctx.rotate((p.dir || 1) * 0.25);
        ctx.fillStyle = "#DC2626";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === "oklava") {
        ctx.rotate(t * Math.PI * 2.4 * (p.dir || 1));
        ctx.fillStyle = "#D99B52";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2.2;
        drawRoundedRect(ctx, -30, -6, 60, 12, 5);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === "durum") {
        ctx.rotate(t * Math.PI * 2);
        ctx.fillStyle = "#E5B87A";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -20, -8, 40, 16, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#D1D5DB";
        drawRoundedRect(ctx, -20, -8, 16, 16, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawImpactEffects() {
    // Tapered slash arcs
    state.slashArcs.forEach((arc) => {
      const a = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.translate(arc.x, arc.y);
      ctx.rotate(arc.angle);
      ctx.globalAlpha = a;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = arc.width * a;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius * (1.2 - a * 0.2), -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    });

    // Expanding shockwave rings + spiky comic burst
    state.shockwaves.forEach((sw) => {
      const t = 1 - Math.max(0, sw.life / sw.maxLife);
      const r = sw.maxR * (0.25 + t * 0.85);
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3.5 * alpha;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();

      if (t < 0.45) {
        ctx.fillStyle = "#FEF08A";
        ctx.strokeStyle = "#1C1613";
        ctx.lineWidth = 1.6;
        drawVectorStar(sw.x, sw.y, r * 0.6, r * 0.28, sw.spikes);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });

    // Particles
    state.particles.forEach((pt) => {
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);
      if (pt.rot !== undefined) ctx.rotate(pt.rot);

      if (pt.type === "confetti" || pt.type === "chunk") {
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Comic Damage Popups
    state.popups.forEach((pop) => {
      const alpha = Math.max(0, Math.min(1, pop.life / (pop.maxLife * 0.55)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pop.x, pop.y);
      ctx.rotate(pop.rot);
      ctx.scale(pop.scale, pop.scale);

      ctx.font = '900 18px system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "#1C1613";
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = "#FFFDF9";
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#FFFDF9";
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    });
  }

  function drawSpeechBubble() {
    if (state.speechTimer <= 0 || !state.speechText) return;
    const m = getBurakMetrics();
    const { palette, width } = state;

    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    const textWidth = ctx.measureText(state.speechText).width;
    const padX = 14;
    const boxW = Math.min(width - 24, textWidth + padX * 2);
    const boxH = 33;

    const targetX = m.cx;
    const boxX = Math.max(12, Math.min(width - boxW - 12, targetX - boxW * 0.5));
    const boxY = Math.max(46, m.headCenterY - 104 * m.s);

    ctx.fillStyle = palette.bubbleBg;
    ctx.strokeStyle = palette.bubbleBorder;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    const tailX = Math.max(boxX + 18, Math.min(boxX + boxW - 18, targetX));
    ctx.fillStyle = palette.bubbleBg;
    ctx.beginPath();
    ctx.moveTo(tailX - 7, boxY + boxH - 1);
    ctx.lineTo(tailX, boxY + boxH + 9);
    ctx.lineTo(tailX + 7, boxY + boxH - 1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = palette.bubbleBorder;
    ctx.beginPath();
    ctx.moveTo(tailX - 7, boxY + boxH);
    ctx.lineTo(tailX, boxY + boxH + 9);
    ctx.lineTo(tailX + 7, boxY + boxH);
    ctx.stroke();

    ctx.fillStyle = palette.bubbleText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.speechText, boxX + boxW * 0.5, boxY + boxH * 0.5, boxW - 16);
    ctx.restore();
  }

  function drawDiegeticCanvasHud() {
    const { palette, width } = state;
    ctx.save();

    // Top-left live Score / Combo / DPS card directly on canvas
    const comboScale = 1 + state.comboPunch * 0.16;
    const leftText = `SKOR ${state.score.toLocaleString("tr-TR")}   |   KOMBO ${state.combo}x   |   ${state.dps} DPS`;
    ctx.font = '800 12px system-ui, sans-serif';
    const textW = ctx.measureText(leftText).width;
    const boxW = Math.min(width - 20, textW + 20);

    ctx.save();
    ctx.translate(10 + boxW * 0.5, 22);
    ctx.scale(comboScale, comboScale);
    ctx.fillStyle = palette.hudBg;
    ctx.strokeStyle = palette.hudBorder;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -boxW * 0.5, -14, boxW, 28, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.combo >= 5 ? "#DC2626" : palette.hudText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(leftText, 0, 0, boxW - 12);
    ctx.restore();

    // Hit zone badge below top-left if active
    if (state.combo > 0 && state.lastHitZoneLabel) {
      ctx.font = '900 12px system-ui, sans-serif';
      const zw = ctx.measureText(state.lastHitZoneLabel).width + 16;
      ctx.fillStyle = "#DC2626";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, 10, 40, zw, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFDF9";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(state.lastHitZoneLabel, 18, 51);
    }

    // Top-right active sandbox modifier tags
    const tags = [];
    if (state.infiniteHp) tags.push("KUM TORBASI");
    const gravBadge = GRAVITY_MODES[state.gravityIdx].badge;
    if (gravBadge) tags.push(gravBadge);
    if (state.slowMo) tags.push("0.35x YAVAŞ");

    let rx = width - 10;
    ctx.font = '800 12px system-ui, sans-serif';
    tags.forEach((tag) => {
      const tw = ctx.measureText(tag).width + 14;
      rx -= tw;
      if (rx > boxW + 16) {
        ctx.fillStyle = palette.hudBg;
        ctx.strokeStyle = palette.hudBorder;
        ctx.lineWidth = 1.8;
        drawRoundedRect(ctx, rx, 9, tw, 24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = palette.hudText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tag, rx + tw * 0.5, 21);
      }
      rx -= 6;
    });

    // Grab spring tether line when dragging Burak or a Prop
    if (state.grabTarget) {
      const m = getBurakMetrics();
      let tx = m.cx;
      let ty = m.torsoCenterY;
      if (state.grabTarget.kind === "prop") {
        const prop = state.props.find((p) => p.id === state.grabTarget.id);
        if (prop) {
          tx = prop.x;
          ty = prop.y;
        }
      }
      ctx.strokeStyle = "#DC2626";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(state.pointerX, state.pointerY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Subtle target reticle when hovering canvas
    if (state.pointerInCanvas && state.activeWeapon !== "grab") {
      ctx.strokeStyle = "rgba(220, 38, 38, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(state.pointerX, state.pointerY, 11, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function render(nowMs) {
    const nowSec = nowMs / 1000;
    ctx.save();

    if (state.shakeTimer > 0) {
      const mag = state.shakeIntensity * (state.shakeTimer / 0.28);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawArenaBackdrop(nowSec);
    drawBurak(nowSec);
    drawProps(nowSec);
    drawProjectiles();
    drawImpactEffects();
    drawSpeechBubble();
    drawDiegeticCanvasHud();

    if (state.isKO) {
      ctx.save();
      ctx.fillStyle = "#DC2626";
      ctx.strokeStyle = "#1C1613";
      ctx.lineWidth = 6;
      ctx.font = '900 36px system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const bannerY = Math.min(state.height * 0.42, 175);
      ctx.strokeText("NAKAVT!", state.width * 0.5, bannerY);
      ctx.fillStyle = "#FFFDF9";
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#FFFDF9";
      ctx.strokeText("NAKAVT!", state.width * 0.5, bannerY);
      ctx.fillStyle = "#DC2626";
      ctx.fillText("NAKAVT!", state.width * 0.5, bannerY);
      ctx.restore();
    }

    ctx.restore();
  }

  // Main Animation Loop
  let lastFrame = performance.now();
  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    try {
      update(rawDt);
      render(now);
    } finally {
      requestAnimationFrame(frame);
    }
  }

  // Initialize
  updatePalette();
  resizeCanvas();
  syncHud();
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("themechange", updatePalette);

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => resizeCanvas());
    ro.observe(canvas);
  }

  requestAnimationFrame(frame);
})();
