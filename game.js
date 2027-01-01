
    /* v3.8.3: Safe roundRect polyfill for iPhone / older iOS Safari */
    if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
      CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        const rad = Math.min(Array.isArray(r) ? r[0] : (r || 0), w / 2, h / 2);
        this.beginPath();
        this.moveTo(x + rad, y);
        this.arcTo(x + w, y, x + w, y + h, rad);
        this.arcTo(x + w, y + h, x, y + h, rad);
        this.arcTo(x, y + h, x, y, rad);
        this.arcTo(x, y, x + w, y, rad);
        this.closePath();
        return this;
      };
    }

/* =========================================================================
       1. WEB AUDIO SYNTH ENGINE
       ========================================================================= */
    let audioCtx = null;
    let soundEnabled = true;

    function initAudio() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    }

    function toggleSound() {
      soundEnabled = !soundEnabled;
      document.getElementById('soundIcon').textContent = soundEnabled ? '🔊' : '🔇';
      showToast(soundEnabled ? 'Sound Effects ON' : 'Sound Effects OFF');
    }

    function playTone(freq, dur = 0.16, type = 'sine', vol = 0.12, delay = 0) {
      if (!soundEnabled) return;
      initAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, vol * (state.volume ?? 1.0)), now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    function sfxPackRip() {
      if (!soundEnabled) return;
      initAudio();
      if (!audioCtx) return;
      const len = audioCtx.sampleRate * 0.3;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, audioCtx.currentTime);
      bp.frequency.exponentialRampToValueAtTime(4800, audioCtx.currentTime + 0.28);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.24, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
      src.start();
      playTone(130, 0.38, 'triangle', 0.2, 0.04);
      playTone(330, 0.26, 'sine', 0.12, 0.12);
    }

    function sfxCardReveal(rarity) {
      if (rarity === 'goat') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => playTone(f, 0.42, 'triangle', 0.14, i * 0.06));
      } else if (rarity === 'legend') {
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => playTone(f, 0.34, 'triangle', 0.13, i * 0.055));
      } else if (rarity === 'epic') {
        [392, 493.88, 587.33, 783.99].forEach((f, i) => playTone(f, 0.26, 'sine', 0.11, i * 0.05));
      } else if (rarity === 'rare') {
        playTone(440, 0.18, 'sine', 0.1, 0);
        playTone(587.33, 0.24, 'sine', 0.1, 0.05);
      } else {
        playTone(330, 0.13, 'sine', 0.08, 0);
      }
    }

    function sfxCoin() {
      playTone(987.77, 0.1, 'sine', 0.1, 0);
      playTone(1318.51, 0.22, 'sine', 0.1, 0.07);
    }

    function sfxStadiumHype() {
      if (!soundEnabled) return;
      initAudio();
      if (!audioCtx) return;
      playTone(146.83, 0.65, 'sawtooth', 0.12, 0);
      playTone(220.00, 0.65, 'sawtooth', 0.1, 0.02);
      playTone(293.66, 0.65, 'sawtooth', 0.09, 0.04);
      [587.33, 739.99, 880, 1174.66].forEach((f, i) => playTone(f, 0.55, 'triangle', 0.14, 0.18 + i * 0.07));
    }

    /* =========================================================================
       2. STADIUM AMBIENT EMBERS & CONFETTI FX CANVASES
       ========================================================================= */
    const ambCanvas = document.getElementById('ambientCanvas');
    const ambCtx = ambCanvas.getContext('2d');
    const fxCanvas = document.getElementById('fxCanvas');
    const fxCtx = fxCanvas.getContext('2d');
    let embers = [];
    let confetti = [];

    function resizeCanvases() {
      ambCanvas.width = fxCanvas.width = window.innerWidth;
      ambCanvas.height = fxCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvases);
    resizeCanvases();

    const IS_TOUCH_DEVICE = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    const EMBER_COUNT = IS_TOUCH_DEVICE ? 12 : 42;
    for (let i = 0; i < EMBER_COUNT; i++) {
      embers.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.25 - Math.random() * 0.55,
        a: 0.18 + Math.random() * 0.45,
        c: Math.random() > 0.5 ? '#fde047' : '#bae6fd'
      });
    }

    function spawnBurst(x, y, colors, count = 48) {
      const scaledCount = IS_TOUCH_DEVICE ? Math.min(20, Math.ceil(count * 0.4)) : count;
      for (let i = 0; i < scaledCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.8 + Math.random() * 9.5;
        confetti.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.6,
          s: 3 + Math.random() * 6,
          c: colors[Math.floor(Math.random() * colors.length)],
          a: 1,
          life: 0.75 + Math.random() * 0.7,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.28
        });
      }
    }

    function animateCanvases() {
      ambCtx.clearRect(0, 0, ambCanvas.width, ambCanvas.height);
      for (const e of embers) {
        e.x += e.vx; e.y += e.vy;
        if (e.y < -10) { e.y = ambCanvas.height + 10; e.x = Math.random() * ambCanvas.width; }
        if (e.x < -10) e.x = ambCanvas.width + 10;
        if (e.x > ambCanvas.width + 10) e.x = -10;
        ambCtx.globalAlpha = e.a;
        ambCtx.fillStyle = e.c;
        ambCtx.beginPath();
        ambCtx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ambCtx.fill();
      }

      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.985; p.rot += p.vr;
        p.a -= 0.015 / p.life;
        if (p.a <= 0) { confetti.splice(i, 1); continue; }
        fxCtx.save();
        fxCtx.globalAlpha = p.a;
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.fillStyle = p.c;
        fxCtx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62);
        fxCtx.restore();
      }
      requestAnimationFrame(animateCanvases);
    }
    requestAnimationFrame(animateCanvases);

    function triggerFlash() {
      const el = document.getElementById('screenFlash');
      el.classList.remove('flash-active');
      void el.offsetWidth;
      el.classList.add('flash-active');
    }

    /* =========================================================================
       3. ROSTER — 110 REAL NFL LEGENDS & SUPERSTARS
       ========================================================================= */
    

    

    

    

    
    let currentEvent = SPECIAL_EVENTS[0];
    let eventEndsAt = 0;

    function refreshSpecialEvent() {
      // Deterministic UTC 15-minute slot so EVERY player on EVERY device sees the exact same event!
      const slot = Math.floor(Date.now() / (15 * 60 * 1000));
      currentEvent = SPECIAL_EVENTS[slot % SPECIAL_EVENTS.length];
      eventEndsAt = (slot + 1) * 15 * 60 * 1000;
      const iconEl = document.getElementById('eventIcon');
      if (!iconEl) return;
      iconEl.textContent = currentEvent.icon;
      document.getElementById('eventTitle').textContent = currentEvent.name;
      document.getElementById('eventDesc').innerHTML = currentEvent.desc;
    }

    function updateEventTimer() {
      const rem = Math.max(0, eventEndsAt - Date.now());
      if (rem <= 0) { refreshSpecialEvent(true); return; }
      const mins = String(Math.floor(rem / 60000)).padStart(2, '0');
      const secs = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
      const el = document.getElementById('eventTimerDisplay');
      if (el) el.textContent = `${mins}:${secs}`;
    }

    function buildEventPackObj(ev = currentEvent) {
      return {
        id: `event_${ev.id}`,
        name: `${ev.name} PACK`,
        price: 450,
        cards: 5,
        gradient: ev.gradient,
        border: ev.border,
        accent: ev.accent,
        desc: ev.desc,
        guaranteedMin: 'rare',
        odds: { common: 0.48, rare: 0.34, epic: 0.14, legend: 0.032, goat: 0.008 },
        variantOdds: { normal: 0.15, [ev.variant]: 0.75, holo: 0.06, jersey: 0.025, auto: 0.015 }
      };
    }

    function buyEventPack() {
      const price = 450;
      if (state.coins < price) { showToast('Not enough Coins! Win a Showdown or play Trivia.'); return; }
      state.coins -= price;
      saveState();
      launchPackModal(buildEventPackObj(currentEvent));
    }

    
    
    

    function getCardKey(playerId, variant = 'normal') { return `${playerId}::${variant}`; }

    function parseCardKey(key) {
      if (!key || !key.includes('::')) return { playerId: key, variant: 'normal' };
      const [playerId, variant] = key.split('::');
      return { playerId, variant: VARIANTS[variant] ? variant : 'normal' };
    }

    function getEffectiveOvr(player, variant = 'normal') {
      const base = Math.min(99, player.ovr + (VARIANTS[variant]?.ovrBonus || 0));
      const upg = (state && state.cardUpgrades && state.cardUpgrades[getCardKey(player.id, variant)]) || 0;
      return Math.min(115, base + upg);
    }

    function getPlayerTotalOwned(playerId) {
      return Object.entries(state.collection).reduce((sum, [k, c]) => parseCardKey(k).playerId === playerId ? sum + c : sum, 0);
    }

    function getSellValue(rarity = 'common', variant = 'normal') {
      const base = { common: 10, rare: 25, epic: 60, legend: 120, goat: 250 }[rarity] || DUPE_SELL_VALUE;
      const mult = (VARIANTS[variant]?.mult) || 1.0;
      return Math.round(base * mult);
    }

    function rollVariant(variantOdds = { normal: 0.72, holo: 0.18, jersey: 0.075, auto: 0.025 }, isEventPack = false) {
      const r = Math.random();
      let sum = 0;
      for (const v of Object.keys(variantOdds)) {
        if (!isEventPack && EVENT_ONLY_VARIANTS.has(v)) continue;
        sum += variantOdds[v] || 0;
        if (r <= sum) return v;
      }
      return 'normal';
    }

    /* =========================================================================
       4. SAVE STATE (localStorage)
       ========================================================================= */
    const SAVE_KEY = 'gridiron_legends_v2';

    let state = {
      coins: 500,
      freePacks: 2,
      collection: {},
      lineup: { QB: null, RB: null, WR: null, TE: null, DEF: null },
      wins: 0,
      losses: 0,
      winStreak: 0,
      bestStreak: 0,
      playoffRound: 0,
      rings: 0,
      claimedTrophies: [],
      squadName: 'GRIDIRON XI',
      squadColor: '#f5b942',
      grades: {},
      lastDailyClaim: null,
      favorites: [],
      soundPack: 'synth',
      squadCity: '',
      squadLogo: '🏈',
      claimedMilestones: [],
      packsOpened: 0,
      bestOvrPulled: 0,
      totalCoinsEarned: 500,
      customCards: {},
      fastRip: false,
      volume: 1.0,
      dailyStreak: 1,
      lastPlayDate: null,
      dailyProgress: { date: '', packs: 0, wins: 0, newCards: 0 },
      logoTier: 1,
      shieldShape: 'classic',
      shieldTexture: 'matte',
      shieldParticle: 'none',
      ownedShapes: ['classic'],
      ownedTextures: ['matte'],
      ownedParticles: ['none'],
      gems: 0,
      cardUpgrades: {},
      luckyCharms: 0,
      claimedGemQuests: [],
      bgTheme: 'default',
      ownedBgs: ['default']
    };

    function loadState() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) state = { ...state, ...JSON.parse(raw) };
        if (!Array.isArray(state.claimedTrophies)) state.claimedTrophies = [];
        if (!state.squadName) state.squadName = 'GRIDIRON XI';
        if (!state.squadColor) state.squadColor = '#f5b942';
        if (typeof state.playoffRound !== 'number') state.playoffRound = 0;
        if (typeof state.rings !== 'number') state.rings = 0;
        if (!state.grades || typeof state.grades !== 'object') state.grades = {};
        if (!Array.isArray(state.favorites)) state.favorites = [];
        if (!Array.isArray(state.claimedMilestones)) state.claimedMilestones = [];
        if (typeof state.squadCity !== 'string') state.squadCity = '';
        if (!state.squadLogo) state.squadLogo = '🏈';
        if (typeof state.packsOpened !== 'number') state.packsOpened = 0;
        if (typeof state.bestOvrPulled !== 'number') state.bestOvrPulled = 0;
        if (typeof state.totalCoinsEarned !== 'number') state.totalCoinsEarned = 500;
        if (!state.customCards || typeof state.customCards !== 'object') state.customCards = {};
        if (typeof state.fastRip !== 'boolean') state.fastRip = false;
        if (typeof state.volume !== 'number') state.volume = 1.0;
        if (typeof state.dailyStreak !== 'number') state.dailyStreak = 1;
        if (!state.dailyProgress || typeof state.dailyProgress !== 'object') state.dailyProgress = { date: '', packs: 0, wins: 0, newCards: 0 };
        if (typeof state.logoTier !== 'number' || state.logoTier < 1) state.logoTier = 1;
      } catch (e) { console.warn('Load failed', e); }
    }

    function saveState() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { console.warn('Save failed', e); }
      updateHUD();
      syncSettingsUI();
      if (typeof renderDailyMissions === 'function') renderDailyMissions();
      checkDailyLoginBonus();
    }

    function resetSaveData() { openResetModal(); }
    function openResetModal() { document.getElementById('resetModal').classList.remove('hidden'); }
    function closeResetModal() { document.getElementById('resetModal').classList.add('hidden'); }

    function confirmResetSaveData() {
      closeResetModal();
      localStorage.removeItem(SAVE_KEY);
      state = { coins: 500, freePacks: 2, collection: {}, lineup: { QB: null, RB: null, WR: null, TE: null, DEF: null }, wins: 0, losses: 0, winStreak: 0, bestStreak: 0, playoffRound: 0, rings: 0, claimedTrophies: [], squadName: 'GRIDIRON XI', squadColor: '#f5b942' };
      saveState();
      populateTeamFilter();
    renderStore();
      resetAndRenderBinder();
      renderLineup();
      renderLab();
      renderTrophies();
      showToast('Progress reset! 500 Coins & 2 Free Packs restored.');
    }

    /* =========================================================================
       5. SVG PORTRAITS & CARD COMPONENT
       ========================================================================= */
    function buildPlayerSVG(p) {
      const uid = `svg_${p.id}_${Math.random().toString(36).slice(2, 7)}`;
      const isGoat = p.rarity === 'goat';
      const isLegend = p.rarity === 'legend';
      const isEpic = p.rarity === 'epic';
      const isMythic = isGoat || isLegend;
      const strokeAccent = isGoat ? '#fde047' : isLegend ? '#38bdf8' : isEpic ? '#fbbf24' : p.c2;
      const pos = (p.pos || 'QB').toUpperCase();

      // Captain 'C' Championship Patch on Legend & G.O.A.T. Jerseys
      const captainPatch = isMythic ? `
        <g transform="translate(55,113)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#090d16" stroke="#fde047" stroke-width="1.1"/>
          <text x="6" y="9.5" text-anchor="middle" fill="#fde047" font-family="Inter,sans-serif" font-size="8.5" font-weight="900">C</text>
        </g>` : '';

      // Position-specific dynamic sports-illustration poses, sleeves, gloves, football & VFX
      let actionLayer = '';
      if (pos === 'QB') {
        actionLayer = `
          <g>
            <!-- Laser Pass Energy Arc & Downfield Reticle -->
            <path d="M132 48 Q162 66 158 106" fill="none" stroke="${strokeAccent}" stroke-width="2.6" stroke-linecap="round" opacity="0.72" stroke-dasharray="11 5"/>
            <circle cx="16" cy="84" r="11" fill="none" stroke="${strokeAccent}" stroke-width="1.1" opacity="0.45" stroke-dasharray="4 3"/>
            <!-- Left Lead Arm (Compression Sleeve + Glove) -->
            <path d="M36 124 Q19 116 14 94" fill="none" stroke="${p.c1}" stroke-width="19" stroke-linecap="round"/>
            <path d="M27 118 Q18 110 14 94" fill="none" stroke="#1e293b" stroke-width="13" stroke-linecap="round"/>
            <path d="M34 123 Q19 115 15 95" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="3" stroke-linecap="round"/>
            <circle cx="13" cy="90" r="7.5" fill="${p.c2}" stroke="#ffffff" stroke-width="1.6"/>
            <!-- Right Cocked Throwing Arm -->
            <path d="M142 122 Q158 95 147 66" fill="none" stroke="${p.c1}" stroke-width="19" stroke-linecap="round"/>
            <path d="M150 100 Q154 84 147 66" fill="none" stroke="#0f172a" stroke-width="13" stroke-linecap="round"/>
            <path d="M142 122 Q158 95 147 66" fill="none" stroke="${p.c2}" stroke-width="4" stroke-linecap="round" opacity="0.88"/>
            <!-- White QB Wristband -->
            <rect x="140" y="69" width="12" height="5" rx="2" transform="rotate(-18 146 71)" fill="#f8fafc" stroke="#0f172a" stroke-width="0.7"/>
            <circle cx="146" cy="61" r="7.5" fill="#1e293b" stroke="#f8fafc" stroke-width="1.6"/>
            <!-- Pro Laced Football in Throwing Hand -->
            <g transform="translate(151,48) rotate(-28)">
              <ellipse cx="0" cy="0" rx="17" ry="10" fill="url(#fb_${uid})" stroke="#fde68a" stroke-width="1.4"/>
              <path d="M-8 -7.5 Q-3.5 0 -8 7.5 M8 -7.5 Q3.5 0 8 7.5" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.82"/>
              <path d="M-5.5 0 L5.5 0 M-3 -2.6 L-3 2.6 M0 -2.6 L0 2.6 M3 -2.6 L3 2.6" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>
            </g>
          </g>`;
      } else if (pos === 'WR') {
        actionLayer = `
          <g>
            <!-- High-Point Catch Energy Burst & Upward Speed Streaks -->
            <g stroke="${strokeAccent}" stroke-linecap="round" opacity="0.65">
              <line x1="164" y1="16" x2="173" y2="10" stroke-width="2"/>
              <line x1="166" y1="32" x2="176" y2="33" stroke-width="2"/>
              <line x1="130" y1="14" x2="124" y2="6" stroke-width="1.8"/>
            </g>
            <path d="M126 28 Q158 38 166 72" fill="none" stroke="${strokeAccent}" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
            <!-- Extended High-Point Catching Arm + Compression Sleeve -->
            <path d="M138 118 Q155 82 148 42" fill="none" stroke="${p.c1}" stroke-width="18" stroke-linecap="round"/>
            <path d="M148 80 Q152 60 148 42" fill="none" stroke="#0f172a" stroke-width="12.5" stroke-linecap="round"/>
            <path d="M138 118 Q155 82 148 42" fill="none" stroke="${p.c2}" stroke-width="3.8" stroke-linecap="round" opacity="0.88"/>
            <!-- High-Grip Pro Receiver Glove -->
            <circle cx="147" cy="38" r="8.2" fill="${p.c2}" stroke="#ffffff" stroke-width="1.8"/>
            <circle cx="147" cy="38" r="3.4" fill="#ffffff" opacity="0.5"/>
            <!-- Spiraling Football Snagged at Fingertips -->
            <g transform="translate(149,23) rotate(-18)">
              <ellipse cx="0" cy="0" rx="16" ry="9.5" fill="url(#fb_${uid})" stroke="#fde68a" stroke-width="1.4"/>
              <path d="M-7.5 -7 Q-3 0 -7.5 7 M7.5 -7 Q3 0 7.5 7" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.8"/>
              <path d="M-5 0 L5 0 M-2.5 -2.4 L-2.5 2.4 M0 -2.4 L0 2.4 M2.5 -2.4 L2.5 2.4" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>
            </g>
            <!-- Trailing Balance Arm -->
            <path d="M36 126 Q18 144 12 162" fill="none" stroke="${p.c1}" stroke-width="17" stroke-linecap="round"/>
            <path d="M22 142 Q15 152 12 162" fill="none" stroke="#0f172a" stroke-width="11" stroke-linecap="round"/>
          </g>`;
      } else if (pos === 'RB') {
        actionLayer = `
          <g>
            <!-- Explosive Horizontal Turbo Streaks -->
            <g stroke="${strokeAccent}" stroke-linecap="round" opacity="0.62">
              <line x1="6" y1="62" x2="40" y2="62" stroke-width="2.6"/>
              <line x1="2" y1="86" x2="30" y2="86" stroke-width="2.2"/>
              <line x1="10" y1="112" x2="36" y2="112" stroke-width="1.8"/>
            </g>
            <!-- Extended Stiff-Arm + Shockwave Ring -->
            <circle cx="169" cy="95" r="12" fill="none" stroke="${strokeAccent}" stroke-width="1.5" opacity="0.55"/>
            <path d="M142 126 Q162 114 168 98" fill="none" stroke="${p.c1}" stroke-width="18" stroke-linecap="round"/>
            <path d="M155 116 Q163 108 168 98" fill="none" stroke="#0f172a" stroke-width="12" stroke-linecap="round"/>
            <circle cx="169" cy="95" r="8.2" fill="${p.c2}" stroke="#ffffff" stroke-width="1.8"/>
            <!-- Tucked Ball-Security Arm -->
            <path d="M36 128 Q24 148 48 158" fill="none" stroke="${p.c1}" stroke-width="19" stroke-linecap="round"/>
            <g transform="translate(47,149) rotate(16)">
              <ellipse cx="0" cy="0" rx="16.5" ry="9.8" fill="url(#fb_${uid})" stroke="#fde68a" stroke-width="1.4"/>
              <path d="M-7.5 -7 Q-3 0 -7.5 7 M7.5 -7 Q3 0 7.5 7" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.8"/>
              <path d="M-5 0 L5 0 M-2.5 -2.4 L-2.5 2.4 M0 -2.4 L0 2.4 M2.5 -2.4 L2.5 2.4" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>
            </g>
          </g>`;
      } else if (pos === 'TE') {
        actionLayer = `
          <g>
            <path d="M16 106 L32 92 M164 106 L148 92" stroke="${strokeAccent}" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
            <path d="M32 126 Q20 148 48 162" fill="none" stroke="${p.c1}" stroke-width="20" stroke-linecap="round"/>
            <path d="M148 126 Q160 148 132 162" fill="none" stroke="${p.c1}" stroke-width="20" stroke-linecap="round"/>
            <g transform="translate(132,147) rotate(-22)">
              <ellipse cx="0" cy="0" rx="16.5" ry="9.8" fill="url(#fb_${uid})" stroke="#fde68a" stroke-width="1.4"/>
              <path d="M-7.5 -7 Q-3 0 -7.5 7 M7.5 -7 Q3 0 7.5 7" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.8"/>
              <path d="M-5 0 L5 0 M-2.5 -2.4 L-2.5 2.4 M0 -2.4 L0 2.4 M2.5 -2.4 L2.5 2.4" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>
            </g>
          </g>`;
      } else {
        // DEF: Ferocious Blitzing Pass-Rusher with Electric Shockwave Arcs & Padded Gauntlets
        actionLayer = `
          <g>
            <path d="M16 70 Q90 10 164 70" fill="none" stroke="${strokeAccent}" stroke-width="2.4" opacity="0.6" stroke-dasharray="14 7"/>
            <path d="M12 42 L26 52 L19 58 L32 68" fill="none" stroke="${strokeAccent}" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
            <path d="M168 42 L154 52 L161 58 L148 68" fill="none" stroke="${strokeAccent}" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
            <path d="M32 124 Q14 134 18 158" fill="none" stroke="${p.c1}" stroke-width="20" stroke-linecap="round"/>
            <path d="M148 124 Q166 134 162 158" fill="none" stroke="${p.c1}" stroke-width="20" stroke-linecap="round"/>
            <circle cx="19" cy="160" r="8.8" fill="#0f172a" stroke="${strokeAccent}" stroke-width="2.2"/>
            <circle cx="161" cy="160" r="8.8" fill="#0f172a" stroke="${strokeAccent}" stroke-width="2.2"/>
          </g>`;
      }

      return `
        <svg viewBox="0 0 180 180" class="w-full h-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.88)]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="j_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34" />
              <stop offset="15%" stop-color="${p.c1}" />
              <stop offset="68%" stop-color="${p.c1}" />
              <stop offset="100%" stop-color="#040710" />
            </linearGradient>
            <linearGradient id="jShade_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.24" />
              <stop offset="40%" stop-color="#000000" stop-opacity="0" />
              <stop offset="100%" stop-color="#000000" stop-opacity="0.62" />
            </linearGradient>
            <radialGradient id="h_${uid}" cx="30%" cy="22%" r="76%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
              <stop offset="20%" stop-color="${p.c1}" />
              <stop offset="72%" stop-color="${p.c1}" />
              <stop offset="100%" stop-color="#02050c" />
            </radialGradient>
            <linearGradient id="visor_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${isGoat ? '#fef08a' : isLegend ? '#38bdf8' : pos === 'DEF' ? '#fb7185' : '#7dd3fc'}" stop-opacity="0.95" />
              <stop offset="32%" stop-color="#0f172a" />
              <stop offset="64%" stop-color="#020617" />
              <stop offset="100%" stop-color="${isGoat ? '#f59e0b' : p.c2}" stop-opacity="0.85" />
            </linearGradient>
            <radialGradient id="fb_${uid}" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stop-color="#f97316" />
              <stop offset="50%" stop-color="#9a3412" />
              <stop offset="100%" stop-color="#431407" />
            </radialGradient>
            <radialGradient id="glow_${uid}" cx="50%" cy="40%" r="62%">
              <stop offset="0%" stop-color="${strokeAccent}" stop-opacity="${isMythic ? '0.88' : '0.54'}" />
              <stop offset="48%" stop-color="${p.c1}" stop-opacity="0.34" />
              <stop offset="100%" stop-color="transparent" stop-opacity="0" />
            </radialGradient>
            <pattern id="mesh_${uid}" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.7" fill="#000000" fill-opacity="0.26" />
            </pattern>
            <linearGradient id="numGrad_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffffff" />
              <stop offset="58%" stop-color="#f1f5f9" />
              <stop offset="100%" stop-color="#94a3b8" />
            </linearGradient>
          </defs>

          <!-- Panini Prizm Multi-Facet Refractor Halo -->
          <circle cx="90" cy="76" r="86" fill="url(#glow_${uid})" />
          <g stroke="${strokeAccent}" stroke-opacity="${isMythic ? '0.36' : '0.20'}" stroke-width="1" fill="none">
            <polygon points="90,4 170,90 90,176 10,90"/>
            <polygon points="90,22 152,90 90,158 28,90"/>
            <polygon points="90,40 134,90 90,140 46,90" stroke-opacity="0.4"/>
            <line x1="0" y1="180" x2="90" y2="6"/>
            <line x1="180" y1="180" x2="90" y2="6"/>
          </g>
          <g opacity="${isMythic ? '0.24' : '0.12'}" fill="${strokeAccent}">
            <polygon points="8,180 90,8 172,180" />
            <polygon points="48,180 90,24 132,180" fill="#ffffff" opacity="0.52" />
          </g>
          <!-- Stadium Light Bokeh Orbs & Anamorphic Glint -->
          <g fill="#ffffff" opacity="0.32">
            <circle cx="20" cy="24" r="6.5" />
            <circle cx="158" cy="22" r="8" />
            <circle cx="165" cy="54" r="3.4" fill="${strokeAccent}" opacity="0.8" />
            <circle cx="16" cy="54" r="4" fill="${p.c2}" opacity="0.7" />
          </g>

          <!-- Position-Specific Dynamic Action Layer -->
          ${actionLayer}

          <!-- Sculpted Athletic Shoulder Pads & Jersey -->
          <path d="M22 180 L30 119 Q44 97 68 94 L90 91 L112 94 Q136 97 150 119 L158 180 Z"
                fill="url(#j_${uid})" stroke="${strokeAccent}" stroke-width="2.6" stroke-linejoin="round" />
          <path d="M25 180 L33 121 Q46 100 68 97 L90 94 L112 97 Q134 100 147 121 L155 180 Z"
                fill="url(#mesh_${uid})" />
          <path d="M25 180 L33 121 Q46 100 68 97 L90 94 L112 97 Q134 100 147 121 L155 180 Z"
                fill="url(#jShade_${uid})" />

          <!-- Heroic Rim Highlight on Upper Shoulders -->
          <path d="M32 117 Q46 98 67 95" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2" stroke-linecap="round"/>
          <path d="M148 117 Q134 98 113 95" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2" stroke-linecap="round"/>

          <!-- Pro Shoulder Pad Stripes -->
          <path d="M28 136 Q42 116 60 103" fill="none" stroke="${p.c2}" stroke-width="9.5" stroke-linecap="round" />
          <path d="M152 136 Q138 116 120 103" fill="none" stroke="${p.c2}" stroke-width="9.5" stroke-linecap="round" />
          <path d="M31 143 Q44 124 62 111" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.88" />
          <path d="M149 143 Q136 124 118 111" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.88" />

          <!-- Pro V-Neck Collar, Captain Patch & League Crest -->
          <path d="M54 100 Q90 125 126 100" fill="none" stroke="#000000" stroke-opacity="0.5" stroke-width="7" />
          <path d="M64 96 L90 128 L116 96" fill="none" stroke="${p.c2}" stroke-width="5.8" stroke-linejoin="round" />
          <path d="M67 95 L90 122 L113 95" fill="none" stroke="#ffffff" stroke-opacity="0.86" stroke-width="1.8" stroke-linejoin="round" />
          <polygon points="90,115 94.5,121 90,127 85.5,121" fill="${strokeAccent}" stroke="#020617" stroke-width="0.9" />
          ${captainPatch}

          <!-- Tackle-Twill Jersey Number -->
          <text x="90" y="167" text-anchor="middle" fill="#000000" fill-opacity="0.65" font-family="'Teko','Oswald',sans-serif" font-size="50" font-weight="700" letter-spacing="1" transform="translate(0,2.5)">${p.num}</text>
          <text x="90" y="167" text-anchor="middle" fill="url(#numGrad_${uid})" font-family="'Teko','Oswald',sans-serif" font-size="50" font-weight="700" letter-spacing="1" stroke="#020617" stroke-width="3.8" paint-order="stroke">${p.num}</text>
          <text x="90" y="167" text-anchor="middle" fill="url(#numGrad_${uid})" font-family="'Teko','Oswald',sans-serif" font-size="50" font-weight="700" letter-spacing="1" stroke="${p.c2}" stroke-width="1.5">${p.num}</text>

          <!-- Compression Neck Guard -->
          <rect x="74" y="84" width="32" height="15" rx="6" fill="#090d16" stroke="#1e293b" stroke-width="1.2" />

          <!-- 3D Sculpted Pro Football Helmet -->
          <path d="M52 60 C52 33 69 21 90 21 C111 21 128 33 128 60 C128 77 116 89 90 91 C64 89 52 77 52 60 Z"
                fill="url(#h_${uid})" stroke="${strokeAccent}" stroke-width="2.5" />
          <!-- Center Metallic Helmet Stripe + Side Wing Decals -->
          <path d="M80.5 22 Q90 19 99.5 22 L101.5 55 Q90 52 78.5 55 Z" fill="${p.c2}" />
          <path d="M87.5 21 L92.5 21 L93.5 53 L86.5 53 Z" fill="#ffffff" opacity="0.68" />
          <path d="M56 54 Q61 42 70 39" fill="none" stroke="${p.c2}" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
          <path d="M124 54 Q119 42 110 39" fill="none" stroke="${p.c2}" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
          <!-- Specular Shell Highlights & Earholes -->
          <path d="M61 41 Q70 27 86 27" fill="none" stroke="#ffffff" stroke-width="4.4" stroke-linecap="round" opacity="0.78" />
          <circle cx="56.5" cy="64" r="3.5" fill="#020617" stroke="${p.c2}" stroke-width="1.2" />
          <circle cx="123.5" cy="64" r="3.5" fill="#020617" stroke="${p.c2}" stroke-width="1.2" />

          <!-- Iridescent Oakley-Style Reflective Visor -->
          <path d="M57 60 Q90 51 123 60 Q121 85 90 89 Q59 85 57 60 Z" fill="url(#visor_${uid})" stroke="${strokeAccent}" stroke-width="2" />
          <path d="M63 63 Q89 56.5 115 63" fill="none" stroke="#ffffff" stroke-opacity="0.80" stroke-width="2.3" stroke-linecap="round" />
          <ellipse cx="74" cy="68" rx="7.5" ry="2.2" transform="rotate(-10 74 68)" fill="#ffffff" opacity="0.42" />
          <ellipse cx="106" cy="68" rx="6.5" ry="1.9" transform="rotate(10 106 68)" fill="#ffffff" opacity="0.32" />

          <!-- Padded Chinstrap -->
          <path d="M73 88 Q90 95 107 88" fill="none" stroke="#f8fafc" stroke-width="3.4" stroke-linecap="round" opacity="0.92" />

          <!-- Heavy-Duty Multi-Bar Titanium Facemask -->
          <g fill="none" stroke="#e2e8f0" stroke-linecap="round">
            <path d="M58 67 Q90 76.5 122 67" stroke-width="3.1" />
            <path d="M60.5 76.5 Q90 86 119.5 76.5" stroke-width="2.9" />
            <path d="M67.5 84.5 Q90 91.5 112.5 84.5" stroke-width="2.3" opacity="0.9" />
            <path d="M73 63 L76 89 M90 62 L90 91 M107 63 L104 89" stroke-width="2.7" />
          </g>
          <g fill="#cbd5e1" stroke="#020617" stroke-width="0.8">
            <rect x="54.5" y="64" width="4.8" height="6.2" rx="1.5" />
            <rect x="120.7" y="64" width="4.8" height="6.2" rx="1.5" />
          </g>
        </svg>
      `;
    }

    function buildFrostbiteOverlaySVG(uid) {
      // Sleek vector crystalline ice shards, tapered corner icicles, subtle frosted glass vignette & glowing snowflakes
      return `
        <div class="ice-crystal-overlay">
          <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="frostVignette_${uid}" cx="50%" cy="50%" r="74%">
                <stop offset="56%" stop-color="#e0f2fe" stop-opacity="0" />
                <stop offset="82%" stop-color="#7dd3fc" stop-opacity="0.22" />
                <stop offset="100%" stop-color="#f0f9ff" stop-opacity="0.58" />
              </radialGradient>
              <linearGradient id="shardLight_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
                <stop offset="55%" stop-color="#bae6fd" stop-opacity="0.55" />
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.12" />
              </linearGradient>
              <linearGradient id="shardDeep_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.88" />
                <stop offset="100%" stop-color="#0284c7" stop-opacity="0.2" />
              </linearGradient>
            </defs>
            <rect width="200" height="288" fill="url(#frostVignette_${uid})" />
            <!-- Smooth crystalline shards in top corners -->
            <g stroke="#ffffff" stroke-opacity="0.55" stroke-width="0.6" stroke-linejoin="round">
              <polygon points="0,0 44,0 16,18 0,36" fill="url(#shardLight_${uid})" />
              <polygon points="0,0 24,0 11,48 0,20" fill="url(#shardDeep_${uid})" opacity="0.7" />
              <polygon points="200,0 156,0 184,18 200,36" fill="url(#shardLight_${uid})" />
              <polygon points="200,0 176,0 189,48 200,20" fill="url(#shardDeep_${uid})" opacity="0.7" />
              <!-- Bottom crystalline shards -->
              <polygon points="0,288 46,288 18,268 0,248" fill="url(#shardLight_${uid})" />
              <polygon points="0,288 22,288 10,236 0,264" fill="url(#shardDeep_${uid})" opacity="0.65" />
              <polygon points="200,288 154,288 182,268 200,248" fill="url(#shardLight_${uid})" />
              <polygon points="200,288 178,288 190,236 200,264" fill="url(#shardDeep_${uid})" opacity="0.65" />
              <!-- Delicate tapered top edge icicles -->
              <polygon points="62,0 68,0 65,14" fill="url(#shardDeep_${uid})" />
              <polygon points="88,0 93,0 90.5,9" fill="url(#shardLight_${uid})" />
              <polygon points="118,0 124,0 121,16" fill="url(#shardDeep_${uid})" />
              <polygon points="142,0 146,0 144,8" fill="url(#shardLight_${uid})" />
            </g>
            <!-- Crisp vector snowflakes hugging the corners -->
            <g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-opacity="0.92">
              <g transform="translate(15,17) scale(0.9)">
                <line x1="0" y1="-8" x2="0" y2="8" stroke-width="1.2" />
                <line x1="-7" y1="-4" x2="7" y2="4" stroke-width="1.2" />
                <line x1="-7" y1="4" x2="7" y2="-4" stroke-width="1.2" />
                <circle cx="0" cy="0" r="2.2" fill="#e0f2fe" stroke-width="0.8" />
              </g>
              <g transform="translate(185,17) scale(0.85)">
                <line x1="0" y1="-8" x2="0" y2="8" stroke-width="1.2" />
                <line x1="-7" y1="-4" x2="7" y2="4" stroke-width="1.2" />
                <line x1="-7" y1="4" x2="7" y2="-4" stroke-width="1.2" />
                <circle cx="0" cy="0" r="2.2" fill="#e0f2fe" stroke-width="0.8" />
              </g>
              <g transform="translate(15,271) scale(0.75)">
                <line x1="0" y1="-8" x2="0" y2="8" stroke-width="1.2" />
                <line x1="-7" y1="-4" x2="7" y2="4" stroke-width="1.2" />
                <line x1="-7" y1="4" x2="7" y2="-4" stroke-width="1.2" />
              </g>
              <g transform="translate(185,271) scale(0.75)">
                <line x1="0" y1="-8" x2="0" y2="8" stroke-width="1.2" />
                <line x1="-7" y1="-4" x2="7" y2="4" stroke-width="1.2" />
                <line x1="-7" y1="4" x2="7" y2="-4" stroke-width="1.2" />
              </g>
            </g>
            <!-- Soft specular ice glint dots -->
            <g fill="#ffffff" opacity="0.8">
              <circle cx="32" cy="10" r="1.4" />
              <circle cx="168" cy="12" r="1.2" />
              <circle cx="8" cy="128" r="1.1" />
              <circle cx="192" cy="156" r="1.3" />
              <circle cx="28" cy="276" r="1.1" />
              <circle cx="174" cy="274" r="1.4" />
            </g>
          </svg>
        </div>
      `;
    }

    function buildPixelArcadeOverlaySVG() {
      // Crisp retro 8-bit pixel corners and glowing arcade pips
      return `
        <div class="pixel-arcade-overlay">
          <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <g fill="#22c55e" fill-opacity="0.9">
              <!-- Top-Left Pixel Corner -->
              <rect x="0" y="0" width="24" height="8" /><rect x="0" y="8" width="16" height="8" /><rect x="0" y="16" width="8" height="12" />
              <!-- Top-Right Pixel Corner -->
              <rect x="176" y="0" width="24" height="8" /><rect x="184" y="8" width="16" height="8" /><rect x="192" y="16" width="8" height="12" />
              <!-- Bottom-Left Pixel Corner -->
              <rect x="0" y="280" width="24" height="8" /><rect x="0" y="272" width="16" height="8" /><rect x="0" y="260" width="8" height="12" />
              <!-- Bottom-Right Pixel Corner -->
              <rect x="176" y="280" width="24" height="8" /><rect x="184" y="272" width="16" height="8" /><rect x="192" y="260" width="8" height="12" />
            </g>
            <g fill="#e879f9" fill-opacity="0.85">
              <rect x="24" y="0" width="8" height="4" /><rect x="168" y="0" width="8" height="4" />
              <rect x="24" y="284" width="8" height="4" /><rect x="168" y="284" width="8" height="4" />
              <rect x="8" y="24" width="6" height="6" /><rect x="186" y="24" width="6" height="6" />
              <rect x="8" y="258" width="6" height="6" /><rect x="186" y="258" width="6" height="6" />
            </g>
            <g fill="#fef08a" fill-opacity="0.9">
              <rect x="0" y="128" width="6" height="6" /><rect x="0" y="140" width="4" height="6" />
              <rect x="194" y="128" width="6" height="6" /><rect x="196" y="140" width="4" height="6" />
            </g>
          </svg>
        </div>
      `;
    }

    function getDisplayPlayer(p, variant = 'normal') {
      if (variant === 'custom' && state.customCards) {
        const ov = state.customCards[getCardKey(p.id, 'custom')];
        if (ov) return { ...p, name: ov.name || p.name, num: ov.num !== undefined && ov.num !== '' ? ov.num : p.num, pos: ov.pos || p.pos, team: ov.team || p.team };
      }
      return p;
    }

    function createCardHTML(rawP, opts = {}) {
      const { faceDown = false, count = 0, missing = false, extraClass = '', variant = 'normal', isNew = false, showDupeBadge = false } = opts;
      const p = getDisplayPlayer(rawP, variant);
      const vMeta = VARIANTS[variant] || VARIANTS.normal;
      const displayOvr = getEffectiveOvr(p, variant);
      const statBars = p.stats.map(([lbl, val]) => `
        <div class="stat-pill">
          <div class="stat-pill-top">
            <span class="stat-pill-lbl">${lbl}</span>
            <span class="stat-pill-val">${val}</span>
          </div>
          <div class="stat-pill-track">
            <div class="stat-pill-fill" style="width:${val}%; background: ${val >= 95 ? 'linear-gradient(90deg,#f59e0b,#fde047)' : val >= 88 ? 'linear-gradient(90deg,#0284c7,#38bdf8)' : 'linear-gradient(90deg,#059669,#34d399)'};"></div>
          </div>
        </div>
      `).join('');

      const shortSig = p.name.split(' ').slice(-1)[0];
      const uid = `${p.id}_${Math.random().toString(36).slice(2, 6)}`;

      const eventOverlayHTML = (typeof buildEventOverlayHTML === 'function') ? buildEventOverlayHTML(variant, uid) : '';

      const chemMatch = (!missing && typeof hasSquadChemMatch === 'function') ? hasSquadChemMatch(p, variant) : false;
      const chemBadgeHTML = chemMatch ? '<div class="chem-link-badge">🔗 CHEM</div>' : '';
      const topBadge = variant === 'custom'
        ? '<div class="custom-top-banner">CUSTOM</div>'
        : isNew
        ? '<div class="new-badge">NEW!</div>'
        : showDupeBadge
          ? `<div class="dupe-badge">DUPE +${getSellValue(p.rarity, variant)}</div>`
          : '';

      const cardKey = getCardKey(p.id, variant);
      const gradeScore = (!missing && state.grades && state.grades[cardKey]) ? state.grades[cardKey] : 0;
      const slabOpen = gradeScore ? `<div class="graded-slab"><div class="slab-label ${gradeScore === 10 ? 'slab-10' : ''}"><span>GEM MINT</span><span>PSA ${gradeScore}</span></div>` : '';
      const slabClose = gradeScore ? `</div>` : '';
      return `${slabOpen}
        <div class="card-scene ${missing ? 'missing-card' : ''} ${extraClass}"
             data-player-id="${p.id}"
             data-variant="${variant}"
             data-card-key="${getCardKey(p.id, variant)}"
             data-rarity="${p.rarity}"
             data-revealed="${faceDown ? 'false' : 'true'}">
          <div class="card-3d rarity-${p.rarity} variant-${variant} ${faceDown ? 'is-face-down' : ''}">
            <div class="card-face card-front p-2 sm:p-2.5 text-white">
              ${chemBadgeHTML}
              ${topBadge}
              ${eventOverlayHTML}
              ${(p.rarity === 'epic' || p.rarity === 'legend' || p.rarity === 'goat' || ['holo','auto','galaxy','flames','iron','neon','ice','toxic','pixel','rainbow','forest','music','underwater','rainforest','desert','dark','pink','candy','blackgreen','bluegold'].includes(variant)) ? '<div class="foil-sweep"></div>' : ''}
              <div class="card-holo-prism"></div><div class="card-glare"></div>

              <div class="relative z-10 flex items-start justify-between gap-1">
                <div class="flex items-center gap-1.5">
                  <div class="ovr-shield mut-ovr-cut ${displayOvr > 99 ? 'over-99-shield' : ''} w-9 h-9 sm:w-10 sm:h-10 border flex flex-col items-center justify-center shadow-lg leading-none">
                    <span class="font-display text-2xl sm:text-3xl font-bold leading-none">${displayOvr}</span>
                  </div>
                  <div class="leading-none">
                    <div class="font-cond text-xs font-extrabold tracking-widest text-amber-300">${p.pos}</div>
                    <div class="text-[9px] text-slate-300 font-bold">#${p.num}</div>
                  </div>
                </div>
                <div class="text-right leading-none flex flex-col items-end gap-0.5">
                  <span class="rarity-badge px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shadow inline-block">${p.rarity}</span>
                  ${variant !== 'normal' ? `<span class="variant-badge">${vMeta.label}</span>` : ''}
                  <div class="text-[9px] text-slate-300 font-bold tracking-wider">${p.team}</div>
                </div>
              </div>

              <div class="mut-portrait-frame relative z-10 flex-1 my-1.5 flex items-center justify-center overflow-hidden"
                   style="background: radial-gradient(circle at 50% 54%, ${p.c2}58, ${p.c1}92 64%, #040710 100%);">
                ${variant === 'custom' ? '<div class="custom-question-mark">?</div>' : buildPlayerSVG(p)}
                ${variant === 'jersey' ? `<div class="jersey-swatch" style="background-color:${p.c1};">PATCH</div>` : ''}
                ${variant === 'auto' ? `<div class="auto-signature">${shortSig} #${p.num}</div>` : ''}
                ${count > 1 ? `<span class="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-amber-400/60 text-amber-300 text-[9px] font-extrabold">x${count}</span>` : ''}
                ${p.era === 'G.O.A.T.' || p.era === 'LEGEND' ? `<span class="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[8px] font-extrabold text-amber-200 tracking-wider border border-amber-300/35">${p.era}</span>` : ''}
              </div>

              <div class="mut-nameplate relative z-10 text-center py-0.5 px-1.5 mb-1.5" style="--team-c1:${p.c1}; --team-c2:${p.c2};">
                <div class="font-cond text-sm sm:text-base font-extrabold uppercase tracking-wider leading-tight truncate text-white">${p.name}</div>
              </div>

              <div class="relative z-10 grid grid-cols-2 gap-1">
                ${statBars}
              </div>
            </div>

            <div class="card-face card-back p-3 text-center">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-sky-500 flex items-center justify-center shadow-[0_0_24px_rgba(245,185,66,0.5)] mb-3 border-2 border-white/60">
                <span class="font-display text-4xl text-slate-950 font-bold leading-none">GL</span>
              </div>
              <div class="px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/80 text-amber-200 text-[10px] sm:text-xs font-extrabold tracking-widest uppercase animate-pulse shadow-lg">
                TAP TO REVEAL
              </div>
              <div class="text-[9px] uppercase tracking-[0.22em] text-slate-300 font-bold mt-2">${p.rarity} • ${vMeta.label}</div>
            </div>
          </div>
        </div>
      ${slabClose}`;
    }

    function attachCardTilt(sceneEl) {
      if (IS_TOUCH_DEVICE) return;
      sceneEl.addEventListener('pointermove', (e) => {
        if (sceneEl.dataset.revealed !== 'true') return;
        const card = sceneEl.querySelector('.card-3d');
        if (!card) return;
        const rect = sceneEl.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const rotY = (px - 0.5) * 24;
        const rotX = (0.5 - py) * 22;
        card.classList.add('is-tilting');
        card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });

      sceneEl.addEventListener('pointerleave', () => {
        const card = sceneEl.querySelector('.card-3d');
        if (!card) return;
        card.classList.remove('is-tilting');
        if (sceneEl.dataset.revealed === 'true') card.style.transform = '';
      });
    }

    /* =========================================================================
       6. NAVIGATION & HUD
       ========================================================================= */
    function switchTab(tab) {
      ['store', 'binder', 'play', 'lab', 'trophies', 'profile', 'rankings', 'trade', 'chat', 'player-profile', 'shop', 'feedback'].forEach(t => {
        const el = document.getElementById(`tab-${t}`);
        if (el) el.classList.toggle('hidden', t !== tab);
      });
      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      if (tab === 'binder') renderBinder();
      if (tab === 'play') renderLineup();
      if (tab === 'lab') renderLab();
      if (tab === 'store') renderDailyMissions();
      if (tab === 'trophies') renderTrophies();
      if (tab === 'profile') renderProfilePage();
      if (tab === 'rankings') { if (window.__rankEntity === 'leagues') renderTopLeaguesRankings(); else loadFullRankingsPage(); }
      if (tab === 'trade') loadFullTradePage();
      if (tab === 'shop') renderGemShop();
      if (tab === 'chat') { if (!window.__chatEnabled) showToast('Chat is turned OFF in ••• Settings.'); else subscribeChatFeed(); }
      start3DTrophyLoop();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function getUniqueOwnedCount() {
      return Object.values(state.collection).filter(c => c > 0).length;
    }

    function getTotalCardVariantsCount() {
      return PLAYERS.length * Object.keys(VARIANTS).length;
    }

    function getDuplicateCount() {
      return Object.values(state.collection).reduce((acc, c) => acc + Math.max(0, c - 1), 0);
    }

    function getLineupEntry(slot) {
      const raw = state.lineup[slot];
      if (!raw) return null;
      const { playerId, variant } = parseCardKey(raw);
      const player = PLAYERS.find(x => x.id === playerId);
      if (!player) return null;
      return { player, variant, key: getCardKey(player.id, variant) };
    }

    function getSquadChemistry() {
      const teamCounts = {};
      const varCounts = {};
      SLOTS.forEach(slot => {
        const entry = getLineupEntry(slot);
        if (!entry) return;
        const t = entry.player.team;
        teamCounts[t] = (teamCounts[t] || 0) + 1;
        if (entry.variant !== 'normal') varCounts[entry.variant] = (varCounts[entry.variant] || 0) + 1;
      });
      let bonus = 0;
      const reasons = [];
      if (Object.values(teamCounts).some(c => c >= 2)) { bonus += 2; reasons.push('Team'); }
      if (Object.values(varCounts).some(c => c >= 2)) { bonus += 1; reasons.push('Variant'); }
      return { bonus, label: reasons.length ? `+${bonus} ${reasons.join('+')}` : '' };
    }

    function getSquadOvr() {
      let sum = 0, count = 0;
      SLOTS.forEach(slot => {
        const entry = getLineupEntry(slot);
        if (entry) { sum += getEffectiveOvr(entry.player, entry.variant); count++; }
      });
      if (!count) return 0;
      return Math.min(115, Math.round(sum / count) + getSquadChemistry().bonus);
    }

    function updateHUD() {
      document.getElementById('coinDisplay').textContent = state.coins.toLocaleString();
      const sPill = document.getElementById('dailyStreakPill');
      const sCnt = document.getElementById('dailyStreakCount');
      if (sPill && sCnt) {
        sCnt.textContent = state.dailyStreak || 1;
        sPill.classList.remove('hidden');
      }
      const ovr = getSquadOvr();
      const hOvr = document.getElementById('headerOvr');
      if (hOvr) hOvr.textContent = ovr > 0 ? ovr : '--';
      const hTeamName = document.getElementById('headerTeamName');
      if (hTeamName) hTeamName.textContent = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const hLogoBox = document.getElementById('headerTeamLogoBox');
      if (hLogoBox && typeof buildTeamLogoSVG === 'function') {
        const lIdx = Math.max(0, TEAM_LOGOS.indexOf(state.squadLogo || '🏈'));
        hLogoBox.innerHTML = buildTeamLogoSVG(state.squadLogo || '🏈', lIdx, state.squadColor || '#f5b942').replace('w-9 h-9', 'w-7 h-7');
      }
      document.getElementById('storeCollectionStat').textContent = `${getUniqueOwnedCount()}/${getTotalCardVariantsCount()}`;
      const freeBanner = document.getElementById('freePacksBanner');
      const freeBadge = document.getElementById('navFreePackBadge');
      if (state.freePacks > 0) {
        freeBanner.classList.remove('hidden');
        document.getElementById('freePackCount').textContent = state.freePacks;
        freeBadge.classList.remove('hidden');
        freeBadge.textContent = state.freePacks;
      } else {
        freeBanner.classList.add('hidden');
        freeBadge.classList.add('hidden');
      }
    }

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
    }

    /* =========================================================================
       7. PACK SHOP & TAP-TO-REVEAL
       ========================================================================= */
    let activePack = null;
    let currentPulledCards = [];

    function buildPackArtSVG(pk) {
      const id = (pk && pk.id) || 'starter';
      const border = (pk && pk.border) || '#f5b942';
      const accent = (pk && pk.accent) || '#fde047';
      const uid = `pk_${id}_${Math.random().toString(36).slice(2,6)}`;

      let emblem = '';
      if (id === 'vault') {
        // Obsidian Crown + Twin Lightning Bolts
        emblem = `
          <g stroke="${accent}" stroke-opacity="0.24" stroke-width="1.2">
            <line x1="10" y1="10" x2="110" y2="110"/><line x1="110" y1="10" x2="10" y2="110"/>
          </g>
          <polygon points="60,8 108,34 108,86 60,112 12,86 12,34" fill="url(#pShield_${uid})" stroke="${accent}" stroke-width="2.6"/>
          <polygon points="60,16 100,38 100,82 60,104 20,82 20,38" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.1"/>
          <path d="M32 76 L37 42 L50 56 L60 34 L70 56 L83 42 L88 76 Z" fill="url(#pGold_${uid})" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/>
          <rect x="33" y="80" width="54" height="6" rx="2" fill="url(#pGold_${uid})"/>
          <circle cx="60" cy="64" r="5" fill="#ef4444" stroke="#fef08a" stroke-width="1.4"/>`;
      } else if (id === 'allpro') {
        // 24K Gold Championship Star Crest
        emblem = `
          <g opacity="0.22" fill="#fef08a">
            <polygon points="60,0 70,60 50,60"/><polygon points="60,120 70,60 50,60"/>
            <polygon points="0,60 60,50 60,70"/><polygon points="120,60 60,50 60,70"/>
          </g>
          <path d="M60 10 L104 28 L96 82 L60 110 L24 82 L16 28 Z" fill="url(#pShield_${uid})" stroke="#fef08a" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="60,26 69,48 93,50 75,66 80,89 60,77 40,89 45,66 27,50 51,48" fill="url(#pGold_${uid})" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/>`;
      } else if (id === 'pro') {
        // Chrome Winged Tactical Shield
        emblem = `
          <path d="M60 12 L104 26 L100 76 L60 108 L20 76 L16 26 Z" fill="url(#pShield_${uid})" stroke="#e2e8f0" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M26 42 H94 L84 53 H36 Z M32 58 H88 L79 69 H41 Z M40 74 H80 L71 84 H49 Z" fill="#f8fafc" opacity="0.92"/>
          <circle cx="60" cy="34" r="6" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>`;
      } else if (id.startsWith('event_')) {
        // Radiant Event Starburst Shield
        emblem = `
          <polygon points="60,6 76,26 104,22 96,50 114,70 90,82 84,110 60,96 36,110 30,82 6,70 24,50 16,22 44,26" fill="url(#pShield_${uid})" stroke="${accent}" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="60,28 74,50 96,60 74,70 60,92 46,70 24,60 46,50" fill="${accent}" stroke="#ffffff" stroke-width="1.4"/>`;
      } else {
        // Starter Bronze Pro Football Emblem
        emblem = `
          <path d="M60 10 L102 26 L94 82 L60 108 L26 82 L18 26 Z" fill="url(#pShield_${uid})" stroke="${border}" stroke-width="2.6" stroke-linejoin="round"/>
          <g transform="translate(60,58) rotate(-32)">
            <ellipse cx="0" cy="0" rx="28" ry="17" fill="url(#pBall_${uid})" stroke="#fde68a" stroke-width="2"/>
            <path d="M-13 -13 Q-6 0 -13 13 M13 -13 Q6 0 13 13" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.85"/>
            <path d="M-10 0 L10 0 M-6 -4.5 L-6 4.5 M0 -4.5 L0 4.5 M6 -4.5 L6 4.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
          </g>`;
      }

      return `
        <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pShield_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${border}"/>
              <stop offset="50%" stop-color="#1e293b"/>
              <stop offset="100%" stop-color="#020617"/>
            </linearGradient>
            <linearGradient id="pGold_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef9c3"/>
              <stop offset="50%" stop-color="#fbbf24"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <radialGradient id="pBall_${uid}" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#ea580c"/>
              <stop offset="60%" stop-color="#9a3412"/>
              <stop offset="100%" stop-color="#431407"/>
            </radialGradient>
          </defs>
          ${emblem}
        </svg>`;
    }

    function renderStore() {
      const coinSvg = `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f59e0b" stroke="#fef08a" stroke-width="1.6"/><text x="12" y="15.5" text-anchor="middle" fill="#451a03" font-family="Inter,sans-serif" font-size="10" font-weight="900">G</text></svg>`;
      document.getElementById('packsGrid').innerHTML = PACKS.map(pk => {
        const guaranteeTag = pk.guaranteedMin ? `1x GUARANTEED ${pk.guaranteedMin.toUpperCase()}+` : '5 PRO FOIL CARDS';
        return `
        <div onclick="buyPack('${pk.id}')" role="button" tabindex="0" class="pack-wrapper pack-retail-sleeve flex flex-col justify-between border-2 cursor-pointer active:scale-95" style="background:${pk.gradient}; border-color:${pk.border}; min-height: 335px;">
          <div class="pack-teeth-top"></div>
          <div class="relative z-10 text-center space-y-2 px-4 py-3.5 flex-1 flex flex-col items-center justify-center">
            <div class="w-full flex items-center justify-between text-[8px] font-black uppercase tracking-[0.18em] px-1">
              <span class="px-2 py-0.5 rounded bg-black/60 border border-white/25" style="color:${pk.accent};">2026 SERIES</span>
              <span class="px-2 py-0.5 rounded bg-white/15 border border-white/30 text-white">HOLO SEAL</span>
            </div>
            <div class="my-1.5 transform transition-transform duration-300 group-hover:scale-105">${buildPackArtSVG(pk)}</div>
            <div class="font-display text-4xl text-white leading-none tracking-wide drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]">${pk.name}</div>
            <div class="px-2.5 py-0.5 rounded-full bg-black/55 border border-white/20 text-[9.5px] font-extrabold tracking-wider uppercase" style="color:${pk.accent};">${guaranteeTag}</div>
            <div class="text-[11px] font-medium text-white/80 px-1">${pk.desc}</div>
          </div>
          <div class="relative z-10 px-4 pb-3 space-y-1.5">
            <div class="w-full py-2.5 rounded-xl bg-gradient-to-b from-white via-slate-100 to-slate-200 text-slate-950 font-extrabold text-sm shadow-lg flex items-center justify-center gap-1.5 border border-white">${coinSvg}<span>${pk.price.toLocaleString()}</span></div>
            <div class="flex gap-1.5">
              <button type="button" onclick="event.stopPropagation(); buyMultiPack('${pk.id}', 3)" class="flex-1 py-1.5 rounded-lg bg-black/65 hover:bg-black/85 border border-white/25 text-white text-[10px] font-extrabold uppercase tracking-wider transition">Open 3x</button>
              <button type="button" onclick="event.stopPropagation(); buyMultiPack('${pk.id}', 5)" class="flex-1 py-1.5 rounded-lg bg-black/65 hover:bg-black/85 border border-amber-300/45 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider transition">Open 5x</button>
            </div>
          </div>
          <div class="pack-teeth-bottom"></div>
        </div>
      `;
      }).join('');
    }

    function openFreePack() {
      if (state.freePacks <= 0) return;
      state.freePacks--;
      saveState();
      launchPackModal(PACKS[0]);
    }

    function buyPack(id) {
      const pk = PACKS.find(p => p.id === id);
      if (!pk) return;
      if (state.coins < pk.price) { showToast('Not enough Coins! Win a Showdown or sell duplicates.'); return; }
      state.coins -= pk.price;
      saveState();
      launchPackModal(pk);
    }

    function launchPackModal(pk) {
      activePack = pk;
      document.getElementById('packModalTitle').textContent = pk.name.toUpperCase();
      const vis = document.getElementById('ripPackVisual');
      vis.style.background = 'transparent';
      vis.style.borderColor = 'transparent';
      vis.classList.remove('pack-ripping', 'shaking');
      vis.innerHTML = `
        <div class="pack-top-piece" style="background:${pk.gradient}; border-color:${pk.border};">
          <div class="pack-teeth-top"></div>
          <div class="pack-tear-label">✂ TEAR HERE ✂</div>
        </div>
        <div class="pack-open-mouth"></div>
        <div class="pack-burst-glow"></div>
        <div class="flying-card-dummy" style="--fly-x:-115px; --fly-r:-26deg; --fly-delay:0.30s;">GL</div>
        <div class="flying-card-dummy" style="--fly-x:-58px;  --fly-r:-12deg; --fly-delay:0.36s;">GL</div>
        <div class="flying-card-dummy" style="--fly-x:0px;    --fly-r:2deg;   --fly-delay:0.32s;">GL</div>
        <div class="flying-card-dummy" style="--fly-x:58px;   --fly-r:14deg;  --fly-delay:0.38s;">GL</div>
        <div class="flying-card-dummy" style="--fly-x:115px;  --fly-r:28deg;  --fly-delay:0.42s;">GL</div>
        <div class="pack-body-piece" style="background:${pk.gradient}; border-color:${pk.border};">
          <div class="relative z-10 flex-1 flex flex-col items-center justify-center p-4 gap-2">
            <div class="px-3 py-0.5 rounded-full bg-black/45 border border-white/25 text-[9px] font-extrabold uppercase tracking-[0.22em]" style="color:${pk.accent};">SEALED FOIL PACK</div>
            <div class="my-1">${buildPackArtSVG(pk)}</div>
            <div class="font-display text-4xl text-white tracking-wider drop-shadow">${pk.name}</div>
            <div class="text-xs font-bold uppercase tracking-widest" style="color:${pk.accent};">${pk.cards} HOLO CARDS</div>
          </div>
          <div class="pack-teeth-bottom"></div>
        </div>
      `;
      document.getElementById('packRipStage').classList.remove('hidden');
      document.getElementById('packRevealStage').classList.add('hidden');
      document.getElementById('packModal').classList.remove('hidden');
    }

    function rollRarity(odds, minR = null) {
      const order = ['common', 'rare', 'epic', 'legend', 'goat'];
      const r = Math.random();
      let sum = 0, pick = 'common';
      for (const t of order) { sum += odds[t] || 0; if (r <= sum) { pick = t; break; } }
      if (minR && RARITY_ORDER[pick] < RARITY_ORDER[minR]) return minR;
      return pick;
    }

    function ripOpenPack() {
      const vis = document.getElementById('ripPackVisual');
      if (vis.classList.contains('pack-ripping')) return;
      if (!state.fastRip) {
        vis.classList.add('shaking');
        setTimeout(() => {
          vis.classList.remove('shaking');
          void vis.offsetWidth;
          vis.classList.add('pack-ripping');
        }, 240);
      }
      sfxPackRip();

      setTimeout(() => {
        vis.classList.remove('shaking');
        vis.classList.remove('pack-ripping');
        triggerFlash();
        const pkId = activePack.id || '';
        const burstPalette = pkId.includes('galaxy') ? ['#a855f7','#ec4899','#38bdf8','#ffffff'] :
          pkId.includes('flames') ? ['#ef4444','#f97316','#fde047','#ffffff'] :
          pkId.includes('toxic') ? ['#84cc16','#bef264','#10b981','#ffffff'] :
          pkId.includes('ice') ? ['#e0f2fe','#38bdf8','#bae6fd','#ffffff'] :
          pkId.includes('iron') ? ['#e2e8f0','#94a3b8','#475569','#ffffff'] :
          pkId.includes('neon') ? ['#22d3ee','#f472b6','#cffafe','#ffffff'] :
          ['#fbbf24', '#38bdf8', '#ef4444', '#34d399', '#ffffff'];
        spawnBurst(window.innerWidth / 2, window.innerHeight / 2, burstPalette, 78);

        state.packsOpened = (state.packsOpened || 0) + 1;
        ensureTodayProgress(); state.dailyProgress.packs++;
        currentPulledCards = [];
        for (let i = 0; i < activePack.cards; i++) {
          const minR = (i === activePack.cards - 1) ? activePack.guaranteedMin : null;
          const rarity = rollRarity(activePack.odds, minR);
          const isEventPack = activePack.id && activePack.id.startsWith('event_');
          const variant = Math.random() < 0.02 ? 'custom' : rollVariant(activePack.variantOdds, isEventPack);
          const pool = PLAYERS.filter(p => p.rarity === rarity);
          const player = pool[Math.floor(Math.random() * pool.length)];
          const key = getCardKey(player.id, variant);
          const isNew = (state.collection[key] || 0) === 0;
          currentPulledCards.push({ ...player, variant, isNew });
          if (isNew) { ensureTodayProgress(); state.dailyProgress.newCards++; }
          const effOvr = getEffectiveOvr(player, variant);
          if (effOvr > (state.bestOvrPulled || 0)) state.bestOvrPulled = effOvr;
          state.collection[key] = (state.collection[key] || 0) + 1;
        }
        saveState();

        const grid = document.getElementById('revealCardsGrid');
        grid.innerHTML = currentPulledCards.map((p, idx) => `
          <div class="w-full max-w-[205px] deal-in" style="animation-delay:${idx * 65}ms">
            ${createCardHTML(p, { faceDown: true, variant: p.variant, isNew: p.isNew, showDupeBadge: !p.isNew })}
          </div>
        `).join('');

        grid.querySelectorAll('.card-scene').forEach((sceneEl, idx) => {
          const player = currentPulledCards[idx];
          attachCardTilt(sceneEl);
          sceneEl.addEventListener('click', () => {
            if (sceneEl.dataset.revealed === 'false') revealCardElement(sceneEl, player);
            else openInspectModal(player.id, player.variant);
          });
        });

        document.getElementById('packRipStage').classList.add('hidden');
        document.getElementById('packRevealStage').classList.remove('hidden');
        if (state.fastRip) revealAllCards();
      }, state.fastRip ? 60 : 1220);
    }

    function revealCardElement(sceneEl, player) {
      if (sceneEl.dataset.revealed === 'true') return;
      sceneEl.dataset.revealed = 'true';
      const card3d = sceneEl.querySelector('.card-3d');
      if (card3d) { card3d.classList.remove('is-face-down'); card3d.style.transform = ''; }
      if (player.rarity === 'goat' || player.variant === 'auto') { sfxStadiumHype(); triggerFlash(); }
      else sfxCardReveal(player.rarity);

      const rect = sceneEl.getBoundingClientRect();
      const burstColors =
        player.rarity === 'goat' ? ['#ef4444', '#fde047', '#ffffff', '#f59e0b'] :
        player.rarity === 'legend' ? ['#38bdf8', '#f0abfc', '#fde047', '#34d399'] :
        player.rarity === 'epic' ? ['#fbbf24', '#fef08a', '#ffffff'] :
        player.rarity === 'rare' ? ['#e2e8f0', '#38bdf8'] : ['#cd7f32', '#fde68a'];
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, burstColors, player.rarity === 'goat' || player.rarity === 'legend' ? 56 : 26);
    }

    function revealAllCards() {
      document.querySelectorAll('#revealCardsGrid .card-scene').forEach((sceneEl, idx) => {
        if (sceneEl.dataset.revealed === 'false') setTimeout(() => revealCardElement(sceneEl, currentPulledCards[idx]), idx * 120);
      });
    }

    function closePackModal() {
      document.getElementById('packModal').classList.add('hidden');
      renderBinder();
    }

    /* =========================================================================
       8. PAGINATED BINDER & INSPECT MODAL
       ========================================================================= */
    let inspectedPlayerId = null;
    let inspectedVariant = 'normal';
    const BINDER_PAGE_SIZE = 25;
    let binderLimit = BINDER_PAGE_SIZE;

    function resetAndRenderBinder() {
      binderLimit = BINDER_PAGE_SIZE;
      renderBinder();
    }

    function loadMoreBinderCards() {
      binderLimit += BINDER_PAGE_SIZE;
      renderBinder();
    }

    function renderBinder() {
      const search = document.getElementById('searchInput').value.trim().toLowerCase();
      const rF = document.getElementById('filterRarity').value;
      const pF = document.getElementById('filterPos').value;
      const tF = document.getElementById('filterTeam') ? document.getElementById('filterTeam').value : 'all';
      const vF = document.getElementById('filterVariant').value;
      const oF = document.getElementById('filterOwned').value;
      const sort = document.getElementById('sortBy').value;
      const onlyGraded = (window.__quickFilterMode === 'graded');

      const totalCards = getTotalCardVariantsCount();
      const owned = getUniqueOwnedCount();
      const pct = Math.round((owned / totalCards) * 100);
      document.getElementById('binderProgressText').textContent = `${owned} / ${totalCards}`;
      document.getElementById('binderPercent').textContent = `${pct}% Complete`;
      document.getElementById('binderProgressBar').style.width = `${pct}%`;
      document.getElementById('dupeCountBadge').textContent = getDuplicateCount();
      renderShowcase();
      renderMilestones();

      const variantKeys = Object.keys(VARIANTS);
      let list = [];
      PLAYERS.forEach(p => {
        variantKeys.forEach(variant => {
          const key = getCardKey(p.id, variant);
          const count = state.collection[key] || 0;
          if (search && !p.name.toLowerCase().includes(search) && !p.team.toLowerCase().includes(search)) return;
          if (rF !== 'all' && p.rarity !== rF) return;
          if (pF !== 'all' && p.pos !== pF) return;
          if (tF !== 'all' && p.team !== tF) return;
          if (vF !== 'all' && variant !== vF) return;
          if (oF === 'owned' && count === 0) return;
          if (oF === 'missing' && count > 0) return;
          if (onlyGraded && !(state.grades && state.grades[key])) return;
          list.push({ player: p, variant, count });
        });
      });

      list.sort((a, b) => {
        if (sort === 'ovr-desc') return getEffectiveOvr(b.player, b.variant) - getEffectiveOvr(a.player, a.variant) || variantKeys.indexOf(a.variant) - variantKeys.indexOf(b.variant);
        if (sort === 'rarity-desc') return RARITY_ORDER[b.player.rarity] - RARITY_ORDER[a.player.rarity] || b.player.ovr - a.player.ovr;
        return a.player.name.localeCompare(b.player.name) || variantKeys.indexOf(a.variant) - variantKeys.indexOf(b.variant);
      });

      const grid = document.getElementById('binderGrid');
      const loadWrap = document.getElementById('binderLoadMoreWrap');
      if (!list.length) {
        grid.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400">No cards match your filters.</div>`;
        loadWrap.classList.add('hidden');
        return;
      }

      const visible = list.slice(0, binderLimit);
      grid.innerHTML = visible.map(({ player, variant, count }) => createCardHTML(player, { count, missing: count === 0, variant })).join('');

      const remaining = list.length - visible.length;
      if (remaining > 0) {
        loadWrap.classList.remove('hidden');
        document.getElementById('binderRemainingCount').textContent = remaining;
      } else {
        loadWrap.classList.add('hidden');
      }

      grid.querySelectorAll('.card-scene').forEach(sc => {
        const pid = sc.dataset.playerId;
        const pVar = sc.dataset.variant || 'normal';
        const ownedCount = state.collection[getCardKey(pid, pVar)] || 0;
        attachCardTilt(sc);
        sc.addEventListener('click', () => {
          if (ownedCount > 0) openInspectModal(pid, pVar);
          else showToast(`Open packs in the Shop to pull ${VARIANTS[pVar].label} ${PLAYERS.find(x => x.id === pid).name}!`);
        });
      });
    }

    function openInspectModal(id, variant = 'normal') {
      const p = PLAYERS.find(x => x.id === id);
      if (!p) return;
      inspectedPlayerId = id;
      inspectedVariant = variant;
      const count = state.collection[getCardKey(id, variant)] || 0;
      const vMeta = VARIANTS[variant] || VARIANTS.normal;
      const slot = document.getElementById('inspectCardSlot');
      slot.innerHTML = createCardHTML(p, { count, variant });
      const sc = slot.querySelector('.card-scene');
      if (sc) attachCardTilt(sc);

      const pill = document.getElementById('inspectRarityPill');
      pill.textContent = `${p.rarity} • ${vMeta.label}`;
      pill.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-slate-800 text-amber-300 border border-amber-400/40';
      const dp = getDisplayPlayer(p, variant);
      document.getElementById('inspectName').textContent = dp.name;
      document.getElementById('inspectMeta').textContent = `${dp.pos} • #${dp.num} • ${dp.team} • ${getEffectiveOvr(p, variant)} OVR`;
      const editCustomBtn = document.getElementById('inspectEditCustomBtn');
      if (editCustomBtn) editCustomBtn.classList.toggle('hidden', variant !== 'custom');
      document.getElementById('inspectBio').textContent = p.bio;
      document.getElementById('inspectCount').textContent = count;
      const sellVal = getSellValue(p.rarity, variant);
      document.getElementById('inspectValue').textContent = sellVal;
      const sellBtn = document.getElementById('inspectSellBtn');
      sellBtn.textContent = `Sell Dupe (+${sellVal} 🪙)`;
      const gradeBtn = document.getElementById('inspectGradeBtn');
      const curGrade = (state.grades && state.grades[getCardKey(id, variant)]) || 0;
      if (gradeBtn) {
        if (curGrade) {
          gradeBtn.textContent = `💎 Graded: PSA ${curGrade}`;
          gradeBtn.disabled = true;
        } else {
          gradeBtn.textContent = '💎 Grade (150 🪙)';
          gradeBtn.disabled = false;
        }
      }
      document.getElementById('inspectSellBtn').disabled = count <= 1;
      const favBtn = document.getElementById('inspectFavBtn');
      const isFav = Array.isArray(state.favorites) && state.favorites.includes(getCardKey(id, variant));
      if (favBtn) favBtn.textContent = isFav ? '★ Pinned' : '☆ Pin';
      const backFace = slot.querySelector('.card-back');
      if (backFace) {
        const cardKey = getCardKey(id, variant);
        const isStarter = Object.values(state.lineup || {}).includes(cardKey);
        const tags = [];
        if (isStarter) tags.push('<span class="back-tag back-tag-starter">STARTER</span>');
        if (isFav) tags.push('<span class="back-tag back-tag-pinned">PINNED</span>');
        if (curGrade) tags.push(`<span class="back-tag back-tag-psa">PSA ${curGrade}</span>`);
        const backStatsHTML = dp.stats.map(([lbl, val]) => {
          const barCol = val >= 95 ? 'linear-gradient(90deg,#f59e0b,#fde047)' : val >= 88 ? 'linear-gradient(90deg,#0284c7,#38bdf8)' : 'linear-gradient(90deg,#059669,#34d399)';
          return `<div class="back-stat-cell"><div class="back-stat-head"><span class="text-slate-400">${lbl}</span><span class="text-white">${val}</span></div><div class="back-stat-bar"><div style="width:${val}%;background:${barCol};"></div></div></div>`;
        }).join('');
        backFace.innerHTML = `
          <div class="card-back-pro">
            <div class="cb-top-stripe">
              <div class="cb-num">#${dp.num}</div>
              <div class="cb-title-group">
                <div class="cb-name">${dp.name}</div>
                <div class="cb-sub">${dp.pos} • ${dp.team} • ${p.era}</div>
              </div>
              <div class="cb-ovr">${getEffectiveOvr(p, variant)}</div>
            </div>
            <div class="cb-badges">
              <span class="cb-pill cb-pill-rarity">${p.rarity.toUpperCase()}</span>
              ${isStarter ? '<span class="cb-pill cb-pill-green">STARTER</span>' : ''}
              ${isFav ? '<span class="cb-pill cb-pill-gold">PINNED</span>' : ''}
              ${curGrade ? `<span class="cb-pill cb-pill-blue">PSA ${curGrade}</span>` : ''}
            </div>
            <div class="cb-stats-box">
              ${dp.stats.map(([lbl, val]) => {
                const col = val >= 95 ? '#fde047' : val >= 88 ? '#38bdf8' : '#34d399';
                return `<div class="cb-stat-row">
                  <span class="cb-stat-lbl">${lbl}</span>
                  <div class="cb-stat-track"><div style="width:${val}%;background:${col};"></div></div>
                  <span class="cb-stat-val">${val}</span>
                </div>`;
              }).join('')}
            </div>
            <div class="cb-bio">${p.bio}</div>
            <div class="cb-footer">
              <span>GRIDIRON LEGENDS • v3.8.3</span>
              <span>${state.wins}W–${state.losses}L</span>
            </div>
          </div>`;
      }
      document.getElementById('inspectModal').classList.remove('hidden');
    }

    function closeInspectModal() { document.getElementById('inspectModal').classList.add('hidden'); }

    function sellInspectDuplicate() {
      if (!inspectedPlayerId) return;
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      if ((state.collection[key] || 0) <= 1) return;
      const p = PLAYERS.find(x => x.id === inspectedPlayerId);
      state.collection[key]--;
      const val = getSellValue(p.rarity, inspectedVariant);
      state.coins += val;
      saveState();
      sfxCoin();
      openInspectModal(inspectedPlayerId, inspectedVariant);
      renderBinder();
      showToast(`Sold duplicate ${VARIANTS[inspectedVariant].label} ${p.name} for +${val} Coins!`);
    }

    function quickSellAllDuplicates() {
      let earned = 0, sold = 0;
      for (const [k, c] of Object.entries(state.collection)) {
        if (c > 1) {
          const { playerId, variant } = parseCardKey(k);
          const p = PLAYERS.find(x => x.id === playerId);
          const val = getSellValue(p ? p.rarity : 'common', variant);
          earned += (c - 1) * val;
          sold += (c - 1);
          state.collection[k] = 1;
        }
      }
      if (!sold) { showToast('No duplicates to sell right now.'); return; }
      state.coins += earned;
      saveState();
      sfxCoin();
      renderBinder();
      showToast(`Sold ${sold} duplicate(s) for +${earned.toLocaleString()} Coins!`);
    }

    /* =========================================================================
       9. LINEUP, VARIANTS IN SHOWDOWN & PLAYOFF BRACKET
       ========================================================================= */
    
    
    

    function renderLineup() {
      document.getElementById('squadOvrDisplay').textContent = getSquadOvr() || '--';
      const chem = getSquadChemistry();
      const chemEl = document.getElementById('chemistryBadge');
      if (chemEl) {
        if (chem.bonus > 0) { chemEl.textContent = chem.label; chemEl.classList.remove('hidden'); }
        else { chemEl.classList.add('hidden'); }
      }
      document.getElementById('recordDisplay').textContent = `${state.wins}W`;
      document.getElementById('lossDisplay').textContent = `${state.losses}L`;
      const rIdx = Math.min(3, state.playoffRound || 0);
      document.getElementById('playoffStageText').textContent = `Round ${rIdx + 1} of 4 • ${PLAYOFF_ROUNDS[rIdx]}`;
      document.getElementById('playoffRoundNum').textContent = rIdx + 1;

      const ringBadge = document.getElementById('ringBadge');
      if ((state.rings || 0) > 0) {
        ringBadge.classList.remove('hidden');
        document.getElementById('ringCountDisplay').textContent = state.rings;
      } else {
        ringBadge.classList.add('hidden');
      }

      const nameBadge = document.getElementById('squadNameBadge');
      if (nameBadge) {
        const logoIdx = Math.max(0, TEAM_LOGOS.indexOf(state.squadLogo));
        nameBadge.innerHTML = `<span class="inline-flex items-center gap-1.5 align-middle">${buildTeamLogoSVG(state.squadLogo, logoIdx, state.squadColor || '#f5b942').replace('w-9 h-9', 'w-5 h-5')}<span>${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}</span></span>`;
        const sb = document.getElementById('streakBonusBadge');
        if (sb) {
          if (state.winStreak >= 5) { sb.textContent = '🔥 +50% Coins'; sb.classList.remove('hidden'); }
          else if (state.winStreak >= 3) { sb.textContent = '🔥 +25% Coins'; sb.classList.remove('hidden'); }
          else { sb.classList.add('hidden'); }
        }
        nameBadge.style.borderColor = state.squadColor || '#f5b942';
        nameBadge.style.color = state.squadColor || '#f5b942';
      }

      const container = document.getElementById('lineupSlots');
      container.innerHTML = SLOTS.map(slot => {
        const entry = getLineupEntry(slot);
        if (!entry) {
          return `
            <div onclick="openPicker('${slot}')" class="aspect-[2.5/3.6] rounded-2xl border-2 border-dashed border-slate-600 hover:border-sky-400 bg-slate-900/60 flex flex-col items-center justify-center cursor-pointer transition p-3 text-center">
              <div class="text-3xl mb-1 opacity-70">➕</div>
              <div class="font-display text-2xl text-slate-200">${slot}</div>
              <div class="text-[11px] text-slate-500">Tap to assign</div>
            </div>
          `;
        }
        return `
          <div class="space-y-1.5" data-slot="${slot}">
            ${createCardHTML(entry.player, { variant: entry.variant })}
            <div class="text-center text-[10px] font-bold text-slate-300 uppercase tracking-wider">${slot} • ${VARIANTS[entry.variant].label}</div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-slot]').forEach(wrap => {
        const sc = wrap.querySelector('.card-scene');
        if (sc) {
          attachCardTilt(sc);
          sc.addEventListener('click', () => openPicker(wrap.dataset.slot));
        }
      });
    }

    function autoFillLineup() {
      let filled = 0;
      SLOTS.forEach(slot => {
        const owned = [];
        Object.entries(state.collection).forEach(([key, count]) => {
          if (count <= 0) return;
          const { playerId, variant } = parseCardKey(key);
          const p = PLAYERS.find(x => x.id === playerId && x.pos === slot);
          if (p) owned.push({ key, ovr: getEffectiveOvr(p, variant), rarity: RARITY_ORDER[p.rarity] });
        });
        owned.sort((a, b) => b.ovr - a.ovr || b.rarity - a.rarity);
        if (owned.length) { state.lineup[slot] = owned[0].key; filled++; }
      });
      saveState();
      renderLineup();
      showToast(filled ? `Auto-filled ${filled}/5 best cards (variants included)!` : 'Open a pack first to get players!');
    }

    function openPicker(slot) {
      document.getElementById('pickerTitle').textContent = `SELECT ${slot}`;
      const eligible = [];
      Object.entries(state.collection).forEach(([key, count]) => {
        if (count <= 0) return;
        const { playerId, variant } = parseCardKey(key);
        const p = PLAYERS.find(x => x.id === playerId && x.pos === slot);
        if (p) eligible.push({ player: p, variant, key, effOvr: getEffectiveOvr(p, variant) });
      });
      eligible.sort((a, b) => b.effOvr - a.effOvr);

      const grid = document.getElementById('pickerGrid');
      if (!eligible.length) {
        grid.innerHTML = `<div class="col-span-full text-center py-10 text-slate-400">You don't own any ${slot} cards yet.</div>`;
      } else {
        grid.innerHTML = eligible.map(e => createCardHTML(e.player, { variant: e.variant })).join('');
        grid.querySelectorAll('.card-scene').forEach(sc => {
          attachCardTilt(sc);
          sc.addEventListener('click', () => {
            state.lineup[slot] = sc.dataset.cardKey;
            saveState();
            closePickerModal();
            renderLineup();
            playTone(520, 0.1, 'sine', 0.08);
          });
        });
      }
      document.getElementById('pickerModal').classList.remove('hidden');
    }

    function closePickerModal() { document.getElementById('pickerModal').classList.add('hidden'); }

    let selectedLogoDraft = '🏈';
    let selectedColorDraft = '#f5b942';
    function customizeSquad() {
      selectedLogoDraft = state.squadLogo || '🏈';
      selectedColorDraft = state.squadColor || '#f5b942';
      document.getElementById('squadCityInput').value = state.squadCity || '';
      document.getElementById('squadNameInput').value = state.squadName || 'GRIDIRON XI';
      renderSquadPickerOptions();
      document.getElementById('squadModal').classList.remove('hidden');
    }
    function closeSquadModal() { document.getElementById('squadModal').classList.add('hidden'); }
    function renderSquadPickerOptions() {
      const sw = document.getElementById('squadColorSwatches');
      if (sw) {
        sw.innerHTML = SQUAD_COLORS.map(c => `<button type="button" onclick="selectedColorDraft='${c}'; renderSquadPickerOptions();" class="w-7 h-7 rounded-full border-2 ${selectedColorDraft === c ? 'border-white scale-110' : 'border-transparent'}" style="background:${c};"></button>`).join('');
      }
      const lg = document.getElementById('squadLogoGrid');
      if (lg) {
        lg.innerHTML = TEAM_LOGOS.map((e, i) => `<button type="button" onclick="selectedLogoDraft='${e}'; renderSquadPickerOptions();" class="logo-svg-btn ${selectedLogoDraft === e ? 'is-selected' : ''}" title="Logo #${i+1}">${buildTeamLogoSVG(e, i, selectedColorDraft)}</button>`).join('');
      }
    }
    function saveSquadCustomization() {
      const city = document.getElementById('squadCityInput').value.trim().slice(0, 18);
      const name = document.getElementById('squadNameInput').value.trim().slice(0, 20).toUpperCase();
      state.squadCity = city;
      if (name) state.squadName = name;
      state.squadColor = selectedColorDraft;
      state.squadLogo = selectedLogoDraft;
      saveState();
      closeSquadModal();
      renderLineup();
      showToast(`Team updated to ${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName}!`);
    }

    let activeMatch = null;

    function rollQuarterLook() {
      return DEFENSIVE_LOOKS[Math.floor(Math.random() * DEFENSIVE_LOOKS.length)];
    }

    function beginMatch(opp, isPlayoff = false) {
      const ovr = getSquadOvr();
      if (!ovr) { showToast('Assign players first or click Auto-Fill Best!'); return; }
      if (state.coins < SHOWDOWN_COST) { showToast(`Need ${SHOWDOWN_COST} Coins to enter! Play Trivia or sell dupes.`); return; }
      state.coins -= SHOWDOWN_COST;
      saveState();

      const look = rollQuarterLook();
      activeMatch = { opp, ovr, isPlayoff, qtr: 1, uScore: 0, aScore: 0, look, audibleUsed: false };
      const audBtn = document.getElementById('audibleBtn');
      if (audBtn) { audBtn.disabled = false; audBtn.textContent = '👀 Audible (1 Left)'; }

      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 88;
        window.scrollTo({ top: Math.max(0, y), behavior: IS_TOUCH_DEVICE ? 'auto' : 'smooth' });
      }, 40);
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = `${opp.name} (${opp.aiOvr})`;
      document.getElementById('scoreUser').textContent = '0';
      document.getElementById('scoreAi').textContent = '0';
      document.getElementById('playByPlay').innerHTML = '';
      const bm = document.getElementById('fieldBallMarker');
      if (bm) bm.style.left = '50%';
      const sl = document.getElementById('fieldScrimmageLine');
      if (sl) sl.style.left = '50%';
      const tb = document.getElementById('fieldTrailBar');
      if (tb) { tb.style.left = '50%'; tb.style.width = '0%'; }
      const fu = document.getElementById('fieldUserTeamLabel');
      if (fu) fu.textContent = (state.squadName || 'YOUR SIDE').slice(0, 14);
      const fa = document.getElementById('fieldAiTeamLabel');
      if (fa) fa.textContent = opp.name.slice(0, 14);
      const bs = document.getElementById('fieldBallStatus');
      if (bs) bs.textContent = '50 YD LINE • KICKOFF';
      const lp = document.getElementById('fieldLastPlayTag');
      if (lp) lp.textContent = 'Ready for snap';
      document.getElementById('matchResultBanner').classList.add('hidden');
      document.getElementById('playCallPrompt').textContent = `QUARTER 1 • CALL YOUR PLAY!`;
      document.getElementById('opponentLookHint').textContent = `Scout Report: Opponent shows ${look.label} — ${look.desc}.`;
      document.getElementById('playCallBar').classList.remove('hidden');
    }

    function startShowdown(tier) {
      const opp = {
        rookie: { name: 'ROOKIE SQUAD', aiOvr: 77, reward: 300, bonusPack: false },
        pro: { name: 'PRO BOWLERS', aiOvr: 87, reward: 650, bonusPack: false },
        madden: { name: 'ALL-MADDEN G.O.A.T.S', aiOvr: 95, reward: 1250, bonusPack: true }
      }[tier];
      beginMatch(opp, false);
    }

    function startPlayoffGame() {
      const r = Math.min(3, state.playoffRound || 0);
      const ovrs = [80, 86, 91, 96];
      const rewards = [350, 500, 750, 1200];
      beginMatch({ name: PLAYOFF_ROUNDS[r], aiOvr: ovrs[r], reward: rewards[r], bonusPack: r === 3 }, true);
    }

    function getStat(entry, label) {
      if (!entry) return 75;
      const found = entry.player.stats.find(s => s[0] === label);
      return found ? found[1] + (VARIANTS[entry.variant]?.ovrBonus ? 1 : 0) : entry.player.ovr;
    }

    function callShowdownPlay(playType) {
      if (!activeMatch) return;
      const { opp, ovr, qtr, look } = activeMatch;
      const qbE = getLineupEntry('QB'), wrE = getLineupEntry('WR'), rbE = getLineupEntry('RB'), defE = getLineupEntry('DEF');
      const qb = qbE ? `${VARIANTS[qbE.variant].label !== 'Normal' ? VARIANTS[qbE.variant].label + ' ' : ''}${qbE.player.name}` : 'Your QB';
      const wr = wrE ? wrE.player.name : 'Your WR';
      const rb = rbE ? rbE.player.name : 'Your RB';
      const def = defE ? defE.player.name : 'Your Defense';

      // Stat-based probability + rock-paper-scissors defensive look
      let keyStat = ovr;
      if (playType === 'pass') keyStat = Math.round((getStat(qbE, 'IQ') + getStat(wrE, 'SPD')) / 2);
      else if (playType === 'run') keyStat = getStat(rbE, 'PWR');
      else keyStat = defE ? getEffectiveOvr(defE.player, defE.variant) : ovr;

      if (qtr === 4) keyStat = Math.round((keyStat + getStat(qbE, 'CLU')) / 2);

      let matchupBonus = 0;
      let matchupNote = '';
      if (look.weakAgainst === playType) { matchupBonus = 0.14; matchupNote = ' (Great read!)'; }
      else if (look.strongAgainst === playType) { matchupBonus = -0.14; matchupNote = ` (Countered by ${look.label}!)`; }

      const winProb = Math.min(0.90, Math.max(0.18, 0.5 + (keyStat - opp.aiOvr) * 0.032 + matchupBonus));
      const userWinsQtr = Math.random() < winProb;

      const qtrPts = Math.random() < 0.72 ? 7 : 3;
      const isTD = qtrPts === 7;
      let playText = '';
      if (playType === 'pass') {
        playText = userWinsQtr
          ? (isTD
              ? `Q${qtr} • DEEP BOMB! ${qb} hits ${wr} for a 7-pt TD!${matchupNote}`
              : `Q${qtr} • DEEP BOMB! ${qb} hits ${wr} to set up a 3-pt FG!${matchupNote}`)
          : `Q${qtr} • Deep pass defended — opponent scores ${qtrPts} pts on the counter.${matchupNote}`;
      } else if (playType === 'run') {
        playText = userWinsQtr
          ? (isTD
              ? `Q${qtr} • POWER RUN! ${rb} barrels into the end zone for 7!${matchupNote}`
              : `Q${qtr} • POWER RUN! ${rb} moves the chains for a 3-pt FG!${matchupNote}`)
          : `Q${qtr} • Stuffed at the line — opponent scores ${qtrPts} pts.${matchupNote}`;
      } else {
        playText = userWinsQtr
          ? (isTD
              ? `Q${qtr} • BLITZ! ${def} forces a sack-fumble TD (+7)!${matchupNote}`
              : `Q${qtr} • BLITZ! ${def} forces a stop & sets up a 3-pt FG!${matchupNote}`)
          : `Q${qtr} • Opponent beats the blitz for ${qtrPts} pts.${matchupNote}`;
      }

      if (userWinsQtr) activeMatch.uScore += qtrPts;
      else activeMatch.aScore += qtrPts;

      const line = document.createElement('div');
      line.className = `rounded-xl px-3.5 py-2 border deal-in ${userWinsQtr ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'}`;
      line.textContent = playText;
      const pbp = document.getElementById('playByPlay');
      pbp.appendChild(line);
      pbp.scrollTop = pbp.scrollHeight;
      playTone(userWinsQtr ? 520 : 220, 0.14, 'triangle', 0.09);
      const bm = document.getElementById('fieldBallMarker');
      const sl = document.getElementById('fieldScrimmageLine');
      const tb = document.getElementById('fieldTrailBar');
      const bs = document.getElementById('fieldBallStatus');
      const lp = document.getElementById('fieldLastPlayTag');
      const diff = activeMatch.uScore - activeMatch.aScore;
      const pct = Math.max(7, Math.min(93, 50 + diff * 3.0));
      if (bm) bm.style.left = `${pct}%`;
      if (sl) sl.style.left = `${pct}%`;
      if (tb) {
        if (pct >= 50) { tb.style.left = '50%'; tb.style.width = `${pct - 50}%`; }
        else { tb.style.left = `${pct}%`; tb.style.width = `${50 - pct}%`; }
      }
      if (bs) {
        const yard = Math.round(pct);
        const side = yard >= 90 ? 'OPP GOAL LINE' : yard <= 10 ? 'OWN GOAL LINE' : yard === 50 ? 'MIDFIELD' : yard > 50 ? `OPP ${100 - yard}` : `OWN ${yard}`;
        bs.textContent = `Q${qtr} • ${side} (+${qtrPts} ${userWinsQtr ? 'YOU' : 'OPP'})`;
      }
      if (lp) lp.textContent = userWinsQtr ? '🔥 BIG PLAY! Momentum shifted!' : '⚠️ Opponent pushed back';

      document.getElementById('scoreUser').textContent = activeMatch.uScore;
      document.getElementById('scoreAi').textContent = activeMatch.aScore;

      if (qtr >= 4) {
        if (activeMatch.uScore === activeMatch.aScore) {
          if (Math.random() < winProb) activeMatch.uScore += 3;
          else activeMatch.aScore += 3;
          document.getElementById('scoreUser').textContent = activeMatch.uScore;
          document.getElementById('scoreAi').textContent = activeMatch.aScore;
        }
        document.getElementById('playCallBar').classList.add('hidden');
        const banner = document.getElementById('matchResultBanner');
        banner.classList.remove('hidden');
        const userWins = activeMatch.uScore > activeMatch.aScore;
        if (userWins) {
          state.wins++;
          ensureTodayProgress(); state.dailyProgress.wins++;
          state.winStreak = (state.winStreak || 0) + 1;
          state.bestStreak = Math.max(state.bestStreak || 0, state.winStreak);
          const streakMult = state.winStreak >= 5 ? 1.5 : state.winStreak >= 3 ? 1.25 : 1.0;
          const finalReward = Math.round(opp.reward * streakMult);
          state.coins += finalReward;
          state.totalCoinsEarned = (state.totalCoinsEarned || 0) + finalReward;
          let extraMsg = '';
          if (activeMatch.isPlayoff) {
            if (state.playoffRound >= 3) {
              state.rings = (state.rings || 0) + 1;
              state.playoffRound = 0;
              state.freePacks++;
              extraMsg = ' + 💍 SUPER BOWL RING & 1 FREE PACK!';
            } else {
              state.playoffRound++;
              extraMsg = ` • Advancing to ${PLAYOFF_ROUNDS[state.playoffRound]}!`;
            }
          } else if (opp.bonusPack) {
            state.freePacks++;
            extraMsg = ' + 1 FREE PACK!';
          }
          saveState();
          sfxStadiumHype();
          spawnBurst(window.innerWidth / 2, window.innerHeight * 0.6, ['#34d399', '#fbbf24', '#38bdf8'], 64);
          banner.className = 'rounded-2xl p-4 text-center font-display text-3xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300';
          banner.textContent = `VICTORY ${activeMatch.uScore}–${activeMatch.aScore}! +${finalReward.toLocaleString()} Coins${streakMult > 1 ? ` (${Math.round((streakMult - 1) * 100)}% Streak!)` : ''}${extraMsg}`;
        } else {
          state.losses++;
          state.winStreak = 0;
          if (activeMatch.isPlayoff) state.playoffRound = 0;
          saveState();
          banner.className = 'rounded-2xl p-4 text-center font-display text-3xl bg-rose-500/20 border border-rose-400/60 text-rose-300';
          banner.textContent = `TOUGH LOSS ${activeMatch.uScore}–${activeMatch.aScore}${activeMatch.isPlayoff ? ' • Bracket Reset' : ''}`;
        }
        activeMatch = null;
        renderLineup();
      } else {
        activeMatch.qtr++;
        activeMatch.look = rollQuarterLook();
        document.getElementById('playCallPrompt').textContent = `QUARTER ${activeMatch.qtr} • CALL YOUR PLAY!`;
        document.getElementById('opponentLookHint').textContent = `Scout Report: Opponent shows ${activeMatch.look.label} — ${activeMatch.look.desc}.`;
      }
    }

    /* =========================================================================
       10. FUSION LAB (WITH COMMON-TO-RARE+ RECYCLE)
       ========================================================================= */
    

    function getCommonDupeCount() {
      let total = 0;
      Object.entries(state.collection).forEach(([k, c]) => {
        if (c > 1) {
          const { playerId } = parseCardKey(k);
          const p = PLAYERS.find(x => x.id === playerId);
          if (p && p.rarity === 'common') total += (c - 1);
        }
      });
      return total;
    }

    function recycleCommonsToRare() {
      let needed = 5;
      if (getCommonDupeCount() < needed) { showToast('Need 5 Common duplicates to recycle!'); return; }
      for (const [k, c] of Object.entries(state.collection)) {
        if (needed <= 0) break;
        if (c <= 1) continue;
        const { playerId } = parseCardKey(k);
        const p = PLAYERS.find(x => x.id === playerId);
        if (p && p.rarity === 'common') {
          const take = Math.min(needed, c - 1);
          state.collection[k] -= take;
          needed -= take;
        }
      }
      const rarity = rollRarity({ common: 0, rare: 0.72, epic: 0.22, legend: 0.05, goat: 0.01 });
      const pool = PLAYERS.filter(p => p.rarity === rarity);
      const reward = pool[Math.floor(Math.random() * pool.length)];
      const rKey = getCardKey(reward.id, 'normal');
      state.collection[rKey] = (state.collection[rKey] || 0) + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#38bdf8', '#fde047', '#a855f7'], 48);
      showToast(`Recycled 5 Commons → ${reward.rarity.toUpperCase()} ${reward.name}!`);
      renderLab();
    }

    function renderLab() {
      const grid = document.getElementById('labGrid');
      if (!grid) return;
      const cards = [];

      const commonDupes = getCommonDupeCount();
      cards.push(`
        <div class="glass rounded-2xl p-4 border border-purple-400/50 flex items-center justify-between gap-3">
          <div>
            <div class="font-display text-2xl text-white leading-none">♻️ RECYCLE COMMONS</div>
            <div class="text-xs text-slate-400 mt-1">5 ANY Common dupes → 1 Random Rare+</div>
            <div class="text-[11px] ${commonDupes >= 5 ? 'text-emerald-300' : 'text-slate-500'} mt-0.5">Common dupes: ${commonDupes} / 5</div>
          </div>
          <button type="button" onclick="recycleCommonsToRare()" ${commonDupes < 5 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-400 to-sky-400 text-slate-950 font-extrabold text-xs shadow disabled:opacity-40 transition active:scale-95">
            RECYCLE
          </button>
        </div>
      `);

      PLAYERS.forEach(p => {
        RECIPES.forEach(r => {
          const dupes = Math.max(0, (state.collection[getCardKey(p.id, r.from)] || 0) - 1);
          if (dupes >= r.cost) {
            cards.push(`
              <div class="glass rounded-2xl p-4 border border-amber-400/40 flex items-center justify-between gap-3">
                <div>
                  <div class="font-display text-2xl text-white leading-none">${p.name}</div>
                  <div class="text-xs text-slate-400 mt-1">${r.label}</div>
                  <div class="text-[11px] text-emerald-300 mt-0.5">Available dupes: ${dupes}</div>
                </div>
                <button type="button" onclick="craftUpgrade('${p.id}', '${r.from}', '${r.to}', ${r.cost})" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-extrabold text-xs shadow hover:brightness-110 transition active:scale-95">
                  CRAFT
                </button>
              </div>
            `);
          }
        });
      });

      const epicDupes = getEpicDupeCount();
      cards.unshift(`
        <div class="glass rounded-2xl p-4 border border-pink-400/50 flex items-center justify-between gap-3">
          <div>
            <div class="font-display text-2xl text-white leading-none">🌌 EVENT TRADE-UP</div>
            <div class="text-xs text-slate-400 mt-1">3 ANY Epic dupes → 1 Random Event Card</div>
            <div class="text-[11px] ${epicDupes >= 3 ? 'text-emerald-300' : 'text-slate-500'} mt-0.5">Epic dupes: ${epicDupes} / 3</div>
          </div>
          <button type="button" onclick="tradeEpicsForEvent()" ${epicDupes < 3 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 text-slate-950 font-extrabold text-xs shadow disabled:opacity-40 transition active:scale-95">
            TRADE
          </button>
        </div>
      `);
      grid.innerHTML = cards.join('');
    }

    function craftUpgrade(playerId, fromVar, toVar, cost) {
      const fromKey = getCardKey(playerId, fromVar);
      if (Math.max(0, (state.collection[fromKey] || 0) - 1) < cost) { showToast('Not enough duplicates!'); return; }
      const toKey = getCardKey(playerId, toVar);
      state.collection[fromKey] -= cost;
      state.collection[toKey] = (state.collection[toKey] || 0) + 1;
      saveState();
      sfxStadiumHype();
      showToast(`Crafted ${VARIANTS[toVar].label} ${PLAYERS.find(x => x.id === playerId).name}!`);
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fde047', '#38bdf8', '#34d399'], 50);
      renderLab();
    }

    /* =========================================================================
       11. TROPHY ROOM (ACHIEVEMENTS)
       ========================================================================= */
    

    function renderTrophies() {
      const grid = document.getElementById('trophyGrid');
      if (!grid) return;
      start3DTrophyLoop();
      document.getElementById('trophyCountDisplay').textContent = state.claimedTrophies.length;
      const sp = document.getElementById('statPacksOpened'); if (sp) sp.textContent = state.packsOpened || 0;
      const sbO = document.getElementById('statBestOvr'); if (sbO) sbO.textContent = state.bestOvrPulled || '--';
      const sbS = document.getElementById('statBestStreak'); if (sbS) sbS.textContent = state.bestStreak || 0;
      const stC = document.getElementById('statTotalCoins'); if (stC) stC.textContent = (state.totalCoinsEarned || state.coins).toLocaleString();
      const cab = document.getElementById('trophyCabinetShelves');
      if (cab) {
        cab.innerHTML = TROPHIES.map(t => {
          const claimed = state.claimedTrophies.includes(t.id);
          return `
            <div class="cabinet-slot ${claimed ? '' : 'is-locked'}">
              ${claimed ? `<div class="cabinet-sparkles"><span class="cabinet-sparkle" style="left:22%;animation-delay:0s;"></span><span class="cabinet-sparkle" style="left:52%;animation-delay:-1.2s;"></span><span class="cabinet-sparkle" style="left:78%;animation-delay:-2.3s;"></span></div>` : ''}
              <div class="trophy-canvas-box relative z-10">
                <canvas class="trophy-3d-canvas" width="192" height="212" data-locked="${claimed ? '0' : '1'}" data-seed="${t.id}"></canvas>
              </div>
              <div class="cabinet-plaque">${claimed ? t.name : 'LOCKED'}</div>
            </div>
          `;
        }).join('');
      }
      grid.innerHTML = TROPHIES.map(t => {
        const done = t.check();
        const claimed = state.claimedTrophies.includes(t.id);
        return `
          <div class="glass rounded-2xl p-4 border ${claimed ? 'border-emerald-400/50' : done ? 'border-amber-400/70' : 'border-slate-700/70'} flex flex-col justify-between gap-3">
            <div class="flex items-start gap-3">
              <div class="text-3xl">${t.icon}</div>
              <div>
                <div class="font-display text-2xl text-white leading-none">${t.name}</div>
                <div class="text-xs text-slate-400 mt-1">${t.desc}</div>
                <div class="text-[11px] text-amber-300 font-semibold mt-1">Reward: +${t.rewardCoins} 🪙${t.rewardPacks ? ` + ${t.rewardPacks} Free Pack` : ''}</div>
              </div>
            </div>
            ${claimed
              ? `<div class="text-center py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-extrabold">✅ CLAIMED</div>`
              : done
                ? `<button type="button" onclick="claimTrophy('${t.id}')" class="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-extrabold text-xs hover:brightness-110 transition active:scale-95">CLAIM REWARD</button>`
                : `<div class="text-center py-1.5 rounded-xl bg-slate-900 text-slate-500 text-xs font-semibold">LOCKED</div>`
            }
          </div>
        `;
      }).join('');
    }

    function claimTrophy(id) {
      const t = TROPHIES.find(x => x.id === id);
      if (!t || !t.check() || state.claimedTrophies.includes(id)) return;
      state.claimedTrophies.push(id);
      state.coins += t.rewardCoins;
      if (t.rewardPacks) state.freePacks += t.rewardPacks;
      saveState();
      sfxCoin();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fbbf24', '#34d399', '#38bdf8'], 45);
      showTrophyClaimOverlay(t);
      renderTrophies();
    }

    /* =========================================================================
       12. NFL MINI-TRIVIA QUIZ (50 QUESTIONS • +50 COINS)
       ========================================================================= */
    

    let activeTrivia = null;
    function openTriviaModal() {
      activeTrivia = TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
      document.getElementById('triviaQuestion').textContent = activeTrivia.q;
      const fb = document.getElementById('triviaFeedback');
      fb.classList.add('hidden');
      document.getElementById('triviaOptions').innerHTML = activeTrivia.opts.map((opt, i) => `
        <button type="button" onclick="answerTrivia(${i})" class="w-full text-left px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold transition active:scale-95">
          ${opt}
        </button>
      `).join('');
      document.getElementById('triviaModal').classList.remove('hidden');
    }

    function answerTrivia(idx) {
      if (!activeTrivia) return;
      const fb = document.getElementById('triviaFeedback');
      fb.classList.remove('hidden');
      document.querySelectorAll('#triviaOptions button').forEach(b => b.disabled = true);
      if (idx === activeTrivia.a) {
        state.coins += 50;
        saveState();
        sfxCoin();
        fb.className = 'text-center text-sm font-bold pt-1 text-emerald-400';
        fb.textContent = '✅ CORRECT! +50 Coins added!';
      } else {
        fb.className = 'text-center text-sm font-bold pt-1 text-rose-400';
        fb.textContent = `❌ Close! Correct answer: ${activeTrivia.opts[activeTrivia.a]}`;
      }
      setTimeout(() => { closeTriviaModal(); }, 1250);
    }

    function closeTriviaModal() { document.getElementById('triviaModal').classList.add('hidden'); }

    /* =========================================================================
       13. BOOTSTRAP
       ========================================================================= */
    loadState();
    refreshSpecialEvent();
    updateEventTimer();
    setInterval(updateEventTimer, 1000);
    renderStore();
    if (typeof renderDailyMissions === 'function') renderDailyMissions();
    updateHUD();

    /* =========================================================================
       14. CARD GRADING (PSA 7–10), SAVE BACKUP & DAILY LOGIN BONUS
       ========================================================================= */
    function gradeInspectedCard() {
      if (!inspectedPlayerId) return;
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      if (state.grades && state.grades[key]) { showToast('This card is already graded!'); return; }
      const GRADE_COST = 150;
      if (state.coins < GRADE_COST) { showToast(`Need ${GRADE_COST} Coins to grade a card!`); return; }
      state.coins -= GRADE_COST;
      const r = Math.random();
      const score = r < 0.18 ? 10 : r < 0.48 ? 9 : r < 0.80 ? 8 : 7;
      if (!state.grades) state.grades = {};
      state.grades[key] = score;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#38bdf8', '#fde047', '#ffffff'], 42);
      openInspectModal(inspectedPlayerId, inspectedVariant);
      renderBinder();
      showToast(`Card graded PSA ${score}!`);
    }

    function openBackupModal() {
      const box = document.getElementById('backupCodeBox');
      if (box) box.value = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      document.getElementById('backupModal').classList.remove('hidden');
    }

    function closeBackupModal() {
      document.getElementById('backupModal').classList.add('hidden');
    }

    function copyBackupCode() {
      const box = document.getElementById('backupCodeBox');
      if (!box) return;
      box.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(box.value).then(() => showToast('Save code copied!'));
      } else {
        document.execCommand('copy');
        showToast('Save code copied!');
      }
    }

    function importBackupCode() {
      const box = document.getElementById('backupCodeBox');
      if (!box || !box.value.trim()) { showToast('Paste a valid save code first.'); return; }
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(box.value.trim()))));
        if (!parsed || typeof parsed !== 'object' || !parsed.collection) throw new Error('Invalid');
        state = { ...state, ...parsed };
        if (!state.grades || typeof state.grades !== 'object') state.grades = {};
        if (!Array.isArray(state.favorites)) state.favorites = [];
        if (!Array.isArray(state.claimedMilestones)) state.claimedMilestones = [];
        if (typeof state.squadCity !== 'string') state.squadCity = '';
        if (!state.squadLogo) state.squadLogo = '🏈';
        if (typeof state.packsOpened !== 'number') state.packsOpened = 0;
        if (typeof state.bestOvrPulled !== 'number') state.bestOvrPulled = 0;
        if (typeof state.totalCoinsEarned !== 'number') state.totalCoinsEarned = 500;
        if (!state.customCards || typeof state.customCards !== 'object') state.customCards = {};
        if (typeof state.fastRip !== 'boolean') state.fastRip = false;
        if (typeof state.volume !== 'number') state.volume = 1.0;
        if (typeof state.dailyStreak !== 'number') state.dailyStreak = 1;
        if (!state.dailyProgress || typeof state.dailyProgress !== 'object') state.dailyProgress = { date: '', packs: 0, wins: 0, newCards: 0 };
        if (typeof state.logoTier !== 'number' || state.logoTier < 1) state.logoTier = 1;
        saveState();
        renderStore();
        resetAndRenderBinder();
        renderLineup();
        renderLab();
        renderTrophies();
        closeBackupModal();
        showToast('Save code imported successfully!');
      } catch (e) {
        showToast('Invalid save code — please double-check it.');
      }
    }

    function getTodayISO() {
      return new Date().toISOString().slice(0, 10);
    }

    function ensureTodayProgress() {
      const today = getTodayISO();
      if (!state.dailyProgress || state.dailyProgress.date !== today) {
        state.dailyProgress = { date: today, packs: 0, wins: 0, newCards: 0 };
      }
    }

    function checkDailyLoginBonus() {
      const today = getTodayISO();
      if (state.lastDailyClaim !== today) {
        // Compute Duolingo-style consecutive daily streak
        const prev = state.lastPlayDate;
        if (prev) {
          const d1 = new Date(prev + 'T00:00:00Z');
          const d2 = new Date(today + 'T00:00:00Z');
          const diffDays = Math.round((d2 - d1) / 86400000);
          if (diffDays === 1) state.dailyStreak = (state.dailyStreak || 1) + 1;
          else if (diffDays > 1) state.dailyStreak = 1;
        } else {
          state.dailyStreak = 1;
        }
        state.lastPlayDate = today;
        state.lastDailyClaim = today;
        ensureTodayProgress();
        state.coins += 150;
        state.freePacks = (state.freePacks || 0) + 1;
        saveState();
        setTimeout(() => showToast(`🔥 Day ${state.dailyStreak} Streak! +150 Coins & +1 Free Pack!`), 600);
      }
    }

    /* =========================================================================
       15. v1.6 UPDATES: MULTI-OPEN, SHOWCASE, AUDIBLE, 2-MIN DRILL, EVENT TRADE-UP,
           SOUND PACK TOGGLE, FLIP CARD BACK & 3D TROPHY CLAIM ANIMATION
       ========================================================================= */
    function buyMultiPack(id, count) {
      const pk = PACKS.find(p => p.id === id);
      if (!pk) return;
      const total = pk.price * count;
      if (state.coins < total) { showToast(`Need ${total.toLocaleString()} Coins for ${count}x ${pk.name}!`); return; }
      state.coins -= total;
      let pulledNew = 0;
      let bestCard = null;
      for (let pIdx = 0; pIdx < count; pIdx++) {
        for (let i = 0; i < pk.cards; i++) {
          const minR = (i === pk.cards - 1) ? pk.guaranteedMin : null;
          const rarity = rollRarity(pk.odds, minR);
          const variant = rollVariant(pk.variantOdds, false);
          const pool = PLAYERS.filter(p => p.rarity === rarity);
          const player = pool[Math.floor(Math.random() * pool.length)];
          const key = getCardKey(player.id, variant);
          if ((state.collection[key] || 0) === 0) pulledNew++;
          state.collection[key] = (state.collection[key] || 0) + 1;
          if (!bestCard || RARITY_ORDER[rarity] > RARITY_ORDER[bestCard.rarity]) bestCard = { ...player, variant };
        }
      }
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fbbf24', '#38bdf8', '#34d399'], 64);
      showToast(`Opened ${count}x ${pk.name}! ${pulledNew} new card(s) • Best: ${bestCard ? bestCard.name : ''}`);
      renderBinder();
    }

    function flipInspectedCard() {
      const card3d = document.querySelector('#inspectCardSlot .card-3d');
      if (!card3d) return;
      card3d.style.transform = '';
      card3d.classList.toggle('is-face-down');
    }

    function toggleFavoriteCard() {
      if (!inspectedPlayerId) return;
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      if (!Array.isArray(state.favorites)) state.favorites = [];
        if (!Array.isArray(state.claimedMilestones)) state.claimedMilestones = [];
        if (typeof state.squadCity !== 'string') state.squadCity = '';
        if (!state.squadLogo) state.squadLogo = '🏈';
        if (typeof state.packsOpened !== 'number') state.packsOpened = 0;
        if (typeof state.bestOvrPulled !== 'number') state.bestOvrPulled = 0;
        if (typeof state.totalCoinsEarned !== 'number') state.totalCoinsEarned = 500;
        if (!state.customCards || typeof state.customCards !== 'object') state.customCards = {};
        if (typeof state.fastRip !== 'boolean') state.fastRip = false;
        if (typeof state.volume !== 'number') state.volume = 1.0;
        if (typeof state.dailyStreak !== 'number') state.dailyStreak = 1;
        if (!state.dailyProgress || typeof state.dailyProgress !== 'object') state.dailyProgress = { date: '', packs: 0, wins: 0, newCards: 0 };
        if (typeof state.logoTier !== 'number' || state.logoTier < 1) state.logoTier = 1;
      const idx = state.favorites.indexOf(key);
      if (idx !== -1) {
        state.favorites.splice(idx, 1);
        showToast('Removed from Showcase.');
      } else {
        if (state.favorites.length >= 5) { showToast('Showcase holds up to 5 cards! Unpin one first.'); return; }
        state.favorites.push(key);
        showToast('⭐ Pinned to Showcase Favorites!');
      }
      saveState();
      const favBtn = document.getElementById('inspectFavBtn');
      if (favBtn) favBtn.textContent = state.favorites.includes(key) ? '★ Pinned' : '☆ Pin';
      renderShowcase();
      renderMilestones();
    }

    function renderShowcase() {
      const wrap = document.getElementById('showcaseWrap');
      const grid = document.getElementById('showcaseGrid');
      const cnt = document.getElementById('showcaseCount');
      if (!wrap || !grid) return;
      const favs = (state.favorites || []).filter(k => (state.collection[k] || 0) > 0);
      if (!favs.length) { wrap.classList.add('hidden'); return; }
      wrap.classList.remove('hidden');
      if (cnt) cnt.textContent = favs.length;
      grid.innerHTML = favs.map(key => {
        const { playerId, variant } = parseCardKey(key);
        const p = PLAYERS.find(x => x.id === playerId);
        return p ? createCardHTML(p, { variant, count: state.collection[key] }) : '';
      }).join('');
      grid.querySelectorAll('.card-scene').forEach(sc => {
        attachCardTilt(sc);
        sc.addEventListener('click', () => openInspectModal(sc.dataset.playerId, sc.dataset.variant));
      });
    }

    function useAudible() {
      if (!activeMatch || activeMatch.audibleUsed) return;
      activeMatch.audibleUsed = true;
      const btn = document.getElementById('audibleBtn');
      if (btn) { btn.disabled = true; btn.textContent = '👀 Audible Used'; }
      const bestPlay = activeMatch.look.weakAgainst;
      const label = bestPlay === 'pass' ? '🎯 Deep Bomb' : bestPlay === 'run' ? '💪 Power Run' : '🛡️ Blitz';
      showToast(`Audible Scout: Opponent is weak to ${label}!`);
    }

    let drillState = { yard: 25, plays: 3 };
    function openDrillModal() {
      drillState = { yard: 25, plays: 3 };
      document.getElementById('drillPlaysLeft').textContent = 'Plays Left: 3';
      document.getElementById('drillYardLine').textContent = 'Ball on OWN 25';
      document.getElementById('drillBall').style.left = '25%';
      document.getElementById('drillLog').textContent = 'You need to reach the 100-yard end zone in 3 plays to win +250 Coins!';
      document.getElementById('drillButtons').classList.remove('hidden');
      document.getElementById('drillModal').classList.remove('hidden');
    }
    function closeDrillModal() { document.getElementById('drillModal').classList.add('hidden'); }
    function playDrillMove(kind) {
      if (drillState.plays <= 0) return;
      drillState.plays--;
      let gain = 0;
      if (kind === 'bomb') gain = Math.random() < 0.65 ? 35 + Math.floor(Math.random() * 21) : 5;
      else if (kind === 'slant') gain = 22 + Math.floor(Math.random() * 16);
      else gain = 15 + Math.floor(Math.random() * 16);
      drillState.yard = Math.min(100, drillState.yard + gain);
      document.getElementById('drillBall').style.left = `${drillState.yard}%`;
      document.getElementById('drillPlaysLeft').textContent = `Plays Left: ${drillState.plays}`;
      document.getElementById('drillYardLine').textContent = drillState.yard >= 100 ? 'TOUCHDOWN!' : `Ball on ${drillState.yard} YD`;
      if (drillState.yard >= 100) {
        state.coins += 250;
        saveState();
        sfxStadiumHype();
        spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#34d399', '#fbbf24', '#38bdf8'], 56);
        document.getElementById('drillLog').textContent = `TOUCHDOWN! +${gain} yards! You won +250 Coins!`;
        document.getElementById('drillButtons').classList.add('hidden');
      } else if (drillState.plays <= 0) {
        document.getElementById('drillLog').textContent = `Gained +${gain} yds, stopped at the ${drillState.yard}. Try again!`;
        document.getElementById('drillButtons').classList.add('hidden');
      } else {
        document.getElementById('drillLog').textContent = `Gained +${gain} yards! ${100 - drillState.yard} yards to go.`;
      }
    }

    function getEpicDupeCount() {
      let total = 0;
      Object.entries(state.collection).forEach(([k, c]) => {
        if (c > 1) {
          const { playerId } = parseCardKey(k);
          const p = PLAYERS.find(x => x.id === playerId);
          if (p && p.rarity === 'epic') total += (c - 1);
        }
      });
      return total;
    }

    function tradeEpicsForEvent() {
      let needed = 3;
      if (getEpicDupeCount() < needed) { showToast('Need 3 Epic duplicates!'); return; }
      for (const [k, c] of Object.entries(state.collection)) {
        if (needed <= 0) break;
        if (c <= 1) continue;
        const { playerId } = parseCardKey(k);
        const p = PLAYERS.find(x => x.id === playerId);
        if (p && p.rarity === 'epic') {
          const take = Math.min(needed, c - 1);
          state.collection[k] -= take;
          needed -= take;
        }
      }
      const evArr = Array.from(EVENT_ONLY_VARIANTS);
      const evVar = evArr[Math.floor(Math.random() * evArr.length)];
      const player = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
      const key = getCardKey(player.id, evVar);
      state.collection[key] = (state.collection[key] || 0) + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#38bdf8', '#fde047'], 52);
      showToast(`Traded 3 Epics → ${VARIANTS[evVar].label} ${player.name}!`);
      renderLab();
    }

    function toggleSoundPack() {
      state.soundPack = state.soundPack === 'custom' ? 'synth' : 'custom';
      saveState();
      const lbl = document.getElementById('soundPackLabel');
      if (lbl) lbl.textContent = state.soundPack === 'custom' ? '🎵 Custom' : '🎹 Synth';
      showToast(state.soundPack === 'custom' ? 'Sound Pack: Custom /sounds/ (fallback to Synth)' : 'Sound Pack: Built-in Synth');
    }

    function showTrophyClaimOverlay(t) {
      const icEl = document.getElementById('trophyClaimIcon');
      if (icEl) icEl.textContent = '';
      const claimCanvas = document.getElementById('trophyClaimCanvas');
      if (claimCanvas) claimCanvas.dataset.seed = t.id;
      document.getElementById('trophyClaimName').textContent = t.name;
      document.getElementById('trophyClaimReward').textContent = `+${t.rewardCoins} 🪙${t.rewardPacks ? ` + ${t.rewardPacks} Free Pack` : ''}`;
      const ov = document.getElementById('trophyClaimOverlay');
      ov.classList.remove('hidden');
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fbbf24', '#fef08a', '#38bdf8', '#34d399'], 72);
    }

    function closeTrophyClaimOverlay() {
      document.getElementById('trophyClaimOverlay').classList.add('hidden');
    }

    /* =========================================================================
       16. v1.7 HELPERS: TEAM FILTER & RARITY COMPLETION MILESTONES
       ========================================================================= */
    function populateTeamFilter() {
      const sel = document.getElementById('filterTeam');
      if (!sel) return;
      const teams = Array.from(new Set(PLAYERS.map(p => p.team))).sort();
      sel.innerHTML = '<option value="all">All Teams</option>' + teams.map(t => `<option value="${t}">${t}</option>`).join('');
    }

    function getRarityAccent(rarity) {
      return {
        common: '#cd7f32',
        rare:   '#cbd5e1',
        epic:   '#f5b942',
        legend: '#38bdf8',
        goat:   '#ef4444'
      }[rarity] || '#94a3b8';
    }

    function renderMilestones() {
      const grid = document.getElementById('milestonesGrid');
      if (!grid) return;
      const tiers = ['common', 'rare', 'epic', 'legend', 'goat'];
      grid.innerHTML = tiers.map(r => {
        const total = PLAYERS.filter(p => p.rarity === r).length;
        const owned = PLAYERS.filter(p => p.rarity === r && getPlayerTotalOwned(p.id) > 0).length;
        const pct = total ? Math.round((owned / total) * 100) : 0;
        const col = getRarityAccent(r);
        const nextStep = [25, 50, 75, 100].find(s => !state.claimedMilestones.includes(`${r}_${s}`));
        if (nextStep && pct >= nextStep) {
          state.claimedMilestones.push(`${r}_${nextStep}`);
          const bonus = nextStep * 5;
          state.coins += bonus;
          state.totalCoinsEarned = (state.totalCoinsEarned || 0) + bonus;
          saveState();
          setTimeout(() => showToast(`🎯 Milestone! ${r.toUpperCase()} ${nextStep}% complete! +${bonus} Coins`), 300);
        }
        return `
          <div class="ui-tile-refined rounded-xl p-2.5 text-center space-y-1.5" style="border-top: 2px solid ${col};">
            <div class="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
              <span style="color:${col};">${r}</span>
              <span class="text-slate-400 font-mono">${owned}/${total}</span>
            </div>
            <div class="font-display text-2xl text-white leading-none">${pct}%</div>
            <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" style="width:${pct}%; background:${col};"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    /* =========================================================================
       17. v1.8.1: 50 TRULY UNIQUE SVG TEAM LOGO CRESTS (NO REPEATS, NO EMOJIS)
       ========================================================================= */
    function buildTeamLogoSVG(emblemKey, idx = 0, accent = '#f5b942') {
      const i = ((idx % 50) + 50) % 50;
      const shapes = [
        'M24 2 L44 10 L40 31 L24 46 L8 31 L4 10 Z',       // Classic Shield
        'M24 2 L45 13 L45 35 L24 46 L3 35 L3 13 Z',       // Hex Crest
        'M24 2 L45 24 L24 46 L3 24 Z',                     // Diamond
        'M6 5 L42 5 L44 24 L24 46 L4 24 Z',                // Heater Shield
        'M24 3 A21 21 0 1 1 23.9 3 Z',                     // Roundel
        'M24 2 L36 7 L45 18 L42 33 L24 46 L6 33 L3 18 L12 7 Z', // Octa-Shield
        'M10 3 L38 3 L45 13 L39 36 L24 46 L9 36 L3 13 Z'   // Winged Crest
      ];
      const shield = shapes[i % shapes.length];
      const secondary = '#ffffff';
      const inner = accent;

      // 50 completely distinct geometric vector icons (index 0..49)
      const icons = [
        // 0 Lightning Bolt
        `<path d="M27 8 L13 26 L23 26 L19 40 L35 21 L25 21 Z" fill="${secondary}"/>`,
        // 1 Twin Flame
        `<path d="M24 8 C33 17 37 26 31 35 C28 39 20 39 17 35 C11 26 15 17 24 8 Z" fill="${secondary}"/><path d="M24 20 C28 24 29 30 24 34 C19 30 20 24 24 20 Z" fill="${inner}"/>`,
        // 2 Classic 5-Point Star
        `<polygon points="24,8 28.5,18 39.5,19.2 31.2,26.8 33.4,37.8 24,32.4 14.6,37.8 16.8,26.8 8.5,19.2 19.5,18" fill="${secondary}"/>`,
        // 3 Royal Crown
        `<path d="M11 32 L13 14 L20 22 L24 11 L28 22 L35 14 L37 32 Z" fill="${secondary}"/><rect x="11" y="34" width="26" height="3.5" rx="1.5" fill="${secondary}"/>`,
        // 4 Cut Diamond
        `<polygon points="24,9 37,24 24,39 11,24" fill="${secondary}"/><polygon points="24,15 31,24 24,33 17,24" fill="${inner}"/>`,
        // 5 Crossed Swords
        `<path d="M12 35 L33 12 L36 15 L15 38 Z M36 35 L15 12 L12 15 L33 38 Z" fill="${secondary}"/><circle cx="24" cy="24" r="3.5" fill="${inner}"/>`,
        // 6 Pro Football
        `<g transform="rotate(-35 24 24)"><ellipse cx="24" cy="24" rx="14.5" ry="9" fill="${secondary}"/><path d="M17 24 L31 24 M20 20.5 L20 27.5 M24 20.5 L24 27.5 M28 20.5 L28 27.5" stroke="${inner}" stroke-width="2" stroke-linecap="round"/></g>`,
        // 7 Twin Mountain Peaks
        `<path d="M9 34 L20 13 L26 24 L31 17 L39 34 Z" fill="${secondary}"/><path d="M17 18 L20 13 L23 18 Z" fill="${inner}"/>`,
        // 8 Fierce Visor Eye
        `<path d="M9 21 Q24 11 39 21 Q24 36 9 21 Z" fill="none" stroke="${secondary}" stroke-width="3"/><circle cx="24" cy="22" r="5" fill="${secondary}"/><circle cx="24" cy="22" r="2.2" fill="${inner}"/>`,
        // 9 Armored Shield-D
        `<path d="M14 12 L24 12 Q36 12 36 24 Q36 36 24 36 L14 36 Z M20 18 L20 30 L24 30 Q29.5 30 29.5 24 Q29.5 18 24 18 Z" fill="${secondary}"/>`,
        // 10 Trident
        `<path d="M22.5 10 H25.5 V38 H22.5 Z M14 13 H17 V22 Q17 25 22.5 25 V28 Q14 28 14 22 Z M34 13 H31 V22 Q31 25 25.5 25 V28 Q34 28 34 22 Z" fill="${secondary}"/>`,
        // 11 Crescent Moon
        `<path d="M29 11 A13 13 0 1 0 36 32 A10.5 10.5 0 1 1 29 11 Z" fill="${secondary}"/>`,
        // 12 Radiant Sun
        `<circle cx="24" cy="24" r="7.5" fill="${secondary}"/><g stroke="${secondary}" stroke-width="2.5" stroke-linecap="round"><line x1="24" y1="8" x2="24" y2="13"/><line x1="24" y1="35" x2="24" y2="40"/><line x1="8" y1="24" x2="13" y2="24"/><line x1="35" y1="24" x2="40" y2="24"/><line x1="13" y1="13" x2="16.5" y2="16.5"/><line x1="31.5" y1="31.5" x2="35" y2="35"/><line x1="35" y1="13" x2="31.5" y2="16.5"/><line x1="16.5" y1="31.5" x2="13" y2="35"/></g>`,
        // 13 Triple Wing
        `<path d="M9 17 H39 L34 22 H14 Z M12 24 H36 L32 29 H16 Z M16 31 H32 L28 36 H20 Z" fill="${secondary}"/>`,
        // 14 Crossed Bars / Maltese Cross
        `<path d="M20 9 H28 V20 H39 V28 H28 V39 H20 V28 H9 V20 H20 Z" fill="${secondary}"/>`,
        // 15 Rising Chevron
        `<path d="M11 32 L24 18 L37 32 L33 36 L24 26 L15 36 Z M11 22 L24 9 L37 22 L33 26 L24 16 L15 26 Z" fill="${secondary}"/>`,
        // 16 Triple Claw Slash
        `<path d="M12 13 L18 35 L21 34 L16 12 Z M21 10 L26 37 L29 36 L25 9 Z M30 13 L34 34 L37 33 L34 12 Z" fill="${secondary}"/>`,
        // 17 Anchor
        `<circle cx="24" cy="12" r="3.5" fill="none" stroke="${secondary}" stroke-width="2.5"/><path d="M22.5 15 H25.5 V35 H22.5 Z M15 20 H33 V23 H15 Z M12 28 Q14 38 24 38 Q34 38 36 28 L33 28 Q31.5 34.5 24 34.5 Q16.5 34.5 15 28 Z" fill="${secondary}"/>`,
        // 18 Rocket
        `<path d="M24 8 Q31 16 30 29 L35 34 L29 34 L24 39 L19 34 L13 34 L18 29 Q17 16 24 8 Z" fill="${secondary}"/><circle cx="24" cy="21" r="3.5" fill="${inner}"/>`,
        // 19 Bull Horns
        `<path d="M11 13 Q13 24 24 24 Q35 24 37 13 Q39 24 32 30 Q28 33 24 33 Q20 33 16 30 Q9 24 11 13 Z" fill="${secondary}"/>`,
        // 20 Shark Fin
        `<path d="M12 33 Q17 12 34 11 Q28 21 33 33 Z" fill="${secondary}"/>`,
        // 21 Compass Rose
        `<polygon points="24,8 28,20 40,24 28,28 24,40 20,28 8,24 20,20" fill="${secondary}"/><circle cx="24" cy="24" r="3.5" fill="${inner}"/>`,
        // 22 Tornado Vortex
        `<path d="M10 13 H38 L35 18 H13 Z M14 20 H34 L31 25 H17 Z M18 27 H30 L27 32 H21 Z M21 34 H27 L24 39 Z" fill="${secondary}"/>`,
        // 23 Ocean Wave
        `<path d="M9 28 Q16 14 24 22 Q30 28 39 18 Q36 33 24 34 Q13 35 9 28 Z" fill="${secondary}"/>`,
        // 24 Hex Snowflake
        `<g stroke="${secondary}" stroke-width="2.6" stroke-linecap="round"><line x1="24" y1="9" x2="24" y2="39"/><line x1="11" y1="16.5" x2="37" y2="31.5"/><line x1="37" y1="16.5" x2="11" y2="31.5"/></g><circle cx="24" cy="24" r="4" fill="${inner}"/>`,
        // 25 Atomic Orbit
        `<g fill="none" stroke="${secondary}" stroke-width="2.2"><ellipse cx="24" cy="24" rx="14" ry="5.5"/><ellipse cx="24" cy="24" rx="14" ry="5.5" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="14" ry="5.5" transform="rotate(120 24 24)"/></g><circle cx="24" cy="24" r="3.5" fill="${secondary}"/>`,
        // 26 Pyramid Eye
        `<polygon points="24,10 39,35 9,35" fill="${secondary}"/><polygon points="24,17 31,30 17,30" fill="${inner}"/><circle cx="24" cy="25" r="2.8" fill="${secondary}"/>`,
        // 27 Laurel Wreath
        `<path d="M24 36 Q12 34 11 21 Q11 13 18 10 Q14 16 15 23 Q16 30 24 32 Q32 30 33 23 Q34 16 30 10 Q37 13 37 21 Q36 34 24 36 Z" fill="${secondary}"/>`,
        // 28 Target Bullseye
        `<circle cx="24" cy="24" r="13" fill="none" stroke="${secondary}" stroke-width="2.8"/><circle cx="24" cy="24" r="7.5" fill="none" stroke="${secondary}" stroke-width="2.4"/><circle cx="24" cy="24" r="3" fill="${secondary}"/>`,
        // 29 Hex Core
        `<polygon points="24,9 37,16.5 37,31.5 24,39 11,31.5 11,16.5" fill="none" stroke="${secondary}" stroke-width="3"/><polygon points="24,16 31,20 31,28 24,32 17,28 17,20" fill="${secondary}"/>`,
        // 30 Shooting Comet
        `<path d="M10 34 L27 17 L31 21 L14 38 Z" fill="${secondary}" opacity="0.65"/><circle cx="31" cy="17" r="6" fill="${secondary}"/>`,
        // 31 Broad Arrow
        `<path d="M24 9 L36 22 H29 V38 H19 V22 H12 Z" fill="${secondary}"/>`,
        // 32 Castle Rook
        `<path d="M12 11 H17 V15 H21.5 V11 H26.5 V15 H31 V11 H36 V19 L32 23 V33 L36 37 H12 L16 33 V23 L12 19 Z" fill="${secondary}"/>`,
        // 33 Anvil
        `<path d="M10 16 H36 Q39 22 30 23 L33 33 H37 V37 H11 V33 H15 L18 23 Q11 22 10 16 Z" fill="${secondary}"/>`,
        // 34 Paw Print
        `<circle cx="24" cy="28" r="7" fill="${secondary}"/><circle cx="14" cy="19" r="3.5" fill="${secondary}"/><circle cx="20.5" cy="13.5" r="3.5" fill="${secondary}"/><circle cx="27.5" cy="13.5" r="3.5" fill="${secondary}"/><circle cx="34" cy="19" r="3.5" fill="${secondary}"/>`,
        // 35 Coiled Serpent S
        `<path d="M32 13 H18 Q13 13 13 18 Q13 23 18 23 H30 Q35 23 35 28 Q35 33 30 33 H15" fill="none" stroke="${secondary}" stroke-width="5" stroke-linecap="round"/>`,
        // 36 Hourglass
        `<path d="M13 11 H35 V15 L27 24 L35 33 V37 H13 V33 L21 24 L13 15 Z" fill="${secondary}"/>`,
        // 37 Infinity Loop
        `<path d="M16 18 C11 18 11 30 16 30 C21 30 27 18 32 18 C37 18 37 30 32 30 C27 30 21 18 16 18 Z" fill="none" stroke="${secondary}" stroke-width="3.6"/>`,
        // 38 Triple Diagonal Stripes
        `<path d="M9 31 L25 11 H31 L15 31 Z M17 35 L33 15 H39 L23 35 Z" fill="${secondary}"/>`,
        // 39 Stopwatch
        `<rect x="20" y="7" width="8" height="3" rx="1" fill="${secondary}"/><circle cx="24" cy="26" r="12" fill="none" stroke="${secondary}" stroke-width="3"/><path d="M24 26 L24 19 M24 26 L29 29" stroke="${secondary}" stroke-width="2.6" stroke-linecap="round"/>`,
        // 40 Pennant Flag
        `<rect x="13" y="9" width="3.2" height="30" rx="1" fill="${secondary}"/><polygon points="16.2,10 38,18 16.2,26" fill="${secondary}"/>`,
        // 41 Trophy Icon
        `<path d="M15 11 H33 V20 Q33 28 24 28 Q15 28 15 20 Z M22 28 H26 V34 H22 Z M17 34 H31 V37.5 H17 Z" fill="${secondary}"/>`,
        // 42 Globe Grid
        `<circle cx="24" cy="24" r="13" fill="none" stroke="${secondary}" stroke-width="2.6"/><ellipse cx="24" cy="24" rx="6" ry="13" fill="none" stroke="${secondary}" stroke-width="2"/><line x1="11" y1="24" x2="37" y2="24" stroke="${secondary}" stroke-width="2"/>`,
        // 43 Vortex Spiral
        `<path d="M24 24 m0 -2 a2 2 0 1 1 0 4 a5 5 0 1 1 0 -10 a8.5 8.5 0 1 1 0 17 a12 12 0 1 1 0 -24" fill="none" stroke="${secondary}" stroke-width="2.5" stroke-linecap="round"/>`,
        // 44 Twin Bolts
        `<path d="M19 10 L11 25 H18 L15 38 L24 22 H17 Z M33 10 L25 25 H32 L29 38 L38 22 H31 Z" fill="${secondary}"/>`,
        // 45 Wolf Fang
        `<path d="M13 13 L18 35 L24 22 L30 35 L35 13 L29 19 L24 10 L19 19 Z" fill="${secondary}"/>`,
        // 46 Checkered Flag
        `<rect x="12" y="12" width="12" height="12" fill="${secondary}"/><rect x="24" y="24" width="12" height="12" fill="${secondary}"/><rect x="12" y="12" width="24" height="24" fill="none" stroke="${secondary}" stroke-width="2.2"/>`,
        // 47 Geometric Skull Visor
        `<path d="M13 20 Q13 10 24 10 Q35 10 35 20 L33 29 L29 29 L29 36 H19 L19 29 L15 29 Z" fill="${secondary}"/><rect x="16" y="19" width="6.5" height="4.5" rx="1" fill="${inner}"/><rect x="25.5" y="19" width="6.5" height="4.5" rx="1" fill="${inner}"/>`,
        // 48 Double Peak M
        `<path d="M10 36 V12 L24 26 L38 12 V36 H32 V23 L24 31 L16 23 V36 Z" fill="${secondary}"/>`,
        // 49 Starburst Nova
        `<polygon points="24,7 27,18 37,11 30,21 41,24 30,27 37,37 27,30 24,41 21,30 11,37 18,27 7,24 18,21 11,11 21,18" fill="${secondary}"/>`
      ];

      const icon = icons[i];
      const gid = `lg_${i}_${String(accent).replace('#', '')}`;
      return `<svg viewBox="0 0 48 48" class="w-9 h-9" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${accent}" />
            <stop offset="55%" stop-color="#1e293b" />
            <stop offset="100%" stop-color="#050814" />
          </linearGradient>
        </defs>
        <path d="${shield}" fill="url(#${gid})" stroke="#ffffff" stroke-opacity="0.88" stroke-width="2" stroke-linejoin="round" />
        <path d="${shield}" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="0.9" transform="translate(24,24) scale(0.86) translate(-24,-24)" />
        ${icon}
      </svg>`;
    }

    /* =========================================================================
       18. v2.3.0: POLISHED MULTI-PART 3D TROPHIES WITH BEVELS & ACCENTS
       ========================================================================= */
    let trophyAnimRunning = false;
    const trophyAngles = new WeakMap();

    function getTrophyState(canvas) {
      let st = trophyAngles.get(canvas);
      if (!st) {
        st = { yaw: 0.45, pitch: 0.22, dragging: false, lastX: 0, lastY: 0, velYaw: 0.015 };
        trophyAngles.set(canvas, st);
        bindTrophyDrag(canvas, st);
      }
      return st;
    }

    function bindTrophyDrag(canvas, st) {
      canvas.addEventListener('pointerdown', (e) => {
        st.dragging = true;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.velYaw = 0;
        try { if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); } catch (_) {}
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!st.dragging) return;
        const dx = e.clientX - st.lastX;
        const dy = e.clientY - st.lastY;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.yaw += dx * 0.025;
        st.pitch = Math.max(-0.55, Math.min(0.85, st.pitch + dy * 0.015));
        st.velYaw = dx * 0.012;
      });
      const endDrag = () => {
        if (!st.dragging) return;
        st.dragging = false;
        if (Math.abs(st.velYaw) < 0.015) st.velYaw = 0.015;
      };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      canvas.addEventListener('pointerleave', endDrag);
    }

    function start3DTrophyLoop() {
      if (trophyAnimRunning) return;
      trophyAnimRunning = true;

      function vNorm(v) {
        const l = Math.hypot(v.x, v.y, v.z) || 1;
        return { x: v.x / l, y: v.y / l, z: v.z / l };
      }

      function addSmoothLathe(tris, profile, segs, mat) {
        const rings = profile.length;
        const grid = [];
        for (let i = 0; i < rings; i++) {
          const r = profile[i][0], y = profile[i][1];
          const prev = profile[Math.max(0, i - 1)];
          const next = profile[Math.min(rings - 1, i + 1)];
          const dr = next[0] - prev[0];
          const dy = next[1] - prev[1];
          const nLen = Math.hypot(dy, -dr) || 1;
          const un = dy / nLen, uy = -dr / nLen;
          const row = [];
          for (let j = 0; j < segs; j++) {
            const t = (j / segs) * Math.PI * 2;
            const ct = Math.cos(t), st = Math.sin(t);
            row.push({
              pos: { x: r * ct, y: y, z: r * st },
              nrm: vNorm({ x: un * ct, y: uy, z: un * st })
            });
          }
          grid.push(row);
        }
        for (let i = 0; i < rings - 1; i++) {
          for (let j = 0; j < segs; j++) {
            const j2 = (j + 1) % segs;
            const a = grid[i][j], b = grid[i][j2], c = grid[i + 1][j2], d = grid[i + 1][j];
            tris.push({ pts: [a.pos, b.pos, c.pos], nrms: [a.nrm, b.nrm, c.nrm], mat });
            tris.push({ pts: [a.pos, c.pos, d.pos], nrms: [a.nrm, c.nrm, d.nrm], mat });
          }
        }
      }

      function addFacetedQuad(tris, p0, p1, p2, p3, mat) {
        const ux = p1.x - p0.x, uy = p1.y - p0.y, uz = p1.z - p0.z;
        const vx = p3.x - p0.x, vy = p3.y - p0.y, vz = p3.z - p0.z;
        const n = vNorm({ x: uy * vz - uz * vy, y: uz * vx - ux * vz, z: ux * vy - uy * vx });
        tris.push({ pts: [p0, p1, p2], nrms: [n, n, n], mat });
        tris.push({ pts: [p0, p2, p3], nrms: [n, n, n], mat });
      }

      function addFacetedBox(tris, cx, cy, cz, w, h, d, mat) {
        const hw = w / 2, hh = h / 2, hd = d / 2;
        const v = [
          { x: cx - hw, y: cy - hh, z: cz + hd }, { x: cx + hw, y: cy - hh, z: cz + hd },
          { x: cx + hw, y: cy + hh, z: cz + hd }, { x: cx - hw, y: cy + hh, z: cz + hd },
          { x: cx - hw, y: cy - hh, z: cz - hd }, { x: cx + hw, y: cy - hh, z: cz - hd },
          { x: cx + hw, y: cy + hh, z: cz - hd }, { x: cx - hw, y: cy + hh, z: cz - hd }
        ];
        addFacetedQuad(tris, v[0], v[1], v[2], v[3], mat);
        addFacetedQuad(tris, v[5], v[4], v[7], v[6], mat);
        addFacetedQuad(tris, v[4], v[0], v[3], v[7], mat);
        addFacetedQuad(tris, v[1], v[5], v[6], v[2], mat);
        addFacetedQuad(tris, v[4], v[5], v[1], v[0], mat);
        addFacetedQuad(tris, v[3], v[2], v[6], v[7], mat);
      }

      function addCurvedHandles(tris, topY, botY, topR, botR) {
        for (const side of [-1, 1]) {
          const steps = 18, tubeSegs = 12, tr = 2.4;
          const pts = [];
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const rBase = topR * (1 - u) + botR * u;
            const arch = Math.sin(u * Math.PI) * 16;
            pts.push({
              x: side * (rBase + arch),
              y: topY + u * (botY - topY) - Math.sin(u * Math.PI) * 3.5,
              z: 0
            });
          }
          for (let s = 0; s < steps; s++) {
            const c1 = pts[s], c2 = pts[s + 1];
            const dx = c2.x - c1.x, dy = c2.y - c1.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len;
            for (let k = 0; k < tubeSegs; k++) {
              const a1 = (k / tubeSegs) * Math.PI * 2;
              const a2 = ((k + 1) / tubeSegs) * Math.PI * 2;
              const p1 = { x: c1.x + nx * tr * Math.cos(a1), y: c1.y + ny * tr * Math.cos(a1), z: tr * Math.sin(a1) };
              const p2 = { x: c1.x + nx * tr * Math.cos(a2), y: c1.y + ny * tr * Math.cos(a2), z: tr * Math.sin(a2) };
              const p3 = { x: c2.x + nx * tr * Math.cos(a2), y: c2.y + ny * tr * Math.cos(a2), z: tr * Math.sin(a2) };
              const p4 = { x: c2.x + nx * tr * Math.cos(a1), y: c2.y + ny * tr * Math.cos(a1), z: tr * Math.sin(a1) };
              addFacetedQuad(tris, p1, p2, p3, p4, 'gold');
            }
          }
        }
      }

      function addPedestal(tris) {
        addSmoothLathe(tris, [
          [16, 25.5], [22, 26.8], [22, 28.6], [20.5, 34],
          [25, 35.2], [26.5, 37.2], [26.5, 45.5], [0, 45.5]
        ], 44, 'wood');
        addSmoothLathe(tris, [[17.5, 25.8], [22.3, 27.0], [22.3, 28.3], [17.5, 27.0]], 44, 'gold');
        addSmoothLathe(tris, [[22, 34.8], [25.5, 35.6], [25.5, 36.7], [22, 35.8]], 44, 'gold');
        addFacetedQuad(tris,
          { x: -12, y: 38.5, z: 26.8 }, { x: 12, y: 38.5, z: 26.8 },
          { x: 12, y: 43.8, z: 26.8 }, { x: -12, y: 43.8, z: 26.8 },
          'gold'
        );
      }

      function buildMeshForTrophy(seed) {
        const tris = [];
        addPedestal(tris);

        if (seed === 'sb_ring') {
          const R = 19, tr = 5.5, segs = 44, tSegs = 16;
          const ringGrid = [];
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            const row = [];
            for (let j = 0; j < tSegs; j++) {
              const b = (j / tSegs) * Math.PI * 2;
              const cb = Math.cos(b), sb = Math.sin(b);
              const rad = R + tr * cb;
              row.push({
                pos: { x: rad * ca, y: -4 + rad * sb, z: tr * sb * 1.35 },
                nrm: vNorm({ x: cb * ca, y: cb * sb, z: sb * 1.35 })
              });
            }
            ringGrid.push(row);
          }
          for (let i = 0; i < segs; i++) {
            for (let j = 0; j < tSegs; j++) {
              const j2 = (j + 1) % tSegs;
              const a = ringGrid[i][j], b = ringGrid[i + 1][j], c = ringGrid[i + 1][j2], d = ringGrid[i][j2];
              tris.push({ pts: [a.pos, b.pos, c.pos], nrms: [a.nrm, b.nrm, c.nrm], mat: 'gold' });
              tris.push({ pts: [a.pos, c.pos, d.pos], nrms: [a.nrm, c.nrm, d.nrm], mat: 'gold' });
            }
          }
          addFacetedBox(tris, 0, -25, 0, 16.5, 5.8, 14.5, 'gold');
          addSmoothLathe(tris, [[0, -38], [9.5, -29.5], [0, -25]], 18, 'gem');
        } else if (seed === 'first_goat') {
          addSmoothLathe(tris, [[21, 10], [24, 12], [22.8, 25.5], [0, 25.5]], 44, 'gold');
          addSmoothLathe(tris, [[0, 11], [19.5, 11], [19.5, 16]], 36, 'crimson');
          for (let k = 0; k < 5; k++) {
            const ang = (k / 5) * Math.PI * 2;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const px = -sa * 6.8, pz = ca * 6.8;
            const b1 = { x: ca * 20.5 - px, y: 10.5, z: sa * 20.5 - pz };
            const b2 = { x: ca * 20.5 + px, y: 10.5, z: sa * 20.5 + pz };
            const tip = { x: ca * 23.5, y: -27.5, z: sa * 23.5 };
            const n = vNorm({ x: ca, y: -0.25, z: sa });
            tris.push({ pts: [b1, b2, tip], nrms: [n, n, n], mat: 'gold' });
          }
        } else if (seed === 'ten_holo') {
          addSmoothLathe(tris, [[0, -40], [16.5, -25.5], [25.5, -8], [0, 17]], 18, 'gem');
          addSmoothLathe(tris, [[7.5, 16], [5, 20], [5, 25.5]], 32, 'gold');
        } else if (seed === 'all_qbs') {
          addSmoothLathe(tris, [[11.5, 25.5], [7.5, 15], [3.5, 8], [7.5, 6]], 32, 'gold');
          const fbProf = [];
          for (let s = 0; s <= 22; s++) {
            const u = s / 22;
            fbProf.push([Math.sin(u * Math.PI) * 15.5, -36.5 + u * 44.5]);
          }
          addSmoothLathe(tris, fbProf, 36, 'leather');
          addFacetedBox(tris, 0, -13.5, 15.6, 2.3, 14.5, 1.5, 'white');
          for (let ly = -19; ly <= -8; ly += 3.5) addFacetedBox(tris, 0, ly, 16.0, 7.0, 1.3, 1.4, 'white');
        } else if (seed === 'collector_100') {
          addSmoothLathe(tris, [[5.5, 10], [5.5, 25.5]], 28, 'gold');
          const ptsOuter = 10, R1 = 26.5, R2 = 11;
          for (let k = 0; k < ptsOuter; k++) {
            const a1 = (k / ptsOuter) * Math.PI * 2 - Math.PI / 2;
            const a2 = ((k + 1) / ptsOuter) * Math.PI * 2 - Math.PI / 2;
            const r1 = k % 2 === 0 ? R1 : R2, r2 = (k + 1) % 2 === 0 ? R1 : R2;
            const x1 = r1 * Math.cos(a1), y1 = -11.5 + r1 * Math.sin(a1);
            const x2 = r2 * Math.cos(a2), y2 = -11.5 + r2 * Math.sin(a2);
            const nF = vNorm({ x: x1 * 0.2, y: y1 * 0.2, z: 1 });
            tris.push({ pts: [{ x: 0, y: -11.5, z: 7.5 }, { x: x1, y: y1, z: 2.2 }, { x: x2, y: y2, z: 2.2 }], nrms: [nF, nF, nF], mat: 'gold' });
          }
        } else if (seed === 'win_streak_3') {
          addSmoothLathe(tris, [[4.5, 25.5], [6, 12], [12.5, -2], [17, -8], [0, -10]], 36, 'gold');
          addSmoothLathe(tris, [[0, -43], [11.5, -27.5], [15, -14], [7.5, -8]], 24, 'flame');
        } else if (seed === 'collector_25') {
          addFacetedBox(tris, 0, -4, 0, 27, 37, 9.5, 'gold');
          addFacetedBox(tris, 0, -4, 5.0, 20, 28, 1.5, 'gem');
        } else if (seed === 'first_auto') {
          addFacetedBox(tris, 0, -2, 0, 28, 30, 6.5, 'gold');
          addFacetedBox(tris, 0, -2, 3.5, 22, 24, 1.2, 'plaque');
          addFacetedBox(tris, 0, -11.5, 0, 5.8, 45, 5.8, 'gem');
        } else {
          addSmoothLathe(tris, [
            [28, -46.5], [30, -44.5], [28, -41.5], [26.5, -34], [23.8, -26],
            [19.8, -18], [14.8, -12], [9.2, -7], [7.8, -4], [9.8, -2],
            [6.4, 1], [5.2, 8], [5.8, 13], [8.8, 15], [6.8, 17], [11.5, 21], [15.5, 25.5]
          ], 44, 'gold');
          addCurvedHandles(tris, -41.5, -15, 26.5, 16);
        }
        return tris;
      }

      const meshCache = {};
      function getMesh(seed) {
        if (!meshCache[seed]) meshCache[seed] = buildMeshForTrophy(seed);
        return meshCache[seed];
      }

      const keyLight  = vNorm({ x: -0.52, y: -0.58, z: 0.62 });
      const fillLight = vNorm({ x:  0.65, y:  0.15, z: 0.45 });
      const rimLight  = vNorm({ x:  0.15, y: -0.75, z: -0.60 });

      function drawTrophy(canvas) {
        const st = getTrophyState(canvas);
        if (!st.dragging) st.yaw += st.velYaw;
        const a = st.yaw, tiltX = st.pitch;
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        const scaleUnit = Math.min(w, h) / 138;
        const cx = w / 2, cy = h / 2 + 5 * scaleUnit;
        const locked = canvas.dataset.locked === '1';
        const seed = canvas.dataset.seed || 'default';
        const mesh = getMesh(seed);
        ctx.clearRect(0, 0, w, h);

        const auraMap = {
          first_goat:    'rgba(239, 68, 68, 0.38)',
          ten_holo:      'rgba(56, 189, 248, 0.42)',
          first_auto:    'rgba(251, 191, 36, 0.42)',
          collector_25:  'rgba(168, 85, 247, 0.38)',
          collector_100: 'rgba(236, 72, 153, 0.40)',
          win_streak_3:  'rgba(249, 115, 22, 0.44)',
          all_qbs:       'rgba(59, 130, 246, 0.40)',
          sb_ring:       'rgba(16, 185, 129, 0.42)'
        };
        if (!locked) {
          const glow = ctx.createRadialGradient(cx, cy - 10 * scaleUnit, 3 * scaleUnit, cx, cy - 6 * scaleUnit, 58 * scaleUnit);
          glow.addColorStop(0, auraMap[seed] || 'rgba(253, 224, 71, 0.34)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, cy - 6 * scaleUnit, 56 * scaleUnit, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 47 * scaleUnit, 28 * scaleUnit, 7 * scaleUnit, 0, 0, Math.PI * 2);
        ctx.fill();

        const ca = Math.cos(a), sa = Math.sin(a);
        const ct = Math.cos(tiltX), stx = Math.sin(tiltX);
        function xformVec(v) {
          const x1 = v.x * ca - v.z * sa;
          const z1 = v.x * sa + v.z * ca;
          return { x: x1, y: v.y * ct - z1 * stx, z: v.y * stx + z1 * ct };
        }
        function proj(p) {
          const fov = 260;
          const sc = (fov / (fov + p.z + 55)) * scaleUnit * 1.15;
          return { x: cx + p.x * sc, y: cy + p.y * sc };
        }

        const drawList = [];
        for (const t of mesh) {
          const p0 = xformVec(t.pts[0]), p1 = xformVec(t.pts[1]), p2 = xformVec(t.pts[2]);
          const n0 = xformVec(t.nrms[0]), n1 = xformVec(t.nrms[1]), n2 = xformVec(t.nrms[2]);
          const avgN = vNorm({ x: (n0.x + n1.x + n2.x) / 3, y: (n0.y + n1.y + n2.y) / 3, z: (n0.z + n1.z + n2.z) / 3 });
          if (avgN.z < -0.22) continue;
          const diffKey  = Math.max(0, avgN.x * keyLight.x + avgN.y * keyLight.y + avgN.z * keyLight.z);
          const diffFill = Math.max(0, avgN.x * fillLight.x + avgN.y * fillLight.y + avgN.z * fillLight.z);
          const diffRim  = Math.max(0, avgN.x * rimLight.x + avgN.y * rimLight.y + avgN.z * rimLight.z);
          const spec     = Math.pow(Math.max(0, avgN.z * 0.75 + diffKey * 0.42), 18);
          drawList.push({ pts: [proj(p0), proj(p1), proj(p2)], z: (p0.z + p1.z + p2.z) / 3, mat: t.mat, diffKey, diffFill, diffRim, spec });
        }

        drawList.sort((a1, b1) => b1.z - a1.z);
        for (const f of drawList) {
          let r, g, b;
          if (locked) {
            const v = Math.round(28 + f.diffKey * 38);
            r = v; g = v + 4; b = v + 10;
          } else if (f.mat === 'wood') {
            r = 42 + f.diffKey * 58 + f.spec * 20;
            g = 20 + f.diffKey * 28 + f.spec * 12;
            b = 10 + f.diffKey * 12;
          } else if (f.mat === 'crimson') {
            r = 135 + f.diffKey * 95 + f.spec * 40;
            g = 16 + f.diffKey * 20;
            b = 28 + f.diffKey * 26;
          } else if (f.mat === 'gem') {
            r = 35 + f.diffKey * 85 + f.spec * 155;
            g = 180 + f.diffKey * 65 + f.spec * 75;
            b = 250;
          } else if (f.mat === 'flame') {
            r = 250;
            g = 85 + f.diffKey * 155;
            b = 12 + f.spec * 110;
          } else if (f.mat === 'leather') {
            r = 120 + f.diffKey * 75 + f.spec * 30;
            g = 62 + f.diffKey * 42 + f.spec * 18;
            b = 25 + f.diffKey * 16;
          } else if (f.mat === 'white') {
            r = 235 + f.spec * 20; g = 235 + f.spec * 20; b = 240 + f.spec * 15;
          } else {
            r = 165 + f.diffKey * 88 + f.diffFill * 25 + f.spec * 95;
            g = 120 + f.diffKey * 88 + f.diffFill * 24 + f.spec * 90;
            b = 18 + f.diffKey * 26 + f.diffRim * 38 + f.spec * 135;
          }
          const col = `rgb(${Math.min(255, Math.round(r))},${Math.min(255, Math.round(g))},${Math.min(255, Math.round(b))})`;
          ctx.beginPath();
          ctx.moveTo(f.pts[0].x, f.pts[0].y);
          ctx.lineTo(f.pts[1].x, f.pts[1].y);
          ctx.lineTo(f.pts[2].x, f.pts[2].y);
          ctx.closePath();
          ctx.fillStyle = col;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      }

      function frame() {
        document.querySelectorAll('canvas.trophy-3d-canvas').forEach(c => {
          if (c.offsetParent !== null) drawTrophy(c);
        });
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    /* =========================================================================
       19. v1.9.0: CUSTOM CARD BUILDER, FAST-RIP TOGGLE & VOLUME SLIDER
       ========================================================================= */
    function openCustomCardEditor() {
      if (!inspectedPlayerId || inspectedVariant !== 'custom') return;
      const p = PLAYERS.find(x => x.id === inspectedPlayerId);
      if (!p) return;
      const dp = getDisplayPlayer(p, 'custom');
      document.getElementById('customCardNameInput').value = dp.name;
      document.getElementById('customCardNumInput').value = dp.num;
      document.getElementById('customCardPosInput').value = dp.pos;
      document.getElementById('customCardTeamInput').value = dp.team;
      document.getElementById('customCardModal').classList.remove('hidden');
    }

    function closeCustomCardEditor() {
      document.getElementById('customCardModal').classList.add('hidden');
    }

    function saveCustomCardEdit() {
      if (!inspectedPlayerId) return;
      const key = getCardKey(inspectedPlayerId, 'custom');
      if (!state.customCards) state.customCards = {};
      state.customCards[key] = {
        name: (document.getElementById('customCardNameInput').value.trim().slice(0, 20) || 'CUSTOM STAR'),
        num: Math.max(0, Math.min(99, parseInt(document.getElementById('customCardNumInput').value, 10) || 12)),
        pos: document.getElementById('customCardPosInput').value,
        team: (document.getElementById('customCardTeamInput').value.trim().toUpperCase().slice(0, 6) || 'GLD')
      };
      saveState();
      closeCustomCardEditor();
      openInspectModal(inspectedPlayerId, 'custom');
      renderBinder();
      renderLineup();
      showToast('Custom card updated!');
    }

    function toggleFastRip() {
      state.fastRip = !state.fastRip;
      saveState();
      syncSettingsUI();
      showToast(state.fastRip ? '⚡ Fast-Rip ON — Packs open & reveal instantly!' : 'Fast-Rip OFF');
    }

    function setVolume(val) {
      state.volume = Math.max(0, Math.min(1, Number(val) / 100));
      saveState();
    }

    function syncSettingsUI() {
      const btn = document.getElementById('fastRipBtn');
      if (btn) {
        btn.textContent = state.fastRip ? '⚡ Fast-Rip: ON' : '⚡ Fast-Rip: OFF';
        btn.classList.toggle('is-active', !!state.fastRip);
      }
      const sl = document.getElementById('volumeSlider');
      if (sl) sl.value = Math.round((state.volume ?? 1.0) * 100);
    }

    /* =========================================================================
       20. v1.9.2: QUICK FILTER PILLS, LIVE CHEM BADGE, COMPARE TOOL & SWIPE-TO-RIP
       ========================================================================= */
    window.__quickFilterMode = 'all';
    let compareList = [];

    function applyQuickFilter(mode) {
      window.__quickFilterMode = mode;
      const rSel = document.getElementById('filterRarity');
      const vSel = document.getElementById('filterVariant');
      if (mode === 'all' || mode === 'graded') {
        if (rSel) rSel.value = 'all';
        if (vSel) vSel.value = 'all';
      } else if (mode === 'goat' || mode === 'legend') {
        if (rSel) rSel.value = mode;
        if (vSel) vSel.value = 'all';
      } else if (mode === 'custom') {
        if (rSel) rSel.value = 'all';
        if (vSel) vSel.value = 'custom';
      }
      document.querySelectorAll('#quickFilterPills .qf-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.qf === mode);
      });
      resetAndRenderBinder();
    }

    function hasSquadChemMatch(player, variant) {
      const lineupKeys = Object.values(state.lineup || {}).filter(Boolean);
      if (!lineupKeys.length) return false;
      const cardKey = getCardKey(player.id, variant);
      if (lineupKeys.includes(cardKey)) return false;
      for (const lk of lineupKeys) {
        const { playerId, variant: lv } = parseCardKey(lk);
        const lp = PLAYERS.find(x => x.id === playerId);
        if (!lp) continue;
        if (lp.team === player.team) return true;
        if (variant !== 'normal' && lv === variant) return true;
      }
      return false;
    }

    function addCardToCompare() {
      if (!inspectedPlayerId) return;
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      if (compareList.includes(key)) {
        showToast('Already added to Compare!');
        openCompareModal();
        return;
      }
      if (compareList.length >= 2) compareList.shift();
      compareList.push(key);
      const btn = document.getElementById('openCompareBarBtn');
      const cnt = document.getElementById('compareCountBadge');
      if (btn && cnt) {
        cnt.textContent = compareList.length;
        btn.classList.remove('hidden');
      }
      showToast(`Added to Compare (${compareList.length}/2)`);
      if (compareList.length === 2) {
        closeInspectModal();
        openCompareModal();
      }
    }

    function openCompareModal() {
      const wrap = document.getElementById('compareContent');
      if (!wrap) return;
      if (!compareList.length) { showToast('Pick a card in Inspect to compare!'); return; }
      wrap.innerHTML = compareList.map(key => {
        const { playerId, variant } = parseCardKey(key);
        const rawP = PLAYERS.find(x => x.id === playerId);
        if (!rawP) return '';
        const p = getDisplayPlayer(rawP, variant);
        const ovr = getEffectiveOvr(rawP, variant);
        const rows = p.stats.map(([lbl, val]) => `
          <div class="space-y-0.5">
            <div class="flex justify-between text-xs font-bold"><span class="text-slate-400">${lbl}</span><span class="text-white">${val}</span></div>
            <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full" style="width:${val}%;background:${val>=95?'#f5b942':val>=88?'#38bdf8':'#10b981'};"></div></div>
          </div>
        `).join('');
        return `
          <div class="glass rounded-2xl p-4 border border-slate-700 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-display text-3xl text-white leading-none">${p.name}</div>
                <div class="text-xs text-amber-300 font-bold">${p.pos} • ${p.team} • ${VARIANTS[variant]?.label || variant}</div>
              </div>
              <div class="font-display text-4xl text-sky-300 leading-none">${ovr}</div>
            </div>
            <div class="space-y-2">${rows}</div>
          </div>
        `;
      }).join('');
      document.getElementById('compareModal').classList.remove('hidden');
    }

    function closeCompareModal() {
      document.getElementById('compareModal').classList.add('hidden');
    }

    function clearCompareList() {
      compareList = [];
      const btn = document.getElementById('openCompareBarBtn');
      if (btn) btn.classList.add('hidden');
      closeCompareModal();
    }

    // Swipe-to-rip listener on the booster pack visual
    (function initSwipeToRip() {
      const vis = document.getElementById('ripPackVisual');
      if (!vis) return;
      let startX = 0, startY = 0, swiping = false;
      vis.addEventListener('pointerdown', (e) => {
        startX = e.clientX; startY = e.clientY; swiping = true;
      });
      vis.addEventListener('pointermove', (e) => {
        if (!swiping) return;
        if (Math.abs(e.clientX - startX) > 70 && Math.abs(e.clientY - startY) < 60) {
          swiping = false;
          ripOpenPack();
        }
      });
      vis.addEventListener('pointerup', () => { swiping = false; });
      vis.addEventListener('pointercancel', () => { swiping = false; });
    })();


    /* =========================================================================
       21. v2.2.1: TOP-3 PEDESTAL + 3 ABOVE / 3 BELOW SCROLLABLE RANKINGS
       ========================================================================= */
    function getPlayerDeviceId() {
      let id = localStorage.getItem('gl_device_id');
      if (!id) {
        id = 'player_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('gl_device_id', id);
      }
      return id;
    }

    function computeRankScore() {
      const cards = getUniqueOwnedCount();
      const base = (cards * 25) + ((state.wins || 0) * 40) + ((state.rings || 0) * 500) + ((state.bestOvrPulled || 0) * 10);
      return window.__boardMode === 'season' ? Math.round(base * 0.5) + ((state.winStreak || 0) * 75) : base;
    }

    function getRankTier(score) {
      if (score >= 8000) return 'G.O.A.T. Tier';
      if (score >= 4500) return 'Hall of Fame';
      if (score >= 2000) return 'All-Pro';
      if (score >= 750)  return 'Pro Contender';
      return 'Rookie Collector';
    }

    function renderPodiumSlot(elId, row, place) {
      const el = document.getElementById(elId);
      if (!el) return;
      if (!row) {
        el.innerHTML = `<div class="podium-cap text-slate-500">#${place}<div class="text-[10px]">OPEN</div></div>`;
        return;
      }
      const logoIdx = Math.max(0, TEAM_LOGOS.indexOf(row.logo || '🏈'));
      const accent = row.color || (place === 1 ? '#fde047' : place === 2 ? '#cbd5e1' : '#f59e0b');
      const logoSVG = buildTeamLogoSVG(row.logo || '🏈', logoIdx, accent).replace('w-9 h-9', place === 1 ? 'w-11 h-11' : 'w-9 h-9');
      const medal = place === 1 ? '👑 #1' : place === 2 ? '#2' : '#3';
      el.innerHTML = `
        <div class="podium-avatar ${row.isMe ? 'ring-2 ring-amber-300' : ''}">${logoSVG}</div>
        <div class="podium-name">${row.name}</div>
        <div class="podium-pts">${row.score.toLocaleString()}</div>
        <div class="podium-cap"><span>${medal}</span></div>
      `;
    }

    async function submitGlobalScore() {
      const fb = window.glFirebase;
      if (!fb) return { ok: false, reason: 'Firebase SDK still loading...' };
      try {
        const score = computeRankScore();
        const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
        const docId = getPlayerDeviceId();
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), docId), {
          squadName: state.squadName || 'GRIDIRON XI',
          squadCity: state.squadCity || '',
          squadLogo: state.squadLogo || '🏈',
          squadColor: state.squadColor || '#f5b942',
          displayName: myName,
          score,
          tier: getRankTier(score),
          cards: getUniqueOwnedCount(),
          wins: state.wins || 0,
          rings: state.rings || 0,
          logoTier: state.logoTier || 1,
          updatedAt: Date.now()
        }, { merge: true });
        return { ok: true };
      } catch (err) {
        console.warn('Leaderboard submit failed:', err);
        return { ok: false, reason: err.message };
      }
    }

    async function openRankingsModal() {
      const myScore = computeRankScore();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const myLogoIdx = Math.max(0, TEAM_LOGOS.indexOf(state.squadLogo || '🏈'));
      const myLogoBox = document.getElementById('myRankLogoBox');
      if (myLogoBox) {
        myLogoBox.innerHTML = buildTeamLogoSVG(state.squadLogo || '🏈', myLogoIdx, state.squadColor || '#f5b942');
      }
      document.getElementById('myRankScore').textContent = `${myScore.toLocaleString()} PTS`;
      document.getElementById('myRankTier').textContent = getRankTier(myScore);
      document.getElementById('rankCardsStat').textContent = getUniqueOwnedCount();
      document.getElementById('rankWinsStat').textContent = state.wins || 0;
      document.getElementById('rankRingsStat').textContent = state.rings || 0;
      document.getElementById('rankingsTable').innerHTML = '<div class="text-center py-4 text-slate-400">Syncing global leaderboard...</div>';
      document.getElementById('rankingsModal').classList.remove('hidden');

      await submitGlobalScore();
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        const q = fb.query(fb.collection(fb.db, 'leaderboard'), fb.orderBy('score', 'desc'), fb.limit(100));
        const snap = await fb.getDocs(q);
        const myId = getPlayerDeviceId();
        const rows = [];
        snap.forEach(d => {
          const data = d.data();
          rows.push({
            id: d.id,
            name: data.displayName || data.squadName || 'Player',
            logo: data.squadLogo || '🏈',
            color: data.squadColor || '#f5b942',
            score: Number(data.score || 0),
            tier: data.tier || getRankTier(Number(data.score || 0)),
            isMe: d.id === myId
          });
        });
        if (!rows.some(r => r.isMe)) {
          rows.push({
            id: myId,
            name: myName,
            logo: state.squadLogo || '🏈',
            color: state.squadColor || '#f5b942',
            score: myScore,
            tier: getRankTier(myScore),
            isMe: true
          });
        }
        rows.sort((a, b) => b.score - a.score);
        rows.forEach((r, idx) => { r.rank = idx + 1; });

        const meRow = rows.find(r => r.isMe) || rows[0];
        const posEl = document.getElementById('myRankPosLabel');
        if (posEl && meRow) posEl.textContent = `#${meRow.rank} of ${rows.length}`;

        renderPodiumSlot('podiumSlot1', rows[0], 1);
        renderPodiumSlot('podiumSlot2', rows[1], 2);
        renderPodiumSlot('podiumSlot3', rows[2], 3);

        // Slice 3 above you + you + 3 below you
        const myIdx = Math.max(0, rows.findIndex(r => r.isMe));
        const startIdx = Math.max(0, myIdx - 3);
        const endIdx = Math.min(rows.length, myIdx + 4);
        const nearby = rows.slice(startIdx, endIdx);

        document.getElementById('rankingsTable').innerHTML = nearby.map(row => {
          const lIdx = Math.max(0, TEAM_LOGOS.indexOf(row.logo || '🏈'));
          const miniLogo = buildTeamLogoSVG(row.logo || '🏈', lIdx, row.color || '#f5b942').replace('w-9 h-9', 'w-7 h-7');
          return `
            <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl border ${row.isMe ? 'bg-amber-400/15 border-amber-400/65 text-white shadow-[0_0_16px_rgba(251,191,36,0.16)]' : 'bg-slate-900/80 border-slate-800/90 text-slate-300'}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="font-display text-2xl ${row.rank === 1 ? 'text-amber-300' : row.rank === 2 ? 'text-slate-200' : row.rank === 3 ? 'text-amber-500' : 'text-slate-400'} w-8 text-center shrink-0">#${row.rank}</span>
                <div class="shrink-0">${miniLogo}</div>
                <div class="min-w-0">
                  <div class="font-bold text-xs truncate">${row.name} ${row.isMe ? '<span class="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black">YOU</span>' : ''}</div>
                  <div class="text-[10px] text-sky-300">${row.tier}</div>
                </div>
              </div>
              <div class="font-display text-2xl text-amber-300 shrink-0 ml-2">${row.score.toLocaleString()}</div>
            </div>
          `;
        }).join('');
      } catch (err) {
        document.getElementById('rankingsTable').innerHTML = `<div class="text-center py-4 text-rose-300">Could not load leaderboard (${err.message}).</div>`;
      }
    }

    function closeRankingsModal() {
      document.getElementById('rankingsModal').classList.add('hidden');
    }

    // --- Live 1v1 Rooms in Firestore (`rooms` collection) ---
    let mpUnsub = null;
    let activeMpRoom = null;

    function genRoomCode() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
      return code;
    }

    async function createFirebaseRoom() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is still connecting...'); return; }
      const code = genRoomCode();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      activeMpRoom = { code, role: 'host' };
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'rooms'), code), {
          hostName: myName,
          guestName: '',
          quarter: 1,
          status: 'waiting',
          hostScore: 0,
          guestScore: 0,
          hostPlay: null,
          guestPlay: null,
          createdAt: Date.now()
        });
        subscribeMpRoom(code, 'host');
        showToast(`Room ${code} created! Share code with your opponent.`);
      } catch (err) {
        showToast(`Room error: ${err.message}`);
      }
    }

    async function joinFirebaseRoom() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is still connecting...'); return; }
      const code = (document.getElementById('joinRoomCodeInput').value || '').trim().toUpperCase();
      if (code.length < 4) { showToast('Enter a 4-character room code.'); return; }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'rooms'), code);
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) { showToast('Room not found.'); return; }
        await fb.updateDoc(ref, { guestName: myName, status: 'active' });
        activeMpRoom = { code, role: 'guest' };
        subscribeMpRoom(code, 'guest');
        showToast(`Joined Room ${code}!`);
      } catch (err) {
        showToast(`Join error: ${err.message}`);
      }
    }

    function subscribeMpRoom(code, role) {
      const fb = window.glFirebase;
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      document.getElementById('live1v1RoomPanel').classList.remove('hidden');
      document.getElementById('mpActiveCode').textContent = code;
      document.getElementById('mpRoleTag').textContent = role.toUpperCase();
      document.getElementById('mpStatusBadge').textContent = `Room ${code} Live`;

      mpUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'rooms'), code), async (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        document.getElementById('mpHostName').textContent = d.hostName || 'Host';
        document.getElementById('mpGuestName').textContent = d.guestName || 'Waiting...';
        document.getElementById('mpHostPts').textContent = d.hostScore || 0;
        document.getElementById('mpGuestPts').textContent = d.guestScore || 0;
        document.getElementById('mpQuarterLabel').textContent = d.status === 'finished' ? 'FINAL' : `QUARTER ${d.quarter || 1}/4`;

        if (d.status === 'waiting') {
          document.getElementById('mpTurnPrompt').textContent = 'Waiting for a second player to join with your room code...';
          return;
        }
        if (d.status === 'finished') {
          document.getElementById('mpTurnPrompt').textContent = `Game Over! Final Score: ${d.hostScore} – ${d.guestScore}`;
          return;
        }

        const myPlay = role === 'host' ? d.hostPlay : d.guestPlay;
        const oppPlay = role === 'host' ? d.guestPlay : d.hostPlay;
        if (myPlay && !oppPlay) {
          document.getElementById('mpTurnPrompt').textContent = `You called ${myPlay.toUpperCase()} — waiting for opponent...`;
        } else if (!myPlay) {
          document.getElementById('mpTurnPrompt').textContent = 'Both players in! Pick your play for this quarter.';
        }

        if (role === 'host' && d.hostPlay && d.guestPlay) {
          const resolvePlay = (p) => p === 'pass' ? 7 : p === 'blitz' ? 6 : 3;
          const hAdd = resolvePlay(d.hostPlay);
          const gAdd = resolvePlay(d.guestPlay);
          const nextQ = (d.quarter || 1) + 1;
          const nextStatus = nextQ > 4 ? 'finished' : 'active';
          await fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), code), {
            hostScore: (d.hostScore || 0) + hAdd,
            guestScore: (d.guestScore || 0) + gAdd,
            quarter: Math.min(4, nextQ),
            hostPlay: null,
            guestPlay: null,
            status: nextStatus
          });
        }
      });
    }

    async function sendMpPlay(playType) {
      const fb = window.glFirebase;
      if (!fb || !activeMpRoom) { showToast('Create or join a room first!'); return; }
      const ref = fb.doc(fb.collection(fb.db, 'rooms'), activeMpRoom.code);
      const field = activeMpRoom.role === 'host' ? 'hostPlay' : 'guestPlay';
      await fb.updateDoc(ref, { [field]: playType });
      showToast(`Locked in ${playType.toUpperCase()}!`);
    }

    /* =========================================================================
       22. v2.2.0: MORE MENU MODAL HELPERS
       ========================================================================= */
    function openMoreMenuModal() {
      const el = document.getElementById('moreMenuModal');
      if (el) el.classList.remove('hidden');
    }
    function closeMoreMenuModal() {
      const el = document.getElementById('moreMenuModal');
      if (el) el.classList.add('hidden');
    }

    /* =========================================================================
       23. v2.3.0: DAILY MISSIONS, BRAG SHARING, WEEKLY SEASON & FRANCHISE LEAGUES
       ========================================================================= */
    window.__boardMode = window.__boardMode || 'alltime';
    let selectedLeagueLogoDraft = '🏈';
    let currentLeagueId = localStorage.getItem('gl_league_id') || '';
    let leagueUnsub = null;

    function getMissionDayKey() {
      return new Date().toISOString().slice(0, 10);
    }

    function getDailyMissions() {
      const dayKey = getMissionDayKey();
      ensureTodayProgress();
      const pCount = state.dailyProgress.packs || 0;
      const wCount = state.dailyProgress.wins || 0;
      const cCount = state.dailyProgress.newCards || 0;
      return [
        { id: `m_pack_${dayKey}`, title: 'Pack Ripper', desc: 'Open 2 packs today', cur: Math.min(2, pCount), goal: 2, reward: 150 },
        { id: `m_win_${dayKey}`,  title: 'Gridiron Win', desc: 'Win 1 Showdown today', cur: Math.min(1, wCount), goal: 1, reward: 200 },
        { id: `m_bind_${dayKey}`, title: 'New Pulls', desc: 'Pull 3 new cards today', cur: Math.min(3, cCount), goal: 3, reward: 250 }
      ];
    }

    function renderDailyMissions() {
      const grid = document.getElementById('dailyMissionsGrid');
      const badge = document.getElementById('missionsCompletedBadge');
      if (!grid) return;
      state.claimedMilestones = state.claimedMilestones || [];
      const missions = getDailyMissions();
      let doneCount = 0;
      grid.innerHTML = missions.map(m => {
        const claimed = state.claimedMilestones.includes(m.id);
        const ready = !claimed && m.cur >= m.goal;
        if (claimed || ready) doneCount++;
        const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
        return `
          <div class="rounded-xl bg-slate-900/90 border border-slate-700/80 p-3 flex flex-col justify-between gap-2">
            <div>
              <div class="flex items-center justify-between font-bold text-white">
                <span>${m.title}</span>
                <span class="text-amber-300">+${m.reward} 🪙</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5">${m.desc} (${m.cur}/${m.goal})</div>
              <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-emerald-400 to-sky-400" style="width:${pct}%"></div>
              </div>
            </div>
            ${claimed
              ? `<div class="text-[10px] font-extrabold text-emerald-300 text-center py-1 rounded bg-emerald-500/15">CLAIMED</div>`
              : ready
                ? `<button type="button" onclick="claimDailyMission('${m.id}', ${m.reward})" class="w-full py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px] transition">CLAIM +${m.reward} 🪙</button>`
                : `<div class="text-[10px] text-slate-500 text-center py-1">In Progress</div>`
            }
          </div>
        `;
      }).join('');
      if (badge) badge.textContent = `${doneCount} / ${missions.length} Done`;
    }

    function claimDailyMission(id, reward) {
      state.claimedMilestones = state.claimedMilestones || [];
      if (state.claimedMilestones.includes(id)) return;
      state.claimedMilestones.push(id);
      state.coins += reward;
      state.totalCoinsEarned = (state.totalCoinsEarned || 0) + reward;
      saveState();
      sfxCoin();
      renderDailyMissions();
      showToast(`Mission complete! +${reward} Coins!`);
    }

    const __origRenderStore = renderStore;
    renderStore = function() {
      __origRenderStore();
      renderDailyMissions();
    };

    function copyTextToClipboard(txt, okMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast(okMsg)).catch(() => showToast(txt));
      } else {
        showToast(okMsg);
      }
    }

    function sharePackPullBrag() {
      if (!currentPulledCards || !currentPulledCards.length) {
        copyTextToClipboard('Ripping packs in Gridiron Legends! 🏈', 'Brag copied to clipboard!');
        return;
      }
      const best = [...currentPulledCards].sort((a, b) => getEffectiveOvr(b, b.variant) - getEffectiveOvr(a, a.variant))[0];
      const msg = `🔥 Just pulled ${best.name} (${getEffectiveOvr(best, best.variant)} OVR • ${best.rarity.toUpperCase()}) in Gridiron Legends! ${window.location.href}`;
      copyTextToClipboard(msg, 'Pull brag copied! Paste in your group chat.');
    }

    function shareRankBrag() {
      const score = computeRankScore();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const msg = `🏆 ${myName} holds ${score.toLocaleString()} PTS (${getRankTier(score)}) in Gridiron Legends! ${window.location.href}`;
      copyTextToClipboard(msg, 'Rank brag copied!');
    }

    function copyMpInvite() {
      if (!activeMpRoom || !activeMpRoom.code) { showToast('Create a room first!'); return; }
      const msg = `🏈 Join my live 1v1 match in Gridiron Legends! Room Code: ${activeMpRoom.code} — ${window.location.href}`;
      copyTextToClipboard(msg, `Room ${activeMpRoom.code} invite copied!`);
    }

    function setLeaderboardMode(mode) {
      window.__boardMode = mode;
      const allBtn = document.getElementById('boardModeAllBtn');
      const seaBtn = document.getElementById('boardModeSeasonBtn');
      if (allBtn && seaBtn) {
        allBtn.className = mode === 'alltime'
          ? 'px-2.5 py-1 rounded-lg bg-sky-500/25 border border-sky-400/60 text-sky-200 text-[10px] font-bold transition'
          : 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold transition';
        seaBtn.className = mode === 'season'
          ? 'px-2.5 py-1 rounded-lg bg-amber-400/25 border border-amber-300/65 text-amber-200 text-[10px] font-bold transition'
          : 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold transition';
      }
      openRankingsModal();
    }

    // --- Madden-Style Franchise Leagues (`leagues` collection in Firestore) ---
    function openLeagueCreatorModal(showPublicOnly = false) {
      selectedLeagueLogoDraft = state.squadLogo || '🏈';
      document.getElementById('leagueModalTitle').textContent = showPublicOnly ? 'PUBLIC FRANCHISE LEAGUES' : 'CREATE FRANCHISE LEAGUE';
      document.getElementById('leagueCreateForm').classList.toggle('hidden', !!showPublicOnly);
      document.getElementById('publicLeaguesListWrap').classList.toggle('hidden', !showPublicOnly);
      if (!showPublicOnly) {
        const lg = document.getElementById('leagueLogoGrid');
        if (lg) {
          lg.innerHTML = TEAM_LOGOS.map((e, i) => `<button type="button" onclick="selectedLeagueLogoDraft='${e}'; openLeagueCreatorModal(false);" class="logo-svg-btn ${selectedLeagueLogoDraft === e ? 'is-selected' : ''}" title="Crest #${i+1}">${buildTeamLogoSVG(e, i, '#f5b942')}</button>`).join('');
        }
      } else {
        loadPublicLeaguesList();
      }
      document.getElementById('leagueModal').classList.remove('hidden');
    }

    function closeLeagueModal() {
      document.getElementById('leagueModal').classList.add('hidden');
    }

    async function saveNewFirebaseLeague() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const name = (document.getElementById('leagueNameInput').value || '').trim().slice(0, 24) || 'Legends League';
      const privacy = document.getElementById('leaguePrivacySelect').value || 'public';
      const code = genRoomCode() + 'L';
      const myId = getPlayerDeviceId();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'leagues'), code), {
          name,
          privacy,
          logo: selectedLeagueLogoDraft || '🏈',
          inviteCode: code,
          ownerId: myId,
          members: [{ id: myId, name: myName, logo: state.squadLogo || '🏈', ovr: getSquadOvr() || 80 }],
          createdAt: Date.now()
        });
        currentLeagueId = code;
        localStorage.setItem('gl_league_id', code);
        closeLeagueModal();
        subscribeCurrentLeague(code);
        showToast(`Created ${privacy === 'public' ? 'Public' : 'Invite-Only'} league "${name}"!`);
      } catch (err) {
        showToast(`League error: ${err.message}`);
      }
    }

    async function loadPublicLeaguesList() {
      const fb = window.glFirebase;
      const box = document.getElementById('publicLeaguesList');
      if (!fb || !box) return;
      box.innerHTML = '<div class="text-slate-400 py-2">Loading public leagues...</div>';
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leagues'), fb.limit(20)));
        const items = [];
        snap.forEach(d => {
          const x = d.data();
          if (x.privacy === 'public') items.push(x);
        });
        if (!items.length) {
          box.innerHTML = '<div class="text-slate-400 py-2">No public leagues open yet — create the first one!</div>';
          return;
        }
        box.innerHTML = items.map(lg => {
          const idx = Math.max(0, TEAM_LOGOS.indexOf(lg.logo || '🏈'));
          return `
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-900/90 border border-slate-700/80">
              <div class="flex items-center gap-2.5">
                ${buildTeamLogoSVG(lg.logo || '🏈', idx, '#f5b942').replace('w-9 h-9', 'w-8 h-8')}
                <div>
                  <div class="font-bold text-white">${lg.name}</div>
                  <div class="text-[10px] text-slate-400">Code: <span class="font-mono text-amber-300">${lg.inviteCode}</span> • ${(lg.members || []).length} members</div>
                </div>
              </div>
              <button type="button" onclick="joinLeagueByCode('${lg.inviteCode}')" class="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-extrabold text-xs">Join</button>
            </div>
          `;
        }).join('');
      } catch (err) {
        box.innerHTML = `<div class="text-rose-300">Could not load leagues: ${err.message}</div>`;
      }
    }

    async function joinLeagueByCodeOrBrowse() {
      const typed = (document.getElementById('leagueInviteCodeInput').value || '').trim().toUpperCase();
      if (typed.length >= 4) await joinLeagueByCode(typed);
      else openLeagueCreatorModal(true);
    }

    async function joinLeagueByCode(code) {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const clean = code.trim().toUpperCase();
      const myId = getPlayerDeviceId();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'leagues'), clean);
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) { showToast('League code not found.'); return; }
        const data = snap.data();
        const members = Array.isArray(data.members) ? data.members : [];
        if (!members.some(m => m.id === myId)) {
          members.push({ id: myId, name: myName, logo: state.squadLogo || '🏈', ovr: getSquadOvr() || 80 });
          await fb.updateDoc(ref, { members });
        }
        currentLeagueId = clean;
        localStorage.setItem('gl_league_id', clean);
        closeLeagueModal();
        subscribeCurrentLeague(clean);
        showToast(`Joined "${data.name}"!`);
      } catch (err) {
        showToast(`Join failed: ${err.message}`);
      }
    }

    function subscribeCurrentLeague(code) {
      const fb = window.glFirebase;
      if (!fb || !code) return;
      if (leagueUnsub) { leagueUnsub(); leagueUnsub = null; }
      leagueUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'leagues'), code), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const logoBox = document.getElementById('activeLeagueLogoBox');
        const tag = document.getElementById('activeLeaguePrivacyTag');
        const title = document.getElementById('activeLeagueTitle');
        const sub = document.getElementById('activeLeagueSub');
        const panel = document.getElementById('activeLeagueRosterPanel');
        const leaveBtn = document.getElementById('leaveLeagueBtn');
        const codeBadge = document.getElementById('leagueCodeBadge');
        const cntTxt = document.getElementById('leagueMemberCountText');
        const listEl = document.getElementById('leagueMembersList');

        const lIdx = Math.max(0, TEAM_LOGOS.indexOf(d.logo || '🏈'));
        if (logoBox) logoBox.innerHTML = buildTeamLogoSVG(d.logo || '🏈', lIdx, d.color || '#f5b942');
        if (tag) tag.textContent = d.privacy === 'invite' ? '🔒 INVITE-ONLY' : '🌐 PUBLIC LEAGUE';
        if (title) title.textContent = d.name || 'FRANCHISE LEAGUE';
        if (sub) sub.textContent = `Invite Code: ${d.inviteCode} • Challenge any member below to a live 1v1 game.`;
        if (panel) panel.classList.remove('hidden');
        if (leaveBtn) leaveBtn.classList.remove('hidden');
        if (codeBadge) codeBadge.textContent = d.inviteCode;

        const members = Array.isArray(d.members) ? d.members : [];
        if (cntTxt) cntTxt.textContent = `${members.length} Member${members.length === 1 ? '' : 's'}`;
        const myId = getPlayerDeviceId();
        if (listEl) {
          listEl.innerHTML = members.map(m => `
            <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800">
              <div class="flex items-center gap-2 truncate">
                <span class="font-bold text-white truncate">${m.name}</span>
                <span class="text-[10px] text-amber-300 font-mono">${m.ovr || 80} OVR</span>
              </div>
              ${m.id !== myId
                ? `<button type="button" onclick="inviteLeagueMemberToGame('${m.name.replace(/'/g, '')}', '${m.id}')" class="px-2.5 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/50 text-fuchsia-200 text-[10px] font-extrabold shrink-0">⚔️ Play Game</button>`
                : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 font-bold">YOU</span>`
              }
            </div>
          `).join('');
        }
      });
    }

    async function inviteLeagueMemberToGame(memberName) {
      await createFirebaseRoom();
      if (activeMpRoom && activeMpRoom.code) {
        copyTextToClipboard(`🏈 ${memberName}, join my Gridiron Legends league match! Room Code: ${activeMpRoom.code} — ${window.location.href}`, `Room ${activeMpRoom.code} created & invite copied for ${memberName}!`);
      }
    }

    function copyLeagueInvite() {
      if (!currentLeagueId) return;
      copyTextToClipboard(`🏆 Join my Gridiron Legends league! Invite Code: ${currentLeagueId} — ${window.location.href}`, `League code ${currentLeagueId} copied!`);
    }

    function leaveCurrentLeague() {
      currentLeagueId = '';
      localStorage.removeItem('gl_league_id');
      if (leagueUnsub) { leagueUnsub(); leagueUnsub = null; }
      const panel = document.getElementById('activeLeagueRosterPanel');
      const leaveBtn = document.getElementById('leaveLeagueBtn');
      const tag = document.getElementById('activeLeaguePrivacyTag');
      const title = document.getElementById('activeLeagueTitle');
      if (panel) panel.classList.add('hidden');
      if (leaveBtn) leaveBtn.classList.add('hidden');
      if (tag) tag.textContent = 'NO LEAGUE';
      if (title) title.textContent = 'JOIN OR CREATE A LEAGUE';
      showToast('Left league.');
    }

    window.onFirebaseReady = function() {
      if (currentLeagueId) subscribeCurrentLeague(currentLeagueId);
    };

    /* =========================================================================
       24. v2.3.1: GLOBAL & LEAGUE CHAT TOGGLE, BRAG TO CHAT & DAILY MISSIONS FIX
       ========================================================================= */
    window.__chatEnabled = localStorage.getItem('gl_chat_enabled') !== 'false';
    window.__chatChannel = window.__chatChannel || 'global';
    let chatUnsub = null;

    function syncChatUI() {
      const lbl = document.getElementById('chatEnabledLabel');
      if (lbl) {
        lbl.textContent = window.__chatEnabled ? 'ON' : 'OFF';
        lbl.className = window.__chatEnabled ? 'text-emerald-300' : 'text-rose-300';
      }
      const sec = document.getElementById('glChatSection');
      if (sec) sec.classList.toggle('hidden', !window.__chatEnabled);
    }

    function toggleChatEnabled() {
      window.__chatEnabled = !window.__chatEnabled;
      localStorage.setItem('gl_chat_enabled', String(window.__chatEnabled));
      syncChatUI();
      showToast(window.__chatEnabled ? 'Global & League Chat ON' : 'Global & League Chat OFF');
      if (window.__chatEnabled) subscribeChatFeed();
      else if (chatUnsub) { chatUnsub(); chatUnsub = null; }
    }

    function setChatChannel(ch) {
      window.__chatChannel = ch;
      const gBtn = document.getElementById('chatTabGlobal');
      const lBtn = document.getElementById('chatTabLeague');
      if (gBtn && lBtn) {
        gBtn.className = ch === 'global'
          ? 'px-2.5 py-1 rounded-lg bg-fuchsia-500/25 border border-fuchsia-400/60 text-fuchsia-200 text-[10px] font-bold'
          : 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold';
        lBtn.className = ch === 'league'
          ? 'px-2.5 py-1 rounded-lg bg-amber-400/25 border border-amber-300/65 text-amber-200 text-[10px] font-bold'
          : 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold';
      }
      subscribeChatFeed();
    }

    function getChatCollectionPath() {
      if (window.__chatChannel === 'league' && currentLeagueId) {
        return ['leagues', currentLeagueId, 'chat'];
      }
      return ['global_chat'];
    }

    async function postMessageToChat(text) {
      if (!window.__chatEnabled) { showToast('Chat is turned OFF in More > Game Settings.'); return; }
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const clean = (text || '').trim().slice(0, 140);
      if (!clean) return;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        const path = getChatCollectionPath();
        const colRef = path.length === 3
          ? fb.collection(fb.db, path[0], path[1], path[2])
          : fb.collection(fb.db, path[0]);
        await fb.setDoc(fb.doc(colRef, msgId), {
          sender: myName,
          logo: state.squadLogo || '🏈',
          text: clean,
          createdAt: Date.now()
        });
        showToast(window.__chatChannel === 'league' ? 'Posted to League Chat!' : 'Posted to Global Chat!');
      } catch (err) {
        showToast(`Chat error: ${err.message}`);
      }
    }

    async function postPullToChat() {
      if (!currentPulledCards || !currentPulledCards.length) {
        await postMessageToChat('Ripping packs in Gridiron Legends!');
        return;
      }
      const best = [...currentPulledCards].sort((a, b) => getEffectiveOvr(b, b.variant) - getEffectiveOvr(a, a.variant))[0];
      await postMessageToChat(`PULLED ${best.name} (${getEffectiveOvr(best, best.variant)} OVR • ${best.rarity.toUpperCase()})!`);
    }

    async function sendCustomChatMessage() {
      const inp = document.getElementById('glChatInput');
      if (!inp || !inp.value.trim()) return;
      const val = inp.value.trim();
      inp.value = '';
      await postMessageToChat(val);
    }

    function subscribeChatFeed() {
      syncChatUI();
      if (!window.__chatEnabled) return;
      const fb = window.glFirebase;
      const feedEl = document.getElementById('glChatFeed');
      const hintEl = document.getElementById('chatStatusHint');
      if (!fb || !feedEl) return;
      if (chatUnsub) { chatUnsub(); chatUnsub = null; }

      if (window.__chatChannel === 'league' && !currentLeagueId) {
        if (hintEl) hintEl.textContent = 'Join a league to use League Chat';
        feedEl.innerHTML = '<div class="text-slate-400 text-[11px]">Join or create a league in Showdown to chat with league members.</div>';
        return;
      }
      if (hintEl) hintEl.textContent = window.__chatChannel === 'league' ? `League (${currentLeagueId})` : 'Global Chat';

      const path = getChatCollectionPath();
      const colRef = path.length === 3
        ? fb.collection(fb.db, path[0], path[1], path[2])
        : fb.collection(fb.db, path[0]);
      const q = fb.query(colRef, fb.orderBy('createdAt', 'desc'), fb.limit(8));
      chatUnsub = fb.onSnapshot(q, (snap) => {
        const msgs = [];
        snap.forEach(d => msgs.push(d.data()));
        msgs.reverse();
        if (!msgs.length) {
          feedEl.innerHTML = '<div class="text-slate-500 text-[11px]">No messages yet. Tap Brag Pull or send one below!</div>';
          return;
        }
        feedEl.innerHTML = msgs.map(m => `
          <div class="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/90 flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-200"><strong class="text-amber-300">${m.sender || 'Player'}:</strong> ${m.text}</span>
          </div>
        `).join('');
      });
    }


    function openChatModal() {
      if (!window.__chatEnabled) {
        showToast('Chat is turned OFF. Turn it back ON in ••• Settings.');
        return;
      }
      document.getElementById('chatModal').classList.remove('hidden');
      subscribeChatFeed();
    }

    function closeChatModal() {
      document.getElementById('chatModal').classList.add('hidden');
    }


    const __origOnFirebaseReady = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origOnFirebaseReady === 'function') __origOnFirebaseReady();
      syncChatUI();
      if (window.__chatEnabled) subscribeChatFeed();
    };

    syncChatUI();

    /* =========================================================================
       25. v2.4.0: LEAGUE COLORS, TOP LEAGUES RANKINGS, INBOX (3-MIN TTL),
           BOTTOM-RIGHT POPUP CHALLENGES & PLAYER-TO-PLAYER TRADES
       ========================================================================= */
    let selectedLeagueColorDraft = '#f5b942';
    window.__rankEntity = 'players';
    let inboxUnsub = null;
    let inboxItems = [];
    let seenPopupIds = new Set();

    // --- League Color Picker override ---
    const __origOpenLeagueCreator = openLeagueCreatorModal;
    openLeagueCreatorModal = function(showPublicOnly = false) {
      if (!selectedLeagueColorDraft) selectedLeagueColorDraft = '#f5b942';
      __origOpenLeagueCreator(showPublicOnly);
      if (!showPublicOnly) {
        const sw = document.getElementById('leagueColorSwatches');
        if (sw) {
          sw.innerHTML = SQUAD_COLORS.map(c =>
            `<button type="button" onclick="selectedLeagueColorDraft='${c}'; openLeagueCreatorModal(false);" class="w-7 h-7 rounded-full border-2 ${selectedLeagueColorDraft === c ? 'border-white scale-110' : 'border-transparent'}" style="background:${c};"></button>`
          ).join('');
        }
        const lg = document.getElementById('leagueLogoGrid');
        if (lg) {
          lg.innerHTML = TEAM_LOGOS.map((e, i) =>
            `<button type="button" onclick="selectedLeagueLogoDraft='${e}'; openLeagueCreatorModal(false);" class="logo-svg-btn ${selectedLeagueLogoDraft === e ? 'is-selected' : ''}" title="Crest #${i+1}">${buildTeamLogoSVG(e, i, selectedLeagueColorDraft)}</button>`
          ).join('');
        }
      }
    };

    // Update saveNewFirebaseLeague to persist selected color
    game_saveLeaguePatch = async function() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const name = (document.getElementById('leagueNameInput').value || '').trim().slice(0, 24) || 'Legends League';
      const privacy = document.getElementById('leaguePrivacySelect').value || 'public';
      const code = genRoomCode() + 'L';
      const myId = getPlayerDeviceId();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'leagues'), code), {
          name,
          privacy,
          logo: selectedLeagueLogoDraft || '🏈',
          color: selectedLeagueColorDraft || '#f5b942',
          inviteCode: code,
          ownerId: myId,
          members: [{ id: myId, name: myName, logo: state.squadLogo || '🏈', ovr: getSquadOvr() || 80, score: computeRankScore() }],
          createdAt: Date.now()
        });
        currentLeagueId = code;
        localStorage.setItem('gl_league_id', code);
        closeLeagueModal();
        subscribeCurrentLeague(code);
        showToast(`Created ${privacy === 'public' ? 'Public' : 'Invite-Only'} league "${name}"!`);
      } catch (err) {
        showToast(`League error: ${err.message}`);
      }
    };
    saveNewFirebaseLeague = game_saveLeaguePatch;

    // --- Rankings: Players vs Top Ranked Leagues ---
    function setRankEntity(entity) {
      window.__rankEntity = entity;
      const pBtn = document.getElementById('rankEntityPlayersBtn');
      const lBtn = document.getElementById('rankEntityLeaguesBtn');
      if (pBtn && lBtn) {
        pBtn.className = entity === 'players'
          ? 'px-2.5 py-1 rounded-lg bg-sky-500/25 border border-sky-400/60 text-sky-200 text-[10px] font-bold'
          : 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold';
        lBtn.className = entity === 'leagues'
          ? 'px-2.5 py-1 rounded-lg bg-amber-400/25 border border-amber-300/65 text-amber-200 text-[10px] font-bold'
          : 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold';
      }
      if (entity === 'leagues') renderTopLeaguesRankings();
      else openRankingsModal();
    }

    async function renderTopLeaguesRankings() {
      const fb = window.glFirebase;
      const tbl = document.getElementById('rankingsTable');
      const lbl = document.getElementById('rankWindowLabel');
      if (lbl) lbl.textContent = 'TOP RANKED FRANCHISE LEAGUES';
      if (!fb || !tbl) return;
      tbl.innerHTML = '<div class="text-center py-4 text-slate-400">Loading top leagues...</div>';
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leagues'), fb.limit(50)));
        const leagues = [];
        snap.forEach(d => {
          const x = d.data();
          const members = Array.isArray(x.members) ? x.members : [];
          const leagueScore = members.reduce((s, m) => s + Number(m.score || (m.ovr || 80) * 15), 0);
          leagues.push({
            id: d.id,
            name: x.name || 'League',
            logo: x.logo || '🏈',
            color: x.color || '#f5b942',
            members: members.length,
            score: leagueScore,
            privacy: x.privacy || 'public'
          });
        });
        leagues.sort((a, b) => b.score - a.score);
        if (!leagues.length) {
          tbl.innerHTML = '<div class="text-center py-4 text-slate-400">No leagues created yet. Start one in Showdown!</div>';
          return;
        }
        renderPodiumSlot('podiumSlot1', leagues[0] ? { name: leagues[0].name, logo: leagues[0].logo, color: leagues[0].color, score: leagues[0].score } : null, 1);
        renderPodiumSlot('podiumSlot2', leagues[1] ? { name: leagues[1].name, logo: leagues[1].logo, color: leagues[1].color, score: leagues[1].score } : null, 2);
        renderPodiumSlot('podiumSlot3', leagues[2] ? { name: leagues[2].name, logo: leagues[2].logo, color: leagues[2].color, score: leagues[2].score } : null, 3);
        tbl.innerHTML = leagues.slice(0, 10).map((lg, i) => {
          const idx = Math.max(0, TEAM_LOGOS.indexOf(lg.logo || '🏈'));
          const svg = buildTeamLogoSVG(lg.logo || '🏈', idx, lg.color || '#f5b942').replace('w-9 h-9', 'w-7 h-7');
          return `
            <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl border ${lg.id === currentLeagueId ? 'bg-amber-400/15 border-amber-400/60 text-white' : 'bg-slate-900/80 border-slate-800 text-slate-300'}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="font-display text-2xl text-amber-300 w-7 text-center">#${i + 1}</span>
                ${svg}
                <div class="min-w-0">
                  <div class="font-bold text-xs truncate">${lg.name}</div>
                  <div class="text-[10px] text-slate-400">${lg.members} member(s) • ${lg.privacy === 'invite' ? 'Invite-Only' : 'Public'}</div>
                </div>
              </div>
              <div class="font-display text-2xl text-amber-300">${lg.score.toLocaleString()}</div>
            </div>
          `;
        }).join('');
      } catch (err) {
        tbl.innerHTML = `<div class="text-center py-4 text-rose-300">Could not load leagues (${err.message}).</div>`;
      }
    }

    // --- Real-time Inbox & Bottom-Right Challenge/Trade Popup (3-Minute Expiry) ---
    function subscribeInbox() {
      const fb = window.glFirebase;
      if (!fb) return;
      if (inboxUnsub) { inboxUnsub(); inboxUnsub = null; }
      const myId = getPlayerDeviceId();
      const q = fb.query(
        fb.collection(fb.db, 'inbox'),
        fb.orderBy('createdAt', 'desc'),
        fb.limit(30)
      );
      inboxUnsub = fb.onSnapshot(q, (snap) => {
        const now = Date.now();
        const mine = [];
        snap.forEach(d => {
          const item = { id: d.id, ...d.data() };
          if (item.toId !== myId) return;
          if (item.status && item.status !== 'pending') return;
          if ((item.expiresAt || (item.createdAt + 180000)) < now) return;
          mine.push(item);
        });
        inboxItems = mine;
        updateInboxBadge();
        renderInboxList();
        mine.forEach(it => {
          if (!seenPopupIds.has(it.id)) {
            seenPopupIds.add(it.id);
            showBottomRightPopup(it);
          }
        });
      });
    }

    setInterval(() => {
      const now = Date.now();
      const before = inboxItems.length;
      inboxItems = inboxItems.filter(it => (it.expiresAt || (it.createdAt + 180000)) > now);
      if (inboxItems.length !== before) {
        updateInboxBadge();
        renderInboxList();
      }
    }, 5000);

    function updateInboxBadge() {
      const b = document.getElementById('inboxBadge');
      if (!b) return;
      if (inboxItems.length > 0) {
        b.textContent = inboxItems.length;
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    }

    function showBottomRightPopup(item) {
      const box = document.getElementById('livePopupContainer');
      if (!box) return;
      const el = document.createElement('div');
      el.className = 'pointer-events-auto glass rounded-2xl p-3.5 border border-amber-400/60 shadow-2xl space-y-2.5 deal-in';
      const title = item.type === 'trade' ? '🤝 Trade Offer' : '⚔️ Game Challenge';
      const desc = item.type === 'trade'
        ? `<strong>${item.fromName}</strong> offers <strong>${item.offerLabel || 'a card'}</strong>${item.wantLabel ? ` for <strong>${item.wantLabel}</strong>` : ''}.`
        : `<strong>${item.fromName}</strong> challenged you to 1v1 (Room ${item.roomCode || 'LIVE'}).`;
      el.innerHTML = `
        <div class="flex items-start justify-between gap-2">
          <div class="text-xs font-extrabold text-amber-300">${title}</div>
          <button type="button" onclick="this.closest('.glass').remove()" class="text-slate-400 hover:text-white text-xs">✕</button>
        </div>
        <div class="text-[11px] text-slate-200 leading-snug">${desc}</div>
        <div class="flex gap-2">
          <button type="button" onclick="respondInboxItem('${item.id}', 'accept'); this.closest('.glass').remove();" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">Accept</button>
          <button type="button" onclick="respondInboxItem('${item.id}', 'decline'); this.closest('.glass').remove();" class="flex-1 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-bold text-[11px]">Decline</button>
        </div>
      `;
      box.appendChild(el);
      // Auto-dismiss popup into Inbox after 15 seconds if unanswered
      setTimeout(() => { if (el.parentNode) el.remove(); }, 15000);
    }

    function openInboxModal() {
      renderInboxList();
      document.getElementById('inboxModal').classList.remove('hidden');
    }
    function closeInboxModal() {
      document.getElementById('inboxModal').classList.add('hidden');
    }

    function renderInboxList() {
      const list = document.getElementById('inboxList');
      if (!list) return;
      if (!inboxItems.length) {
        list.innerHTML = '<div class="text-center py-8 text-slate-400">Your inbox is empty. Challenges and trade offers expire after 3 minutes.</div>';
        return;
      }
      const now = Date.now();
      list.innerHTML = inboxItems.map(it => {
        const secsLeft = Math.max(0, Math.round(((it.expiresAt || (it.createdAt + 180000)) - now) / 1000));
        const desc = it.type === 'trade'
          ? `Offers <strong>${it.offerLabel || 'a card'}</strong>${it.wantLabel ? ` for <strong>${it.wantLabel}</strong>` : ''}`
          : `1v1 Challenge • Room <strong class="font-mono text-amber-300">${it.roomCode || '----'}</strong>`;
        return `
          <div class="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-3 space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-white">${it.type === 'trade' ? '🤝' : '⚔️'} ${it.fromName || 'Player'}</span>
              <span class="text-[10px] font-mono text-rose-300">${secsLeft}s left</span>
            </div>
            <div class="text-[11px] text-slate-300">${desc}</div>
            <div class="flex gap-2">
              <button type="button" onclick="respondInboxItem('${it.id}', 'accept')" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">Accept</button>
              <button type="button" onclick="respondInboxItem('${it.id}', 'decline')" class="flex-1 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-bold text-[11px]">Decline</button>
            </div>
          </div>
        `;
      }).join('');
    }

    async function respondInboxItem(itemId, action) {
      const fb = window.glFirebase;
      const item = inboxItems.find(x => x.id === itemId);
      if (fb) {
        try {
          await fb.updateDoc(fb.doc(fb.collection(fb.db, 'inbox'), itemId), { status: action === 'accept' ? 'accepted' : 'declined' });
        } catch (e) {}
      }
      if (!item) return;
      if (action === 'decline') {
        showToast('Declined.');
        return;
      }
      if (item.type === 'challenge' && item.roomCode) {
        closeInboxModal();
        switchTab('play');
        const inp = document.getElementById('joinRoomCodeInput');
        if (inp) inp.value = item.roomCode;
        joinFirebaseRoom();
      } else if (item.type === 'trade') {
        if (item.offerKey) {
          state.collection[item.offerKey] = (state.collection[item.offerKey] || 0) + 1;
        }
        if (item.wantKey && (state.collection[item.wantKey] || 0) > 0) {
          state.collection[item.wantKey]--;
        }
        saveState();
        renderBinder();
        showToast(`Trade accepted! Received ${item.offerLabel || 'card'}!`);
      }
    }

    // --- Trade Proposer Modal ---
    async function openTradeModal() {
      const targetSel = document.getElementById('tradeTargetSelect');
      const offerSel = document.getElementById('tradeOfferSelect');
      const wantSel = document.getElementById('tradeWantSelect');
      if (!targetSel || !offerSel || !wantSel) return;

      // Owned cards to offer
      const owned = [];
      Object.entries(state.collection || {}).forEach(([k, c]) => {
        if (c <= 0) return;
        const { playerId, variant } = parseCardKey(k);
        const p = PLAYERS.find(x => x.id === playerId);
        if (p) owned.push({ key: k, label: `${p.name} (${getEffectiveOvr(p, variant)} • ${VARIANTS[variant]?.label || variant}) x${c}` });
      });
      offerSel.innerHTML = owned.length
        ? owned.map(o => `<option value="${o.key}">${o.label}</option>`).join('')
        : '<option value="">Open a pack first!</option>';

      wantSel.innerHTML = '<option value="">Any fair offer</option>' +
        PLAYERS.slice(0, 40).map(p => `<option value="${getCardKey(p.id, 'normal')}">${p.name} (${p.ovr} • ${p.pos})</option>`).join('');

      document.getElementById('tradeModal').classList.remove('hidden');

      const fb = window.glFirebase;
      const myId = getPlayerDeviceId();
      if (fb) {
        try {
          const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leaderboard'), fb.limit(25)));
          const players = [];
          snap.forEach(d => {
            if (d.id === myId) return;
            const data = d.data();
            players.push({ id: d.id, name: data.displayName || data.squadName || 'Player' });
          });
          targetSel.innerHTML = players.length
            ? players.map(p => `<option value="${p.id}">${p.name}</option>`).join('')
            : '<option value="">No other players online yet</option>';
        } catch (err) {
          targetSel.innerHTML = `<option value="">Error loading players</option>`;
        }
      }
    }

    function closeTradeModal() {
      document.getElementById('tradeModal').classList.add('hidden');
    }

    async function submitTradeOffer() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const toId = document.getElementById('tradeTargetSelect').value;
      const offerKey = document.getElementById('tradeOfferSelect').value;
      const wantKey = document.getElementById('tradeWantSelect').value;
      if (!toId || !offerKey) { showToast('Select a player and a card to offer!'); return; }
      const { playerId, variant } = parseCardKey(offerKey);
      const op = PLAYERS.find(x => x.id === playerId);
      const offerLabel = op ? `${op.name} (${VARIANTS[variant]?.label || variant})` : offerKey;
      let wantLabel = '';
      if (wantKey) {
        const w = parseCardKey(wantKey);
        const wp = PLAYERS.find(x => x.id === w.playerId);
        if (wp) wantLabel = wp.name;
      }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const id = `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
          type: 'trade',
          toId,
          fromId: getPlayerDeviceId(),
          fromName: myName,
          offerKey,
          offerLabel,
          wantKey,
          wantLabel,
          status: 'pending',
          createdAt: Date.now(),
          expiresAt: Date.now() + 180000
        });
        closeTradeModal();
        showToast('Trade offer sent to their inbox! (Expires in 3 min)');
      } catch (err) {
        showToast(`Trade failed: ${err.message}`);
      }
    }

    // Hook league member challenge button to send a real Inbox popup too
    const __origInviteLeagueMember = inviteLeagueMemberToGame;
    inviteLeagueMemberToGame = async function(memberName, memberId) {
      await __origInviteLeagueMember(memberName);
      const fb = window.glFirebase;
      if (fb && activeMpRoom && activeMpRoom.code && memberId) {
        const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
        const id = `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        try {
          await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
            type: 'challenge',
            toId: memberId,
            fromId: getPlayerDeviceId(),
            fromName: myName,
            roomCode: activeMpRoom.code,
            status: 'pending',
            createdAt: Date.now(),
            expiresAt: Date.now() + 180000
          });
        } catch (e) {}
      }
    };

    const __origFbReady240 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady240 === 'function') __origFbReady240();
      subscribeInbox();
    };

    /* =========================================================================
       26. v2.4.1: FULL-PAGE TEAM PROFILE, INBOX/TRADE/INVITE FIXES
       ========================================================================= */
    let profileLogoDraft = '🏈';
    let profileColorDraft = '#f5b942';

    function renderProfilePage() {
      profileLogoDraft = state.squadLogo || '🏈';
      profileColorDraft = state.squadColor || '#f5b942';
      const cityInp = document.getElementById('profileCityInput');
      const nameInp = document.getElementById('profileNameInput');
      if (cityInp) cityInp.value = state.squadCity || '';
      if (nameInp) nameInp.value = state.squadName || 'GRIDIRON XI';

      const ovrEl = document.getElementById('profileOvrStat');
      const recEl = document.getElementById('profileRecordStat');
      const ringEl = document.getElementById('profileRingsStat');
      const strEl = document.getElementById('profileStreakStat');
      if (ovrEl) ovrEl.textContent = getSquadOvr() || '--';
      if (recEl) recEl.textContent = `${state.wins || 0}W–${state.losses || 0}L`;
      if (ringEl) ringEl.textContent = state.rings || 0;
      if (strEl) strEl.textContent = `${state.dailyStreak || 1} 🔥`;

      renderProfilePickers();
      updateProfilePreview();
    }

    function renderProfilePickers() {
      const sw = document.getElementById('profileColorSwatches');
      if (sw) {
        sw.innerHTML = SQUAD_COLORS.map(c =>
          `<button type="button" onclick="profileColorDraft='${c}'; renderProfilePickers(); updateProfilePreview();" class="w-8 h-8 rounded-full border-2 transition ${profileColorDraft === c ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-85 hover:opacity-100'}" style="background:${c};"></button>`
        ).join('');
      }
      const lg = document.getElementById('profileLogoGrid');
      if (lg) {
        lg.innerHTML = TEAM_LOGOS.map((e, i) =>
          `<button type="button" onclick="profileLogoDraft='${e}'; renderProfilePickers(); updateProfilePreview();" class="logo-svg-btn ${profileLogoDraft === e ? 'is-selected' : ''}" title="Logo #${i+1}">${buildTeamLogoSVG(e, i, profileColorDraft)}</button>`
        ).join('');
      }
    }

    function updateProfilePreview() {
      const city = (document.getElementById('profileCityInput')?.value || '').trim().slice(0, 18);
      const name = (document.getElementById('profileNameInput')?.value || '').trim().slice(0, 20).toUpperCase() || 'GRIDIRON XI';
      const titleEl = document.getElementById('profilePreviewTitle');
      if (titleEl) {
        titleEl.textContent = `${city ? city + ' ' : ''}${name}`;
        titleEl.style.color = profileColorDraft;
      }
      const logoBox = document.getElementById('profilePreviewLogoBox');
      if (logoBox && typeof buildTeamLogoSVG === 'function') {
        const idx = Math.max(0, TEAM_LOGOS.indexOf(profileLogoDraft || '🏈'));
        logoBox.innerHTML = buildTeamLogoSVG(profileLogoDraft || '🏈', idx, profileColorDraft).replace('w-9 h-9', 'w-14 h-14');
        logoBox.style.borderColor = profileColorDraft;
      }
    }

    function saveProfileCustomization() {
      const city = (document.getElementById('profileCityInput')?.value || '').trim().slice(0, 18);
      const name = (document.getElementById('profileNameInput')?.value || '').trim().slice(0, 20).toUpperCase();
      state.squadCity = city;
      if (name) state.squadName = name;
      state.squadColor = profileColorDraft;
      state.squadLogo = profileLogoDraft;
      saveState();
      renderLineup();
      renderProfilePage();
      showToast(`Saved team: ${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName}!`);
    }

    // Redirect legacy modal opener to the new full-page Profile tab
    customizeSquad = function() {
      switchTab('profile');
    };

    // --- Improved Inbox Subscription with explicit error feedback ---
    subscribeInbox = function() {
      const fb = window.glFirebase;
      if (!fb) return;
      if (inboxUnsub) { inboxUnsub(); inboxUnsub = null; }
      const myId = getPlayerDeviceId();
      const q = fb.query(
        fb.collection(fb.db, 'inbox'),
        fb.orderBy('createdAt', 'desc'),
        fb.limit(30)
      );
      inboxUnsub = fb.onSnapshot(q, (snap) => {
        const now = Date.now();
        const mine = [];
        snap.forEach(d => {
          const item = { id: d.id, ...d.data() };
          if (item.toId !== myId) return;
          if (item.status && item.status !== 'pending') return;
          if ((item.expiresAt || (item.createdAt + 180000)) < now) return;
          mine.push(item);
        });
        inboxItems = mine;
        updateInboxBadge();
        renderInboxList();
        mine.forEach(it => {
          if (!seenPopupIds.has(it.id)) {
            seenPopupIds.add(it.id);
            showBottomRightPopup(it);
          }
        });
      }, (err) => {
        console.warn('Inbox snapshot error:', err);
        const list = document.getElementById('inboxList');
        if (list) {
          list.innerHTML = `<div class="text-center py-6 text-rose-300 text-xs">Inbox needs Firestore rules for <code>/inbox</code> (${err.message}).</div>`;
        }
      });
    };

    // --- Improved Respond to Inbox Item (updates badge immediately) ---
    respondInboxItem = async function(itemId, action) {
      const fb = window.glFirebase;
      const item = inboxItems.find(x => x.id === itemId);
      inboxItems = inboxItems.filter(x => x.id !== itemId);
      updateInboxBadge();
      renderInboxList();
      if (fb) {
        try {
          await fb.updateDoc(fb.doc(fb.collection(fb.db, 'inbox'), itemId), {
            status: action === 'accept' ? 'accepted' : 'declined'
          });
        } catch (err) {
          showToast(`Inbox update error: ${err.message}`);
        }
      }
      if (!item) return;
      if (action === 'decline') {
        showToast('Declined.');
        return;
      }
      if (item.type === 'challenge' && item.roomCode) {
        closeInboxModal();
        switchTab('play');
        const inp = document.getElementById('joinRoomCodeInput');
        if (inp) inp.value = item.roomCode;
        joinFirebaseRoom();
      } else if (item.type === 'trade') {
        if (item.offerKey) {
          state.collection[item.offerKey] = (state.collection[item.offerKey] || 0) + 1;
        }
        if (item.wantKey && (state.collection[item.wantKey] || 0) > 0) {
          state.collection[item.wantKey]--;
        }
        saveState();
        renderBinder();
        showToast(`Trade accepted! Received ${item.offerLabel || 'card'}!`);
      }
    };

    // --- Improved League Challenge Invite (surfaces errors instead of swallowing) ---
    inviteLeagueMemberToGame = async function(memberName, memberId) {
      await createFirebaseRoom();
      const fb = window.glFirebase;
      if (activeMpRoom && activeMpRoom.code) {
        copyTextToClipboard(
          `🏈 ${memberName}, join my Gridiron Legends league match! Room Code: ${activeMpRoom.code} — ${window.location.href}`,
          `Room ${activeMpRoom.code} created for ${memberName}!`
        );
      }
      if (fb && activeMpRoom && activeMpRoom.code && memberId) {
        const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
        const id = `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        try {
          await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
            type: 'challenge',
            toId: memberId,
            fromId: getPlayerDeviceId(),
            fromName: myName,
            roomCode: activeMpRoom.code,
            status: 'pending',
            createdAt: Date.now(),
            expiresAt: Date.now() + 180000
          });
          showToast(`Challenge sent to ${memberName}'s inbox!`);
        } catch (err) {
          showToast(`Challenge failed (${err.message}). Publish the /inbox Firestore rule!`);
        }
      }
    };

    /* =========================================================================
       27. v2.5.0: FULL-PAGE TRADE/CHAT/RANKINGS, VIEW OTHER PROFILES,
           UPGRADABLE LOGOS & ENHANCED FUSION LAB
       ========================================================================= */
    const LOGO_TIER_COSTS = { 2: 500, 3: 1500, 4: 3500, 5: 7500 };
    const LOGO_TIER_NAMES = {
      1: 'TIER 1 • STANDARD SHIELD',
      2: 'TIER 2 • BRUSHED STEEL',
      3: 'TIER 3 • CARBON TEXTURE',
      4: 'TIER 4 • NEON AURA',
      5: 'TIER 5 • MYTHIC SPARK'
    };
    window.__labFilter = 'all';
    let lastRankRowsCache = {};

    // Wrap buildTeamLogoSVG to apply tier wrapper class & particles
    const __origBuildLogoSVG = buildTeamLogoSVG;
    buildTeamLogoSVG = function(emblemKey, idx = 0, accent = '#f5b942', tier = null) {
      const t = tier || (state && state.logoTier) || 1;
      const svg = __origBuildLogoSVG(emblemKey, idx, accent);
      if (t <= 1) return svg;
      return `<span class="logo-tier-wrap logo-tier-${Math.min(5, t)}">${svg}</span>`;
    };

    function updateLogoTierUI() {
      const t = state.logoTier || 1;
      const titleEl = document.getElementById('logoTierTitle');
      const btn = document.getElementById('upgradeLogoBtn');
      if (titleEl) titleEl.textContent = LOGO_TIER_NAMES[t] || LOGO_TIER_NAMES[1];
      if (btn) {
        if (t >= 5) {
          btn.textContent = '✨ MAX TIER (T5)';
          btn.disabled = true;
        } else {
          const cost = LOGO_TIER_COSTS[t + 1];
          btn.textContent = `⬆️ Upgrade to T${t + 1} (${cost.toLocaleString()} 🪙)`;
          btn.disabled = false;
        }
      }
      for (let i = 1; i <= 5; i++) {
        const b = document.getElementById(`ltBadge${i}`);
        if (!b) continue;
        b.className = i <= t
          ? 'py-1.5 rounded-lg bg-amber-400/20 border border-amber-300/60 text-amber-200 font-bold'
          : 'py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-500 font-bold';
      }
    }

    function upgradeTeamLogo() {
      const t = state.logoTier || 1;
      if (t >= 5) { showToast('Logo is already max Tier 5!'); return; }
      const cost = LOGO_TIER_COSTS[t + 1];
      if (state.coins < cost) { showToast(`Need ${cost.toLocaleString()} Coins to upgrade logo!`); return; }
      state.coins -= cost;
      state.logoTier = t + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fde047', '#e879f9', '#38bdf8'], 56);
      renderProfilePage();
      updateLogoTierUI();
      showToast(`Logo upgraded to ${LOGO_TIER_NAMES[state.logoTier]}!`);
    }

    const __origRenderProfilePage = renderProfilePage;
    renderProfilePage = function() {
      __origRenderProfilePage();
      updateLogoTierUI();
    };

    // Redirect old modal openers to full pages
    openRankingsModal = function() { switchTab('rankings'); };
    closeRankingsModal = function() { switchTab('store'); };
    openTradeModal = function() { switchTab('trade'); };
    closeTradeModal = function() { switchTab('store'); };
    openChatModal = function() { switchTab('chat'); };
    closeChatModal = function() { switchTab('store'); };

    async function loadFullRankingsPage() {
      const myScore = computeRankScore();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const myLogoIdx = Math.max(0, TEAM_LOGOS.indexOf(state.squadLogo || '🏈'));
      const myLogoBox = document.getElementById('myRankLogoBox');
      if (myLogoBox) myLogoBox.innerHTML = buildTeamLogoSVG(state.squadLogo || '🏈', myLogoIdx, state.squadColor || '#f5b942', state.logoTier || 1);
      const mrS = document.getElementById('myRankScore'); if (mrS) mrS.textContent = `${myScore.toLocaleString()} PTS`;
      const mrT = document.getElementById('myRankTier'); if (mrT) mrT.textContent = getRankTier(myScore);
      const rC = document.getElementById('rankCardsStat'); if (rC) rC.textContent = getUniqueOwnedCount();
      const rW = document.getElementById('rankWinsStat'); if (rW) rW.textContent = state.wins || 0;
      const rR = document.getElementById('rankRingsStat'); if (rR) rR.textContent = state.rings || 0;
      const tbl = document.getElementById('rankingsTable');
      if (tbl) tbl.innerHTML = '<div class="text-center py-4 text-slate-400">Syncing global leaderboard...</div>';

      await submitGlobalScore();
      const fb = window.glFirebase;
      if (!fb || !tbl) return;
      try {
        const q = fb.query(fb.collection(fb.db, 'leaderboard'), fb.orderBy('score', 'desc'), fb.limit(50));
        const snap = await fb.getDocs(q);
        const myId = getPlayerDeviceId();
        const rows = [];
        lastRankRowsCache = {};
        snap.forEach(d => {
          const data = d.data();
          const row = {
            id: d.id,
            name: data.displayName || data.squadName || 'Player',
            logo: data.squadLogo || '🏈',
            color: data.squadColor || '#f5b942',
            score: Number(data.score || 0),
            cards: Number(data.cards || 0),
            wins: Number(data.wins || 0),
            rings: Number(data.rings || 0),
            tier: data.tier || getRankTier(Number(data.score || 0)),
            logoTier: Number(data.logoTier || 1),
            isMe: d.id === myId
          };
          rows.push(row);
          lastRankRowsCache[row.id] = row;
        });
        if (!rows.some(r => r.isMe)) {
          const meObj = {
            id: myId, name: myName, logo: state.squadLogo || '🏈', color: state.squadColor || '#f5b942',
            score: myScore, cards: getUniqueOwnedCount(), wins: state.wins || 0, rings: state.rings || 0,
            tier: getRankTier(myScore), logoTier: state.logoTier || 1, isMe: true
          };
          rows.push(meObj);
          lastRankRowsCache[myId] = meObj;
        }
        rows.sort((a, b) => b.score - a.score);
        rows.forEach((r, idx) => { r.rank = idx + 1; });

        const meRow = rows.find(r => r.isMe) || rows[0];
        const posEl = document.getElementById('myRankPosLabel');
        if (posEl && meRow) posEl.textContent = `#${meRow.rank} of ${rows.length}`;

        renderPodiumSlot('podiumSlot1', rows[0], 1);
        renderPodiumSlot('podiumSlot2', rows[1], 2);
        renderPodiumSlot('podiumSlot3', rows[2], 3);

        tbl.innerHTML = rows.slice(0, 25).map(row => {
          const lIdx = Math.max(0, TEAM_LOGOS.indexOf(row.logo || '🏈'));
          const miniLogo = buildTeamLogoSVG(row.logo || '🏈', lIdx, row.color || '#f5b942', row.logoTier || 1).replace('w-9 h-9', 'w-7 h-7');
          return `
            <div onclick="openOtherPlayerProfile('${row.id}')" role="button" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl border cursor-pointer transition hover:border-sky-400/70 ${row.isMe ? 'bg-amber-400/15 border-amber-400/65 text-white' : 'bg-slate-900/80 border-slate-800/90 text-slate-300'}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="font-display text-2xl ${row.rank === 1 ? 'text-amber-300' : row.rank === 2 ? 'text-slate-200' : row.rank === 3 ? 'text-amber-500' : 'text-slate-400'} w-8 text-center shrink-0">#${row.rank}</span>
                <div class="shrink-0">${miniLogo}</div>
                <div class="min-w-0">
                  <div class="font-bold text-xs truncate">${row.name} ${row.isMe ? '<span class="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black">YOU</span>' : ''}</div>
                  <div class="text-[10px] text-sky-300">${row.tier} • Tap to view profile</div>
                </div>
              </div>
              <div class="font-display text-2xl text-amber-300 shrink-0 ml-2">${row.score.toLocaleString()}</div>
            </div>
          `;
        }).join('');
      } catch (err) {
        tbl.innerHTML = `<div class="text-center py-4 text-rose-300">Could not load leaderboard (${err.message}).</div>`;
      }
    }

    async function openOtherPlayerProfile(playerId, fallbackName = 'Player', fallbackLogo = '🏈', fallbackOvr = 80) {
      if (!playerId) return;
      if (playerId === getPlayerDeviceId()) { switchTab('profile'); return; }
      let p = lastRankRowsCache[playerId];
      const fb = window.glFirebase;
      if (!p && fb) {
        try {
          const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), playerId));
          if (snap.exists()) {
            const d = snap.data();
            p = {
              id: playerId, name: d.displayName || d.squadName || fallbackName,
              logo: d.squadLogo || fallbackLogo, color: d.squadColor || '#38bdf8',
              score: Number(d.score || 0), cards: Number(d.cards || 0),
              wins: Number(d.wins || 0), rings: Number(d.rings || 0),
              tier: d.tier || getRankTier(Number(d.score || 0)), logoTier: Number(d.logoTier || 1)
            };
          }
        } catch (e) {}
      }
      if (!p) {
        p = { id: playerId, name: fallbackName, logo: fallbackLogo, color: '#38bdf8', score: fallbackOvr * 15, cards: 0, wins: 0, rings: 0, tier: 'Contender', logoTier: 1 };
      }
      const lIdx = Math.max(0, TEAM_LOGOS.indexOf(p.logo || '🏈'));
      document.getElementById('otherProfileLogoBox').innerHTML = buildTeamLogoSVG(p.logo || '🏈', lIdx, p.color || '#38bdf8', p.logoTier || 1).replace('w-9 h-9', 'w-14 h-14');
      document.getElementById('otherProfileTierBadge').textContent = p.tier || 'CONTENDER';
      document.getElementById('otherProfileName').textContent = p.name || 'PLAYER';
      document.getElementById('otherProfileScore').textContent = Number(p.score || 0).toLocaleString();
      document.getElementById('otherProfileCards').textContent = p.cards || 0;
      document.getElementById('otherProfileWins').textContent = p.wins || 0;
      document.getElementById('otherProfileRings').textContent = p.rings || 0;

      document.getElementById('otherProfileTradeBtn').onclick = () => {
        switchTab('trade');
        setTimeout(() => {
          const sel = document.getElementById('tradeTargetSelect');
          if (sel) sel.value = p.id;
        }, 350);
      };
      document.getElementById('otherProfileChallengeBtn').onclick = () => {
        inviteLeagueMemberToGame(p.name, p.id);
      };
      switchTab('player-profile');
    }

    async function loadFullTradePage() {
      const targetSel = document.getElementById('tradeTargetSelect');
      const offerSel = document.getElementById('tradeOfferSelect');
      const wantSel = document.getElementById('tradeWantSelect');
      if (!targetSel || !offerSel || !wantSel) return;

      const owned = [];
      Object.entries(state.collection || {}).forEach(([k, c]) => {
        if (c <= 0) return;
        const { playerId, variant } = parseCardKey(k);
        const p = PLAYERS.find(x => x.id === playerId);
        if (p) owned.push({ key: k, label: `${p.name} (${getEffectiveOvr(p, variant)} • ${VARIANTS[variant]?.label || variant}) x${c}` });
      });
      offerSel.innerHTML = owned.length
        ? owned.map(o => `<option value="${o.key}">${o.label}</option>`).join('')
        : '<option value="">Open a pack first!</option>';

      wantSel.innerHTML = '<option value="">Any fair offer</option>' +
        PLAYERS.slice(0, 60).map(p => `<option value="${getCardKey(p.id, 'normal')}">${p.name} (${p.ovr} • ${p.pos})</option>`).join('');

      const fb = window.glFirebase;
      const myId = getPlayerDeviceId();
      if (fb) {
        try {
          const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leaderboard'), fb.limit(40)));
          const players = [];
          snap.forEach(d => {
            if (d.id === myId) return;
            const data = d.data();
            players.push({ id: d.id, name: data.displayName || data.squadName || 'Player' });
          });
          targetSel.innerHTML = players.length
            ? players.map(p => `<option value="${p.id}">${p.name}</option>`).join('')
            : '<option value="">No other players online yet</option>';
        } catch (err) {
          targetSel.innerHTML = `<option value="">Error loading players</option>`;
        }
      }
    }

    // --- Make clicking league members open their profile too ---
    const __origSubLeague = subscribeCurrentLeague;
    subscribeCurrentLeague = function(code) {
      const fb = window.glFirebase;
      if (!fb || !code) return;
      if (leagueUnsub) { leagueUnsub(); leagueUnsub = null; }
      leagueUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'leagues'), code), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const logoBox = document.getElementById('activeLeagueLogoBox');
        const tag = document.getElementById('activeLeaguePrivacyTag');
        const title = document.getElementById('activeLeagueTitle');
        const sub = document.getElementById('activeLeagueSub');
        const panel = document.getElementById('activeLeagueRosterPanel');
        const leaveBtn = document.getElementById('leaveLeagueBtn');
        const codeBadge = document.getElementById('leagueCodeBadge');
        const cntTxt = document.getElementById('leagueMemberCountText');
        const listEl = document.getElementById('leagueMembersList');

        const lIdx = Math.max(0, TEAM_LOGOS.indexOf(d.logo || '🏈'));
        if (logoBox) logoBox.innerHTML = buildTeamLogoSVG(d.logo || '🏈', lIdx, d.color || '#f5b942');
        if (tag) tag.textContent = d.privacy === 'invite' ? '🔒 INVITE-ONLY' : '🌐 PUBLIC LEAGUE';
        if (title) title.textContent = d.name || 'FRANCHISE LEAGUE';
        if (sub) sub.textContent = `Invite Code: ${d.inviteCode} • Tap any member to view profile or challenge.`;
        if (panel) panel.classList.remove('hidden');
        if (leaveBtn) leaveBtn.classList.remove('hidden');
        if (codeBadge) codeBadge.textContent = d.inviteCode;

        const members = Array.isArray(d.members) ? d.members : [];
        if (cntTxt) cntTxt.textContent = `${members.length} Member${members.length === 1 ? '' : 's'}`;
        const myId = getPlayerDeviceId();
        if (listEl) {
          listEl.innerHTML = members.map(m => `
            <div onclick="openOtherPlayerProfile('${m.id}', '${(m.name || 'Player').replace(/'/g, '')}', '${m.logo || '🏈'}', ${m.ovr || 80})" role="button" class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 hover:border-sky-400/60 border border-slate-800 cursor-pointer transition">
              <div class="flex items-center gap-2 truncate">
                <span class="font-bold text-white truncate">${m.name}</span>
                <span class="text-[10px] text-amber-300 font-mono">${m.ovr || 80} OVR</span>
              </div>
              ${m.id !== myId
                ? `<button type="button" onclick="event.stopPropagation(); inviteLeagueMemberToGame('${m.name.replace(/'/g, '')}', '${m.id}')" class="px-2.5 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/50 text-fuchsia-200 text-[10px] font-extrabold shrink-0">⚔️ Play Game</button>`
                : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 font-bold">YOU</span>`
              }
            </div>
          `).join('');
        }
      });
    };

    // --- Enhanced Fusion Lab with filters & extra exchanges ---
    function setLabFilter(f) {
      window.__labFilter = f;
      document.querySelectorAll('#tab-lab .qf-pill').forEach(b => b.classList.toggle('is-active', b.dataset.lf === f));
      renderLab();
    }

    function buyMysteryLegendWithCoins() {
      const cost = 1200;
      if (state.coins < cost) { showToast(`Need ${cost.toLocaleString()} Coins for a Mystery Legend!`); return; }
      state.coins -= cost;
      const pool = PLAYERS.filter(p => p.rarity === 'legend' || p.rarity === 'goat');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const key = getCardKey(pick.id, 'normal');
      state.collection[key] = (state.collection[key] || 0) + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#38bdf8', '#fde047', '#f472b6'], 56);
      showToast(`Mystery Drafted: ${pick.rarity.toUpperCase()} ${pick.name} (${pick.ovr} OVR)!`);
      renderLab();
    }

    const __origRenderLab250 = renderLab;
    renderLab = function() {
      const grid = document.getElementById('labGrid');
      if (!grid) return;
      const f = window.__labFilter || 'all';
      const cards = [];

      if (f === 'all' || f === 'tradeup') {
        const commonDupes = getCommonDupeCount();
        const cPct = Math.min(100, Math.round((commonDupes / 5) * 100));
        cards.push(`
          <div class="ui-tile-refined rounded-2xl p-4 flex flex-col justify-between gap-3" style="border-left: 3px solid #a855f7;">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-2xl text-white leading-none tracking-wide">RECYCLE COMMONS</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-purple-500/15 text-purple-200 border border-purple-400/35">TRADE-UP</span>
              </div>
              <div class="text-xs text-slate-300">5 Common dupes → 1 Random Rare+</div>
              <div class="flex items-center justify-between text-[10px] font-mono ${commonDupes >= 5 ? 'text-emerald-300' : 'text-slate-400'}">
                <span>Progress</span><span>${Math.min(commonDupes, 5)} / 5</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-purple-400 to-sky-400 transition-all" style="width:${cPct}%"></div>
              </div>
            </div>
            <button type="button" onclick="recycleCommonsToRare()" ${commonDupes < 5 ? 'disabled' : ''} class="w-full py-2 rounded-xl bg-gradient-to-r from-purple-400 to-sky-400 text-slate-950 font-extrabold text-xs disabled:opacity-40 transition">RECYCLE</button>
          </div>
        `);
        const epicDupes = getEpicDupeCount();
        const ePct = Math.min(100, Math.round((epicDupes / 3) * 100));
        cards.push(`
          <div class="ui-tile-refined rounded-2xl p-4 flex flex-col justify-between gap-3" style="border-left: 3px solid #ec4899;">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-2xl text-white leading-none tracking-wide">EVENT TRADE-UP</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-pink-500/15 text-pink-200 border border-pink-400/35">EVENT</span>
              </div>
              <div class="text-xs text-slate-300">3 Epic dupes → 1 Random Event Card</div>
              <div class="flex items-center justify-between text-[10px] font-mono ${epicDupes >= 3 ? 'text-emerald-300' : 'text-slate-400'}">
                <span>Progress</span><span>${Math.min(epicDupes, 3)} / 3</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-pink-400 to-purple-400 transition-all" style="width:${ePct}%"></div>
              </div>
            </div>
            <button type="button" onclick="tradeEpicsForEvent()" ${epicDupes < 3 ? 'disabled' : ''} class="w-full py-2 rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 text-slate-950 font-extrabold text-xs disabled:opacity-40 transition">TRADE</button>
          </div>
        `);
      }

      if (f === 'all' || f === 'exchange') {
        cards.push(`
          <div class="ui-tile-refined rounded-2xl p-4 flex flex-col justify-between gap-3" style="border-left: 3px solid #f5b942;">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-2xl text-white leading-none tracking-wide">LEGEND MYSTERY DRAFT</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-400/15 text-amber-200 border border-amber-300/40">1,200 🪙</span>
              </div>
              <div class="text-xs text-slate-300">Guaranteed Legend or G.O.A.T. pull directly into your Binder.</div>
            </div>
            <button type="button" onclick="buyMysteryLegendWithCoins()" class="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-extrabold text-xs transition">DRAFT LEGEND</button>
          </div>
        `);
      }

      if (f === 'all' || f === 'craft') {
        let craftCount = 0;
        PLAYERS.forEach(p => {
          if (craftCount >= 18) return;
          RECIPES.forEach(r => {
            if (craftCount >= 18) return;
            const dupes = Math.max(0, (state.collection[getCardKey(p.id, r.from)] || 0) - 1);
            if (dupes >= r.cost) {
              craftCount++;
              cards.push(`
                <div class="ui-tile-refined rounded-2xl p-4 flex flex-col justify-between gap-3" style="border-left: 3px solid ${getRarityAccent(p.rarity)};">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-display text-2xl text-white leading-none truncate">${p.name}</span>
                      <span class="text-[10px] font-mono font-bold text-emerald-300 shrink-0">${dupes} dupes</span>
                    </div>
                    <div class="text-xs text-slate-300 mt-1">${r.label}</div>
                  </div>
                  <button type="button" onclick="craftUpgrade('${p.id}', '${r.from}', '${r.to}', ${r.cost})" class="w-full py-2 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 text-slate-950 font-extrabold text-xs transition">CRAFT UPGRADE</button>
                </div>
              `);
            }
          });
        });
      }

      grid.innerHTML = cards.length
        ? cards.join('')
        : '<div class="col-span-full text-center py-8 text-slate-400 text-sm">No craftable recipes right now — open more packs to collect duplicates!</div>';
    };

    /* =========================================================================
       28. v2.5.1: CREST FORGE — BUYABLE SHIELD SHAPES, TEXTURES & PARTICLES
       ========================================================================= */
    const SHIELD_SHAPES = [
      { id: 'classic', name: 'Classic',  cost: 0,    path: 'M24 2 L44 10 L40 31 L24 46 L8 31 L4 10 Z' },
      { id: 'hex',     name: 'Hexagon',  cost: 200,  path: 'M24 2 L45 13 L45 35 L24 46 L3 35 L3 13 Z' },
      { id: 'diamond', name: 'Diamond',  cost: 300,  path: 'M24 2 L45 24 L24 46 L3 24 Z' },
      { id: 'heater',  name: 'Heater',   cost: 350,  path: 'M6 5 L42 5 L44 24 L24 46 L4 24 Z' },
      { id: 'round',   name: 'Roundel',  cost: 400,  path: 'M24 3 A21 21 0 1 1 23.9 3 Z' },
      { id: 'octa',    name: 'Octagon',  cost: 500,  path: 'M24 2 L36 7 L45 18 L42 33 L24 46 L6 33 L3 18 L12 7 Z' },
      { id: 'wing',    name: 'Winged',   cost: 750,  path: 'M10 3 L38 3 L45 13 L39 36 L24 46 L9 36 L3 13 Z' },
      { id: 'crown',   name: 'Royal',    cost: 1000, path: 'M6 12 L15 4 L24 10 L33 4 L42 12 L40 33 L24 46 L8 33 Z' }
    ];

    const SHIELD_TEXTURES = [
      { id: 'matte',  name: 'Matte',         cost: 0,    desc: 'Clean satin' },
      { id: 'steel',  name: 'Brushed Steel', cost: 250,  desc: 'Metallic sheen' },
      { id: 'carbon', name: 'Carbon Fiber',  cost: 450,  desc: 'Pro weave' },
      { id: 'gold',   name: 'Solid Gold',    cost: 900,  desc: '24k shine' },
      { id: 'holo',   name: 'Holo Prism',    cost: 1200, desc: 'Rainbow foil' },
      { id: 'magma',  name: 'Magma Core',    cost: 1000, desc: 'Lava veins' },
      { id: 'glacier',name: 'Glacier Ice',   cost: 1000, desc: 'Frosted crystal' },
      { id: 'galaxy', name: 'Deep Galaxy',   cost: 1500, desc: 'Cosmic nebula' }
    ];

    const SHIELD_PARTICLES = [
      { id: 'none',      name: 'None',       cost: 0,    cls: '' },
      { id: 'sparks',    name: 'Gold Sparks',cost: 300,  cls: 'crest-fx-sparks' },
      { id: 'fire',      name: 'Flame Aura', cost: 600,  cls: 'crest-fx-fire' },
      { id: 'frost',     name: 'Frost Mist', cost: 600,  cls: 'crest-fx-frost' },
      { id: 'lightning', name: 'Volt Arcs',  cost: 800,  cls: 'crest-fx-lightning' },
      { id: 'cosmic',    name: 'Cosmic Orbs',cost: 1200, cls: 'crest-fx-cosmic' },
      { id: 'royal',     name: 'Crown Glow', cost: 1800, cls: 'crest-fx-royal' }
    ];

    function ensureCrestState() {
      if (!Array.isArray(state.ownedShapes)) state.ownedShapes = ['classic'];
      if (!Array.isArray(state.ownedTextures)) state.ownedTextures = ['matte'];
      if (!Array.isArray(state.ownedParticles)) state.ownedParticles = ['none'];
      if (!state.shieldShape) state.shieldShape = 'classic';
      if (!state.shieldTexture) state.shieldTexture = 'matte';
      if (!state.shieldParticle) state.shieldParticle = 'none';
    }

    // Override buildTeamLogoSVG to actually render chosen shape, texture, and particle effect!
    const __baseLogoSVG251 = __origBuildLogoSVG;
    buildTeamLogoSVG = function(emblemKey, idx = 0, accent = '#f5b942', tier = null, customOpts = null) {
      ensureCrestState();
      const rawSvg = __baseLogoSVG251(emblemKey, idx, accent);
      const shapeId = (customOpts && customOpts.shape) || state.shieldShape || 'classic';
      const texId = (customOpts && customOpts.texture) || state.shieldTexture || 'matte';
      const partId = (customOpts && customOpts.particle) || state.shieldParticle || 'none';

      const shapeObj = SHIELD_SHAPES.find(s => s.id === shapeId) || SHIELD_SHAPES[0];
      const partObj = SHIELD_PARTICLES.find(p => p.id === partId) || SHIELD_PARTICLES[0];

      // Replace first two shield path definitions with chosen shape path
      let svg = rawSvg.replace(/<path d="[^"]+" fill="url\(/, `<path d="${shapeObj.path}" fill="url(`);
      svg = svg.replace(/<path d="[^"]+" fill="none" stroke=/, `<path d="${shapeObj.path}" fill="none" stroke=`);

      // Apply real SVG texture gradient / pattern
      let gradStops = `<stop offset="0%" stop-color="${accent}" /><stop offset="55%" stop-color="#1e293b" /><stop offset="100%" stop-color="#050814" />`;
      if (texId === 'steel') {
        gradStops = `<stop offset="0%" stop-color="#f8fafc" /><stop offset="35%" stop-color="#94a3b8" /><stop offset="70%" stop-color="#334155" /><stop offset="100%" stop-color="#cbd5e1" />`;
      } else if (texId === 'carbon') {
        gradStops = `<stop offset="0%" stop-color="#334155" /><stop offset="50%" stop-color="#0f172a" /><stop offset="100%" stop-color="#020617" />`;
      } else if (texId === 'gold') {
        gradStops = `<stop offset="0%" stop-color="#fef08a" /><stop offset="40%" stop-color="#f59e0b" /><stop offset="75%" stop-color="#b45309" /><stop offset="100%" stop-color="#fde047" />`;
      } else if (texId === 'holo') {
        gradStops = `<stop offset="0%" stop-color="#38bdf8" /><stop offset="35%" stop-color="#a855f7" /><stop offset="70%" stop-color="#f472b6" /><stop offset="100%" stop-color="#fde047" />`;
      } else if (texId === 'magma') {
        gradStops = `<stop offset="0%" stop-color="#fde047" /><stop offset="45%" stop-color="#ea580c" /><stop offset="100%" stop-color="#450a0a" />`;
      } else if (texId === 'glacier') {
        gradStops = `<stop offset="0%" stop-color="#ffffff" /><stop offset="45%" stop-color="#7dd3fc" /><stop offset="100%" stop-color="#0c4a6e" />`;
      } else if (texId === 'galaxy') {
        gradStops = `<stop offset="0%" stop-color="#312e81" /><stop offset="50%" stop-color="#7e22ce" /><stop offset="100%" stop-color="#09090b" />`;
      }
      svg = svg.replace(/<linearGradient[^>]*>[\s\S]*?<\/linearGradient>/, `<linearGradient id="cf_${idx}_${texId}" x1="0%" y1="0%" x2="100%" y2="100%">${gradStops}</linearGradient>`);
      svg = svg.replace(/fill="url\(#[^"]+\)"/, `fill="url(#cf_${idx}_${texId})"`);

      if (!partObj.cls) return svg;
      return `<span class="crest-fx-wrap ${partObj.cls}">${svg}</span>`;
    };

    function renderCrestForge() {
      ensureCrestState();
      const sGrid = document.getElementById('shieldShapeGrid');
      const tGrid = document.getElementById('shieldTextureGrid');
      const pGrid = document.getElementById('shieldParticleGrid');
      if (!sGrid || !tGrid || !pGrid) return;

      const texSwatches = {
        matte:   'linear-gradient(135deg,#475569,#0f172a)',
        steel:   'linear-gradient(135deg,#f8fafc,#94a3b8,#334155)',
        carbon:  'repeating-linear-gradient(45deg,#1e293b 0 3px,#020617 3px 6px)',
        gold:    'linear-gradient(135deg,#fef08a,#f59e0b,#92400e)',
        holo:    'linear-gradient(135deg,#38bdf8,#a855f7,#f472b6,#fde047)',
        magma:   'linear-gradient(135deg,#fde047,#ea580c,#450a0a)',
        glacier: 'linear-gradient(135deg,#ffffff,#7dd3fc,#0c4a6e)',
        galaxy:  'linear-gradient(135deg,#312e81,#7e22ce,#09090b)'
      };
      const partColors = {
        none: '#475569', sparks: '#fde047', fire: '#f97316', frost: '#38bdf8',
        lightning: '#22d3ee', cosmic: '#c084fc', royal: '#fbbf24'
      };

      sGrid.innerHTML = SHIELD_SHAPES.map(sh => {
        const owned = state.ownedShapes.includes(sh.id);
        const equipped = state.shieldShape === sh.id;
        return `
          <button type="button" onclick="selectOrBuyCrestItem('shape', '${sh.id}', ${sh.cost})" class="p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${equipped ? 'bg-sky-500/20 border-sky-400 text-white' : owned ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-sky-400/60' : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:border-amber-400/60'}">
            <svg viewBox="0 0 48 48" class="w-8 h-8">
              <path d="${sh.path}" fill="${equipped ? 'rgba(56,189,248,0.28)' : 'rgba(30,41,59,0.9)'}" stroke="${equipped ? '#7dd3fc' : '#94a3b8'}" stroke-width="2.4" stroke-linejoin="round"/>
            </svg>
            <div class="font-bold leading-none">${sh.name}</div>
            <div class="text-[10px] leading-none ${equipped ? 'text-sky-300 font-extrabold' : owned ? 'text-emerald-300' : 'text-amber-300'}">${equipped ? 'EQUIPPED' : owned ? 'Equip' : `🪙 ${sh.cost}`}</div>
          </button>
        `;
      }).join('');

      tGrid.innerHTML = SHIELD_TEXTURES.map(tx => {
        const owned = state.ownedTextures.includes(tx.id);
        const equipped = state.shieldTexture === tx.id;
        return `
          <button type="button" onclick="selectOrBuyCrestItem('texture', '${tx.id}', ${tx.cost})" class="p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1 ${equipped ? 'bg-emerald-500/20 border-emerald-400 text-white' : owned ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-emerald-400/60' : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:border-amber-400/60'}">
            <div class="w-full h-5 rounded-md border border-white/25 mb-0.5" style="background:${texSwatches[tx.id] || '#334155'};"></div>
            <div class="font-bold leading-tight">${tx.name}</div>
            <div class="text-[9.5px] text-slate-400 leading-none">${tx.desc}</div>
            <div class="text-[10px] mt-0.5 ${equipped ? 'text-emerald-300 font-extrabold' : owned ? 'text-emerald-300' : 'text-amber-300'}">${equipped ? 'EQUIPPED' : owned ? 'Equip' : `🪙 ${tx.cost}`}</div>
          </button>
        `;
      }).join('');

      pGrid.innerHTML = SHIELD_PARTICLES.map(pt => {
        const owned = state.ownedParticles.includes(pt.id);
        const equipped = state.shieldParticle === pt.id;
        const pCol = partColors[pt.id] || '#94a3b8';
        return `
          <button type="button" onclick="selectOrBuyCrestItem('particle', '${pt.id}', ${pt.cost})" class="p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${equipped ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white' : owned ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-fuchsia-400/60' : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:border-amber-400/60'}">
            <span class="w-4 h-4 rounded-full border border-white/50" style="background:${pCol}; box-shadow: ${pt.id === 'none' ? 'none' : `0 0 10px ${pCol}`};"></span>
            <div class="font-bold leading-none">${pt.name}</div>
            <div class="text-[10px] leading-none ${equipped ? 'text-fuchsia-300 font-extrabold' : owned ? 'text-emerald-300' : 'text-amber-300'}">${equipped ? 'EQUIPPED' : owned ? 'Equip' : `🪙 ${pt.cost}`}</div>
          </button>
        `;
      }).join('');
    }

    function selectOrBuyCrestItem(kind, id, cost) {
      ensureCrestState();
      const ownKey = kind === 'shape' ? 'ownedShapes' : kind === 'texture' ? 'ownedTextures' : 'ownedParticles';
      const eqKey = kind === 'shape' ? 'shieldShape' : kind === 'texture' ? 'shieldTexture' : 'shieldParticle';
      if (!state[ownKey].includes(id)) {
        if (state.coins < cost) { showToast(`Need ${cost.toLocaleString()} Coins!`); return; }
        state.coins -= cost;
        state[ownKey].push(id);
        sfxStadiumHype();
        spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fde047', '#38bdf8', '#e879f9'], 40);
        showToast(`Unlocked & equipped ${id.toUpperCase()}!`);
      } else {
        showToast(`Equipped ${id.toUpperCase()}!`);
      }
      state[eqKey] = id;
      saveState();
      renderCrestForge();
      updateProfilePreview();
    }

    const __origRenderProfile251 = renderProfilePage;
    renderProfilePage = function() {
      __origRenderProfile251();
      renderCrestForge();
    };

    /* =========================================================================
       29. v2.6.0: TRUE SVG/CSS CREST TEXTURES, ISOLATED PER-PLAYER CRESTS
           & LIVE FIRESTORE SYNC FOR EVERYONE'S LOGOS
       ========================================================================= */
    function getMyCrestOpts() {
      ensureCrestState();
      return {
        shape: state.shieldShape || 'classic',
        texture: state.shieldTexture || 'matte',
        particle: state.shieldParticle || 'none'
      };
    }

    // Override buildTeamLogoSVG: DO NOT leak local player's crest onto other players!
    buildTeamLogoSVG = function(emblemKey, idx = 0, accent = '#f5b942', tier = null, customOpts = null) {
      const rawSvg = __baseLogoSVG251(emblemKey, idx, accent);
      const opts = customOpts || { shape: 'classic', texture: 'matte', particle: 'none' };
      const shapeId = opts.shape || 'classic';
      const texId = opts.texture || 'matte';
      const partId = opts.particle || 'none';

      const shapeObj = SHIELD_SHAPES.find(s => s.id === shapeId) || SHIELD_SHAPES[0];
      const partObj = SHIELD_PARTICLES.find(p => p.id === partId) || SHIELD_PARTICLES[0];

      let svg = rawSvg.replace(/<path d="[^"]+" fill="url\(/, `<path d="${shapeObj.path}" fill="url(`);
      svg = svg.replace(/<path d="[^"]+" fill="none" stroke=/, `<path d="${shapeObj.path}" fill="none" stroke=`);

      const gradId = `cf_${idx}_${texId}_${String(accent).replace('#','')}_${Math.random().toString(36).slice(2,5)}`;
      let gradStops = `<stop offset="0%" stop-color="${accent}" /><stop offset="55%" stop-color="#1e293b" /><stop offset="100%" stop-color="#050814" />`;
      if (texId === 'steel') {
        gradStops = `<stop offset="0%" stop-color="#f8fafc" /><stop offset="30%" stop-color="#94a3b8" /><stop offset="68%" stop-color="#1e293b" /><stop offset="100%" stop-color="#cbd5e1" />`;
      } else if (texId === 'carbon') {
        gradStops = `<stop offset="0%" stop-color="#334155" /><stop offset="50%" stop-color="#0f172a" /><stop offset="100%" stop-color="#020617" />`;
      } else if (texId === 'gold') {
        gradStops = `<stop offset="0%" stop-color="#fef08a" /><stop offset="35%" stop-color="#f59e0b" /><stop offset="72%" stop-color="#b45309" /><stop offset="100%" stop-color="#fde047" />`;
      } else if (texId === 'holo') {
        gradStops = `<stop offset="0%" stop-color="#38bdf8" /><stop offset="33%" stop-color="#a855f7" /><stop offset="66%" stop-color="#f472b6" /><stop offset="100%" stop-color="#fde047" />`;
      } else if (texId === 'magma') {
        gradStops = `<stop offset="0%" stop-color="#fde047" /><stop offset="42%" stop-color="#ea580c" /><stop offset="100%" stop-color="#450a0a" />`;
      } else if (texId === 'glacier') {
        gradStops = `<stop offset="0%" stop-color="#ffffff" /><stop offset="42%" stop-color="#7dd3fc" /><stop offset="100%" stop-color="#0c4a6e" />`;
      } else if (texId === 'galaxy') {
        gradStops = `<stop offset="0%" stop-color="#312e81" /><stop offset="48%" stop-color="#7e22ce" /><stop offset="100%" stop-color="#09090b" />`;
      }

      svg = svg.replace(/<linearGradient[^>]*>[\s\S]*?<\/linearGradient>/, `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">${gradStops}</linearGradient>`);
      svg = svg.replace(/fill="url\(#[^"]+\)"/, `fill="url(#${gradId})"`);

      // Add real subtle SVG texture overlay linework for carbon / steel / magma / galaxy
      let texOverlay = '';
      if (texId === 'carbon') {
        texOverlay = `<g opacity="0.28" stroke="#94a3b8" stroke-width="0.9"><line x1="8" y1="14" x2="40" y2="14"/><line x1="6" y1="22" x2="42" y2="22"/><line x1="8" y1="30" x2="40" y2="30"/><line x1="16" y1="6" x2="16" y2="40"/><line x1="32" y1="6" x2="32" y2="40"/></g>`;
      } else if (texId === 'steel') {
        texOverlay = `<g opacity="0.25" stroke="#ffffff" stroke-width="1"><line x1="6" y1="10" x2="38" y2="42"/><line x1="14" y1="6" x2="42" y2="34"/></g>`;
      } else if (texId === 'galaxy') {
        texOverlay = `<g fill="#ffffff" opacity="0.85"><circle cx="14" cy="14" r="1.1"/><circle cx="34" cy="12" r="0.9"/><circle cx="16" cy="34" r="1"/><circle cx="32" cy="32" r="1.2"/></g>`;
      } else if (texId === 'glacier') {
        texOverlay = `<g stroke="#ffffff" stroke-opacity="0.5" stroke-width="0.8"><line x1="10" y1="8" x2="24" y2="22"/><line x1="38" y1="8" x2="24" y2="22"/></g>`;
      }
      if (texOverlay) {
        svg = svg.replace('</svg>', `${texOverlay}</svg>`);
      }

      if (!partObj.cls) return svg;
      return `<span class="crest-fx-wrap ${partObj.cls}">${svg}</span>`;
    };

    // Header uses YOUR crest options explicitly
    const __origUpdateHUD260 = updateHUD;
    updateHUD = function() {
      __origUpdateHUD260();
      const hLogoBox = document.getElementById('headerTeamLogoBox');
      if (hLogoBox) {
        const lIdx = Math.max(0, TEAM_LOGOS.indexOf(state.squadLogo || '🏈'));
        hLogoBox.innerHTML = buildTeamLogoSVG(state.squadLogo || '🏈', lIdx, state.squadColor || '#f5b942', state.logoTier || 1, getMyCrestOpts()).replace('w-9 h-9', 'w-7 h-7');
      }
    };

    // Profile page preview uses YOUR crest options explicitly
    updateProfilePreview = function() {
      const city = (document.getElementById('profileCityInput')?.value || '').trim().slice(0, 18);
      const name = (document.getElementById('profileNameInput')?.value || '').trim().slice(0, 20).toUpperCase() || 'GRIDIRON XI';
      const titleEl = document.getElementById('profilePreviewTitle');
      if (titleEl) {
        titleEl.textContent = `${city ? city + ' ' : ''}${name}`;
        titleEl.style.color = profileColorDraft;
      }
      const logoBox = document.getElementById('profilePreviewLogoBox');
      if (logoBox) {
        const idx = Math.max(0, TEAM_LOGOS.indexOf(profileLogoDraft || '🏈'));
        logoBox.innerHTML = buildTeamLogoSVG(profileLogoDraft || '🏈', idx, profileColorDraft, state.logoTier || 1, getMyCrestOpts()).replace('w-9 h-9', 'w-14 h-14');
        logoBox.style.borderColor = profileColorDraft;
      }
    };

    // Save your crest opts to Firestore leaderboard so EVERYONE sees your exact logo!
    submitGlobalScore = async function() {
      const fb = window.glFirebase;
      if (!fb) return { ok: false, reason: 'Firebase SDK still loading...' };
      try {
        const score = computeRankScore();
        const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
        const docId = getPlayerDeviceId();
        const cOpts = getMyCrestOpts();
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), docId), {
          squadName: state.squadName || 'GRIDIRON XI',
          squadCity: state.squadCity || '',
          squadLogo: state.squadLogo || '🏈',
          squadColor: state.squadColor || '#f5b942',
          shieldShape: cOpts.shape,
          shieldTexture: cOpts.texture,
          shieldParticle: cOpts.particle,
          displayName: myName,
          score,
          tier: getRankTier(score),
          cards: getUniqueOwnedCount(),
          wins: state.wins || 0,
          rings: state.rings || 0,
          logoTier: state.logoTier || 1,
          updatedAt: Date.now()
        }, { merge: true });
        return { ok: true };
      } catch (err) {
        console.warn('Leaderboard submit failed:', err);
        return { ok: false, reason: err.message };
      }
    };

    // Pass each player's OWN crest opts into podium slots
    renderPodiumSlot = function(elId, row, place) {
      const el = document.getElementById(elId);
      if (!el) return;
      if (!row) {
        el.innerHTML = `<div class="podium-cap text-slate-500">#${place}<div class="text-[10px]">OPEN</div></div>`;
        return;
      }
      const logoIdx = Math.max(0, TEAM_LOGOS.indexOf(row.logo || '🏈'));
      const accent = row.color || (place === 1 ? '#fde047' : place === 2 ? '#cbd5e1' : '#f59e0b');
      const opts = row.isMe ? getMyCrestOpts() : { shape: row.shieldShape || 'classic', texture: row.shieldTexture || 'matte', particle: row.shieldParticle || 'none' };
      const logoSVG = buildTeamLogoSVG(row.logo || '🏈', logoIdx, accent, row.logoTier || 1, opts).replace('w-9 h-9', place === 1 ? 'w-11 h-11' : 'w-9 h-9');
      const medal = place === 1 ? '👑 #1' : place === 2 ? '#2' : '#3';
      el.innerHTML = `
        <div class="podium-avatar ${row.isMe ? 'ring-2 ring-amber-300' : ''}">${logoSVG}</div>
        <div class="podium-name">${row.name}</div>
        <div class="podium-pts">${row.score.toLocaleString()}</div>
        <div class="podium-cap"><span>${medal}</span></div>
      `;
    };

    // Sync immediately to Firestore when buying/equipping any Crest Forge item or saving profile
    const __origSelectCrest260 = selectOrBuyCrestItem;
    selectOrBuyCrestItem = function(kind, id, cost) {
      __origSelectCrest260(kind, id, cost);
      submitGlobalScore();
    };

    const __origSaveProfile260 = saveProfileCustomization;
    saveProfileCustomization = function() {
      __origSaveProfile260();
      submitGlobalScore();
    };

    // Ensure loadFullRankingsPage passes each player's own crest opts!
    loadFullRankingsPage = async function() {
      const myScore = computeRankScore();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const myLogoIdx = Math.max(0, TEAM_LOGOS.indexOf(state.squadLogo || '🏈'));
      const myLogoBox = document.getElementById('myRankLogoBox');
      if (myLogoBox) myLogoBox.innerHTML = buildTeamLogoSVG(state.squadLogo || '🏈', myLogoIdx, state.squadColor || '#f5b942', state.logoTier || 1, getMyCrestOpts());
      const mrS = document.getElementById('myRankScore'); if (mrS) mrS.textContent = `${myScore.toLocaleString()} PTS`;
      const mrT = document.getElementById('myRankTier'); if (mrT) mrT.textContent = getRankTier(myScore);
      const rC = document.getElementById('rankCardsStat'); if (rC) rC.textContent = getUniqueOwnedCount();
      const rW = document.getElementById('rankWinsStat'); if (rW) rW.textContent = state.wins || 0;
      const rR = document.getElementById('rankRingsStat'); if (rR) rR.textContent = state.rings || 0;
      const tbl = document.getElementById('rankingsTable');
      if (tbl) tbl.innerHTML = '<div class="text-center py-4 text-slate-400">Syncing global leaderboard...</div>';

      await submitGlobalScore();
      const fb = window.glFirebase;
      if (!fb || !tbl) return;
      try {
        const q = fb.query(fb.collection(fb.db, 'leaderboard'), fb.orderBy('score', 'desc'), fb.limit(50));
        const snap = await fb.getDocs(q);
        const myId = getPlayerDeviceId();
        const rows = [];
        lastRankRowsCache = {};
        snap.forEach(d => {
          const data = d.data();
          const row = {
            id: d.id,
            name: data.displayName || data.squadName || 'Player',
            logo: data.squadLogo || '🏈',
            color: data.squadColor || '#f5b942',
            shieldShape: data.shieldShape || 'classic',
            shieldTexture: data.shieldTexture || 'matte',
            shieldParticle: data.shieldParticle || 'none',
            score: Number(data.score || 0),
            cards: Number(data.cards || 0),
            wins: Number(data.wins || 0),
            rings: Number(data.rings || 0),
            tier: data.tier || getRankTier(Number(data.score || 0)),
            logoTier: Number(data.logoTier || 1),
            isMe: d.id === myId
          };
          rows.push(row);
          lastRankRowsCache[row.id] = row;
        });
        if (!rows.some(r => r.isMe)) {
          const meC = getMyCrestOpts();
          const meObj = {
            id: myId, name: myName, logo: state.squadLogo || '🏈', color: state.squadColor || '#f5b942',
            shieldShape: meC.shape, shieldTexture: meC.texture, shieldParticle: meC.particle,
            score: myScore, cards: getUniqueOwnedCount(), wins: state.wins || 0, rings: state.rings || 0,
            tier: getRankTier(myScore), logoTier: state.logoTier || 1, isMe: true
          };
          rows.push(meObj);
          lastRankRowsCache[myId] = meObj;
        }
        rows.sort((a, b) => b.score - a.score);
        rows.forEach((r, idx) => { r.rank = idx + 1; });

        const meRow = rows.find(r => r.isMe) || rows[0];
        const posEl = document.getElementById('myRankPosLabel');
        if (posEl && meRow) posEl.textContent = `#${meRow.rank} of ${rows.length}`;

        renderPodiumSlot('podiumSlot1', rows[0], 1);
        renderPodiumSlot('podiumSlot2', rows[1], 2);
        renderPodiumSlot('podiumSlot3', rows[2], 3);

        tbl.innerHTML = rows.slice(0, 25).map(row => {
          const lIdx = Math.max(0, TEAM_LOGOS.indexOf(row.logo || '🏈'));
          const opts = row.isMe ? getMyCrestOpts() : { shape: row.shieldShape || 'classic', texture: row.shieldTexture || 'matte', particle: row.shieldParticle || 'none' };
          const miniLogo = buildTeamLogoSVG(row.logo || '🏈', lIdx, row.color || '#f5b942', row.logoTier || 1, opts).replace('w-9 h-9', 'w-7 h-7');
          return `
            <div onclick="openOtherPlayerProfile('${row.id}')" role="button" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl border cursor-pointer transition hover:border-sky-400/70 ${row.isMe ? 'bg-amber-400/15 border-amber-400/65 text-white' : 'bg-slate-900/80 border-slate-800/90 text-slate-300'}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="font-display text-2xl ${row.rank === 1 ? 'text-amber-300' : row.rank === 2 ? 'text-slate-200' : row.rank === 3 ? 'text-amber-500' : 'text-slate-400'} w-8 text-center shrink-0">#${row.rank}</span>
                <div class="shrink-0">${miniLogo}</div>
                <div class="min-w-0">
                  <div class="font-bold text-xs truncate">${row.name} ${row.isMe ? '<span class="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black">YOU</span>' : ''}</div>
                  <div class="text-[10px] text-sky-300">${row.tier} • Tap to view profile</div>
                </div>
              </div>
              <div class="font-display text-2xl text-amber-300 shrink-0 ml-2">${row.score.toLocaleString()}</div>
            </div>
          `;
        }).join('');
      } catch (err) {
        tbl.innerHTML = `<div class="text-center py-4 text-rose-300">Could not load leaderboard (${err.message}).</div>`;
      }
    };

    // Ensure inspecting another player's profile shows THEIR crest opts, not yours!
    openOtherPlayerProfile = async function(playerId, fallbackName = 'Player', fallbackLogo = '🏈', fallbackOvr = 80) {
      if (!playerId) return;
      if (playerId === getPlayerDeviceId()) { switchTab('profile'); return; }
      let p = lastRankRowsCache[playerId];
      const fb = window.glFirebase;
      if (!p && fb) {
        try {
          const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), playerId));
          if (snap.exists()) {
            const d = snap.data();
            p = {
              id: playerId, name: d.displayName || d.squadName || fallbackName,
              logo: d.squadLogo || fallbackLogo, color: d.squadColor || '#38bdf8',
              shieldShape: d.shieldShape || 'classic',
              shieldTexture: d.shieldTexture || 'matte',
              shieldParticle: d.shieldParticle || 'none',
              score: Number(d.score || 0), cards: Number(d.cards || 0),
              wins: Number(d.wins || 0), rings: Number(d.rings || 0),
              tier: d.tier || getRankTier(Number(d.score || 0)), logoTier: Number(d.logoTier || 1)
            };
          }
        } catch (e) {}
      }
      if (!p) {
        p = { id: playerId, name: fallbackName, logo: fallbackLogo, color: '#38bdf8', shieldShape: 'classic', shieldTexture: 'matte', shieldParticle: 'none', score: fallbackOvr * 15, cards: 0, wins: 0, rings: 0, tier: 'Contender', logoTier: 1 };
      }
      const lIdx = Math.max(0, TEAM_LOGOS.indexOf(p.logo || '🏈'));
      const pOpts = { shape: p.shieldShape || 'classic', texture: p.shieldTexture || 'matte', particle: p.shieldParticle || 'none' };
      document.getElementById('otherProfileLogoBox').innerHTML = buildTeamLogoSVG(p.logo || '🏈', lIdx, p.color || '#38bdf8', p.logoTier || 1, pOpts).replace('w-9 h-9', 'w-14 h-14');
      document.getElementById('otherProfileTierBadge').textContent = p.tier || 'CONTENDER';
      document.getElementById('otherProfileName').textContent = p.name || 'PLAYER';
      document.getElementById('otherProfileScore').textContent = Number(p.score || 0).toLocaleString();
      document.getElementById('otherProfileCards').textContent = p.cards || 0;
      document.getElementById('otherProfileWins').textContent = p.wins || 0;
      document.getElementById('otherProfileRings').textContent = p.rings || 0;

      document.getElementById('otherProfileTradeBtn').onclick = () => {
        switchTab('trade');
        setTimeout(() => {
          const sel = document.getElementById('tradeTargetSelect');
          if (sel) sel.value = p.id;
        }, 350);
      };
      document.getElementById('otherProfileChallengeBtn').onclick = () => {
        inviteLeagueMemberToGame(p.name, p.id);
      };
      switchTab('player-profile');
    };

    /* =========================================================================
       30. v2.7.0: GEMS, >99 OVR UPGRADES, HARD GEM QUESTS,
           SPECIFIC CARD SHOP, STADIUM BACKGROUNDS & LUCKY CHARMS
       ========================================================================= */
    const BACKGROUNDS = [
      { id: 'default',  name: 'Midnight Stadium', cost: 0,    currency: 'coins', preview: 'linear-gradient(135deg,#0f172a,#1e3a8a,#064e3b)' },
      { id: 'crimson',  name: 'Crimson Dome',     cost: 1500, currency: 'coins', preview: 'linear-gradient(135deg,#1c070b,#991b1b,#450a0a)' },
      { id: 'emerald',  name: 'Emerald Turf',     cost: 1500, currency: 'coins', preview: 'linear-gradient(135deg,#052e16,#10b981,#064e3b)' },
      { id: 'arctic',   name: 'Arctic Aurora',    cost: 6,    currency: 'gems',  preview: 'linear-gradient(135deg,#082f49,#38bdf8,#0e7490)' },
      { id: 'volcanic', name: 'Volcanic Ember',   cost: 8,    currency: 'gems',  preview: 'linear-gradient(135deg,#140804,#ea580c,#991b1b)' },
      { id: 'cosmic',   name: 'Cosmic Nebula',    cost: 12,   currency: 'gems',  preview: 'linear-gradient(135deg,#1e1b4b,#a855f7,#ec4899)' },
      { id: 'royal',    name: 'Royal Gold Palace',cost: 15,   currency: 'gems',  preview: 'linear-gradient(135deg,#191407,#f5b942,#1e3a8a)' }
    ];

    const GEM_QUESTS = [
      { id: 'gq_wins_10',   title: 'Seasoned Winner',   desc: 'Win 10 Showdown games',          reward: 5,  cur: () => state.wins || 0, goal: 10 },
      { id: 'gq_packs_25',  title: 'Heavy Ripper',      desc: 'Open 25 total packs',            reward: 6,  cur: () => state.packsOpened || 0, goal: 25 },
      { id: 'gq_cards_50',  title: 'Serious Collector', desc: 'Own 50 unique cards',            reward: 8,  cur: () => getUniqueOwnedCount(), goal: 50 },
      { id: 'gq_streak_7',  title: 'Unstoppable Run',   desc: 'Reach a 7-game win streak',      reward: 10, cur: () => state.bestStreak || 0, goal: 7 },
      { id: 'gq_goats_5',   title: 'G.O.A.T. Dynasty',  desc: 'Own 5 different G.O.A.T. cards', reward: 12, cur: () => PLAYERS.filter(p => p.rarity === 'goat' && getPlayerTotalOwned(p.id) > 0).length, goal: 5 },
      { id: 'gq_cards_100', title: 'Vault Master',      desc: 'Own 100 unique cards',           reward: 15, cur: () => getUniqueOwnedCount(), goal: 100 },
      { id: 'gq_rings_3',   title: '3x Super Bowl Champ',desc: 'Win 3 Super Bowl Rings',        reward: 15, cur: () => state.rings || 0, goal: 3 }
    ];

    function ensureGemState() {
      if (typeof state.gems !== 'number' || state.gems < 0) state.gems = 0;
      if (!state.cardUpgrades || typeof state.cardUpgrades !== 'object') state.cardUpgrades = {};
      if (typeof state.luckyCharms !== 'number' || state.luckyCharms < 0) state.luckyCharms = 0;
      if (!Array.isArray(state.claimedGemQuests)) state.claimedGemQuests = [];
      if (!state.bgTheme) state.bgTheme = 'default';
      if (!Array.isArray(state.ownedBgs)) state.ownedBgs = ['default'];
    }

    function applyBackgroundTheme() {
      ensureGemState();
      BACKGROUNDS.forEach(b => document.body.classList.remove(`bg-${b.id}`));
      if (state.bgTheme && state.bgTheme !== 'default') {
        document.body.classList.add(`bg-${state.bgTheme}`);
      }
    }

    const __origUpdateHUD270 = updateHUD;
    updateHUD = function() {
      ensureGemState();
      __origUpdateHUD270();
      const gd = document.getElementById('gemDisplay');
      if (gd) gd.textContent = (state.gems || 0).toLocaleString();
      const sc = document.getElementById('shopCoinsMirror');
      if (sc) sc.textContent = (state.coins || 0).toLocaleString();
      const sg = document.getElementById('shopGemsMirror');
      if (sg) sg.textContent = (state.gems || 0).toLocaleString();
      const scc = document.getElementById('shopCharmCount');
      if (scc) scc.textContent = state.luckyCharms || 0;
      applyBackgroundTheme();
    };

    // --- Overclock Upgrade Formula (>99 OVR!) ---
    function getUpgradeParams(currentLvl) {
      const cost = 2 + currentLvl * 2; // 2, 4, 6, 8, 10...
      const chance = Math.max(12, 75 - currentLvl * 10); // 75%, 65%, 55%... floor 12%
      return { cost, chance };
    }

    function refreshInspectUpgradeUI() {
      if (!inspectedPlayerId) return;
      ensureGemState();
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const lvl = state.cardUpgrades[key] || 0;
      const { cost, chance } = getUpgradeParams(lvl);
      const charmChk = document.getElementById('useLuckyCharmChk');
      const useCharm = charmChk && charmChk.checked && state.luckyCharms > 0;
      const finalChance = Math.min(95, chance + (useCharm ? 20 : 0));

      const lbl = document.getElementById('inspectUpgradeLvlBadge');
      const chEl = document.getElementById('inspectUpgradeChance');
      const cEl = document.getElementById('inspectUpgradeCost');
      const btn = document.getElementById('inspectUpgradeBtn');
      const cw = document.getElementById('inspectCharmWrap');
      const cc = document.getElementById('inspectCharmCount');

      if (lbl) lbl.textContent = `+${lvl} OVR`;
      if (chEl) chEl.textContent = `${finalChance}%`;
      if (cEl) cEl.textContent = `${cost} 💎`;
      if (cw && cc) {
        cw.classList.toggle('hidden', (state.luckyCharms || 0) <= 0);
        cc.textContent = state.luckyCharms || 0;
      }
      if (btn) {
        if (lvl >= 16) {
          btn.textContent = '✨ MAX OVERCLOCK';
          btn.disabled = true;
        } else {
          btn.textContent = `💎 Attempt +1 OVR Upgrade (${cost} 💎)`;
          btn.disabled = false;
        }
      }
    }

    const __origOpenInspect270 = openInspectModal;
    openInspectModal = function(id, variant = 'normal') {
      __origOpenInspect270(id, variant);
      const chk = document.getElementById('useLuckyCharmChk');
      if (chk) chk.checked = false;
      refreshInspectUpgradeUI();
    };

    function attemptGemUpgrade() {
      if (!inspectedPlayerId) return;
      ensureGemState();
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const lvl = state.cardUpgrades[key] || 0;
      if (lvl >= 16) { showToast('Card is at max upgrade level!'); return; }
      const { cost, chance } = getUpgradeParams(lvl);
      if (state.gems < cost) {
        showToast(`Need ${cost} Gems! Buy 10 Gems for 10,000 Coins or finish Gem Quests in the Shop.`);
        return;
      }
      const charmChk = document.getElementById('useLuckyCharmChk');
      const useCharm = charmChk && charmChk.checked && state.luckyCharms > 0;
      state.gems -= cost;
      if (useCharm) state.luckyCharms--;

      const finalChance = Math.min(95, chance + (useCharm ? 20 : 0));
      const success = (Math.random() * 100) < finalChance;
      const p = PLAYERS.find(x => x.id === inspectedPlayerId);

      if (success) {
        state.cardUpgrades[key] = lvl + 1;
        const newOvr = getEffectiveOvr(p, inspectedVariant);
        saveState();
        sfxStadiumHype();
        triggerFlash();
        spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#fde047', '#38bdf8'], 60);
        showToast(`🔥 UPGRADE SUCCESS! ${p.name} is now ${newOvr} OVR (+${lvl + 1})!`);
      } else {
        saveState();
        playTone(180, 0.25, 'sawtooth', 0.12);
        showToast(`Upgrade failed (${finalChance}% odds). Your card is safe!`);
      }
      openInspectModal(inspectedPlayerId, inspectedVariant);
      renderBinder();
      renderLineup();
    }

    // --- Shop Purchases ---
    function buyGemsWithCoins(gemAmt, coinCost) {
      ensureGemState();
      if (state.coins < coinCost) { showToast(`Need ${coinCost.toLocaleString()} Coins for ${gemAmt} Gems!`); return; }
      state.coins -= coinCost;
      state.gems += gemAmt;
      saveState();
      sfxCoin();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#fde047'], 36);
      showToast(`Purchased +${gemAmt} Gems for ${coinCost.toLocaleString()} Coins!`);
      renderGemShop();
    }

    function buyLuckyCharm() {
      ensureGemState();
      const cost = 8;
      if (state.gems < cost) { showToast(`Need ${cost} Gems!`); return; }
      state.gems -= cost;
      state.luckyCharms++;
      saveState();
      sfxCoin();
      showToast('Purchased 1 Lucky Charm (+20% upgrade odds)!');
      renderGemShop();
    }

    function buyGuaranteedGoat() {
      ensureGemState();
      const cost = 25;
      if (state.gems < cost) { showToast(`Need ${cost} Gems!`); return; }
      state.gems -= cost;
      const pool = PLAYERS.filter(p => p.rarity === 'goat');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const key = getCardKey(pick.id, 'normal');
      state.collection[key] = (state.collection[key] || 0) + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#ef4444', '#fde047', '#ffffff'], 64);
      showToast(`🐐 Drafted G.O.A.T. ${pick.name} (${pick.ovr} OVR)!`);
      renderGemShop();
    }

    function buyFreePackBundle() {
      const cost = 1100;
      if (state.coins < cost) { showToast(`Need ${cost.toLocaleString()} Coins!`); return; }
      state.coins -= cost;
      state.freePacks = (state.freePacks || 0) + 5;
      saveState();
      sfxCoin();
      showToast('Added +5 Free Starter Packs to Home!');
      renderGemShop();
    }

    function claimGemQuest(qId) {
      ensureGemState();
      const q = GEM_QUESTS.find(x => x.id === qId);
      if (!q || state.claimedGemQuests.includes(qId)) return;
      if (q.cur() < q.goal) { showToast('Quest not complete yet!'); return; }
      state.claimedGemQuests.push(qId);
      state.gems += q.reward;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#38bdf8', '#fde047'], 52);
      showToast(`Quest complete! +${q.reward} Gems!`);
      renderGemShop();
    }

    function getShopCardPrice(p) {
      if (p.rarity === 'goat') return { amt: 18, cur: 'gems' };
      if (p.rarity === 'legend') return { amt: 10, cur: 'gems' };
      if (p.rarity === 'epic') return { amt: 2500, cur: 'coins' };
      if (p.rarity === 'rare') return { amt: 900, cur: 'coins' };
      return { amt: 350, cur: 'coins' };
    }

    function buySpecificCard(playerId) {
      ensureGemState();
      const p = PLAYERS.find(x => x.id === playerId);
      if (!p) return;
      const price = getShopCardPrice(p);
      if (price.cur === 'gems') {
        if (state.gems < price.amt) { showToast(`Need ${price.amt} Gems for ${p.name}!`); return; }
        state.gems -= price.amt;
      } else {
        if (state.coins < price.amt) { showToast(`Need ${price.amt.toLocaleString()} Coins for ${p.name}!`); return; }
        state.coins -= price.amt;
      }
      const key = getCardKey(p.id, 'normal');
      state.collection[key] = (state.collection[key] || 0) + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fde047', '#38bdf8', '#e879f9'], 40);
      showToast(`Signed ${p.name} (${p.ovr} OVR) to your Binder!`);
      renderGemShop();
    }

    function buyOrEquipBg(bgId) {
      ensureGemState();
      const bg = BACKGROUNDS.find(b => b.id === bgId);
      if (!bg) return;
      if (!state.ownedBgs.includes(bgId)) {
        if (bg.currency === 'gems') {
          if (state.gems < bg.cost) { showToast(`Need ${bg.cost} Gems for ${bg.name}!`); return; }
          state.gems -= bg.cost;
        } else {
          if (state.coins < bg.cost) { showToast(`Need ${bg.cost.toLocaleString()} Coins for ${bg.name}!`); return; }
          state.coins -= bg.cost;
        }
        state.ownedBgs.push(bgId);
        showToast(`Unlocked & equipped ${bg.name}!`);
      } else {
        showToast(`Equipped ${bg.name}!`);
      }
      state.bgTheme = bgId;
      saveState();
      applyBackgroundTheme();
      renderGemShop();
    }

    function renderShopSpecificCards() {
      const grid = document.getElementById('shopCardsGrid');
      if (!grid) return;
      const q = (document.getElementById('shopCardSearch')?.value || '').trim().toLowerCase();
      const featuredIds = ['brady','rice','mahomes','lt','barry','moss','deion','adonald','raylewis','jjefferson','lamar','jallen','kelce','tyreek','cmc','tjwatt'];
      let pool = q
        ? PLAYERS.filter(p => p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q)).slice(0, 16)
        : featuredIds.map(id => PLAYERS.find(x => x.id === id)).filter(Boolean);
      grid.innerHTML = pool.map(p => {
        const pr = getShopCardPrice(p);
        const owned = getPlayerTotalOwned(p.id) > 0;
        const rCol = getRarityAccent(p.rarity);
        return `
          <div class="ui-tile-refined rounded-2xl p-3 flex flex-col justify-between gap-2.5" style="border-left: 3.5px solid ${p.c1 || rCol};">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-bold text-white truncate">${p.name}</div>
                <div class="flex flex-wrap items-center gap-1 mt-1 text-[9.5px] font-bold uppercase tracking-wider">
                  <span class="px-1.5 py-0.5 rounded bg-slate-950 text-sky-300 border border-slate-700">${p.pos}</span>
                  <span class="text-slate-400">${p.team}</span>
                  <span style="color:${rCol};">${p.rarity}</span>
                  ${owned ? '<span class="text-emerald-300">• OWNED</span>' : ''}
                </div>
              </div>
              <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-display text-2xl leading-none bg-slate-950 border" style="border-color:${rCol}; color:${rCol};">
                ${p.ovr}
              </div>
            </div>
            <button type="button" onclick="buySpecificCard('${p.id}')" class="w-full py-1.5 rounded-lg ${pr.cur === 'gems' ? 'bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/55 text-fuchsia-100' : 'bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-100'} font-extrabold text-[11px] transition">
              Sign (${pr.amt.toLocaleString()} ${pr.cur === 'gems' ? '💎' : '🪙'})
            </button>
          </div>
        `;
      }).join('') || '<div class="col-span-full text-slate-400 text-center py-4">No players match your search.</div>';
    }

    function renderGemShop() {
      ensureGemState();
      updateHUD();

      // Gem Quests
      const qGrid = document.getElementById('gemQuestsGrid');
      const qBadge = document.getElementById('gemQuestsDoneBadge');
      if (qGrid) {
        let done = 0;
        qGrid.innerHTML = GEM_QUESTS.map(q => {
          const claimed = state.claimedGemQuests.includes(q.id);
          const curVal = q.cur();
          const ready = !claimed && curVal >= q.goal;
          if (claimed) done++;
          const pct = Math.min(100, Math.round((curVal / q.goal) * 100));
          return `
            <div class="rounded-2xl bg-slate-900/90 border ${claimed ? 'border-emerald-400/50' : ready ? 'border-fuchsia-400' : 'border-slate-700/80'} p-3.5 flex flex-col justify-between gap-2">
              <div>
                <div class="flex items-center justify-between font-bold text-white">
                  <span>${q.title}</span>
                  <span class="text-fuchsia-300">+${q.reward} 💎</span>
                </div>
                <div class="text-[11px] text-slate-400 mt-0.5">${q.desc} (${Math.min(curVal, q.goal)}/${q.goal})</div>
                <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-fuchsia-400 to-sky-400" style="width:${pct}%"></div>
                </div>
              </div>
              ${claimed
                ? '<div class="text-[10px] font-extrabold text-emerald-300 text-center py-1 rounded bg-emerald-500/15">CLAIMED</div>'
                : ready
                  ? `<button type="button" onclick="claimGemQuest('${q.id}')" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white font-extrabold text-[11px]">CLAIM +${q.reward} 💎</button>`
                  : '<div class="text-[10px] text-slate-500 text-center py-1">In Progress</div>'
              }
            </div>
          `;
        }).join('');
        if (qBadge) qBadge.textContent = `${done} / ${GEM_QUESTS.length} Claimed`;
      }

      // Specific Cards
      renderShopSpecificCards();

      // Stadium Backgrounds
      const bgGrid = document.getElementById('shopBackgroundsGrid');
      if (bgGrid) {
        bgGrid.innerHTML = BACKGROUNDS.map(bg => {
          const owned = state.ownedBgs.includes(bg.id);
          const equipped = state.bgTheme === bg.id;
          return `
            <button type="button" onclick="buyOrEquipBg('${bg.id}')" class="rounded-2xl p-2.5 border text-left space-y-2 transition ${equipped ? 'border-sky-400 bg-sky-500/20' : owned ? 'border-slate-700 bg-slate-900/90 hover:border-sky-400/50' : 'border-slate-800 bg-slate-950/90 hover:border-amber-400/60'}">
              <div class="h-12 w-full rounded-xl border border-white/20" style="background:${bg.preview};"></div>
              <div class="font-bold text-white text-xs truncate">${bg.name}</div>
              <div class="text-[10px] font-extrabold ${equipped ? 'text-sky-300' : owned ? 'text-emerald-300' : bg.currency === 'gems' ? 'text-fuchsia-300' : 'text-amber-300'}">${equipped ? 'EQUIPPED' : owned ? 'Equip' : `${bg.cost.toLocaleString()} ${bg.currency === 'gems' ? '💎' : '🪙'}`}</div>
            </button>
          `;
        }).join('');
      }
    }

    // Apply saved background immediately on page load
    applyBackgroundTheme();

    /* =========================================================================
       31. v3.8.3: START-TO-COUNT GEM QUESTS & DAILY ROTATING REPLACEMENT
       ========================================================================= */
    const GEM_QUEST_POOL = [
      { id: 'gq_wins_5',    title: 'Hot Streak Wins',    desc: 'Win 5 Showdown games',         reward: 4,  stat: 'wins',        goal: 5 },
      { id: 'gq_wins_10',   title: 'Seasoned Winner',    desc: 'Win 10 Showdown games',        reward: 7,  stat: 'wins',        goal: 10 },
      { id: 'gq_packs_10',  title: 'Fresh Rips',         desc: 'Open 10 packs',                reward: 4,  stat: 'packsOpened', goal: 10 },
      { id: 'gq_packs_25',  title: 'Heavy Ripper',       desc: 'Open 25 packs',                reward: 8,  stat: 'packsOpened', goal: 25 },
      { id: 'gq_cards_15',  title: 'Card Hunter',        desc: 'Pull 15 new unique cards',     reward: 5,  stat: 'uniqueCards', goal: 15 },
      { id: 'gq_cards_30',  title: 'Vault Expander',     desc: 'Pull 30 new unique cards',     reward: 9,  stat: 'uniqueCards', goal: 30 },
      { id: 'gq_goats_2',   title: 'G.O.A.T. Seeker',    desc: 'Get 2 new G.O.A.T. cards',     reward: 10, stat: 'goatCards',   goal: 2 },
      { id: 'gq_rings_1',   title: 'Chasing the Ring',   desc: 'Win 1 Super Bowl Ring',        reward: 8,  stat: 'rings',       goal: 1 },
      { id: 'gq_rings_2',   title: 'Back-to-Back',       desc: 'Win 2 Super Bowl Rings',       reward: 14, stat: 'rings',       goal: 2 },
      { id: 'gq_coins_5k',  title: 'Big Earner',         desc: 'Earn 5,000 Coins',             reward: 6,  stat: 'totalCoins',  goal: 5000 },
      { id: 'gq_coins_15k', title: 'High Roller',        desc: 'Earn 15,000 Coins',            reward: 12, stat: 'totalCoins',  goal: 15000 },
      { id: 'gq_streak_5',  title: '5-Game Heater',      desc: 'Reach a 5-game win streak',    reward: 8,  stat: 'curStreak',   goal: 5 }
    ];

    function getQuestStatValue(statKey) {
      if (statKey === 'wins') return state.wins || 0;
      if (statKey === 'packsOpened') return state.packsOpened || 0;
      if (statKey === 'uniqueCards') return getUniqueOwnedCount();
      if (statKey === 'goatCards') return PLAYERS.filter(p => p.rarity === 'goat' && getPlayerTotalOwned(p.id) > 0).length;
      if (statKey === 'rings') return state.rings || 0;
      if (statKey === 'totalCoins') return state.totalCoinsEarned || state.coins || 0;
      if (statKey === 'curStreak') return state.winStreak || 0;
      return 0;
    }

    function getDailyGemQuestSlots() {
      if (!state.gemQuestData || typeof state.gemQuestData !== 'object') {
        state.gemQuestData = { lastDay: '', slots: [] };
      }
      const todayIdx = Math.floor(Date.now() / 86400000);
      const todayStr = new Date().toISOString().slice(0, 10);

      // Initialize 6 active slots on first run
      if (!Array.isArray(state.gemQuestData.slots) || state.gemQuestData.slots.length !== 6) {
        const picked = [];
        for (let i = 0; i < 6; i++) {
          const def = GEM_QUEST_POOL[(todayIdx + i) % GEM_QUEST_POOL.length];
          picked.push({
            slotIdx: i,
            questId: def.id,
            started: false,
            baseline: 0,
            claimed: false,
            addedDay: todayStr
          });
        }
        state.gemQuestData = { lastDay: todayStr, lastDayIdx: todayIdx, slots: picked };
        saveState();
      } else if (state.gemQuestData.lastDay !== todayStr) {
        // Every new day, replace 1 old slot with a fresh quest from the pool!
        const replaceIdx = todayIdx % 6;
        const usedIds = new Set(state.gemQuestData.slots.map(s => s.questId));
        let nextDef = GEM_QUEST_POOL.find((q, idx) => idx >= (todayIdx % GEM_QUEST_POOL.length) && !usedIds.has(q.id));
        if (!nextDef) nextDef = GEM_QUEST_POOL.find(q => !usedIds.has(q.id)) || GEM_QUEST_POOL[todayIdx % GEM_QUEST_POOL.length];
        state.gemQuestData.slots[replaceIdx] = {
          slotIdx: replaceIdx,
          questId: nextDef.id,
          started: false,
          baseline: 0,
          claimed: false,
          addedDay: todayStr
        };
        state.gemQuestData.lastDay = todayStr;
        state.gemQuestData.lastDayIdx = todayIdx;
        saveState();
        setTimeout(() => showToast(`🔄 New daily Gem Quest available: "${nextDef.title}"!`), 900);
      }
      return state.gemQuestData.slots;
    }

    function startGemQuest(slotIdx) {
      const slots = getDailyGemQuestSlots();
      const s = slots[slotIdx];
      if (!s || s.started || s.claimed) return;
      const def = GEM_QUEST_POOL.find(q => q.id === s.questId);
      if (!def) return;
      s.started = true;
      s.baseline = def.stat === 'curStreak' ? 0 : getQuestStatValue(def.stat);
      saveState();
      playTone(540, 0.14, 'triangle', 0.1);
      showToast(`Quest started: "${def.title}" — counting from 0 now!`);
      renderGemShop();
    }

    function claimGemQuestSlot(slotIdx) {
      const slots = getDailyGemQuestSlots();
      const s = slots[slotIdx];
      if (!s || !s.started || s.claimed) return;
      const def = GEM_QUEST_POOL.find(q => q.id === s.questId);
      if (!def) return;
      const curVal = getQuestStatValue(def.stat);
      const progress = Math.max(0, curVal - (s.baseline || 0));
      if (progress < def.goal) { showToast('Quest not finished yet!'); return; }
      s.claimed = true;
      state.gems = (state.gems || 0) + def.reward;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#38bdf8', '#fde047'], 52);
      showToast(`Quest complete! +${def.reward} Gems!`);
      renderGemShop();
    }

    const __origRenderGemShop261 = renderGemShop;
    renderGemShop = function() {
      __origRenderGemShop261();
      const qGrid = document.getElementById('gemQuestsGrid');
      const qBadge = document.getElementById('gemQuestsDoneBadge');
      if (!qGrid) return;

      const slots = getDailyGemQuestSlots();
      const todayStr = new Date().toISOString().slice(0, 10);
      let done = 0;

      qGrid.innerHTML = slots.map((s, idx) => {
        const def = GEM_QUEST_POOL.find(q => q.id === s.questId) || GEM_QUEST_POOL[0];
        const isNewToday = s.addedDay === todayStr;
        if (s.claimed) done++;
        const curVal = getQuestStatValue(def.stat);
        const progress = s.started ? Math.max(0, curVal - (s.baseline || 0)) : 0;
        const clamped = Math.min(progress, def.goal);
        const ready = s.started && !s.claimed && progress >= def.goal;
        const pct = Math.min(100, Math.round((clamped / def.goal) * 100));

        return `
          <div class="rounded-2xl bg-slate-900/90 border ${s.claimed ? 'border-emerald-400/50' : ready ? 'border-fuchsia-400 shadow-[0_0_16px_rgba(232,121,249,0.22)]' : s.started ? 'border-sky-400/50' : 'border-slate-700/80'} p-3.5 flex flex-col justify-between gap-2">
            <div>
              <div class="flex items-center justify-between gap-1 font-bold text-white">
                <span class="truncate">${def.title} ${isNewToday ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[9px] font-extrabold">NEW</span>' : ''}</span>
                <span class="text-fuchsia-300 shrink-0">+${def.reward} 💎</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5">${def.desc} ${s.started ? `(${clamped}/${def.goal})` : '(Not started)'}</div>
              <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-fuchsia-400 to-sky-400 transition-all duration-300" style="width:${pct}%"></div>
              </div>
            </div>
            ${s.claimed
              ? '<div class="text-[10px] font-extrabold text-emerald-300 text-center py-1 rounded bg-emerald-500/15">CLAIMED</div>'
              : ready
                ? `<button type="button" onclick="claimGemQuestSlot(${idx})" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white font-extrabold text-[11px]">CLAIM +${def.reward} 💎</button>`
                : s.started
                  ? `<div class="text-[10px] text-sky-300 font-bold text-center py-1 rounded bg-sky-500/10">Tracking: ${clamped} / ${def.goal}</div>`
                  : `<button type="button" onclick="startGemQuest(${idx})" class="w-full py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/60 text-sky-200 font-extrabold text-[11px] transition">▶ Start Quest</button>`
            }
          </div>
        `;
      }).join('');
      if (qBadge) qBadge.textContent = `${done} / ${slots.length} Claimed`;
    };

    /* =========================================================================
       32. v3.8.3: PRO RETRO BOWL-STYLE LIVE FOOTBALL ENGINE (2-MIN QUARTERS)
           - Animated stadium stands & cheering crowd
           - Detailed 3D-feel players, turf particles, pass trails & screen shake
           - 5-play rotating playbook, target-lock slingshot + 1/2/3 quick-pass
           - Juke burst, broken tackles, dive lunge, OL blocking & crisp SFX
       ========================================================================= */
    const RB_FIELD = {
      worldW: 120,
      worldH: 60,
      ezLeft: 10,
      ezRight: 110,
      topPad: 6.2,
      botPad: 6.2
    };

    let rb = null;
    let rbRafId = null;
    let rbKeys = {};
    let rbPointer = { down: false, startX: 0, startY: 0, curX: 0, curY: 0, mode: '' };
    let rbLastTime = 0;

    // Pre-generate deterministic crowd dots along top & bottom stands
    const RB_CROWD = [];
    (function buildRbCrowd() {
      const palette = ['#f8fafc', '#fde047', '#38bdf8', '#fb7185', '#34d399', '#c084fc', '#fb923c', '#94a3b8'];
      for (let row = 0; row < 2; row++) {
        for (let x = 1.5; x < RB_FIELD.worldW - 1; x += 1.6) {
          RB_CROWD.push({
            x: x + (Math.sin(x * 7.3 + row) * 0.3),
            yTop: 1.4 + row * 2.0,
            yBot: RB_FIELD.worldH - 1.4 - row * 2.0,
            col: palette[Math.floor(Math.abs(Math.sin(x * 13.7 + row * 5.1)) * palette.length)],
            phase: Math.abs(Math.sin(x * 3.1 + row * 9.2)) * Math.PI * 2
          });
        }
      }
    })();

    function rbLogPlay(text, good = true) {
      const pbp = document.getElementById('playByPlay');
      if (!pbp) return;
      const line = document.createElement('div');
      line.className = `rounded-xl px-3 py-1.5 border ${good ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'}`;
      line.textContent = text;
      pbp.prepend(line);
      while (pbp.children.length > 14) pbp.removeChild(pbp.lastChild);
    }

    function rbSpawnParticles(x, y, color, count = 8, speed = 8) {
      if (!rb) return;
      if (!rb.particles) rb.particles = [];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = (0.35 + Math.random() * 0.9) * speed;
        rb.particles.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          r: 0.25 + Math.random() * 0.38,
          col: color
        });
      }
    }

    function rbShake(amount = 0.55) {
      if (!rb) return;
      rb.shake = Math.max(rb.shake || 0, amount);
    }

    function rbFormatClock(sec) {
      const s = Math.max(0, Math.ceil(sec));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}:${String(r).padStart(2, '0')}`;
    }

    function rbFormatSpot(los) {
      const yd = Math.round(los - RB_FIELD.ezLeft);
      if (yd <= 0) return 'GOAL';
      if (yd >= 100) return 'TD!';
      if (yd === 50) return 'MID 50';
      return yd < 50 ? `OWN ${yd}` : `OPP ${100 - yd}`;
    }

    function rbOrdinal(n) {
      return n === 1 ? '1ST' : n === 2 ? '2ND' : n === 3 ? '3RD' : '4TH';
    }

    function rbUpdateHUD() {
      if (!rb) return;
      const su = document.getElementById('scoreUser');
      const sa = document.getElementById('scoreAi');
      const qt = document.getElementById('rbQuarterText');
      const ct = document.getElementById('rbClockText');
      const dd = document.getElementById('rbDownDistText');
      const sp = document.getElementById('rbBallSpotText');
      const snapBtn = document.getElementById('rbSnapBtn');
      const runBtn = document.getElementById('rbRunBtn');
      const fgBtn = document.getElementById('rbFgBtn');
      const diveBtn = document.getElementById('rbDiveBtn');
      const jukeBtn = document.getElementById('rbJukeBtn');
      const qpBtns = document.getElementById('rbQuickPassBtns');
      const hint = document.getElementById('rbHintBadge');

      if (su) su.textContent = rb.uScore;
      if (sa) sa.textContent = rb.aScore;
      if (qt) qt.textContent = rb.isOT ? 'OT' : `Q${rb.qtr}`;
      if (ct) ct.textContent = rbFormatClock(rb.clock);
      if (dd) {
        const toGo = Math.max(1, Math.round(rb.firstDown - rb.los));
        dd.textContent = rb.firstDown >= RB_FIELD.ezRight ? `${rbOrdinal(rb.down)} & GL` : `${rbOrdinal(rb.down)} & ${toGo}`;
      }
      if (sp) sp.textContent = rbFormatSpot(rb.los);

      const inPre = rb.phase === 'pre_snap';
      const inRun = rb.phase === 'run';
      const inPocket = rb.phase === 'pocket';
      const fgDist = RB_FIELD.ezRight - rb.los;

      if (snapBtn) snapBtn.classList.toggle('hidden', !inPre);
      if (runBtn) runBtn.classList.toggle('hidden', !inPre);
      if (fgBtn) fgBtn.classList.toggle('hidden', !(inPre && fgDist <= 42));
      if (diveBtn) diveBtn.classList.toggle('hidden', !inRun);
      if (jukeBtn) jukeBtn.classList.toggle('hidden', !inRun);
      if (qpBtns) qpBtns.classList.toggle('hidden', !inPocket);

      if (hint) {
        if (inPre) hint.textContent = `${rb.playName} • Tap SNAP or SPACE • Or Hand Off RB!`;
        else if (inPocket) hint.textContent = 'Drag back to throw OR tap 1 / 2 / 3 for open receivers!';
        else if (inRun) hint.textContent = 'WASD / Drag to steer • JUKE (Shift) • DIVE (Space)!';
        else if (rb.phase === 'air') hint.textContent = 'BALL IN THE AIR!';
        else if (rb.phase === 'sim_opp') hint.textContent = `${rb.opp.name} driving...`;
        else if (rb.phase === 'qtr_break') hint.textContent = `END OF Q${rb.qtr - 1} — Starting Q${rb.qtr}...`;
        else if (rb.phase === 'gameover') hint.textContent = 'FINAL WHISTLE!';
        else hint.textContent = '';
      }
    }

    function rbGetPlayerRatings() {
      const qbE = getLineupEntry('QB');
      const rbE = getLineupEntry('RB');
      const wrE = getLineupEntry('WR');
      const teE = getLineupEntry('TE');
      const defE = getLineupEntry('DEF');
      const baseOvr = getSquadOvr() || 80;
      return {
        qbOvr: qbE ? getEffectiveOvr(qbE.player, qbE.variant) : baseOvr,
        qbNum: qbE ? qbE.player.num : 12,
        rbOvr: rbE ? getEffectiveOvr(rbE.player, rbE.variant) : baseOvr,
        rbNum: rbE ? rbE.player.num : 28,
        rbName: rbE ? rbE.player.name : 'RB',
        wrOvr: wrE ? getEffectiveOvr(wrE.player, wrE.variant) : baseOvr,
        wrNum: wrE ? wrE.player.num : 18,
        wrName: wrE ? wrE.player.name : 'WR',
        teOvr: teE ? getEffectiveOvr(teE.player, teE.variant) : baseOvr,
        teNum: teE ? teE.player.num : 87,
        teName: teE ? teE.player.name : 'TE',
        defOvr: defE ? getEffectiveOvr(defE.player, defE.variant) : baseOvr,
        c1: state.squadColor || '#0ea5e9',
        c2: '#f8fafc'
      };
    }

    const RB_PLAYBOOK = [
      { name: 'DEEP POST',    wr: [[12, 0], [26, -4], [46, -1]], te: [[9, 0], [18, 4], [30, 9]],   rb: [[4, 2], [11, 5], [22, 2]] },
      { name: 'FOUR VERTS',   wr: [[15, 0], [34, 0], [54, 0]],   te: [[12, -1], [26, -3], [42, -4]], rb: [[3, 5], [12, 8], [22, 9]] },
      { name: 'SLANT & FLAT', wr: [[8, 2], [18, 9], [34, 15]],   te: [[7, 0], [16, -2], [28, -2]], rb: [[4, -3], [12, -8], [24, -10]] },
      { name: 'CROSS MESH',   wr: [[10, 4], [24, 11], [40, 14]], te: [[8, -4], [20, -10], [34, -13]], rb: [[6, 0], [15, 2], [25, 0]] },
      { name: 'PA BOOT',      wr: [[14, -2], [28, 2], [44, 6]],  te: [[10, 3], [22, 8], [34, 10]], rb: [[5, -2], [10, -5], [20, -6]] }
    ];

    function rbSetupPlay(resetDowns = false) {
      if (!rb) return;
      if (resetDowns) {
        rb.down = 1;
        rb.firstDown = Math.min(RB_FIELD.ezRight, rb.los + 10);
      }
      const rt = rbGetPlayerRatings();
      const midY = RB_FIELD.worldH / 2;
      const play = RB_PLAYBOOK[Math.floor(Math.random() * RB_PLAYBOOK.length)];
      rb.playName = play.name;

      rb.qb = { x: rb.los - 4.4, y: midY, num: rt.qbNum, role: 'QB', diving: false, diveTimer: 0, jukeTimer: 0, jukeCooldown: 0, brokenTackles: 0, step: 0 };
      rb.receivers = [
        { id: 'wr', key: '1', name: rt.wrName, num: rt.wrNum, ovr: rt.wrOvr, x: rb.los - 0.8, y: midY - 14, baseY: midY - 14, route: play.wr, wp: 0, spd: 12.6 + (rt.wrOvr - 75) * 0.14, caught: false, diving: false, diveTimer: 0, jukeTimer: 0, jukeCooldown: 0, brokenTackles: 0, step: 0 },
        { id: 'te', key: '2', name: rt.teName, num: rt.teNum, ovr: rt.teOvr, x: rb.los - 1.2, y: midY + 9.5, baseY: midY + 9.5, route: play.te, wp: 0, spd: 11.2 + (rt.teOvr - 75) * 0.13, caught: false, diving: false, diveTimer: 0, jukeTimer: 0, jukeCooldown: 0, brokenTackles: 0, step: 1.5 },
        { id: 'rb', key: '3', name: rt.rbName, num: rt.rbNum, ovr: rt.rbOvr, x: rb.los - 6.2, y: midY + 4.8, baseY: midY + 4.8, route: play.rb, wp: 0, spd: 12.0 + (rt.rbOvr - 75) * 0.14, caught: false, diving: false, diveTimer: 0, jukeTimer: 0, jukeCooldown: 0, brokenTackles: 0, step: 3 }
      ];

      rb.ol = [
        { x: rb.los - 1.0, y: midY - 4.0, step: 0 },
        { x: rb.los - 1.0, y: midY,       step: 1 },
        { x: rb.los - 1.0, y: midY + 4.0, step: 2 }
      ];

      const dSpd = 10.2 + (rb.opp.aiOvr - 75) * 0.14;
      rb.defenders = [
        { id: 'dl1', num: 97, x: rb.los + 2.2, y: midY - 4.0, spd: dSpd * 0.64, role: 'DL', target: 'qb', step: 0, stunned: 0 },
        { id: 'dl2', num: 99, x: rb.los + 2.2, y: midY + 4.0, spd: dSpd * 0.64, role: 'DL', target: 'qb', step: 2, stunned: 0 },
        { id: 'lb1', num: 54, x: rb.los + 6.8, y: midY + 0.5, spd: dSpd * 0.86, role: 'LB', target: 'rb', step: 1, stunned: 0 },
        { id: 'cb1', num: 21, x: rb.los + 7.5, y: midY - 14,  spd: dSpd * 0.96, role: 'CB', target: 'wr', step: 0.5, stunned: 0 },
        { id: 's1',  num: 32, x: rb.los + 15,  y: midY + 6.5, spd: dSpd * 0.92, role: 'S',  target: 'te', step: 2.5, stunned: 0 }
      ];

      rb.ball = { x: rb.qb.x, y: rb.qb.y, z: 0, startX: 0, startY: 0, targetX: 0, targetY: 0, t: 0, dur: 0.55, spin: 0, trail: [] };
      rb.particles = [];
      rb.shake = 0;
      rb.carrier = rb.qb;
      rb.aimVec = { dx: 0, dy: 0 };
      rb.phase = 'pre_snap';
      rb.phaseTimer = 0;
      rb.cameraX = Math.max(0, Math.min(RB_FIELD.worldW - 68, rb.los - 16));
      rb.flashText = '';
      rb.flashTimer = 0;
      rb.time = rb.time || 0;
      rbUpdateHUD();
    }

    function rbShowCallout(txt, color = '#fde047', dur = 1.3) {
      if (!rb) return;
      rb.flashText = txt;
      rb.flashColor = color;
      rb.flashTimer = dur;
    }

    function rbActionSnap() {
      if (!rb || rb.phase !== 'pre_snap') return;
      rb.phase = 'pocket';
      rb.pocketTime = 0;
      playTone(300, 0.08, 'triangle', 0.12);
      rbSpawnParticles(rb.los - 0.8, RB_FIELD.worldH / 2, '#d1fae5', 6, 4);
      rbUpdateHUD();
    }

    function rbActionHandoff() {
      if (!rb || rb.phase !== 'pre_snap') return;
      const back = rb.receivers.find(r => r.id === 'rb') || rb.receivers[0];
      rb.carrier = back;
      back.x = rb.los - 2.6;
      back.y = RB_FIELD.worldH / 2 + 1.2;
      back.caught = true;
      rb.phase = 'run';
      playTone(250, 0.1, 'triangle', 0.12);
      rbShowCallout('HANDOFF!', '#34d399', 0.75);
      rbSpawnParticles(back.x, back.y, '#a7f3d0', 10, 6);
      rbUpdateHUD();
    }

    function rbActionJuke() {
      if (!rb || rb.phase !== 'run' || !rb.carrier) return;
      const c = rb.carrier;
      if (c.jukeCooldown > 0) return;
      c.jukeTimer = 0.28;
      c.jukeCooldown = 0.9;
      playTone(480, 0.1, 'triangle', 0.11);
      rbSpawnParticles(c.x, c.y, '#fde047', 12, 9);
      rbShowCallout('JUKE!', '#fde047', 0.5);
    }

    function rbActionDive() {
      if (!rb || rb.phase !== 'run' || !rb.carrier || rb.carrier.diving) return;
      rb.carrier.diving = true;
      rb.carrier.diveTimer = 0.34;
      playTone(540, 0.12, 'sine', 0.11);
      rbSpawnParticles(rb.carrier.x, rb.carrier.y, '#bae6fd', 12, 8);
    }

    function rbQuickThrow(recId) {
      if (!rb || rb.phase !== 'pocket') return;
      const r = rb.receivers.find(x => x.id === recId);
      if (!r) return;
      // Smart lead pass right in front of the receiver
      const leadX = Math.min(RB_FIELD.ezRight + 1.5, r.x + r.spd * 0.42);
      const leadY = Math.max(RB_FIELD.topPad + 1.5, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 1.5, r.y));
      const dist = Math.hypot(leadX - rb.qb.x, leadY - rb.qb.y);
      rb.ball = {
        x: rb.qb.x, y: rb.qb.y, z: 0,
        startX: rb.qb.x, startY: rb.qb.y,
        targetX: leadX, targetY: leadY,
        t: 0, dur: Math.max(0.28, Math.min(0.75, dist / 42)),
        spin: 0, trail: []
      };
      rb.phase = 'air';
      rb.aimVec = { dx: 0, dy: 0 };
      playTone(580, 0.09, 'sine', 0.1);
      rbUpdateHUD();
    }

    function rbActionKickFG() {
      if (!rb || rb.phase !== 'pre_snap') return;
      const distYds = Math.round(RB_FIELD.ezRight - rb.los) + 17;
      const prob = Math.max(0.32, Math.min(0.95, 1.0 - Math.max(0, distYds - 30) * 0.02));
      const good = Math.random() < prob;
      rb.clock = Math.max(0, rb.clock - 6);
      if (good) {
        rb.uScore += 3;
        sfxCoin();
        rbShowCallout(`FG GOOD! (${distYds} YDS) +3`, '#fde047', 1.5);
        rbLogPlay(`Q${rb.qtr} • ${distYds}-yard Field Goal is GOOD! (+3)`, true);
        rbSpawnBurst(0.78, 0.5, ['#fde047', '#34d399', '#ffffff'], 42);
      } else {
        playTone(170, 0.25, 'sawtooth', 0.12);
        rbShowCallout(`FG MISSED (${distYds} YDS)`, '#fb7185', 1.4);
        rbLogPlay(`Q${rb.qtr} • ${distYds}-yard Field Goal missed wide.`, false);
      }
      rbStartOpponentDrive();
    }

    function rbActionQuitMatch() {
      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rb = null;
      const arena = document.getElementById('matchArena');
      if (arena) arena.classList.add('hidden');
      showToast('Match ended.');
    }

    function rbSpawnBurst(nx, ny, colors, count = 40) {
      const cv = document.getElementById('rbCanvas');
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      spawnBurst(rect.left + rect.width * nx, rect.top + rect.height * ny, colors, count);
    }

    function rbEndPlay(reason, gainedYds, turnover = false, scored = false) {
      if (!rb) return;
      const newLos = Math.max(RB_FIELD.ezLeft + 2, Math.min(RB_FIELD.ezRight, rb.los + gainedYds));
      rb.los = newLos;

      if (scored) {
        rb.uScore += 7;
        rbShake(1.1);
        sfxStadiumHype();
        rbShowCallout('TOUCHDOWN! +7', '#fde047', 1.9);
        rbLogPlay(`Q${rb.qtr} • TOUCHDOWN! ${reason} (+7)`, true);
        rbSpawnBurst(0.75, 0.5, ['#34d399', '#fde047', '#38bdf8', '#ffffff'], 78);
        rbStartOpponentDrive();
        return;
      }

      if (turnover) {
        rbShake(0.95);
        playTone(165, 0.3, 'sawtooth', 0.14);
        rbShowCallout(reason, '#fb7185', 1.6);
        rbLogPlay(`Q${rb.qtr} • ${reason}`, false);
        rbStartOpponentDrive();
        return;
      }

      const ydStr = gainedYds >= 0 ? `+${Math.round(gainedYds)} YDS` : `${Math.round(gainedYds)} YDS`;
      if (rb.los >= rb.firstDown) {
        rb.down = 1;
        rb.firstDown = Math.min(RB_FIELD.ezRight, rb.los + 10);
        sfxCoin();
        rbShowCallout(`FIRST DOWN! (${ydStr})`, '#38bdf8', 1.2);
        rbLogPlay(`Q${rb.qtr} • ${reason} — ${ydStr} (1st Down!)`, true);
      } else if (rb.down >= 4) {
        rbShowCallout('TURNOVER ON DOWNS', '#fb7185', 1.5);
        rbLogPlay(`Q${rb.qtr} • ${reason} (${ydStr}) — Turnover on downs!`, false);
        rbStartOpponentDrive();
        return;
      } else {
        rb.down++;
        rbShowCallout(ydStr, gainedYds >= 0 ? '#34d399' : '#fb7185', 0.9);
        rbLogPlay(`Q${rb.qtr} • ${reason} (${ydStr})`, gainedYds >= 0);
      }

      if (rb.clock <= 0) rbAdvanceQuarter();
      else {
        rb.phase = 'between';
        rb.phaseTimer = 0.68;
        rb.pendingReset = false;
      }
      rbUpdateHUD();
    }

    function rbStartOpponentDrive() {
      if (!rb) return;
      rb.phase = 'sim_opp';
      rb.phaseTimer = 1.55;
      rbUpdateHUD();
    }

    function rbResolveOpponentDrive() {
      if (!rb) return;
      const rt = rbGetPlayerRatings();
      const defEdge = (rt.defOvr - rb.opp.aiOvr) * 0.025;
      const tdProb = Math.max(0.14, Math.min(0.55, 0.34 - defEdge));
      const fgProb = Math.max(0.16, Math.min(0.35, 0.25 - defEdge * 0.5));
      const r = Math.random();
      const timeUsed = Math.min(rb.clock, 18 + Math.floor(Math.random() * 19));
      rb.clock = Math.max(0, rb.clock - timeUsed);

      if (r < tdProb) {
        rb.aScore += 7;
        rbShowCallout(`${rb.opp.name} TD (-7)`, '#fb7185', 1.4);
        rbLogPlay(`Q${rb.qtr} • ${rb.opp.name} drove for a Touchdown (+7).`, false);
      } else if (r < tdProb + fgProb) {
        rb.aScore += 3;
        rbShowCallout(`${rb.opp.name} FG (-3)`, '#fb923c', 1.2);
        rbLogPlay(`Q${rb.qtr} • ${rb.opp.name} kicked a Field Goal (+3).`, false);
      } else {
        rbShowCallout('DEFENSE STOP! PUNT', '#34d399', 1.25);
        rbLogPlay(`Q${rb.qtr} • Your defense forced a punt!`, true);
      }

      rb.los = RB_FIELD.ezLeft + 25;
      rb.down = 1;
      rb.firstDown = rb.los + 10;

      if (rb.clock <= 0) rbAdvanceQuarter();
      else rbSetupPlay(true);
      rbUpdateHUD();
    }

    function rbAdvanceQuarter() {
      if (!rb) return;
      if (rb.qtr >= 4) {
        if (rb.uScore === rb.aScore && !rb.isOT) {
          rb.isOT = true;
          rb.clock = 60;
          rbShowCallout('OVERTIME! 1:00', '#fde047', 1.8);
          rbLogPlay('END Q4 • Tied game! Heading to Overtime!', true);
          rb.los = RB_FIELD.ezLeft + 25;
          rbSetupPlay(true);
          return;
        }
        rbFinishMatch();
        return;
      }
      rb.qtr++;
      rb.clock = 30;
      rb.phase = 'qtr_break';
      rb.phaseTimer = 1.2;
      rbShowCallout(`QUARTER ${rb.qtr}`, '#fde047', 1.2);
      rbLogPlay(`--- START OF QUARTER ${rb.qtr} (0:30) ---`, true);
      rbUpdateHUD();
    }

    function rbFinishMatch() {
      if (!rb) return;
      rb.phase = 'gameover';
      rbUpdateHUD();
      const banner = document.getElementById('matchResultBanner');
      banner.classList.remove('hidden');

      const { opp, isPlayoff, uScore, aScore } = rb;
      const userWins = uScore > aScore;
      if (userWins) {
        state.wins++;
        ensureTodayProgress(); state.dailyProgress.wins++;
        state.winStreak = (state.winStreak || 0) + 1;
        state.bestStreak = Math.max(state.bestStreak || 0, state.winStreak);
        const streakMult = state.winStreak >= 5 ? 1.5 : state.winStreak >= 3 ? 1.25 : 1.0;
        const finalReward = Math.round(opp.reward * streakMult);
        state.coins += finalReward;
        state.totalCoinsEarned = (state.totalCoinsEarned || 0) + finalReward;
        let extraMsg = '';
        if (isPlayoff) {
          if (state.playoffRound >= 3) {
            state.rings = (state.rings || 0) + 1;
            state.playoffRound = 0;
            state.freePacks++;
            extraMsg = ' + 💍 SUPER BOWL RING & 1 FREE PACK!';
          } else {
            state.playoffRound++;
            extraMsg = ` • Advancing to ${PLAYOFF_ROUNDS[state.playoffRound]}!`;
          }
        } else if (opp.bonusPack) {
          state.freePacks++;
          extraMsg = ' + 1 FREE PACK!';
        }
        saveState();
        sfxStadiumHype();
        rbSpawnBurst(0.5, 0.45, ['#34d399', '#fbbf24', '#38bdf8', '#ffffff'], 80);
        banner.className = 'rounded-2xl p-4 text-center font-display text-3xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300';
        banner.textContent = `VICTORY ${uScore}–${aScore}! +${finalReward.toLocaleString()} Coins${streakMult > 1 ? ` (${Math.round((streakMult - 1) * 100)}% Streak!)` : ''}${extraMsg}`;
      } else {
        state.losses++;
        state.winStreak = 0;
        if (isPlayoff) state.playoffRound = 0;
        saveState();
        banner.className = 'rounded-2xl p-4 text-center font-display text-3xl bg-rose-500/20 border border-rose-400/60 text-rose-300';
        banner.textContent = `FINAL: ${uScore}–${aScore}${isPlayoff ? ' • Bracket Reset' : ''}`;
      }
      renderLineup();
    }

    function rbComputeAimTarget() {
      const dx = rb.aimVec.dx;
      const dy = rb.aimVec.dy;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.0) return null;
      const rt = rbGetPlayerRatings();
      const maxPower = 44 + (rt.qbOvr - 75) * 0.45;
      const power = Math.min(maxPower, dist * 3.4);
      const ang = Math.atan2(dy, dx);
      let tx = Math.max(RB_FIELD.ezLeft, Math.min(RB_FIELD.ezRight + 2, rb.qb.x + Math.cos(ang) * power));
      let ty = Math.max(RB_FIELD.topPad + 1, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 1, rb.qb.y + Math.sin(ang) * power));

      // Gentle magnetic target-lock assist when aiming near an open receiver
      let lockedRec = null;
      let bestD = 5.5;
      rb.receivers.forEach(r => {
        const d = Math.hypot(r.x + 2.5 - tx, r.y - ty);
        if (d < bestD) { bestD = d; lockedRec = r; }
      });
      if (lockedRec) {
        tx = tx * 0.45 + (lockedRec.x + 3.0) * 0.55;
        ty = ty * 0.45 + lockedRec.y * 0.55;
      }
      return { tx, ty, power, lockedRec };
    }

    function rbThrowPass() {
      if (!rb || rb.phase !== 'pocket') return;
      const aim = rbComputeAimTarget();
      if (!aim) return;
      rb.ball = {
        x: rb.qb.x, y: rb.qb.y, z: 0,
        startX: rb.qb.x, startY: rb.qb.y,
        targetX: aim.tx, targetY: aim.ty,
        t: 0, dur: Math.max(0.28, Math.min(0.84, aim.power / 40)),
        spin: 0, trail: []
      };
      rb.phase = 'air';
      rb.aimVec = { dx: 0, dy: 0 };
      playTone(580, 0.09, 'sine', 0.1);
      rbUpdateHUD();
    }

    function rbIsReceiverOpen(r) {
      let minD = 999;
      rb.defenders.forEach(d => {
        const dd = Math.hypot(d.x - r.x, d.y - r.y);
        if (dd < minD) minD = dd;
      });
      return minD >= 4.2;
    }

    function rbUpdate(dt) {
      if (!rb || rb.phase === 'gameover' || rb.phase === 'pat' || rb.phase === 'def_call') return;
      rb.time = (rb.time || 0) + dt;
      if (rb.flashTimer > 0) rb.flashTimer = Math.max(0, rb.flashTimer - dt);
      if (rb.shake > 0) rb.shake = Math.max(0, rb.shake - dt * 3.5);

      // Update field particles
      if (rb.particles && rb.particles.length) {
        for (let i = rb.particles.length - 1; i >= 0; i--) {
          const p = rb.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.92;
          p.vy *= 0.92;
          p.life -= dt;
          if (p.life <= 0) rb.particles.splice(i, 1);
        }
      }

      if (rb.phase === 'between') {
        rb.phaseTimer -= dt;
        if (rb.phaseTimer <= 0) rbSetupPlay(rb.pendingReset);
        return;
      }
      if (rb.phase === 'qtr_break') {
        rb.phaseTimer -= dt;
        if (rb.phaseTimer <= 0) rbSetupPlay(false);
        return;
      }
      if (rb.phase === 'sim_opp') {
        rb.phaseTimer -= dt;
        if (rb.phaseTimer <= 0) rbResolveOpponentDrive();
        return;
      }

      if (rb.phase === 'pocket' || rb.phase === 'air' || rb.phase === 'run') {
        rb.clock = Math.max(0, rb.clock - dt);
      }

      if (rb.phase === 'pocket') {
        rb.pocketTime += dt;
        let moveY = 0;
        if (rbKeys['KeyW'] || rbKeys['ArrowUp']) moveY -= 1;
        if (rbKeys['KeyS'] || rbKeys['ArrowDown']) moveY += 1;
        rb.qb.y = Math.max(RB_FIELD.topPad + 2, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 2, rb.qb.y + moveY * 8.5 * dt));
        rb.ball.x = rb.qb.x;
        rb.ball.y = rb.qb.y;

        rb.receivers.forEach(r => {
          r.step += dt * 11;
          const wp = r.route[Math.min(r.wp, r.route.length - 1)];
          const tx = rb.los + wp[0];
          const ty = Math.max(RB_FIELD.topPad + 1.5, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 1.5, r.baseY + wp[1]));
          const d = Math.hypot(tx - r.x, ty - r.y);
          if (d < 1.3 && r.wp < r.route.length - 1) r.wp++;
          if (d > 0.1) {
            r.x = Math.min(RB_FIELD.ezRight + 2, r.x + ((tx - r.x) / d) * r.spd * dt);
            r.y += ((ty - r.y) / d) * r.spd * dt;
          }
        });

        rb.defenders.forEach(def => {
          def.step += dt * 10;
          let tx = rb.qb.x, ty = rb.qb.y;
          let spd = def.spd;
          if (def.role === 'DL') {
            if (rb.pocketTime < 1.35) spd *= 0.42; // OL holds the pocket nicely
          } else {
            const tgt = rb.receivers.find(x => x.id === def.target);
            if (tgt) { tx = tgt.x + 1.5; ty = tgt.y; }
          }
          const d = Math.hypot(tx - def.x, ty - def.y);
          if (d > 0.2) {
            def.x += ((tx - def.x) / d) * spd * dt;
            def.y += ((ty - def.y) / d) * spd * dt;
          }
          if (def.role === 'DL' && Math.hypot(def.x - rb.qb.x, def.y - rb.qb.y) < 1.75) {
            rbShake(0.8);
            rbEndPlay('SACKED!', rb.qb.x - rb.los, false, false);
          }
        });
      } else if (rb.phase === 'air') {
        rb.ball.t += dt;
        rb.ball.spin += dt * 20;
        const p = Math.min(1, rb.ball.t / rb.ball.dur);
        rb.ball.x = rb.ball.startX + (rb.ball.targetX - rb.ball.startX) * p;
        rb.ball.y = rb.ball.startY + (rb.ball.targetY - rb.ball.startY) * p;
        rb.ball.z = Math.sin(p * Math.PI) * 14;
        rb.ball.trail.push({ x: rb.ball.x, y: rb.ball.y, z: rb.ball.z });
        if (rb.ball.trail.length > 10) rb.ball.trail.shift();

        rb.receivers.forEach(r => {
          r.step += dt * 11;
          r.x = Math.min(RB_FIELD.ezRight + 2, r.x + r.spd * 0.45 * dt);
        });
        rb.defenders.forEach(def => {
          def.step += dt * 10;
          const d = Math.hypot(rb.ball.targetX - def.x, rb.ball.targetY - def.y);
          if (d > 0.3) {
            def.x += ((rb.ball.targetX - def.x) / d) * def.spd * 0.65 * dt;
            def.y += ((rb.ball.targetY - def.y) / d) * def.spd * 0.65 * dt;
          }
        });

        if (p >= 1) {
          rb.ball.z = 0;
          let caughtRec = null;
          let bestDist = 3.6; // Generous satisfying catch radius
          rb.receivers.forEach(r => {
            const d = Math.hypot(r.x - rb.ball.x, r.y - rb.ball.y);
            if (d < bestDist) { bestDist = d; caughtRec = r; }
          });

          if (caughtRec) {
            caughtRec.caught = true;
            rb.carrier = caughtRec;
            rb.phase = 'run';
            rb.ball.trail = [];
            playTone(660, 0.11, 'triangle', 0.11);
            rbSpawnParticles(caughtRec.x, caughtRec.y, '#34d399', 14, 7);
            rbShowCallout(`CATCH! ${caughtRec.name.split(' ').slice(-1)[0]}`, '#34d399', 0.8);
            if (caughtRec.x >= RB_FIELD.ezRight) {
              rbEndPlay(`${caughtRec.name} hauling it in!`, caughtRec.x - rb.los, false, true);
              return;
            }
            rbUpdateHUD();
            return;
          }

          const intDef = rb.defenders.find(def => Math.hypot(def.x - rb.ball.x, def.y - rb.ball.y) < 2.8);
          if (intDef) rbEndPlay('INTERCEPTED!', 0, true, false);
          else rbEndPlay('Incomplete pass', 0, false, false);
        }
      } else if (rb.phase === 'run' && rb.carrier) {
        const c = rb.carrier;
        c.step += dt * 16;
        if (c.jukeCooldown > 0) c.jukeCooldown = Math.max(0, c.jukeCooldown - dt);
        if (c.jukeTimer > 0) c.jukeTimer = Math.max(0, c.jukeTimer - dt);

        let moveY = 0;
        let moveX = 0;
        if (rbKeys['KeyW'] || rbKeys['ArrowUp']) moveY -= 1;
        if (rbKeys['KeyS'] || rbKeys['ArrowDown']) moveY += 1;
        if (rbKeys['KeyD'] || rbKeys['ArrowRight']) moveX += 0.35;
        if (rbKeys['KeyA'] || rbKeys['ArrowLeft']) moveX -= 0.45;
        if (rbPointer.down && rbPointer.mode === 'run') {
          const dyPx = rbPointer.curY - rbPointer.startY;
          if (Math.abs(dyPx) > 8) moveY = Math.max(-1, Math.min(1, dyPx / 42));
        }

        const spdBoost = c.diving ? 1.55 : c.jukeTimer > 0 ? 1.4 : 1.0;
        const fwdSpd = (12.4 + ((c.ovr || 85) - 75) * 0.14) * spdBoost * (1 + moveX);
        c.x += Math.max(3, fwdSpd) * dt;
        c.y = Math.max(RB_FIELD.topPad + 1, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 1, c.y + moveY * (c.jukeTimer > 0 ? 16.5 : 13.0) * dt));
        rb.ball.x = c.x;
        rb.ball.y = c.y;

        // Subtle turf dirt trail behind runner
        if (Math.random() < 0.45) {
          rbSpawnParticles(c.x - 0.8, c.y + 0.9, '#86efac', 1, 2.5);
        }

        if (c.diving) {
          c.diveTimer -= dt;
          if (c.diveTimer <= 0) {
            c.diving = false;
            rbEndPlay(`${c.name || 'Runner'} dives forward`, c.x - rb.los, false, c.x >= RB_FIELD.ezRight);
            return;
          }
        }

        if (c.x >= RB_FIELD.ezRight) {
          rbEndPlay(`${c.name || 'Runner'} breaks free!`, c.x - rb.los, false, true);
          return;
        }

        for (const def of rb.defenders) {
          if (def.stunned > 0) { def.stunned = Math.max(0, def.stunned - dt); continue; }
          def.step += dt * 12;
          const d = Math.hypot(c.x - def.x, c.y - def.y);
          if (d > 0.15) {
            def.x += ((c.x - def.x) / d) * def.spd * dt;
            def.y += ((c.y - def.y) / d) * def.spd * dt;
          }
          if (d < 1.85 && !c.diving) {
            // Broken tackle chance based on player OVR!
            const breakChance = (c.jukeTimer > 0 ? 0.34 : 0.07) + Math.max(0, ((c.ovr || 85) - rb.opp.aiOvr) * 0.01);
            if ((c.brokenTackles || 0) < 2 && Math.random() < breakChance) {
              c.brokenTackles = (c.brokenTackles || 0) + 1;
              def.stunned = 0.85;
              rbShake(0.45);
              playTone(420, 0.12, 'sawtooth', 0.1);
              rbSpawnParticles(c.x, c.y, '#fde047', 16, 10);
              rbShowCallout('BROKEN TACKLE!', '#fde047', 0.8);
              continue;
            }
            rbShake(0.5);
            rbSpawnParticles(c.x, c.y, '#f8fafc', 12, 7);
            rbEndPlay(`${c.name || 'Runner'} tackled`, c.x - rb.los, false, false);
            return;
          }
        }
      }

      const focusX = rb.phase === 'air' ? rb.ball.x : (rb.carrier ? rb.carrier.x : rb.los);
      const targetCam = Math.max(0, Math.min(RB_FIELD.worldW - 68, focusX - 21));
      rb.cameraX += (targetCam - rb.cameraX) * Math.min(1, dt * 6.5);

      rbUpdateHUD();
    }

    // Procedural grass grain tile cache for realistic stadium turf (zero lag!)
    let __rbGrassPatternCache = null;
    function getRbGrassGrainPattern(ctx) {
      if (__rbGrassPatternCache) return __rbGrassPatternCache;
      const tc = document.createElement('canvas');
      tc.width = 96;
      tc.height = 96;
      const g = tc.getContext('2d');
      for (let i = 0; i < 420; i++) {
        const gx = (i * 37.3) % 96;
        const gy = (i * 59.7) % 96;
        g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.075)';
        g.fillRect(gx, gy, 1.5, 2.6);
      }
      __rbGrassPatternCache = ctx.createPattern(tc, 'repeat');
      return __rbGrassPatternCache;
    }

    function rbDrawPlayer(ctx, x, y, num, jerseyCol, helmetCol, step, isCarrier, diving, labelTag, isOpen, toSX, toSY, scale) {
      const sx = toSX(x);
      const sy = toSY(y);
      const r = Math.max(8, 1.50 * scale);

      // Juke / Turbo speed ghost afterimage behind ball carrier!
      if (isCarrier && rb && rb.carrier && (rb.carrier.jukeTimer > 0 || rb.phase === 'run')) {
        const ghostCount = rb.carrier.jukeTimer > 0 ? 2 : 1;
        for (let g = 1; g <= ghostCount; g++) {
          ctx.save();
          ctx.globalAlpha = rb.carrier.jukeTimer > 0 ? (0.30 / g) : 0.14;
          ctx.fillStyle = rb.carrier.jukeTimer > 0 ? '#fde047' : jerseyCol;
          ctx.beginPath();
          ctx.roundRect(sx - r * (0.9 + g * 0.9), sy - r * 0.55, r * 1.7, r * 1.1, r * 0.4);
          ctx.fill();
          ctx.restore();
        }
      }

      // Angled directional stadium ground shadow
      ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
      ctx.beginPath();
      ctx.ellipse(sx + r * 0.24, sy + r * 0.88, r * 1.46, r * 0.58, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Open receiver broadcast AR target ring
      if (isOpen) {
        const pulse = 0.52 + Math.sin((rb.time || 0) * 10) * 0.38;
        ctx.strokeStyle = `rgba(52, 211, 153, ${pulse})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(sx, sy + r * 0.72, r * 1.95, r * 0.98, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(16, 185, 129, ${pulse * 0.24})`;
        ctx.fill();
      }

      // Active ball carrier golden broadcast halo
      if (isCarrier) {
        const halo = 0.76 + Math.sin((rb.time || 0) * 8) * 0.22;
        ctx.strokeStyle = `rgba(253, 224, 71, ${halo})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(sx, sy + r * 0.72, r * 1.76, r * 0.88, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
        ctx.fill();
      }

      ctx.save();
      ctx.translate(sx, sy);
      if (diving) ctx.rotate(0.58);
      else if (isCarrier && rb && rb.phase === 'run') ctx.rotate(0.11);
      const bob = Math.sin(step) * (r * 0.19);
      ctx.translate(0, bob);

      // Animated football pants, team socks & cleats
      const legSwing = Math.sin(step) * (r * 0.46);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = Math.max(3.0, r * 0.39);
      ctx.beginPath();
      ctx.moveTo(-r * 0.26, r * 0.28);
      ctx.lineTo(-r * 0.28 - legSwing, r * 0.85);
      ctx.moveTo(r * 0.26, r * 0.28);
      ctx.lineTo(r * 0.28 + legSwing, r * 0.85);
      ctx.stroke();

      // Team socks + black pro cleats
      ctx.fillStyle = jerseyCol;
      ctx.beginPath();
      ctx.arc(-r * 0.28 - legSwing * 0.8, r * 0.74, Math.max(1.8, r * 0.19), 0, Math.PI * 2);
      ctx.arc(r * 0.28 + legSwing * 0.8, r * 0.74, Math.max(1.8, r * 0.19), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.ellipse(-r * 0.26 - legSwing, r * 0.91, Math.max(2.5, r * 0.27), Math.max(1.5, r * 0.16), 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.30 + legSwing, r * 0.91, Math.max(2.5, r * 0.27), Math.max(1.5, r * 0.16), 0, 0, Math.PI * 2);
      ctx.fill();

      // Articulated arms & receiver gloves
      ctx.strokeStyle = jerseyCol;
      ctx.lineWidth = Math.max(2.5, r * 0.32);
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, -r * 0.14);
      ctx.lineTo(-r * 1.04, r * 0.24 + legSwing * 0.45);
      ctx.moveTo(r * 0.86, -r * 0.14);
      ctx.lineTo(r * 1.04, r * 0.24 - legSwing * 0.45);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-r * 1.04, r * 0.26 + legSwing * 0.45, Math.max(1.7, r * 0.18), 0, Math.PI * 2);
      ctx.arc(r * 1.04, r * 0.26 - legSwing * 0.45, Math.max(1.7, r * 0.18), 0, Math.PI * 2);
      ctx.fill();

      // Sculpted 3D Shoulder Pads & Jersey Torso
      const torsoGrad = ctx.createLinearGradient(-r * 0.4, -r * 0.58, r * 0.4, r * 0.58);
      torsoGrad.addColorStop(0, jerseyCol);
      torsoGrad.addColorStop(0.62, jerseyCol);
      torsoGrad.addColorStop(1, '#050912');
      ctx.fillStyle = torsoGrad;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.roundRect(-r * 0.94, -r * 0.54, r * 1.88, r * 0.99, r * 0.40);
      ctx.fill();
      ctx.stroke();

      // Pro shoulder stripes & top collar specular
      ctx.fillStyle = 'rgba(255,255,255,0.40)';
      ctx.fillRect(-r * 0.88, -r * 0.46, r * 0.25, r * 0.34);
      ctx.fillRect(r * 0.63, -r * 0.46, r * 0.25, r * 0.34);

      // Tucked Leather Football Under Ball Carrier's Right Arm!
      if (isCarrier && rb && rb.phase !== 'air') {
        ctx.save();
        ctx.translate(r * 0.78, r * 0.06);
        ctx.rotate(-0.22);
        ctx.fillStyle = '#9a3412';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.44, r * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-r * 0.16, 0); ctx.lineTo(r * 0.16, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Bold Stitched Jersey Number
      ctx.fillStyle = '#020617';
      ctx.font = `900 ${Math.max(8, Math.round(r * 0.7))}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num), 0.8, r * 0.10);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(num), 0, r * 0.04);

      // 3D Glossy Pro Helmet with Iridescent Visor & Metallic Facemask
      const helmGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.88, r * 0.08, 0, -r * 0.65, r * 0.68);
      helmGrad.addColorStop(0, '#ffffff');
      helmGrad.addColorStop(0.26, helmetCol);
      helmGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = helmGrad;
      ctx.beginPath();
      ctx.arc(0, -r * 0.66, r * 0.63, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.90)';
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // Center helmet stripe
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(-r * 0.1, -r * 1.26, r * 0.2, r * 0.56);

      // Iridescent tinted visor + steel facemask
      ctx.fillStyle = isCarrier ? '#38bdf8' : '#020617';
      ctx.beginPath();
      ctx.roundRect(r * 0.18, -r * 0.81, r * 0.35, r * 0.28, 2);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -r * 0.79);
      ctx.lineTo(r * 0.78, -r * 0.58);
      ctx.lineTo(r * 0.42, -r * 0.38);
      ctx.stroke();

      // Broadcast receiver key badge
      if (labelTag) {
        ctx.fillStyle = isOpen ? '#10b981' : 'rgba(15, 23, 42, 0.96)';
        ctx.strokeStyle = isOpen ? '#ecfdf5' : '#fde047';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-r * 0.88, -r * 2.20, r * 1.76, r * 0.86, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isOpen ? '#022c22' : '#fde047';
        ctx.font = `900 ${Math.max(8.5, Math.round(r * 0.54))}px Inter, sans-serif`;
        ctx.fillText(labelTag, 0, -r * 1.76);
      }

      ctx.restore();
    }

    function rbRender() {
      const cv = document.getElementById('rbCanvas');
      if (!cv || !rb) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = cv.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;
      if (cv.width !== Math.round(rect.width * dpr) || cv.height !== Math.round(rect.height * dpr)) {
        cv.width = Math.round(rect.width * dpr);
        cv.height = Math.round(rect.height * dpr);
      }

      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = rect.width;
      const H = rect.height;
      const scaleY = H / RB_FIELD.worldH;
      const viewYards = 68;
      const scaleX = W / viewYards;
      const scale = Math.min(scaleX, scaleY);

      const shakeAmt = (rb.shake || 0) * 6;
      const shX = shakeAmt ? (Math.random() - 0.5) * shakeAmt : 0;
      const shY = shakeAmt ? (Math.random() - 0.5) * shakeAmt : 0;

      ctx.save();
      ctx.translate(shX, shY);

      const toSX = (wx) => (wx - rb.cameraX) * scaleX;
      const toSY = (wy) => wy * scaleY;
      const tNow = rb.time || 0;

      const topY = toSY(RB_FIELD.topPad);
      const botY = toSY(RB_FIELD.worldH - RB_FIELD.botPad);
      const ezH = botY - topY;

      // 1. Stadium Bleachers & Architectural Tier Steps
      const standTop = ctx.createLinearGradient(0, 0, 0, topY);
      standTop.addColorStop(0, '#02050e');
      standTop.addColorStop(0.62, '#0b1426');
      standTop.addColorStop(1, '#1e293b');
      ctx.fillStyle = standTop;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, topY * 0.34, W, 1.5);
      ctx.fillRect(0, topY * 0.68, W, 1.5);
      ctx.fillRect(0, botY + (H - botY) * 0.32, W, 1.5);
      ctx.fillRect(0, botY + (H - botY) * 0.66, W, 1.5);

      // Animated Cheering Crowd + Live Camera Flashes
      const hypeSpeed = rb.flashTimer > 0 ? 15 : 3.2;
      for (const fan of RB_CROWD) {
        const fx = toSX(fan.x);
        if (fx < -10 || fx > W + 10) continue;
        const bob = Math.sin(tNow * hypeSpeed + fan.phase) * 1.7;
        ctx.fillStyle = fan.col;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(fx, toSY(fan.yTop) + bob, 2.6, 0, Math.PI * 2);
        ctx.arc(fx, toSY(fan.yBot) - bob, 2.6, 0, Math.PI * 2);
        ctx.fill();
        if (Math.sin(tNow * 9.7 + fan.phase * 19.3) > 0.991) {
          ctx.globalAlpha = 0.96;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(fx, toSY(fan.yTop) + bob, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Illuminated Animated LED Sideline Ribbon Boards
      const ribCol = (rb && rb.__v3CrowdTint) || '#38bdf8';
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, topY - 10, W, 9);
      ctx.fillRect(0, botY + 1, W, 9);
      const scrollOff = (tNow * 46) % 180;
      ctx.fillStyle = ribCol;
      ctx.globalAlpha = 0.78;
      for (let rx = -180; rx < W + 180; rx += 180) {
        ctx.fillRect(rx - scrollOff, topY - 7, 110, 2.8);
        ctx.fillRect(rx + scrollOff * 0.8, botY + 4, 110, 2.8);
      }
      ctx.globalAlpha = 1;

      // Sideline Team Bench Shelters & Gatorade Coolers (Midfield 45-75 yd)
      const benchHomeX = toSX(46);
      const benchW = 28 * scaleX;
      if (benchHomeX + benchW > -20 && benchHomeX < W + 20) {
        // Home team bench (top sideline)
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1;
        ctx.fillRect(benchHomeX, topY - 15, benchW, 5);
        ctx.strokeRect(benchHomeX, topY - 15, benchW, 5);
        // Orange Gatorade Cooler
        ctx.fillStyle = '#f97316';
        ctx.fillRect(benchHomeX + benchW + 6, topY - 15, 7, 6);
        // Away team bench (bottom sideline)
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(benchHomeX, botY + 10, benchW, 5);
        ctx.strokeRect(benchHomeX, botY + 10, benchW, 5);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(benchHomeX + benchW + 6, botY + 10, 7, 6);
      }

      // 2. Pro Mowed Turf Stripes + Procedural Organic Grass Texture
      const tA = (rb && rb.__v3TurfA) || '#0e7a52';
      const tB = (rb && rb.__v3TurfB) || '#0a6342';
      for (let yd = 0; yd < RB_FIELD.worldW; yd += 5) {
        const x1 = toSX(yd);
        const w = 5 * scaleX + 1;
        ctx.fillStyle = (Math.floor(yd / 5) % 2 === 0) ? tA : tB;
        ctx.fillRect(x1, topY, w, ezH);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.038)';
      ctx.fillRect(0, topY + ezH * 0.24, W, ezH * 0.52);
      const grassPat = getRbGrassGrainPattern(ctx);
      if (grassPat) {
        ctx.save();
        ctx.translate(-rb.cameraX * scaleX, 0);
        ctx.fillStyle = grassPat;
        ctx.fillRect(rb.cameraX * scaleX, topY, W, ezH);
        ctx.restore();
      }

      // Overhead Stadium Floodlight Reflection Pools on Turf
      for (const poolYd of [30, 60, 90]) {
        const px = toSX(poolYd);
        if (px < -W * 0.4 || px > W * 1.4) continue;
        const pg = ctx.createRadialGradient(px, H * 0.5, 4, px, H * 0.5, scale * 18);
        pg.addColorStop(0, 'rgba(255,255,255,0.075)');
        pg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = pg;
        ctx.fillRect(px - scale * 18, topY, scale * 36, ezH);
      }

      // Crisp White Sideline Borders
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, topY - 2, W, 3.8);
      ctx.fillRect(0, botY - 1.6, W, 3.8);

      // 3. Painted Endzones with Diagonal Championship Stripes & Orange Corner Pylons!
      const homeCol = (rb && rb.__v3EzA) || state.squadColor || '#0284c7';
      const awayCol = (rb && rb.__v3EzB) || '#dc2626';
      const lEzGrad = ctx.createLinearGradient(toSX(0), topY, toSX(10), botY);
      lEzGrad.addColorStop(0, homeCol);
      lEzGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = lEzGrad;
      ctx.fillRect(toSX(0), topY, RB_FIELD.ezLeft * scaleX, ezH);

      const rEzGrad = ctx.createLinearGradient(toSX(110), topY, toSX(120), botY);
      rEzGrad.addColorStop(0, awayCol);
      rEzGrad.addColorStop(1, '#2a060c');
      ctx.fillStyle = rEzGrad;
      ctx.fillRect(toSX(RB_FIELD.ezRight), topY, 10 * scaleX, ezH);

      // Diagonal endzone accent bands
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 4;
      for (let d = 0; d < ezH; d += 22) {
        ctx.beginPath();
        ctx.moveTo(toSX(0), topY + d);
        ctx.lineTo(toSX(10), topY + d - 18);
        ctx.moveTo(toSX(110), topY + d);
        ctx.lineTo(toSX(120), topY + d + 18);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(toSX(0.35), topY + 2.5, (RB_FIELD.ezLeft - 0.7) * scaleX, ezH - 5);
      ctx.strokeRect(toSX(RB_FIELD.ezRight + 0.35), topY + 2.5, 9.3 * scaleX, ezH - 5);

      // 4 Bright Neon-Orange Endzone Corner Pylons
      for (const pyX of [toSX(10), toSX(110)]) {
        if (pyX < -10 || pyX > W + 10) continue;
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.fillRect(pyX - 2.5, topY - 4, 5, 7);
        ctx.strokeRect(pyX - 2.5, topY - 4, 5, 7);
        ctx.fillRect(pyX - 2.5, botY - 3, 5, 7);
        ctx.strokeRect(pyX - 2.5, botY - 3, 5, 7);
      }

      ctx.save();
      ctx.font = `900 ${Math.max(20, Math.round(ezH * 0.19))}px Teko, Oswald, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(toSX(5), H / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4.5;
      ctx.strokeText((state.squadName || 'GRIDIRON').slice(0, 10), 0, 0);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillText((state.squadName || 'GRIDIRON').slice(0, 10), 0, 0);
      ctx.restore();

      ctx.save();
      ctx.font = `900 ${Math.max(20, Math.round(ezH * 0.19))}px Teko, Oswald, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(toSX(115), H / 2);
      ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4.5;
      ctx.strokeText(rb.opp.name.slice(0, 10), 0, 0);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillText(rb.opp.name.slice(0, 10), 0, 0);
      ctx.restore();

      // 4. Yard Lines, 1-Yard Hash Marks & Broadcast Yard Numbers
      for (let yd = RB_FIELD.ezLeft; yd <= RB_FIELD.ezRight; yd += 1) {
        const sx = toSX(yd);
        if (sx < -20 || sx > W + 20) continue;
        const rel = yd - RB_FIELD.ezLeft;
        if (rel % 5 === 0) {
          const isTen = rel % 10 === 0;
          ctx.strokeStyle = isTen ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.34)';
          ctx.lineWidth = isTen ? 2.2 : 1.1;
          ctx.beginPath();
          ctx.moveTo(sx, topY);
          ctx.lineTo(sx, botY);
          ctx.stroke();

          if (isTen && yd > RB_FIELD.ezLeft && yd < RB_FIELD.ezRight) {
            const val = rel <= 50 ? rel : 100 - rel;
            const arrow = rel < 50 ? `◄ ${val}` : rel > 50 ? `${val} ►` : '50';
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.font = `700 ${Math.max(12, Math.round(scale * 2.5))}px Teko, Oswald, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(arrow, sx, topY + Math.max(16, scale * 3.6));
            ctx.fillText(arrow, sx, botY - Math.max(7, scale * 1.4));
          }
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.44)';
          ctx.lineWidth = 1.1;
          for (const hy of [22, 38]) {
            ctx.beginPath();
            ctx.moveTo(sx, toSY(hy) - 2.3);
            ctx.lineTo(sx, toSY(hy) + 2.3);
            ctx.stroke();
          }
        }
      }

      // 5. Embossed Midfield Crest
      const mx = toSX(60), my = H / 2;
      if (mx > -60 && mx < W + 60) {
        const mfGrad = ctx.createRadialGradient(mx, my, 2, mx, my, scale * 5.8);
        mfGrad.addColorStop(0, 'rgba(250, 204, 21, 0.32)');
        mfGrad.addColorStop(0.68, 'rgba(15, 23, 42, 0.65)');
        mfGrad.addColorStop(1, 'rgba(15, 23, 42, 0.14)');
        ctx.fillStyle = mfGrad;
        ctx.beginPath();
        ctx.arc(mx, my, scale * 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.40)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mx, my, scale * 4.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = `700 ${Math.max(15, Math.round(scale * 3.4))}px Teko, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GL', mx, my + 1);
      }

      // 6. 3D-Style Yellow Goalposts with Ground Shadows & Padding
      for (const gx of [toSX(1.8), toSX(118.2)]) {
        if (gx < -30 || gx > W + 30) continue;
        ctx.strokeStyle = 'rgba(0,0,0,0.48)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(gx + 3.5, H / 2 - scale * 5.9 + 3.5);
        ctx.lineTo(gx + 3.5, H / 2 + scale * 5.9 + 3.5);
        ctx.stroke();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(gx, H / 2 - scale * 5.9);
        ctx.lineTo(gx, H / 2 + scale * 5.9);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx - 3.5, H / 2 - 4.5, 7, 9);
      }

      // 7. Broadcast Laser Lines + Real Sideline Down Box & First-Down Marker!
      const losX = toSX(rb.los);
      const fdX = toSX(rb.firstDown);
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(losX, topY);
      ctx.lineTo(losX, botY);
      ctx.stroke();

      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(fdX, topY);
      ctx.lineTo(fdX, botY);
      ctx.stroke();
      ctx.restore();

      // Sideline Down Marker & 1ST Flag Pill
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(losX - 11, topY - 13, 22, 11, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '900 8px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(rb.down), losX, topY - 7.5);

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(fdX - 13, topY - 13, 26, 11, 3);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillText('1ST', fdX, topY - 7.5);

      // Red Zone Broadcast Alert Tint when inside opponent's 20-yard line!
      if (rb.los >= RB_FIELD.ezRight - 20) {
        const rzPulse = 0.08 + Math.sin(tNow * 5) * 0.04;
        ctx.fillStyle = `rgba(239, 68, 68, ${rzPulse})`;
        ctx.fillRect(toSX(RB_FIELD.ezRight - 20), topY, 20 * scaleX, ezH);
      }

      // 8. Route Preview Arrows during pre-snap & pocket
      if (rb.phase === 'pre_snap' || rb.phase === 'pocket') {
        rb.receivers.forEach(r => {
          const isOpen = rb.phase === 'pocket' && rbIsReceiverOpen(r);
          ctx.strokeStyle = isOpen ? 'rgba(52, 211, 153, 0.96)' : 'rgba(253, 224, 71, 0.74)';
          ctx.lineWidth = isOpen ? 3.3 : 2.4;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(toSX(r.x), toSY(r.y));
          let lastX = toSX(r.x), lastY = toSY(r.y);
          r.route.forEach(pt => {
            lastX = toSX(rb.los + pt[0]);
            lastY = toSY(Math.max(RB_FIELD.topPad + 1.5, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 1.5, r.baseY + pt[1])));
            ctx.lineTo(lastX, lastY);
          });
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = isOpen ? '#34d399' : '#fde047';
          ctx.beginPath();
          ctx.arc(lastX, lastY, 3.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // 9. Slingshot Aiming Arc with Target-Lock Highlight
      if (rb.phase === 'pocket' && rbPointer.down && rbPointer.mode === 'pass') {
        const aim = rbComputeAimTarget();
        if (aim) {
          const col = aim.lockedRec ? '#34d399' : '#fde047';
          ctx.fillStyle = col;
          for (let i = 1; i <= 12; i++) {
            const u = i / 13;
            const px = rb.qb.x + (aim.tx - rb.qb.x) * u;
            const py = rb.qb.y + (aim.ty - rb.qb.y) * u;
            const pz = Math.sin(u * Math.PI) * 3.8;
            ctx.beginPath();
            ctx.arc(toSX(px), toSY(py - pz), Math.max(2.6, 5.4 - i * 0.18), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.ellipse(toSX(aim.tx), toSY(aim.ty), scale * 2.3, scale * 1.25, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = aim.lockedRec ? 'rgba(52,211,153,0.22)' : 'rgba(253,224,71,0.18)';
          ctx.fill();
        }
      }

      // 10. Turf / Chalk / Impact Particles
      if (rb.particles) {
        for (const p of rb.particles) {
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.arc(toSX(p.x), toSY(p.y), Math.max(1.6, p.r * scale), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // 11. Draw Articulated 2.5D Players (sorted by Y for authentic 2.5D depth!)
      const renderQueue = [];
      rb.ol.forEach((o, i) => renderQueue.push({ y: o.y, fn: () => rbDrawPlayer(ctx, o.x, o.y, 70 + i, homeCol, '#fde047', o.step || 0, false, false, '', false, toSX, toSY, scale) }));
      rb.defenders.forEach(d => renderQueue.push({ y: d.y, fn: () => rbDrawPlayer(ctx, d.x, d.y, d.num || 52, d.stunned > 0 ? '#64748b' : '#dc2626', '#f8fafc', d.step, false, d.stunned > 0, '', false, toSX, toSY, scale) }));
      rb.receivers.forEach(r => {
        const open = rb.phase === 'pocket' && rbIsReceiverOpen(r);
        const tag = rb.phase === 'pocket' ? `${r.key}:${r.id.toUpperCase()}` : '';
        renderQueue.push({ y: r.y, fn: () => rbDrawPlayer(ctx, r.x, r.y, r.num, homeCol, '#fde047', r.step, rb.carrier === r, r.diving, tag, open, toSX, toSY, scale) });
      });
      renderQueue.push({ y: rb.qb.y, fn: () => rbDrawPlayer(ctx, rb.qb.x, rb.qb.y, rb.qb.num, homeCol, '#fde047', rb.qb.step, rb.carrier === rb.qb, rb.qb.diving, '', false, toSX, toSY, scale) });
      renderQueue.sort((a, b) => a.y - b.y);
      renderQueue.forEach(item => item.fn());

      // 12. Glowing Spiral Pass Trail & Stitched Leather Football (drawn in air or pre-snap)
      if (rb.phase === 'air' && rb.ball.trail && rb.ball.trail.length > 1) {
        const trGrad = ctx.createLinearGradient(
          toSX(rb.ball.trail[0].x), toSY(rb.ball.trail[0].y),
          toSX(rb.ball.x), toSY(rb.ball.y)
        );
        trGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
        trGrad.addColorStop(1, 'rgba(253, 224, 71, 0.92)');
        ctx.strokeStyle = trGrad;
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        rb.ball.trail.forEach((pt, idx) => {
          const tx = toSX(pt.x);
          const ty = toSY(pt.y) - pt.z * scaleY * 0.65;
          if (idx === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        });
        ctx.stroke();
      }

      if (rb.phase === 'air' || rb.phase === 'pre_snap') {
        const bx = toSX(rb.ball.x);
        const by = toSY(rb.ball.y);
        const lift = rb.ball.z * scaleY * 0.65;
        if (rb.phase === 'air') {
          const shScale = Math.max(0.4, 1 - rb.ball.z * 0.03);
          ctx.fillStyle = 'rgba(0,0,0,0.52)';
          ctx.beginPath();
          ctx.ellipse(bx, by, 8.8 * shScale, 4.3 * shScale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.translate(bx, by - lift);
        ctx.rotate(rb.phase === 'air' ? rb.ball.spin : -0.35);
        const fbScale = 1 + rb.ball.z * 0.04;
        ctx.scale(fbScale, fbScale);
        const ballGrad = ctx.createRadialGradient(-2, -1.5, 0.5, 0, 0, 8.8);
        ballGrad.addColorStop(0, '#f97316');
        ballGrad.addColorStop(0.55, '#9a3412');
        ballGrad.addColorStop(1, '#431407');
        ctx.fillStyle = ballGrad;
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.5, 5.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-3.2, 0); ctx.lineTo(3.2, 0);
        ctx.moveTo(-1.6, -1.5); ctx.lineTo(-1.6, 1.5);
        ctx.moveTo(0, -1.5); ctx.lineTo(0, 1.5);
        ctx.moveTo(1.6, -1.5); ctx.lineTo(1.6, 1.5);
        ctx.stroke();
        ctx.restore();
      }

      // 13. Dual Stadium Floodlight Volumetric Glow & Broadcast Vignette
      const sheen = ctx.createRadialGradient(W * 0.5, -H * 0.14, 14, W * 0.5, H * 0.42, H * 1.18);
      sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
      sheen.addColorStop(0.45, 'rgba(255,255,255,0.03)');
      sheen.addColorStop(1, 'rgba(2,6,23,0.36)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W, H);

      // 14. Broadcast Skewed Metallic Callout Banner
      if (rb.flashTimer > 0 && rb.flashText) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, rb.flashTimer * 2.1);
        const fSize = Math.max(28, Math.round(H * 0.145));
        ctx.font = `900 ${fSize}px Teko, Oswald, sans-serif`;
        const tw = ctx.measureText(rb.flashText).width;
        const bw = tw + 54;
        const bh = fSize * 1.10;
        ctx.translate(W / 2, H / 2);
        ctx.transform(1, 0, -0.18, 1, 0, 0);
        const bgGrad = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
        bgGrad.addColorStop(0, 'rgba(18, 28, 54, 0.95)');
        bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0.97)');
        ctx.fillStyle = bgGrad;
        ctx.strokeStyle = rb.flashColor || '#fde047';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 10);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000000';
        ctx.fillText(rb.flashText, 2.5, 4.5);
        ctx.fillStyle = rb.flashColor || '#fde047';
        ctx.fillText(rb.flashText, 0, 2);
        ctx.restore();
      }

      ctx.restore();
    }

    function rbLoop(ts) {
      if (!rb) return;
      if (!rbLastTime) rbLastTime = ts;
      const dt = Math.min(0.05, (ts - rbLastTime) / 1000);
      rbLastTime = ts;
      rbUpdate(dt);
      rbRender();
      rbRafId = requestAnimationFrame(rbLoop);
    }

    function rbBindInputs() {
      const cv = document.getElementById('rbCanvas');
      if (!cv || cv.dataset.rbBound) return;
      cv.dataset.rbBound = '1';

      cv.addEventListener('pointerdown', (e) => {
        if (!rb) return;
        const rect = cv.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        rbPointer.down = true;
        rbPointer.startX = px;
        rbPointer.startY = py;
        rbPointer.curX = px;
        rbPointer.curY = py;
        if (rb.phase === 'pre_snap') {
          rbActionSnap();
          rbPointer.mode = 'pass';
        } else if (rb.phase === 'pocket') {
          rbPointer.mode = 'pass';
        } else if (rb.phase === 'run') {
          rbPointer.mode = 'run';
        }
        try { if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (_) {}
      });

      cv.addEventListener('pointermove', (e) => {
        if (!rb || !rbPointer.down) return;
        const rect = cv.getBoundingClientRect();
        rbPointer.curX = e.clientX - rect.left;
        rbPointer.curY = e.clientY - rect.top;
        if (rb.phase === 'pocket' && rbPointer.mode === 'pass') {
          rb.aimVec.dx = (rbPointer.startX - rbPointer.curX) * 0.14;
          rb.aimVec.dy = (rbPointer.startY - rbPointer.curY) * 0.14;
        }
      });

      const endPtr = () => {
        if (!rb || !rbPointer.down) return;
        if (rb.phase === 'pocket' && rbPointer.mode === 'pass') rbThrowPass();
        rbPointer.down = false;
        rbPointer.mode = '';
      };
      cv.addEventListener('pointerup', endPtr);
      cv.addEventListener('pointercancel', endPtr);

      window.addEventListener('keydown', (e) => {
        rbKeys[e.code] = true;
        if (!rb) return;
        const playTab = document.getElementById('tab-play');
        if (!playTab || playTab.classList.contains('hidden')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          if (rb.phase === 'pre_snap') rbActionSnap();
          else if (rb.phase === 'run') rbActionDive();
        } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          if (rb.phase === 'run') rbActionJuke();
        } else if (rb.phase === 'pocket') {
          if (e.code === 'Digit1') rbQuickThrow('wr');
          else if (e.code === 'Digit2') rbQuickThrow('te');
          else if (e.code === 'Digit3') rbQuickThrow('rb');
        }
      });
      window.addEventListener('keyup', (e) => { rbKeys[e.code] = false; });
    }

    beginMatch = function(opp, isPlayoff = false) {
      const ovr = getSquadOvr();
      if (!ovr) { showToast('Assign players first or click Auto-Fill Best!'); return; }
      if (state.coins < SHOWDOWN_COST) { showToast(`Need ${SHOWDOWN_COST} Coins to enter! Play Trivia or sell dupes.`); return; }
      state.coins -= SHOWDOWN_COST;
      saveState();

      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rbLastTime = 0;

      rb = {
        opp,
        ovr,
        isPlayoff,
        qtr: 1,
        isOT: false,
        clock: 30,
        uScore: 0,
        aScore: 0,
        los: RB_FIELD.ezLeft + 25,
        down: 1,
        firstDown: RB_FIELD.ezLeft + 35,
        phase: 'pre_snap',
        cameraX: 8,
        flashText: '',
        flashTimer: 0,
        playName: 'DEEP POST',
        particles: [],
        shake: 0,
        time: 0
      };

      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = `${opp.name}`;
      document.getElementById('playByPlay').innerHTML = '';
      document.getElementById('matchResultBanner').classList.add('hidden');

      rbBindInputs();
      rbSetupPlay(true);
      rbLogPlay(`Kickoff vs ${opp.name} (${opp.aiOvr} OVR) — 30-Second Quarters!`, true);
      rbRafId = requestAnimationFrame(rbLoop);

      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: IS_TOUCH_DEVICE ? 'auto' : 'smooth' });
      }, 40);
    };


    /* =========================================================================
       33. v3.8.3: SOCIAL SYSTEM (FOLLOW / MUTUAL FRIENDS / PRIVATE DM / GIFTS),
           PLAYER LOOKUP (NO JOIN CODES), 150-MSG CHAT, CHAT GAME INVITE
           & LIVE 1v1 RETRO BOWL SYNC
       ========================================================================= */
    let socialFollowing = new Set();
    let socialFollowers = new Set();
    let socialDirectory = [];
    let socialUnsub = null;
    let activeDmFriend = null;
    let lookupMode = 'follow';
    let giftTarget = null;
    let live1v1SyncTimer = null;

    function getDmPairId(idA, idB) {
      return [idA, idB].sort().join('__');
    }

    function getMutualFriends() {
      const ids = [];
      socialFollowing.forEach(id => {
        if (socialFollowers.has(id)) ids.push(id);
      });
      return ids;
    }

    function isFriend(playerId) {
      return socialFollowing.has(playerId) && socialFollowers.has(playerId);
    }

    async function loadSocialDirectory() {
      const fb = window.glFirebase;
      if (!fb) return [];
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leaderboard'), fb.limit(100)));
        const myId = getPlayerDeviceId();
        const list = [];
        snap.forEach(d => {
          const data = d.data();
          const row = {
            id: d.id,
            name: data.displayName || data.squadName || 'Player',
            logo: data.squadLogo || '🏈',
            color: data.squadColor || '#38bdf8',
            shieldShape: data.shieldShape || 'classic',
            shieldTexture: data.shieldTexture || 'matte',
            shieldParticle: data.shieldParticle || 'none',
            score: Number(data.score || 0),
            cards: Number(data.cards || 0),
            wins: Number(data.wins || 0),
            rings: Number(data.rings || 0),
            tier: data.tier || getRankTier(Number(data.score || 0)),
            logoTier: Number(data.logoTier || 1)
          };
          lastRankRowsCache[row.id] = row;
          if (d.id !== myId) list.push(row);
        });
        list.sort((a, b) => b.score - a.score);
        socialDirectory = list;
        renderFriendsChips();
        return list;
      } catch (err) {
        console.warn('Directory load failed:', err);
        return socialDirectory;
      }
    }

    function subscribeMySocialDoc() {
      const fb = window.glFirebase;
      if (!fb) return;
      if (socialUnsub) { socialUnsub(); socialUnsub = null; }
      const myId = getPlayerDeviceId();
      const ref = fb.doc(fb.collection(fb.db, 'social'), myId);
      socialUnsub = fb.onSnapshot(ref, (snap) => {
        const d = snap.exists() ? snap.data() : {};
        socialFollowing = new Set(Array.isArray(d.following) ? d.following : []);
        socialFollowers = new Set(Array.isArray(d.followers) ? d.followers : []);
        renderFriendsChips();
        if (window.__currentInspectedOtherId) {
          refreshOtherProfileSocialButtons(window.__currentInspectedOtherId, window.__currentInspectedOtherName || 'Player');
        }
      }, () => {});
    }

    async function toggleFollowPlayer(targetId, targetName = 'Player') {
      const fb = window.glFirebase;
      if (!fb || !targetId) return;
      const myId = getPlayerDeviceId();
      if (targetId === myId) return;
      const already = socialFollowing.has(targetId);

      // Optimistic local update
      if (already) socialFollowing.delete(targetId);
      else socialFollowing.add(targetId);
      renderFriendsChips();
      refreshOtherProfileSocialButtons(targetId, targetName);

      try {
        const myRef = fb.doc(fb.collection(fb.db, 'social'), myId);
        const theirRef = fb.doc(fb.collection(fb.db, 'social'), targetId);
        const mySnap = await fb.getDoc(myRef);
        const myData = mySnap.exists() ? mySnap.data() : {};
        const myFollowing = new Set(Array.isArray(myData.following) ? myData.following : []);
        if (already) myFollowing.delete(targetId);
        else myFollowing.add(targetId);
        await fb.setDoc(myRef, { following: Array.from(myFollowing), updatedAt: Date.now() }, { merge: true });

        const theirSnap = await fb.getDoc(theirRef);
        const theirData = theirSnap.exists() ? theirSnap.data() : {};
        const theirFollowers = new Set(Array.isArray(theirData.followers) ? theirData.followers : []);
        if (already) theirFollowers.delete(myId);
        else theirFollowers.add(myId);
        await fb.setDoc(theirRef, { followers: Array.from(theirFollowers), updatedAt: Date.now() }, { merge: true });

        if (!already && isFriend(targetId)) {
          showToast(`🎉 You and ${targetName} are now FRIENDS! Private chat & gifts unlocked.`);
          sfxStadiumHype();
        } else {
          showToast(already ? `Unfollowed ${targetName}.` : `Following ${targetName}!`);
        }
      } catch (err) {
        showToast(`Follow error: ${err.message}`);
      }
    }

    function refreshOtherProfileSocialButtons(playerId, playerName) {
      const fBtn = document.getElementById('otherProfileFollowBtn');
      const dmBtn = document.getElementById('otherProfileDmBtn');
      const gBtn = document.getElementById('otherProfileGiftBtn');
      const lgBtn = document.getElementById('otherProfileLeagueBtn');
      const fr = isFriend(playerId);
      const fol = socialFollowing.has(playerId);
      if (fBtn) {
        if (fr) {
          fBtn.textContent = '✅ Friends';
          fBtn.className = 'px-4 py-2.5 rounded-xl bg-emerald-500/25 border border-emerald-400/70 text-emerald-200 font-extrabold text-xs sm:text-sm transition';
        } else if (fol) {
          fBtn.textContent = '✓ Following';
          fBtn.className = 'px-4 py-2.5 rounded-xl bg-slate-800 border border-sky-400/60 text-sky-200 font-extrabold text-xs sm:text-sm transition';
        } else {
          fBtn.textContent = socialFollowers.has(playerId) ? '➕ Follow Back' : '➕ Follow';
          fBtn.className = 'px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs sm:text-sm transition';
        }
        fBtn.onclick = () => toggleFollowPlayer(playerId, playerName);
      }
      if (dmBtn) {
        dmBtn.classList.toggle('hidden', !fr);
        dmBtn.onclick = () => openPrivateChatWithFriend(playerId, playerName);
      }
      if (gBtn) {
        gBtn.classList.toggle('hidden', !fr);
        gBtn.onclick = () => openGiftModal(playerId, playerName);
      }
      if (lgBtn) {
        lgBtn.onclick = () => sendLeagueInviteToPlayer(playerId, playerName);
      }
    }

    // Override openOtherPlayerProfile to wire up Follow / DM / Gift / League Invite
    const __origOpenOtherProfile290 = openOtherPlayerProfile;
    openOtherPlayerProfile = async function(playerId, fallbackName = 'Player', fallbackLogo = '🏈', fallbackOvr = 80) {
      window.__currentInspectedOtherId = playerId;
      window.__currentInspectedOtherName = fallbackName;
      await __origOpenOtherProfile290(playerId, fallbackName, fallbackLogo, fallbackOvr);
      const cached = lastRankRowsCache[playerId];
      const realName = (cached && cached.name) || fallbackName;
      window.__currentInspectedOtherName = realName;
      refreshOtherProfileSocialButtons(playerId, realName);
    };

    // --- Player Lookup Modal (replaces join codes for 1v1 & league invites!) ---
    async function openPlayerLookupModal(mode = 'follow') {
      lookupMode = mode;
      const titleEl = document.getElementById('playerLookupTitle');
      if (titleEl) {
        titleEl.textContent = mode === 'challenge'
          ? '⚔️ CHALLENGE A PLAYER'
          : mode === 'league'
            ? '🏆 INVITE TO LEAGUE'
            : '🔍 FIND PLAYERS';
      }
      const inp = document.getElementById('playerLookupInput');
      if (inp) inp.value = '';
      document.getElementById('playerLookupModal').classList.remove('hidden');
      const listEl = document.getElementById('playerLookupList');
      if (listEl) listEl.innerHTML = '<div class="text-center py-6 text-slate-400">Loading players...</div>';
      await loadSocialDirectory();
      renderPlayerLookupResults();
    }

    function closePlayerLookupModal() {
      document.getElementById('playerLookupModal').classList.add('hidden');
    }

    function renderPlayerLookupResults() {
      const listEl = document.getElementById('playerLookupList');
      if (!listEl) return;
      const q = (document.getElementById('playerLookupInput')?.value || '').trim().toLowerCase();
      const filtered = socialDirectory.filter(p => !q || p.name.toLowerCase().includes(q));
      if (!filtered.length) {
        listEl.innerHTML = '<div class="text-center py-6 text-slate-400">No players match your search.</div>';
        return;
      }
      listEl.innerHTML = filtered.slice(0, 30).map(p => {
        const idx = Math.max(0, TEAM_LOGOS.indexOf(p.logo || '🏈'));
        const opts = { shape: p.shieldShape, texture: p.shieldTexture, particle: p.shieldParticle };
        const svg = buildTeamLogoSVG(p.logo || '🏈', idx, p.color || '#38bdf8', p.logoTier || 1, opts).replace('w-9 h-9', 'w-8 h-8');
        const safeName = (p.name || 'Player').replace(/'/g, '');
        const fr = isFriend(p.id);
        let actionBtn = '';
        if (lookupMode === 'challenge') {
          actionBtn = `<button type="button" onclick="event.stopPropagation(); closePlayerLookupModal(); challengePlayerTo1v1('${p.id}', '${safeName}')" class="px-3 py-1.5 rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 font-extrabold text-[11px] shrink-0">⚔️ Challenge</button>`;
        } else if (lookupMode === 'league') {
          actionBtn = `<button type="button" onclick="event.stopPropagation(); closePlayerLookupModal(); sendLeagueInviteToPlayer('${p.id}', '${safeName}')" class="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] shrink-0">Invite</button>`;
        } else {
          actionBtn = `<button type="button" onclick="event.stopPropagation(); toggleFollowPlayer('${p.id}', '${safeName}').then(renderPlayerLookupResults)" class="px-3 py-1.5 rounded-lg ${fr ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200' : socialFollowing.has(p.id) ? 'bg-slate-800 border border-sky-400/50 text-sky-200' : 'bg-sky-500 text-slate-950'} font-extrabold text-[11px] shrink-0">${fr ? 'Friends' : socialFollowing.has(p.id) ? 'Following' : 'Follow'}</button>`;
        }
        return `
          <div onclick="closePlayerLookupModal(); openOtherPlayerProfile('${p.id}', '${safeName}', '${p.logo || '🏈'}', 80)" role="button" class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-900/90 hover:border-sky-400/60 border border-slate-800 cursor-pointer transition">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="shrink-0">${svg}</div>
              <div class="min-w-0">
                <div class="font-bold text-white truncate">${p.name} ${fr ? '<span class="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-300">FRIEND</span>' : ''}</div>
                <div class="text-[10px] text-slate-400">${p.tier} • ${p.score.toLocaleString()} PTS</div>
              </div>
            </div>
            ${actionBtn}
          </div>
        `;
      }).join('');
    }

    async function sendLeagueInviteToPlayer(targetId, targetName) {
      if (!currentLeagueId) { showToast('Create or join a league first!'); return; }
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const id = `lg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
          type: 'league_invite',
          toId: targetId,
          fromId: getPlayerDeviceId(),
          fromName: myName,
          leagueCode: currentLeagueId,
          status: 'pending',
          createdAt: Date.now(),
          expiresAt: Date.now() + 180000
        });
        showToast(`League invite sent to ${targetName}'s inbox!`);
      } catch (err) {
        showToast(`Invite failed: ${err.message}`);
      }
    }

    async function challengePlayerTo1v1(targetId, targetName) {
      await createFirebaseRoom();
      const fb = window.glFirebase;
      if (!fb || !activeMpRoom || !activeMpRoom.code) return;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const id = `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
          type: 'challenge',
          toId: targetId,
          fromId: getPlayerDeviceId(),
          fromName: myName,
          roomCode: activeMpRoom.code,
          status: 'pending',
          createdAt: Date.now(),
          expiresAt: Date.now() + 180000
        });
        showToast(`1v1 Retro Bowl challenge sent to ${targetName}!`);
        switchTab('play');
      } catch (err) {
        showToast(`Challenge failed: ${err.message}`);
      }
    }

    // --- Gifts to Mutual Friends ---
    function openGiftModal(targetId, targetName) {
      if (!isFriend(targetId)) { showToast('You must be mutual friends to send gifts!'); return; }
      giftTarget = { id: targetId, name: targetName };
      const tn = document.getElementById('giftTargetName');
      if (tn) tn.textContent = targetName;
      document.getElementById('giftModal').classList.remove('hidden');
    }

    function openGiftModalForActiveFriend() {
      if (!activeDmFriend) { showToast('Pick a friend first!'); return; }
      openGiftModal(activeDmFriend.id, activeDmFriend.name);
    }

    function closeGiftModal() {
      document.getElementById('giftModal').classList.add('hidden');
    }

    async function sendGiftToFriend(kind, amount) {
      if (!giftTarget) return;
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      if (kind === 'coins') {
        if (state.coins < amount) { showToast(`Need ${amount} Coins!`); return; }
        state.coins -= amount;
      } else if (kind === 'gems') {
        if ((state.gems || 0) < amount) { showToast(`Need ${amount} Gems!`); return; }
        state.gems -= amount;
      } else if (kind === 'pack') {
        if (state.coins < 250) { showToast('Need 250 Coins to gift a pack!'); return; }
        state.coins -= 250;
      }
      saveState();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const label = kind === 'coins' ? `${amount} Coins` : kind === 'gems' ? `${amount} Gems` : '1 Free Starter Pack';
      const id = `gf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
          type: 'gift',
          toId: giftTarget.id,
          fromId: getPlayerDeviceId(),
          fromName: myName,
          giftKind: kind,
          giftAmount: amount,
          giftLabel: label,
          status: 'pending',
          createdAt: Date.now(),
          expiresAt: Date.now() + 86400000 // Gifts last 24 hours
        });
        closeGiftModal();
        sfxCoin();
        showToast(`🎁 Sent ${label} to ${giftTarget.name}!`);
      } catch (err) {
        showToast(`Gift error: ${err.message}`);
      }
    }

    // --- Handle League Invites, Gifts, Challenges & Trades cleanly in Inbox ---
    const __origRenderInboxList290 = renderInboxList;
    renderInboxList = function() {
      const list = document.getElementById('inboxList');
      if (!list) return;
      if (!inboxItems.length) {
        list.innerHTML = '<div class="text-center py-8 text-slate-400">Your inbox is empty.</div>';
        return;
      }
      const now = Date.now();
      list.innerHTML = inboxItems.map(it => {
        const secsLeft = Math.max(0, Math.round(((it.expiresAt || (it.createdAt + 180000)) - now) / 1000));
        let icon = '⚔️', desc = `1v1 Retro Bowl Challenge`;
        if (it.type === 'trade') {
          icon = '🤝';
          desc = `Offers <strong>${it.offerLabel || 'a card'}</strong>${it.wantLabel ? ` for <strong>${it.wantLabel}</strong>` : ''}`;
        } else if (it.type === 'league_invite') {
          icon = '🏆';
          desc = `Invited you to join their Franchise League`;
        } else if (it.type === 'gift') {
          icon = '🎁';
          desc = `Sent you a gift: <strong class="text-amber-300">${it.giftLabel || 'Gift'}</strong>`;
        }
        return `
          <div class="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-3 space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-white">${icon} ${it.fromName || 'Player'}</span>
              <span class="text-[10px] font-mono text-rose-300">${secsLeft > 300 ? Math.round(secsLeft/60)+'m' : secsLeft+'s'} left</span>
            </div>
            <div class="text-[11px] text-slate-300">${desc}</div>
            <div class="flex gap-2">
              <button type="button" onclick="respondInboxItem('${it.id}', 'accept')" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">${it.type === 'gift' ? 'Claim Gift' : 'Accept'}</button>
              <button type="button" onclick="respondInboxItem('${it.id}', 'decline')" class="flex-1 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-bold text-[11px]">Decline</button>
            </div>
          </div>
        `;
      }).join('');
    };

    const __origRespondInbox290 = respondInboxItem;
    respondInboxItem = async function(itemId, action) {
      const item = inboxItems.find(x => x.id === itemId);
      if (item && item.type === 'challenge' && action === 'accept' && item.roomCode) {
        await __origRespondInbox290(itemId, 'decline'); // mark handled without old join-code input
        closeInboxModal();
        switchTab('play');
        await acceptAndJoin1v1Room(item.roomCode);
        return;
      }
      if (item && item.type === 'league_invite') {
        await __origRespondInbox290(itemId, action === 'accept' ? 'decline' : 'decline');
        if (action === 'accept' && item.leagueCode) {
          closeInboxModal();
          await joinLeagueByCode(item.leagueCode);
          switchTab('play');
        }
        return;
      }
      if (item && item.type === 'gift') {
        await __origRespondInbox290(itemId, 'decline');
        if (action === 'accept') {
          if (item.giftKind === 'coins') state.coins += Number(item.giftAmount || 100);
          else if (item.giftKind === 'gems') state.gems = (state.gems || 0) + Number(item.giftAmount || 2);
          else if (item.giftKind === 'pack') state.freePacks = (state.freePacks || 0) + Number(item.giftAmount || 1);
          saveState();
          sfxStadiumHype();
          showToast(`🎁 Claimed ${item.giftLabel || 'Gift'} from ${item.fromName}!`);
        }
        return;
      }
      await __origRespondInbox290(itemId, action);
    };

    // --- Friends DM Bar & Chat Upgrades (150 messages + Invite Chat to Play!) ---
    function renderFriendsChips() {
      const bar = document.getElementById('friendsDmBar');
      const chips = document.getElementById('friendsListChips');
      const cnt = document.getElementById('friendsCountLabel');
      if (!chips) return;
      const fIds = getMutualFriends();
      if (cnt) cnt.textContent = fIds.length;
      if (!fIds.length) {
        chips.innerHTML = '<span class="text-slate-400">No mutual friends yet — tap Find Players to follow someone!</span>';
        return;
      }
      chips.innerHTML = fIds.map(id => {
        const p = lastRankRowsCache[id] || socialDirectory.find(x => x.id === id) || { id, name: 'Friend' };
        const active = activeDmFriend && activeDmFriend.id === id;
        const safeName = (p.name || 'Friend').replace(/'/g, '');
        return `<button type="button" onclick="openPrivateChatWithFriend('${id}', '${safeName}')" class="px-3 py-1.5 rounded-full border font-bold transition ${active ? 'bg-emerald-500/30 border-emerald-300 text-white' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400/60'}">👥 ${p.name}</button>`;
      }).join('');
    }

    function openPrivateChatWithFriend(friendId, friendName) {
      activeDmFriend = { id: friendId, name: friendName };
      switchTab('chat');
      setChatChannel('dm');
    }

    setChatChannel = function(ch) {
      window.__chatChannel = ch;
      const gBtn = document.getElementById('chatTabGlobal');
      const lBtn = document.getElementById('chatTabLeague');
      const dBtn = document.getElementById('chatTabDm');
      const fBar = document.getElementById('friendsDmBar');
      const gGift = document.getElementById('dmGiftBtn');

      const activeCls = 'px-3.5 py-2 rounded-xl bg-fuchsia-500/25 border border-fuchsia-400/60 text-fuchsia-200 text-xs font-bold';
      const idleCls = 'px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-bold';
      if (gBtn) gBtn.className = ch === 'global' ? activeCls : idleCls;
      if (lBtn) lBtn.className = ch === 'league' ? 'px-3.5 py-2 rounded-xl bg-amber-400/25 border border-amber-300/65 text-amber-200 text-xs font-bold' : idleCls;
      if (dBtn) dBtn.className = ch === 'dm' ? 'px-3.5 py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/65 text-emerald-200 text-xs font-bold' : idleCls;
      if (fBar) fBar.classList.toggle('hidden', ch !== 'dm');
      if (gGift) gGift.classList.toggle('hidden', !(ch === 'dm' && activeDmFriend));

      if (ch === 'dm') renderFriendsChips();
      subscribeChatFeed();
    };

    getChatCollectionPath = function() {
      if (window.__chatChannel === 'league' && currentLeagueId) {
        return ['leagues', currentLeagueId, 'chat'];
      }
      if (window.__chatChannel === 'dm' && activeDmFriend) {
        return ['dms', getDmPairId(getPlayerDeviceId(), activeDmFriend.id), 'messages'];
      }
      return ['global_chat'];
    };

    postMessageToChat = async function(text, extra = {}) {
      if (!window.__chatEnabled) { showToast('Chat is turned OFF in ••• Settings.'); return; }
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      if (window.__chatChannel === 'dm' && !activeDmFriend) {
        showToast('Pick a mutual friend above to start a private chat!');
        return;
      }
      const clean = (text || '').trim().slice(0, 140);
      if (!clean) return;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        const path = getChatCollectionPath();
        const colRef = path.length === 3
          ? fb.collection(fb.db, path[0], path[1], path[2])
          : fb.collection(fb.db, path[0]);
        await fb.setDoc(fb.doc(colRef, msgId), {
          sender: myName,
          senderId: getPlayerDeviceId(),
          logo: state.squadLogo || '🏈',
          text: clean,
          createdAt: Date.now(),
          ...extra
        });
      } catch (err) {
        showToast(`Chat error: ${err.message}`);
      }
    };

    async function sendChatGameInvite(forceChannel = null) {
      if (forceChannel) window.__chatChannel = forceChannel;
      await createFirebaseRoom();
      if (!activeMpRoom || !activeMpRoom.code) return;
      await postMessageToChat(`⚔️ Open 1v1 Retro Bowl challenge! Tap Join to play live (2-min quarters).`, {
        inviteRoomCode: activeMpRoom.code
      });
      showToast('Posted 1v1 game invite to the chat!');
      if (forceChannel) switchTab('chat');
    }

    // Override subscribeChatFeed to load LAST 150 MESSAGES & render clickable game invite buttons!
    subscribeChatFeed = function() {
      syncChatUI();
      if (!window.__chatEnabled) return;
      const fb = window.glFirebase;
      const feedEl = document.getElementById('glChatFeed');
      const hintEl = document.getElementById('chatStatusHint');
      if (!fb || !feedEl) return;
      if (chatUnsub) { chatUnsub(); chatUnsub = null; }

      if (window.__chatChannel === 'league' && !currentLeagueId) {
        if (hintEl) hintEl.textContent = 'Join a league to use League Chat';
        feedEl.innerHTML = '<div class="text-slate-400 text-xs py-6 text-center">Join or create a league in Showdown to chat with league members.</div>';
        return;
      }
      if (window.__chatChannel === 'dm' && !activeDmFriend) {
        if (hintEl) hintEl.textContent = 'Select a Mutual Friend';
        feedEl.innerHTML = '<div class="text-slate-400 text-xs py-6 text-center">Select a mutual friend above to open your private chat!</div>';
        return;
      }

      if (hintEl) {
        hintEl.textContent = window.__chatChannel === 'league'
          ? `League Chat (${currentLeagueId}) • Last 150`
          : window.__chatChannel === 'dm'
            ? `Private Chat: ${activeDmFriend.name} • Last 150`
            : 'Global Chat • Last 150';
      }

      const path = getChatCollectionPath();
      const colRef = path.length === 3
        ? fb.collection(fb.db, path[0], path[1], path[2])
        : fb.collection(fb.db, path[0]);
      const q = fb.query(colRef, fb.orderBy('createdAt', 'desc'), fb.limit(150));
      chatUnsub = fb.onSnapshot(q, (snap) => {
        const msgs = [];
        snap.forEach(d => msgs.push(d.data()));
        msgs.reverse();
        if (!msgs.length) {
          feedEl.innerHTML = '<div class="text-slate-500 text-xs py-6 text-center">No messages yet. Say hi or invite the chat to play!</div>';
          return;
        }
        feedEl.innerHTML = msgs.map(m => {
          const inviteBtn = m.inviteRoomCode
            ? `<button type="button" onclick="acceptAndJoin1v1Room('${m.inviteRoomCode}')" class="mt-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-emerald-400 to-sky-400 text-slate-950 font-extrabold text-[11px] shadow hover:brightness-110 transition">🏈 JOIN 1v1 GAME</button>`
            : '';
          const senderTag = m.senderId
            ? `<button type="button" onclick="openOtherPlayerProfile('${m.senderId}', '${(m.sender || 'Player').replace(/'/g, '')}')" class="text-amber-300 font-bold hover:underline">${m.sender || 'Player'}</button>`
            : `<strong class="text-amber-300">${m.sender || 'Player'}</strong>`;
          return `
            <div class="px-3 py-2 rounded-xl bg-slate-900/90 border ${m.inviteRoomCode ? 'border-fuchsia-400/55 bg-fuchsia-950/25' : 'border-slate-800/90'}">
              <div class="text-xs text-slate-200 leading-snug">${senderTag}: ${m.text}</div>
              ${inviteBtn}
            </div>
          `;
        }).join('');
        feedEl.scrollTop = feedEl.scrollHeight;
      });
    };

    // --- Live 1v1 Retro Bowl Multiplayer (replaces old play-calling 1v1!) ---
    async function acceptAndJoin1v1Room(code) {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'rooms'), code);
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) { showToast('This 1v1 match has already ended.'); return; }
        await fb.updateDoc(ref, { guestName: myName, status: 'active' });
        activeMpRoom = { code, role: 'guest' };
        switchTab('play');
        subscribeMpRoom(code, 'guest');
        showToast('Joined Live 1v1 Retro Bowl match!');
      } catch (err) {
        showToast(`Could not join match: ${err.message}`);
      }
    }

    function leaveMpRoom() {
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
      activeMpRoom = null;
      const p = document.getElementById('live1v1RoomPanel');
      if (p) p.classList.add('hidden');
    }

    subscribeMpRoom = function(code, role) {
      const fb = window.glFirebase;
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      document.getElementById('live1v1RoomPanel').classList.remove('hidden');
      document.getElementById('mpActiveCode').textContent = 'LIVE';
      document.getElementById('mpRoleTag').textContent = role.toUpperCase();
      document.getElementById('mpStatusBadge').textContent = 'Match Live';

      mpUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'rooms'), code), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        document.getElementById('mpHostName').textContent = d.hostName || 'Host';
        document.getElementById('mpGuestName').textContent = d.guestName || 'Waiting...';
        document.getElementById('mpHostPts').textContent = d.hostScore || 0;
        document.getElementById('mpGuestPts').textContent = d.guestScore || 0;
        document.getElementById('mpQuarterLabel').textContent = d.status === 'finished' ? 'FINAL' : `QUARTER ${d.quarter || 1}/4`;

        const promptEl = document.getElementById('mpTurnPrompt');
        const btn = document.getElementById('mpLaunchLiveBtn');
        if (d.status === 'waiting') {
          if (promptEl) promptEl.textContent = 'Waiting for your opponent to accept your invite...';
          if (btn) btn.classList.add('hidden');
        } else if (d.status === 'active') {
          if (promptEl) promptEl.textContent = 'Opponent connected! Hit Play Live 1v1 to launch Retro Bowl (2-min quarters).';
          if (btn) btn.classList.remove('hidden');
          // Mirror opponent's live score into your active Retro Bowl match!
          if (rb && rb.isLive1v1 && rb.roomCode === code) {
            rb.aScore = role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
          }
        } else if (d.status === 'finished') {
          if (promptEl) promptEl.textContent = `FINAL SCORE: ${d.hostName} ${d.hostScore} – ${d.guestScore} ${d.guestName}`;
          if (btn) btn.classList.add('hidden');
        }
      });
    };

    function launchLive1v1RetroBowl() {
      if (!activeMpRoom || !activeMpRoom.code) return;
      const ovr = getSquadOvr();
      if (!ovr) { showToast('Auto-fill your lineup first!'); return; }
      const oppName = activeMpRoom.role === 'host'
        ? (document.getElementById('mpGuestName')?.textContent || 'OPPONENT')
        : (document.getElementById('mpHostName')?.textContent || 'OPPONENT');

      const opp = { name: oppName, aiOvr: Math.max(78, ovr), reward: 500, bonusPack: false };
      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rbLastTime = 0;

      rb = {
        opp,
        ovr,
        isPlayoff: false,
        isLive1v1: true,
        roomCode: activeMpRoom.code,
        mpRole: activeMpRoom.role,
        qtr: 1,
        isOT: false,
        clock: 30,
        uScore: 0,
        aScore: 0,
        los: RB_FIELD.ezLeft + 25,
        down: 1,
        firstDown: RB_FIELD.ezLeft + 35,
        phase: 'pre_snap',
        cameraX: 8,
        flashText: '',
        flashTimer: 0,
        playName: 'DEEP POST',
        particles: [],
        shake: 0,
        time: 0
      };

      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = oppName;
      document.getElementById('playByPlay').innerHTML = '';
      document.getElementById('matchResultBanner').classList.add('hidden');

      rbBindInputs();
      rbSetupPlay(true);
      rbLogPlay(`LIVE 1v1 RETRO BOWL vs ${oppName} — 30-Second Quarters!`, true);
      rbRafId = requestAnimationFrame(rbLoop);

      // Push live score & quarter to Firestore every 2 seconds
      if (live1v1SyncTimer) clearInterval(live1v1SyncTimer);
      live1v1SyncTimer = setInterval(async () => {
        const fb = window.glFirebase;
        if (!fb || !rb || !rb.isLive1v1 || !rb.roomCode) {
          clearInterval(live1v1SyncTimer);
          live1v1SyncTimer = null;
          return;
        }
        const field = rb.mpRole === 'host' ? 'hostScore' : 'guestScore';
        try {
          await fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), rb.roomCode), {
            [field]: rb.uScore,
            quarter: rb.qtr,
            status: rb.phase === 'gameover' ? 'finished' : 'active'
          });
        } catch (e) {}
      }, 2000);

      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: IS_TOUCH_DEVICE ? 'auto' : 'smooth' });
      }, 40);
    }

    // Initialize social listener & directory when Firebase is ready
    const __origFbReady290 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady290 === 'function') __origFbReady290();
      subscribeMySocialDoc();
      loadSocialDirectory();
    };


    /* =========================================================================
       34. v3.8.3: MASSIVE UPDATE ENGINE
           - Customizable Stadiums + Gameplay Boosts + Weather + TD Celebrations
           - 12-Game Season Mode & MVP Rewards
           - Gridiron Pass (XP & Tier Rewards)
           - Live Firestore Auction House
       ========================================================================= */
    const STADIUM_TURFS = [
      { id: 'classic_pro', name: 'Classic Pro Turf',   cost: 0,    turfA: '#0e744f', turfB: '#0b6041', boostLabel: '+5% Coins',      passBoost: 0,    coinBoost: 0.05, spdBoost: 0,    pocketBoost: 0 },
      { id: 'speed_track', name: 'Fast-Track Grid',    cost: 600,  turfA: '#0f766e', turfB: '#115e59', boostLabel: '+12% WR/RB Speed', passBoost: 0,    coinBoost: 0.05, spdBoost: 1.5,  pocketBoost: 0 },
      { id: 'iron_vault',  name: 'Fortress Steel',     cost: 900,  turfA: '#1e293b', turfB: '#0f172a', boostLabel: '+0.8s Pocket Time',passBoost: 0,    coinBoost: 0.05, spdBoost: 0,    pocketBoost: 0.8 },
      { id: 'gold_rush',   name: '24K Gold Bowl',      cost: 1500, turfA: '#854d0e', turfB: '#713f12', boostLabel: '+25% Coins & +15% XP', passBoost: 0.15, coinBoost: 0.25, spdBoost: 0.8, pocketBoost: 0.4 }
    ];

    const STADIUM_THEMES = [
      { id: 'neon_arena',  name: 'Neon Cyber',  cost: 0,    ezA: '#0284c7', ezB: '#be185d', crowdTint: '#38bdf8' },
      { id: 'crimson_hell',name: 'Inferno',     cost: 500,  ezA: '#dc2626', ezB: '#7c2d12', crowdTint: '#fb923c' },
      { id: 'royal_purple',name: 'Royal Dome',  cost: 800,  ezA: '#7e22ce', ezB: '#1d4ed8', crowdTint: '#e879f9' },
      { id: 'emerald_cit', name: 'Emerald City',cost: 1000, ezA: '#059669', ezB: '#0f766e', crowdTint: '#34d399' }
    ];

    const GRIDIRON_PASS_TIERS = [
      { lvl: 1,  xp: 0,    label: '150 🪙',      grant: () => { state.coins += 150; } },
      { lvl: 2,  xp: 100,  label: '1 Free Pack', grant: () => { state.freePacks = (state.freePacks || 0) + 1; } },
      { lvl: 3,  xp: 250,  label: '2 💎',        grant: () => { state.gems = (state.gems || 0) + 2; } },
      { lvl: 4,  xp: 450,  label: '400 🪙',      grant: () => { state.coins += 400; } },
      { lvl: 5,  xp: 700,  label: 'Lucky Charm', grant: () => { state.luckyCharms = (state.luckyCharms || 0) + 1; } },
      { lvl: 6,  xp: 1000, label: '4 💎',        grant: () => { state.gems = (state.gems || 0) + 4; } },
      { lvl: 7,  xp: 1350, label: '800 🪙',      grant: () => { state.coins += 800; } },
      { lvl: 8,  xp: 1750, label: '2 Free Packs',grant: () => { state.freePacks = (state.freePacks || 0) + 2; } },
      { lvl: 9,  xp: 2200, label: '6 💎',        grant: () => { state.gems = (state.gems || 0) + 6; } },
      { lvl: 10, xp: 2800, label: '🐐 G.O.A.T.', grant: () => {
        const pool = PLAYERS.filter(p => p.rarity === 'goat');
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) state.collection[getCardKey(pick.id, 'normal')] = (state.collection[getCardKey(pick.id, 'normal')] || 0) + 1;
      }}
    ];

    function ensureV3State() {
      if (!state.stadium || typeof state.stadium !== 'object') {
        state.stadium = { name: 'LEGENDS COLISEUM', turf: 'classic_pro', theme: 'neon_arena', ownedTurfs: ['classic_pro'], ownedThemes: ['neon_arena'] };
      }
      if (!state.season || typeof state.season !== 'object') {
        state.season = { game: 1, wins: 0, losses: 0, pf: 0, pa: 0, mvpCount: 0 };
      }
      if (typeof state.passXp !== 'number') state.passXp = 0;
      if (!Array.isArray(state.claimedPassLvls)) state.claimedPassLvls = [];
      if (!state.tdCeleb) state.tdCeleb = 'spike';
    }

    function getActiveTurfObj() {
      ensureV3State();
      return STADIUM_TURFS.find(t => t.id === state.stadium.turf) || STADIUM_TURFS[0];
    }

    function getActiveThemeObj() {
      ensureV3State();
      return STADIUM_THEMES.find(t => t.id === state.stadium.theme) || STADIUM_THEMES[0];
    }

    function addPassXp(amount) {
      ensureV3State();
      const turf = getActiveTurfObj();
      const gained = Math.max(10, Math.round(amount * (1 + (turf.passBoost || 0))));
      state.passXp = (state.passXp || 0) + gained;
      saveState();
      renderGridironPass();
    }

    // Grant Pass XP automatically when saving state after packs/wins
    const __origRipDone300 = ripOpenPack;
    ripOpenPack = function() {
      __origRipDone300();
      setTimeout(() => addPassXp(65), 520);
    };

    function openStadiumCustomizerModal() {
      ensureV3State();
      const inp = document.getElementById('stadiumNameInput');
      if (inp) inp.value = state.stadium.name || 'LEGENDS COLISEUM';
      renderStadiumModalOptions();
      document.getElementById('stadiumModal').classList.remove('hidden');
    }

    function closeStadiumCustomizerModal() {
      document.getElementById('stadiumModal').classList.add('hidden');
    }

    function renderStadiumModalOptions() {
      ensureV3State();
      const tGrid = document.getElementById('stadiumTurfGrid');
      const thGrid = document.getElementById('stadiumThemeGrid');
      if (tGrid) {
        tGrid.innerHTML = STADIUM_TURFS.map(tf => {
          const owned = state.stadium.ownedTurfs.includes(tf.id);
          const eq = state.stadium.turf === tf.id;
          return `<button type="button" onclick="selectOrBuyStadiumPart('turf', '${tf.id}', ${tf.cost})" class="p-3 rounded-xl border text-left transition space-y-2 ${eq ? 'bg-sky-500/20 border-sky-400 text-white' : owned ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-sky-400/50' : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:border-amber-400/50'}">
            <div class="h-8 w-full rounded-lg border border-white/25 overflow-hidden relative" style="background: repeating-linear-gradient(90deg, ${tf.turfA} 0 18px, ${tf.turfB} 18px 36px);">
              <div class="absolute inset-0" style="background: repeating-linear-gradient(90deg, transparent 0 35px, rgba(255,255,255,0.45) 35px 36px);"></div>
            </div>
            <div>
              <div class="font-bold leading-tight">${tf.name}</div>
              <div class="text-[10px] text-amber-300 font-semibold mt-0.5">${tf.boostLabel}</div>
              <div class="text-[10px] mt-1 ${eq ? 'text-sky-300 font-extrabold' : owned ? 'text-emerald-300' : 'text-amber-300'}">${eq ? 'EQUIPPED' : owned ? 'Equip' : `🪙 ${tf.cost}`}</div>
            </div>
          </button>`;
        }).join('');
      }
      if (thGrid) {
        thGrid.innerHTML = STADIUM_THEMES.map(th => {
          const owned = state.stadium.ownedThemes.includes(th.id);
          const eq = state.stadium.theme === th.id;
          return `<button type="button" onclick="selectOrBuyStadiumPart('theme', '${th.id}', ${th.cost})" class="p-3 rounded-xl border text-left transition space-y-2 ${eq ? 'bg-emerald-500/20 border-emerald-400 text-white' : owned ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-emerald-400/50' : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:border-amber-400/50'}">
            <div class="h-6 w-full rounded-lg border border-white/25 flex overflow-hidden">
              <div class="w-1/3 h-full" style="background:${th.ezA};"></div>
              <div class="w-1/3 h-full flex items-center justify-center bg-slate-950"><span class="w-2.5 h-2.5 rounded-full" style="background:${th.crowdTint}; box-shadow:0 0 8px ${th.crowdTint};"></span></div>
              <div class="w-1/3 h-full" style="background:${th.ezB};"></div>
            </div>
            <div>
              <div class="font-bold leading-tight">${th.name}</div>
              <div class="text-[10px] mt-1 ${eq ? 'text-emerald-300 font-extrabold' : owned ? 'text-emerald-300' : 'text-amber-300'}">${eq ? 'EQUIPPED' : owned ? 'Equip' : `🪙 ${th.cost}`}</div>
            </div>
          </button>`;
        }).join('');
      }
    }

    function selectOrBuyStadiumPart(kind, id, cost) {
      ensureV3State();
      const ownArr = kind === 'turf' ? state.stadium.ownedTurfs : state.stadium.ownedThemes;
      if (!ownArr.includes(id)) {
        if (state.coins < cost) { showToast(`Need ${cost.toLocaleString()} Coins!`); return; }
        state.coins -= cost;
        ownArr.push(id);
        sfxCoin();
      }
      if (kind === 'turf') state.stadium.turf = id;
      else state.stadium.theme = id;
      saveState();
      renderStadiumModalOptions();
      renderSeasonAndStadiumUI();
    }

    function saveStadiumCustomization() {
      ensureV3State();
      const val = (document.getElementById('stadiumNameInput')?.value || '').trim().slice(0, 26);
      if (val) state.stadium.name = val.toUpperCase();
      saveState();
      closeStadiumCustomizerModal();
      renderSeasonAndStadiumUI();
      showToast(`Saved stadium: ${state.stadium.name}!`);
    }

    function renderSeasonAndStadiumUI() {
      ensureV3State();
      const turf = getActiveTurfObj();
      const sumEl = document.getElementById('stadiumBoostSummary');
      if (sumEl) sumEl.textContent = `${state.stadium.name} • ${turf.boostLabel}`;

      const s = state.season;
      const subEl = document.getElementById('seasonStatusSub');
      if (subEl) subEl.textContent = `Game ${Math.min(12, s.game)}/12 • ${s.wins}W–${s.losses}L • MVPs: ${s.mvpCount || 0}`;

      const mini = document.getElementById('seasonStandingsMini');
      if (mini) {
        mini.innerHTML = `
          <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-2 text-center"><div class="text-[9px] text-slate-400">GAME</div><div class="font-display text-xl text-white">${Math.min(12, s.game)}/12</div></div>
          <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-2 text-center"><div class="text-[9px] text-slate-400">RECORD</div><div class="font-display text-xl text-emerald-300">${s.wins}W-${s.losses}L</div></div>
          <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-2 text-center"><div class="text-[9px] text-slate-400">PTS FOR</div><div class="font-display text-xl text-amber-300">${s.pf || 0}</div></div>
          <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-2 text-center"><div class="text-[9px] text-slate-400">MVP RINGS</div><div class="font-display text-xl text-fuchsia-300">${s.mvpCount || 0}</div></div>
        `;
      }
      const celSel = document.getElementById('rbCelebSelect');
      if (celSel) celSel.value = state.tdCeleb || 'spike';
    }

    function startNextSeasonGame() {
      ensureV3State();
      const s = state.season;
      const oppOvr = 76 + Math.min(20, (s.game - 1) * 2);
      const oppNames = ['Harbor Hawks','Bay Storm','Empire Blaze','Valley Kings','Metro Wolves','Canyon Surge','Coast Titans','Summit Knights','River Rams','Frost Vipers','Solar Falcons','Crown Legends'];
      const name = oppNames[(s.game - 1) % oppNames.length];
      beginMatch({ name: `SZN ${name}`, aiOvr: oppOvr, reward: 450 + s.game * 50, bonusPack: s.game === 12 }, false);
      if (rb) {
        rb.isSeasonGame = true;
        const wSel = document.getElementById('rbWeatherSelect');
        if (wSel) rb.weather = wSel.value || 'clear';
        rbApplySelectedPlaybook();
      }
    }

    function rbApplySelectedPlaybook() {
      if (!rb) return;
      const sel = document.getElementById('rbPlaySelect');
      if (!sel || sel.value === 'auto') return;
      const idx = parseInt(sel.value, 10);
      const pl = RB_PLAYBOOK[idx];
      if (!pl || rb.phase !== 'pre_snap') return;
      rb.playName = pl.name;
      if (rb.receivers[0]) { rb.receivers[0].route = pl.wr; rb.receivers[0].wp = 0; }
      if (rb.receivers[1]) { rb.receivers[1].route = pl.te; rb.receivers[1].wp = 0; }
      if (rb.receivers[2]) { rb.receivers[2].route = pl.rb; rb.receivers[2].wp = 0; }
      rbUpdateHUD();
    }

    // Hook match finish to update 12-Game Season, MVP, Coin Boost & Pass XP
    const __origRbFinish300 = rbFinishMatch;
    rbFinishMatch = function() {
      ensureV3State();
      const turf = getActiveTurfObj();
      if (rb) {
        if (rb.isSeasonGame) {
          const won = rb.uScore > rb.aScore;
          state.season.pf = (state.season.pf || 0) + rb.uScore;
          state.season.pa = (state.season.pa || 0) + rb.aScore;
          if (won) state.season.wins++; else state.season.losses++;
          if (state.season.game >= 12) {
            if (state.season.wins >= 7) {
              state.season.mvpCount = (state.season.mvpCount || 0) + 1;
              state.gems = (state.gems || 0) + 5;
              state.coins += 1000;
              showToast('🏆 12-GAME SEASON CHAMPION & MVP! +5 Gems & +1,000 Coins!');
            }
            state.season.game = 1;
            state.season.wins = 0;
            state.season.losses = 0;
            state.season.pf = 0;
            state.season.pa = 0;
          } else {
            state.season.game++;
          }
        }
        if (rb.uScore > rb.aScore && (turf.coinBoost || 0) > 0.05) {
          const extraCoins = Math.round((rb.opp.reward || 400) * (turf.coinBoost - 0.05));
          state.coins += extraCoins;
        }
        addPassXp(rb.uScore > rb.aScore ? 140 : 60);
      }
      __origRbFinish300();
      renderSeasonAndStadiumUI();
    };

    // --- Gridiron Pass UI ---
    function renderGridironPass() {
      ensureV3State();
      const grid = document.getElementById('gridironPassGrid');
      const badge = document.getElementById('gridironPassXpBadge');
      if (!grid) return;
      const xp = state.passXp || 0;
      const curTier = GRIDIRON_PASS_TIERS.filter(t => xp >= t.xp).length;
      if (badge) badge.textContent = `Tier ${Math.max(1, curTier)} • ${xp.toLocaleString()} XP`;

      grid.innerHTML = GRIDIRON_PASS_TIERS.map((t, idx) => {
        const prevXp = idx > 0 ? GRIDIRON_PASS_TIERS[idx - 1].xp : 0;
        const claimed = state.claimedPassLvls.includes(t.lvl);
        const unlocked = xp >= t.xp;
        const segPct = unlocked ? 100 : Math.max(0, Math.min(100, Math.round(((xp - prevXp) / Math.max(1, t.xp - prevXp)) * 100)));
        return `<div class="ui-tile-refined rounded-2xl p-3 flex flex-col justify-between gap-2.5 ${claimed ? 'border-emerald-400/50' : unlocked ? 'border-amber-400/80' : ''}" style="border-top: 2px solid ${claimed ? '#34d399' : unlocked ? '#fbbf24' : '#334155'};">
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[10px] font-extrabold uppercase">
              <span class="${unlocked ? 'text-amber-300' : 'text-slate-400'}">LVL ${t.lvl}</span>
              <span class="font-mono text-slate-400">${t.xp} XP</span>
            </div>
            <div class="font-bold text-white text-sm leading-snug">${t.label}</div>
            <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden mt-1.5">
              <div class="h-full rounded-full transition-all duration-500 ${claimed ? 'bg-emerald-400' : 'bg-gradient-to-r from-amber-400 to-sky-400'}" style="width:${segPct}%"></div>
            </div>
          </div>
          ${claimed
            ? '<div class="text-[10px] font-extrabold text-emerald-300 text-center py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30">CLAIMED</div>'
            : unlocked
              ? `<button type="button" onclick="claimPassTier(${t.lvl})" class="w-full py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] transition">Claim Reward</button>`
              : `<div class="text-[10px] text-slate-500 text-center py-1 font-mono">${segPct}%</div>`
          }
        </div>`;
      }).join('');
    }

    function claimPassTier(lvl) {
      ensureV3State();
      const t = GRIDIRON_PASS_TIERS.find(x => x.lvl === lvl);
      if (!t || state.claimedPassLvls.includes(lvl) || (state.passXp || 0) < t.xp) return;
      state.claimedPassLvls.push(lvl);
      t.grant();
      saveState();
      sfxStadiumHype();
      showToast(`Claimed Gridiron Pass Level ${lvl}: ${t.label}!`);
      renderGridironPass();
    }

    // --- Live Firestore Auction House ---
    async function refreshAuctionHouseUI() {
      const sel = document.getElementById('auctionListCardSelect');
      if (sel) {
        const dupes = [];
        Object.entries(state.collection || {}).forEach(([k, c]) => {
          if (c > 1) {
            const { playerId, variant } = parseCardKey(k);
            const p = PLAYERS.find(x => x.id === playerId);
            if (p) dupes.push({ key: k, label: `${p.name} (${getEffectiveOvr(p, variant)} • ${VARIANTS[variant]?.label || variant}) x${c - 1} dupe` });
          }
        });
        sel.innerHTML = dupes.length
          ? dupes.map(d => `<option value="${d.key}">${d.label}</option>`).join('')
          : '<option value="">No duplicates to list</option>';
      }

      const grid = document.getElementById('auctionListingsGrid');
      const fb = window.glFirebase;
      if (!grid || !fb) return;
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'auctions'), fb.orderBy('createdAt', 'desc'), fb.limit(12)));
        const items = [];
        snap.forEach(d => {
          const x = d.data();
          if (!x.sold) items.push({ id: d.id, ...x });
        });
        if (!items.length) {
          grid.innerHTML = '<div class="col-span-full text-slate-400 text-center py-4">No active auction listings yet — list a duplicate above!</div>';
          return;
        }
        grid.innerHTML = items.map(it => `
          <div class="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-3 flex flex-col justify-between gap-2">
            <div>
              <div class="font-bold text-white truncate">${it.cardName || 'Card'}</div>
              <div class="text-[10px] text-sky-300">${it.ovr || 80} OVR • ${it.variantLabel || 'Normal'} • Seller: ${it.sellerName || 'Player'}</div>
            </div>
            <button type="button" onclick="buyAuctionListing('${it.id}')" class="w-full py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">Buy (${Number(it.price || 500).toLocaleString()} 🪙)</button>
          </div>
        `).join('');
      } catch (err) {
        grid.innerHTML = `<div class="col-span-full text-slate-400 text-center py-3">Auction House syncing...</div>`;
      }
    }

    async function listCardOnAuctionHouse() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const key = document.getElementById('auctionListCardSelect')?.value;
      const price = Math.max(100, Math.min(50000, parseInt(document.getElementById('auctionPriceInput')?.value, 10) || 500));
      if (!key || (state.collection[key] || 0) <= 1) { showToast('Select a duplicate card to list!'); return; }
      const { playerId, variant } = parseCardKey(key);
      const p = PLAYERS.find(x => x.id === playerId);
      if (!p) return;

      state.collection[key]--;
      saveState();
      const id = `auc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'auctions'), id), {
          cardKey: key,
          cardName: p.name,
          ovr: getEffectiveOvr(p, variant),
          variantLabel: VARIANTS[variant]?.label || 'Normal',
          price,
          sellerId: getPlayerDeviceId(),
          sellerName: myName,
          sold: false,
          createdAt: Date.now()
        });
        showToast(`Listed ${p.name} for ${price.toLocaleString()} Coins!`);
        refreshAuctionHouseUI();
      } catch (err) {
        state.collection[key]++;
        saveState();
        showToast(`Auction error: ${err.message}`);
      }
    }

    async function buyAuctionListing(listingId) {
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'auctions'), listingId);
        const snap = await fb.getDoc(ref);
        if (!snap.exists() || snap.data().sold) { showToast('Already sold!'); refreshAuctionHouseUI(); return; }
        const data = snap.data();
        const cost = Number(data.price || 500);
        if (state.coins < cost) { showToast(`Need ${cost.toLocaleString()} Coins!`); return; }
        state.coins -= cost;
        if (data.cardKey) {
          state.collection[data.cardKey] = (state.collection[data.cardKey] || 0) + 1;
        }
        saveState();
        await fb.updateDoc(ref, { sold: true, buyerId: getPlayerDeviceId() });
        sfxStadiumHype();
        showToast(`Won ${data.cardName} in the Auction House!`);
        refreshAuctionHouseUI();
      } catch (err) {
        showToast(`Buy failed: ${err.message}`);
      }
    }

    const __origRenderGemShop300 = renderGemShop;
    renderGemShop = function() {
      __origRenderGemShop300();
      renderGridironPass();
      refreshAuctionHouseUI();
    };

    const __origRenderLineup300 = renderLineup;
    renderLineup = function() {
      __origRenderLineup300();
      renderSeasonAndStadiumUI();
    };

    // Apply custom stadium turf & theme colors in rbRender
    const __origRbRender300 = rbRender;
    rbRender = function() {
      ensureV3State();
      const turf = getActiveTurfObj();
      const theme = getActiveThemeObj();
      const cv = document.getElementById('rbCanvas');
      if (cv && rb) {
        // Temporarily override turf/endzone palette via canvas state
        rb.__v3TurfA = turf.turfA;
        rb.__v3TurfB = turf.turfB;
        rb.__v3EzA = theme.ezA;
        rb.__v3EzB = theme.ezB;
        rb.__v3CrowdTint = theme.crowdTint;
      }
      __origRbRender300();
      // Weather visual overlay (rain / snow)
      if (cv && rb && (rb.weather === 'rain' || rb.weather === 'snow')) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const rect = cv.getBoundingClientRect();
        const ctx = cv.getContext('2d');
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const t = rb.time || 0;
        if (rb.weather === 'rain') {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
          ctx.lineWidth = 1.4;
          for (let i = 0; i < 65; i++) {
            const rx = ((i * 53 + t * 260) % Math.max(200, rect.width));
            const ry = ((i * 37 + t * 480) % Math.max(120, rect.height));
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 5, ry + 13);
            ctx.stroke();
          }
        } else if (rb.weather === 'snow') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
          for (let i = 0; i < 55; i++) {
            const sx = ((i * 47 + Math.sin(t * 2 + i) * 18 + t * 35) % Math.max(200, rect.width));
            const sy = ((i * 29 + t * 85) % Math.max(120, rect.height));
            ctx.beginPath();
            ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    };

    ensureV3State();
    renderSeasonAndStadiumUI();


    /* =========================================================================
       35. v3.8.3: AUCTION DUPE PICKER MODAL + REAL TURN-BASED LIVE 1v1
           - Watch your opponent's live drive while on defense!
           - 30-second quarters & harder AI defense
           - Safe iPhone canvas sizing & touch handling
       ========================================================================= */
    function openAuctionDupesModal() {
      const modal = document.getElementById('auctionDupesModal');
      const listEl = document.getElementById('auctionDupesList');
      if (!modal || !listEl) return;

      const dupes = [];
      Object.entries(state.collection || {}).forEach(([k, c]) => {
        if (c > 1) {
          const { playerId, variant } = parseCardKey(k);
          const p = PLAYERS.find(x => x.id === playerId);
          if (p) {
            dupes.push({
              key: k,
              name: p.name,
              pos: p.pos,
              team: p.team,
              rarity: p.rarity,
              ovr: getEffectiveOvr(p, variant),
              variantLabel: VARIANTS[variant]?.label || 'Normal',
              dupeCount: c - 1
            });
          }
        }
      });
      dupes.sort((a, b) => b.ovr - a.ovr);

      if (!dupes.length) {
        listEl.innerHTML = '<div class="text-center py-8 text-slate-400">No duplicate cards to list yet! Open packs to pull duplicates.</div>';
      } else {
        listEl.innerHTML = dupes.map(d => {
          const safeKey = d.key.replace(/'/g, "\\'");
          return `
            <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80">
              <div class="min-w-0">
                <div class="font-bold text-white truncate">${d.name} <span class="text-emerald-300 text-[11px]">(x${d.dupeCount} dupe)</span></div>
                <div class="text-[10px] text-slate-400 uppercase">${d.pos} • ${d.team} • ${d.ovr} OVR • ${d.variantLabel} • ${d.rarity}</div>
              </div>
              <button type="button" onclick="confirmListAuctionDupe('${safeKey}')" class="px-3.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px] shrink-0 transition active:scale-95">
                List Dupe
              </button>
            </div>
          `;
        }).join('');
      }
      modal.classList.remove('hidden');
    }

    function closeAuctionDupesModal() {
      const m = document.getElementById('auctionDupesModal');
      if (m) m.classList.add('hidden');
    }

    async function confirmListAuctionDupe(key) {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      const price = Math.max(100, Math.min(50000, parseInt(document.getElementById('modalAuctionPriceInput')?.value, 10) || 500));
      if (!key || (state.collection[key] || 0) <= 1) {
        showToast('No duplicate left for that card!');
        openAuctionDupesModal();
        return;
      }
      const { playerId, variant } = parseCardKey(key);
      const p = PLAYERS.find(x => x.id === playerId);
      if (!p) return;

      state.collection[key]--;
      saveState();
      closeAuctionDupesModal();

      const id = `auc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'auctions'), id), {
          cardKey: key,
          cardName: p.name,
          ovr: getEffectiveOvr(p, variant),
          variantLabel: VARIANTS[variant]?.label || 'Normal',
          price,
          sellerId: getPlayerDeviceId(),
          sellerName: myName,
          sold: false,
          createdAt: Date.now()
        });
        showToast(`Listed ${p.name} for ${price.toLocaleString()} Coins!`);
        refreshAuctionHouseUI();
      } catch (err) {
        state.collection[key]++;
        saveState();
        showToast(`Auction error: ${err.message}`);
      }
    }

    listCardOnAuctionHouse = openAuctionDupesModal;

    // --- Real Turn-Based Live 1v1: Offense plays, Defense WATCHES live! ---
    let rbLivePushTimer = 0;

    function isLive1v1Defense() {
      return !!(rb && rb.isLive1v1 && rb.offenseRole && rb.offenseRole !== rb.mpRole);
    }

    async function pushLive1v1Frame(extra = {}) {
      const fb = window.glFirebase;
      if (!fb || !rb || !rb.isLive1v1 || !rb.roomCode) return;
      if (isLive1v1Defense()) return; // Only the player on offense pushes frames!
      const scoreField = rb.mpRole === 'host' ? 'hostScore' : 'guestScore';
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), rb.roomCode), {
          [scoreField]: rb.uScore,
          quarter: rb.qtr,
          clock: Math.max(0, Math.round(rb.clock)),
          los: rb.los,
          down: rb.down,
          firstDown: rb.firstDown,
          offenseRole: rb.offenseRole || rb.mpRole,
          livePhase: rb.phase,
          liveBallX: rb.ball ? rb.ball.x : rb.los,
          liveBallY: rb.ball ? rb.ball.y : RB_FIELD.worldH / 2,
          liveBallZ: rb.ball ? rb.ball.z : 0,
          liveCallout: rb.flashTimer > 0 ? rb.flashText : '',
          status: rb.phase === 'gameover' ? 'finished' : 'active',
          ...extra
        });
      } catch (_) {}
    }

    // Override rbStartOpponentDrive so in Live 1v1 possession switches to the OTHER player!
    const __origRbStartOpp302 = rbStartOpponentDrive;
    rbStartOpponentDrive = function() {
      if (rb && rb.isLive1v1) {
        const nextOffense = rb.offenseRole === 'host' ? 'guest' : 'host';
        rb.offenseRole = nextOffense;
        rb.los = RB_FIELD.ezLeft + 25;
        rb.down = 1;
        rb.firstDown = rb.los + 10;
        rb.phase = 'watching';
        rb.flashText = 'DEFENSE — WATCHING OPPONENT';
        rb.flashColor = '#fb7185';
        rb.flashTimer = 1.6;
        rbUpdateHUD();
        // Push turnover/possession swap to Firestore
        const fb = window.glFirebase;
        if (fb && rb.roomCode) {
          const scoreField = rb.mpRole === 'host' ? 'hostScore' : 'guestScore';
          fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), rb.roomCode), {
            [scoreField]: rb.uScore,
            offenseRole: nextOffense,
            los: RB_FIELD.ezLeft + 25,
            down: 1,
            firstDown: RB_FIELD.ezLeft + 35,
            livePhase: 'pre_snap',
            liveCallout: 'POSSESSION SWITCH!'
          }).catch(() => {});
        }
        return;
      }
      __origRbStartOpp302();
    };

    // Override rbUpdate so defense watches instead of taking input, and offense pushes live updates
    const __origRbUpdate302 = rbUpdate;
    rbUpdate = function(dt) {
      if (rb && rb.isLive1v1 && isLive1v1Defense()) {
        rb.time = (rb.time || 0) + dt;
        if (rb.flashTimer > 0) rb.flashTimer = Math.max(0, rb.flashTimer - dt);
        const focusX = rb.ball ? rb.ball.x : rb.los;
        const targetCam = Math.max(0, Math.min(RB_FIELD.worldW - 68, focusX - 21));
        rb.cameraX += (targetCam - rb.cameraX) * Math.min(1, dt * 6.5);
        rbUpdateHUD();
        return;
      }
      __origRbUpdate302(dt);
      if (rb && rb.isLive1v1 && !isLive1v1Defense()) {
        rbLivePushTimer += dt;
        if (rbLivePushTimer >= 0.35) {
          rbLivePushTimer = 0;
          pushLive1v1Frame();
        }
      }
    };

    // Show clean WATCHING DEFENSE banner in HUD
    const __origRbUpdateHUD302 = rbUpdateHUD;
    rbUpdateHUD = function() {
      __origRbUpdateHUD302();
      if (!rb || !rb.isLive1v1) return;
      const onDef = isLive1v1Defense();
      const hint = document.getElementById('rbHintBadge');
      const snapBtn = document.getElementById('rbSnapBtn');
      const runBtn = document.getElementById('rbRunBtn');
      const fgBtn = document.getElementById('rbFgBtn');
      const diveBtn = document.getElementById('rbDiveBtn');
      const jukeBtn = document.getElementById('rbJukeBtn');
      const qpBtns = document.getElementById('rbQuickPassBtns');
      if (onDef) {
        if (hint) hint.textContent = `🛡️ ON DEFENSE — Watching ${rb.opp.name}'s live drive!`;
        [snapBtn, runBtn, fgBtn, diveBtn, jukeBtn, qpBtns].forEach(el => { if (el) el.classList.add('hidden'); });
      }
    };

    // Override createFirebaseRoom to initialize offenseRole = 'host' and 30s clock
    createFirebaseRoom = async function() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is still connecting...'); return; }
      const code = genRoomCode();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      activeMpRoom = { code, role: 'host' };
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'rooms'), code), {
          hostName: myName,
          guestName: '',
          quarter: 1,
          clock: 30,
          status: 'waiting',
          offenseRole: 'host',
          hostScore: 0,
          guestScore: 0,
          los: RB_FIELD.ezLeft + 25,
          down: 1,
          firstDown: RB_FIELD.ezLeft + 35,
          livePhase: 'pre_snap',
          liveBallX: RB_FIELD.ezLeft + 20,
          liveBallY: RB_FIELD.worldH / 2,
          liveBallZ: 0,
          liveCallout: '',
          createdAt: Date.now()
        });
        subscribeMpRoom(code, 'host');
        showToast('Live 1v1 match ready!');
      } catch (err) {
        showToast(`Room error: ${err.message}`);
      }
    };

    // Sync opponent's live play position & possession switches into rb
    subscribeMpRoom = function(code, role) {
      const fb = window.glFirebase;
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      document.getElementById('live1v1RoomPanel').classList.remove('hidden');
      document.getElementById('mpActiveCode').textContent = 'LIVE';
      document.getElementById('mpRoleTag').textContent = role.toUpperCase();
      document.getElementById('mpStatusBadge').textContent = 'Match Live';

      mpUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'rooms'), code), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        document.getElementById('mpHostName').textContent = d.hostName || 'Host';
        document.getElementById('mpGuestName').textContent = d.guestName || 'Waiting...';
        document.getElementById('mpHostPts').textContent = d.hostScore || 0;
        document.getElementById('mpGuestPts').textContent = d.guestScore || 0;
        document.getElementById('mpQuarterLabel').textContent = d.status === 'finished' ? 'FINAL' : `Q${d.quarter || 1}/4 • ${rbFormatClock(d.clock ?? 30)}`;

        const promptEl = document.getElementById('mpTurnPrompt');
        const btn = document.getElementById('mpLaunchLiveBtn');
        if (d.status === 'waiting') {
          if (promptEl) promptEl.textContent = 'Waiting for opponent to accept...';
          if (btn) btn.classList.add('hidden');
        } else if (d.status === 'active') {
          const who = d.offenseRole === role ? 'YOUR TURN ON OFFENSE' : 'WATCHING DEFENSE';
          if (promptEl) promptEl.textContent = `Connected! ${who} (30-sec quarters)`;
          if (btn) btn.classList.remove('hidden');

          if (rb && rb.isLive1v1 && rb.roomCode === code) {
            rb.aScore = role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
            const wasDef = isLive1v1Defense();
            rb.offenseRole = d.offenseRole || 'host';
            const nowDef = isLive1v1Defense();

            // If we just got the ball back, set up our offensive snap!
            if (wasDef && !nowDef) {
              rb.los = RB_FIELD.ezLeft + 25;
              rb.down = 1;
              rb.firstDown = rb.los + 10;
              rbSetupPlay(true);
              rbShowCallout('YOUR BALL — OFFENSE!', '#34d399', 1.4);
              sfxCoin();
            } else if (nowDef) {
              // Mirror opponent's live ball & clock while we watch on defense
              rb.los = d.los ?? rb.los;
              rb.down = d.down ?? rb.down;
              rb.firstDown = d.firstDown ?? rb.firstDown;
              rb.clock = d.clock ?? rb.clock;
              rb.qtr = d.quarter ?? rb.qtr;
              if (rb.ball) {
                rb.ball.x = d.liveBallX ?? rb.los;
                rb.ball.y = d.liveBallY ?? RB_FIELD.worldH / 2;
                rb.ball.z = d.liveBallZ ?? 0;
              }
              if (d.liveCallout) {
                rbShowCallout(d.liveCallout, '#fb7185', 1.0);
              }
            }
          }
        } else if (d.status === 'finished') {
          if (promptEl) promptEl.textContent = `FINAL: ${d.hostName} ${d.hostScore} – ${d.guestScore} ${d.guestName}`;
          if (btn) btn.classList.add('hidden');
          if (rb && rb.isLive1v1 && rb.phase !== 'gameover') {
            rb.phase = 'gameover';
            rbUpdateHUD();
          }
        }
      });
    };

    // Update launchLive1v1RetroBowl to use 30-second quarters & offenseRole = 'host'
    launchLive1v1RetroBowl = function() {
      if (!activeMpRoom || !activeMpRoom.code) return;
      const ovr = getSquadOvr();
      if (!ovr) { showToast('Auto-fill your lineup first!'); return; }
      const oppName = activeMpRoom.role === 'host'
        ? (document.getElementById('mpGuestName')?.textContent || 'OPPONENT')
        : (document.getElementById('mpHostName')?.textContent || 'OPPONENT');

      const opp = { name: oppName, aiOvr: Math.max(82, ovr + 2), reward: 500, bonusPack: false };
      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rbLastTime = 0;

      rb = {
        opp,
        ovr,
        isPlayoff: false,
        isLive1v1: true,
        roomCode: activeMpRoom.code,
        mpRole: activeMpRoom.role,
        offenseRole: 'host',
        qtr: 1,
        isOT: false,
        clock: 30,
        uScore: 0,
        aScore: 0,
        los: RB_FIELD.ezLeft + 25,
        down: 1,
        firstDown: RB_FIELD.ezLeft + 35,
        phase: 'pre_snap',
        cameraX: 8,
        flashText: '',
        flashTimer: 0,
        playName: 'DEEP POST',
        particles: [],
        shake: 0,
        time: 0
      };

      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = oppName;
      document.getElementById('playByPlay').innerHTML = '';
      document.getElementById('matchResultBanner').classList.add('hidden');

      rbBindInputs();
      rbSetupPlay(true);
      rbLogPlay(`LIVE 1v1 vs ${oppName} — 30-Second Quarters! ${activeMpRoom.role === 'host' ? 'You start on Offense!' : 'Watching Defense first!'}`, true);
      rbRafId = requestAnimationFrame(rbLoop);

      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
      }, 40);
    };


    /* =========================================================================
       36. v3.8.3: "Chcknlrd presents" -> "Gridiron Legends" INTRO SPLASH
           WITH ANIMATED PIXELATED STADIUM BACKGROUND (EVERY RELOAD)
       ========================================================================= */
    let introAnimId = null;
    let introActive = true;

    function startIntroPixelStadium() {
      const cv = document.getElementById('introPixelCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');

      const stars = Array.from({ length: 95 }, (_, i) => ({
        x: ((i * 137.508) % 100) / 100,
        y: ((i * 31.7) % 34) / 100,
        r: 0.6 + (i % 3) * 0.5,
        phase: i * 0.85
      }));

      const crowdLights = Array.from({ length: 280 }, (_, i) => {
        const u = ((i * 41.3 + 7) % 100) / 100;
        const tier = i % 3;
        const arch = Math.sin(u * Math.PI) * 0.055;
        return {
          u,
          yBase: 0.43 + tier * 0.050 - arch + ((i * 13) % 10) * 0.0035,
          col: ['#e2e8f0','#fde047','#38bdf8','#f87171','#34d399','#c084fc'][i % 6],
          phase: i * 1.37
        };
      });

      const sparks = Array.from({ length: 56 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0009,
        vy: 0.0014 + Math.random() * 0.0032,
        r: 1.0 + Math.random() * 2.2,
        col: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#38bdf8' : '#ffffff'
      }));

      let t = 0;
      function drawAnamorphicLight(x, y, colCore, colHalo, intensity) {
        const g = ctx.createRadialGradient(x, y, 1, x, y, 120 * intensity);
        g.addColorStop(0, 'rgba(255,255,255,0.98)');
        g.addColorStop(0.15, colCore);
        g.addColorStop(0.45, colHalo);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 120 * intensity, 0, Math.PI * 2);
        ctx.fill();

        const fg = ctx.createLinearGradient(x - 180 * intensity, y, x + 180 * intensity, y);
        fg.addColorStop(0, 'rgba(255,255,255,0)');
        fg.addColorStop(0.5, 'rgba(255,255,255,0.78)');
        fg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(x - 180 * intensity, y - 1.4, 360 * intensity, 2.8);
      }

      function frame() {
        if (!introActive) return;
        t += 0.018;
        const rect = cv.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (rect.width > 10 && rect.height > 10) {
          const tw = Math.round(rect.width * dpr);
          const th = Math.round(rect.height * dpr);
          if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
        }
        const W = rect.width || window.innerWidth;
        const H = rect.height || window.innerHeight;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Gentle cinematic broadcast camera zoom-in
        const camZoom = 1 + Math.sin(Math.min(Math.PI / 2, t * 0.25)) * 0.045;
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-W / 2, -H / 2);

        // 1. Deep Atmospheric Midnight Sky + Horizon Dome Glow
        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
        sky.addColorStop(0, '#02040a');
        sky.addColorStop(0.45, '#07132c');
        sky.addColorStop(0.84, '#0f2752');
        sky.addColorStop(1, '#040914');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        const atm = ctx.createRadialGradient(W * 0.5, H * 0.54, 24, W * 0.5, H * 0.54, W * 0.64);
        atm.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
        atm.addColorStop(0.48, 'rgba(29, 78, 216, 0.12)');
        atm.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = atm;
        ctx.fillRect(0, 0, W, H);

        // Night Stars
        for (const s of stars) {
          ctx.globalAlpha = 0.25 + 0.68 * Math.abs(Math.sin(t * 1.15 + s.phase));
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Distant City Skyline Behind Open Arch
        ctx.fillStyle = 'rgba(5, 11, 24, 0.78)';
        const towers = [[0.34,0.16,0.025],[0.37,0.13,0.032],[0.41,0.18,0.024],[0.44,0.12,0.035],[0.54,0.13,0.034],[0.58,0.17,0.025],[0.62,0.14,0.032],[0.66,0.18,0.024]];
        for (const [bx, by, bw] of towers) {
          ctx.fillRect(bx * W, by * H, bw * W, H * 0.26);
        }

        // 2. Curved Cantilever Stadium Roof & Steel Truss
        const roofGrad = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.42);
        roofGrad.addColorStop(0, '#13203d');
        roofGrad.addColorStop(1, '#030712');
        ctx.fillStyle = roofGrad;
        ctx.beginPath();
        ctx.moveTo(-30, H * 0.34);
        ctx.quadraticCurveTo(W * 0.5, H * 0.10, W + 30, H * 0.34);
        ctx.lineTo(W + 30, H * 0.44);
        ctx.quadraticCurveTo(W * 0.5, H * 0.24, -30, H * 0.44);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.20)';
        ctx.lineWidth = 1.5;
        for (let i = 1; i <= 13; i++) {
          const u = i / 14;
          const x = u * W;
          const yTop = H * (0.34 - Math.sin(u * Math.PI) * 0.12);
          const yBot = H * (0.44 - Math.sin(u * Math.PI) * 0.10);
          ctx.beginPath();
          ctx.moveTo(x, yTop);
          ctx.lineTo(x + (0.5 - u) * 32, yBot);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-30, H * 0.34);
        ctx.quadraticCurveTo(W * 0.5, H * 0.10, W + 30, H * 0.34);
        ctx.stroke();

        // 3. Multi-Tier Bowl, Twin Glowing Jumbotrons & Club Suite Ribbon
        ctx.fillStyle = '#040915';
        ctx.beginPath();
        ctx.moveTo(-30, H * 0.43);
        ctx.quadraticCurveTo(W * 0.5, H * 0.29, W + 30, H * 0.43);
        ctx.lineTo(W + 30, H * 0.68);
        ctx.lineTo(-30, H * 0.68);
        ctx.closePath();
        ctx.fill();

        // Twin Animated Video Jumbotrons
        const jPulse = 0.55 + Math.sin(t * 2.2) * 0.15;
        for (const side of [-1, 1]) {
          const jx = side < 0 ? W * 0.06 : W * 0.80;
          const jy = H * 0.39;
          const jw = W * 0.14;
          const jh = H * 0.085;
          ctx.fillStyle = '#020617';
          ctx.strokeStyle = side < 0 ? `rgba(56,189,248,${jPulse})` : `rgba(250,204,21,${jPulse})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(jx, jy, jw, jh, 6);
          ctx.fill();
          ctx.stroke();
          const jg = ctx.createLinearGradient(jx, jy, jx + jw, jy + jh);
          jg.addColorStop(0, side < 0 ? 'rgba(56,189,248,0.35)' : 'rgba(245,158,11,0.35)');
          jg.addColorStop(1, 'rgba(30,27,75,0.65)');
          ctx.fillStyle = jg;
          ctx.fillRect(jx + 4, jy + 4, jw - 8, jh - 8);
        }

        // Glowing Amber LED Ribbon Board
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.62)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-30, H * 0.53);
        ctx.quadraticCurveTo(W * 0.5, H * 0.42, W + 30, H * 0.53);
        ctx.stroke();

        // Dense Crowd Bokeh + Live Camera Flash Pops
        for (const c of crowdLights) {
          const cx = c.u * W;
          const cy = c.yBase * H;
          ctx.globalAlpha = 0.30 + 0.16 * Math.sin(t * 2.6 + c.phase);
          ctx.fillStyle = c.col;
          ctx.beginPath();
          ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
          ctx.fill();
          const flash = Math.sin(t * 8.2 + c.phase * 5.7);
          if (flash > 0.962) {
            ctx.globalAlpha = (flash - 0.962) * 25;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        // 4. Sweeping Volumetric Floodlight Cones + Optical Anamorphic Flares
        const sway = Math.sin(t * 0.72) * W * 0.05;
        const lightPoints = [
          [W * 0.15, H * 0.30, 'rgba(186,230,253,0.52)', 'rgba(56,189,248,0.18)', 1.2],
          [W * 0.35, H * 0.22, 'rgba(254,240,138,0.46)', 'rgba(245,158,11,0.14)', 0.95],
          [W * 0.65, H * 0.22, 'rgba(186,230,253,0.46)', 'rgba(56,189,248,0.14)', 0.95],
          [W * 0.85, H * 0.30, 'rgba(254,240,138,0.52)', 'rgba(245,158,11,0.18)', 1.2]
        ];
        for (const [lx, ly, cCore, cHalo, sc] of lightPoints) {
          const cone = ctx.createLinearGradient(lx, ly, lx + sway, H * 0.86);
          cone.addColorStop(0, cHalo);
          cone.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(lx - 20, ly);
          ctx.lineTo(lx + 20, ly);
          ctx.lineTo(lx + W * 0.19 + sway, H * 0.88);
          ctx.lineTo(lx - W * 0.19 + sway, H * 0.88);
          ctx.closePath();
          ctx.fill();
          drawAnamorphicLight(lx, ly, cCore, cHalo, sc);
        }

        // 5. Lush 3D-Perspective Illuminated Stadium Turf
        const fTop = H * 0.64;
        const turfGrad = ctx.createLinearGradient(0, fTop, 0, H);
        turfGrad.addColorStop(0, '#043d2c');
        turfGrad.addColorStop(0.45, '#07704d');
        turfGrad.addColorStop(1, '#02261a');
        ctx.fillStyle = turfGrad;
        ctx.fillRect(0, fTop, W, H - fTop);

        for (let r = 0; r < 6; r++) {
          const y1 = fTop + Math.pow(r / 6, 1.38) * (H - fTop);
          const y2 = fTop + Math.pow((r + 1) / 6, 1.38) * (H - fTop);
          if (r % 2 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.04)';
            ctx.fillRect(0, y1, W, y2 - y1);
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.24)';
          ctx.lineWidth = 1.2 + r * 0.25;
          ctx.beginPath();
          ctx.moveTo(0, y1);
          ctx.lineTo(W, y1);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.6;
        for (let i = -2; i <= 12; i++) {
          const u = i / 10;
          const xTop = W * (0.14 + u * 0.72);
          const xBot = W * (-0.38 + u * 1.76);
          ctx.beginPath();
          ctx.moveTo(xTop, fTop);
          ctx.lineTo(xBot, H);
          ctx.stroke();
        }

        const mf = ctx.createRadialGradient(W * 0.5, H * 0.80, 10, W * 0.5, H * 0.80, W * 0.26);
        mf.addColorStop(0, 'rgba(253, 224, 71, 0.22)');
        mf.addColorStop(0.5, 'rgba(56, 189, 248, 0.10)');
        mf.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mf;
        ctx.fillRect(0, fTop, W, H - fTop);

        // 6. Rising Championship Gold & Cyan Sparks
        for (const e of sparks) {
          e.y -= e.vy;
          e.x += e.vx;
          if (e.y < -0.02) { e.y = 1.02; e.x = Math.random(); }
          ctx.globalAlpha = 0.62;
          ctx.fillStyle = e.col;
          ctx.beginPath();
          ctx.arc(e.x * W, e.y * H, e.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();

        introAnimId = requestAnimationFrame(frame);
      }
      introAnimId = requestAnimationFrame(frame);
    }

    function runIntroSequence() {
      const ov = document.getElementById('introOverlay');
      const p1 = document.getElementById('introPhase1');
      const p2 = document.getElementById('introPhase2');
      if (!ov || !p1 || !p2) return;
      introActive = true;
      ov.classList.remove('hidden', 'is-leaving');
      p1.classList.remove('hidden');
      p2.classList.add('hidden');
      startIntroPixelStadium();

      window.__introTimer = setTimeout(() => {
        if (!introActive) return;
        p1.classList.add('hidden');
        p2.classList.remove('hidden');
      }, 2400);
    }

    function dismissIntroOverlay() {
      const ov = document.getElementById('introOverlay');
      if (!ov) return;
      clearTimeout(window.__introTimer);
      introActive = false;
      if (introAnimId) { cancelAnimationFrame(introAnimId); introAnimId = null; }
      try { sfxStadiumHype(); } catch (_) {}
      ov.classList.add('is-leaving');
      setTimeout(() => ov.classList.add('hidden'), 460);
    }

    // Launch intro on EVERY page reload
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runIntroSequence);
    } else {
      setTimeout(runIntroSequence, 40);
    }


    /* =========================================================================
       36. v3.8.3: WEATHER FX/PHYSICS, VARIANT AURAS, HOT STREAK, DEFENSE CALLS,
           PAT/2PT, PACK TEASERS, SPIN WHEEL, DRAFT ARENA, TEAM SETS,
           PROMO CODES, EXTRA SFX & REPLAY CHAT CARD
       ========================================================================= */

    // --- A. Extra SFX (G.O.A.T. bass drop & TD horn) ---
    const __origSfxReveal310 = sfxCardReveal;
    sfxCardReveal = function(rarity) {
      if (rarity === 'goat') {
        playTone(65.41, 0.65, 'sawtooth', 0.2, 0);
        playTone(98.0, 0.55, 'triangle', 0.16, 0.05);
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playTone(f, 0.45, 'triangle', 0.14, 0.12 + i * 0.05));
        return;
      }
      __origSfxReveal310(rarity);
    };

    function sfxTouchdownHorn() {
      if (!soundEnabled) return;
      initAudio();
      if (!audioCtx) return;
      playTone(174.61, 0.55, 'sawtooth', 0.12, 0);
      playTone(261.63, 0.55, 'sawtooth', 0.1, 0.02);
      playTone(349.23, 0.55, 'triangle', 0.12, 0.04);
    }

    // --- B. Promo Code Redeemer (Settings •••) ---
    const PROMO_CODES = {
      CHCKNLRD: { label: '+500 Coins & +2 Gems', grant: () => { state.coins += 500; state.gems = (state.gems || 0) + 2; } },
      GRIDIRON31: { label: '+300 Coins & 1 Free Pack', grant: () => { state.coins += 300; state.freePacks = (state.freePacks || 0) + 1; } },
      GOATVAULT: { label: '+3 Gems & 1 Lucky Charm', grant: () => { state.gems = (state.gems || 0) + 3; state.luckyCharms = (state.luckyCharms || 0) + 1; } }
    };

    function redeemPromoCode() {
      const inp = document.getElementById('promoCodeInput');
      if (!inp) return;
      const code = inp.value.trim().toUpperCase();
      if (!code) { showToast('Type a promo code first.'); return; }
      if (!Array.isArray(state.usedPromoCodes)) state.usedPromoCodes = [];
      if (state.usedPromoCodes.includes(code)) { showToast('You already redeemed that code.'); return; }
      const def = PROMO_CODES[code];
      if (!def) { showToast('Invalid promo code.'); return; }
      state.usedPromoCodes.push(code);
      def.grant();
      saveState();
      sfxStadiumHype();
      inp.value = '';
      showToast(`Redeemed ${code}! ${def.label}`);
    }

    // --- C. Daily Free Spin Wheel ---
    const SPIN_PRIZES = [
      { label: '+150 🪙', grant: () => { state.coins += 150; } },
      { label: '+2 💎', grant: () => { state.gems = (state.gems || 0) + 2; } },
      { label: '+1 Free Pack', grant: () => { state.freePacks = (state.freePacks || 0) + 1; } },
      { label: '+400 🪙', grant: () => { state.coins += 400; } },
      { label: '+1 Lucky Charm', grant: () => { state.luckyCharms = (state.luckyCharms || 0) + 1; } },
      { label: '+1 Event Pack', grant: () => { launchPackModal(buildEventPackObj(currentEvent)); } }
    ];

    function openSpinWheelModal() {
      const today = getTodayISO();
      const ready = state.lastSpinDate !== today;
      const btn = document.getElementById('spinGoBtn');
      const txt = document.getElementById('spinResultText');
      if (btn) btn.disabled = !ready;
      if (txt) txt.textContent = ready ? 'Tap Spin to test your luck!' : 'Already spun today — come back tomorrow!';
      document.getElementById('spinModal').classList.remove('hidden');
    }

    function runDailySpin() {
      const today = getTodayISO();
      if (state.lastSpinDate === today) { showToast('Come back tomorrow for your next free spin!'); return; }
      const idx = Math.floor(Math.random() * SPIN_PRIZES.length);
      const wheel = document.getElementById('spinWheelVisual');
      const btn = document.getElementById('spinGoBtn');
      if (btn) btn.disabled = true;
      if (wheel) wheel.style.transform = `rotate(${1440 + idx * 60 + 30}deg)`;
      state.lastSpinDate = today;
      saveState();
      setTimeout(() => {
        const prize = SPIN_PRIZES[idx];
        document.getElementById('spinResultText').textContent = `You won ${prize.label}!`;
        if (prize.label.includes('Event Pack')) document.getElementById('spinModal').classList.add('hidden');
        prize.grant();
        saveState();
        sfxStadiumHype();
        const sTxt = document.getElementById('spinStatusText');
        if (sTxt) sTxt.textContent = 'Used today • resets tomorrow!';
      }, 2850);
    }

    // --- D. Team Sets Completion Bonus ---
    function renderTeamSets() {
      const grid = document.getElementById('teamSetsGrid');
      if (!grid) return;
      if (!Array.isArray(state.claimedTeamSets)) state.claimedTeamSets = [];
      const teams = Array.from(new Set(PLAYERS.map(p => p.team))).sort();
      grid.innerHTML = teams.slice(0, 18).map(tm => {
        const all = PLAYERS.filter(p => p.team === tm);
        const sample = all[0] || { c1: '#38bdf8', c2: '#fde047' };
        const owned = all.filter(p => getPlayerTotalOwned(p.id) > 0).length;
        const pct = all.length ? Math.round((owned / all.length) * 100) : 0;
        const done = owned >= all.length && all.length > 0;
        const claimed = state.claimedTeamSets.includes(tm);
        return `
          <div class="ui-tile-refined rounded-xl p-2.5 text-left space-y-1.5" style="border-left: 3.5px solid ${sample.c1};">
            <div class="flex items-center justify-between gap-1">
              <span class="font-extrabold text-white text-xs truncate">${tm}</span>
              <span class="text-[10px] font-mono ${done ? 'text-emerald-300' : 'text-slate-400'}">${owned}/${all.length}</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div class="h-full rounded-full transition-all" style="width:${pct}%; background: linear-gradient(90deg, ${sample.c1}, ${sample.c2});"></div>
            </div>
            ${claimed
              ? '<div class="text-[9px] font-extrabold text-emerald-300 text-center">CLAIMED</div>'
              : done
                ? `<button type="button" onclick="claimTeamSet('${tm}')" class="w-full py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[9px]">CLAIM</button>`
                : ''
            }
          </div>
        `;
      }).join('');
    }

    function claimTeamSet(team) {
      if (!Array.isArray(state.claimedTeamSets)) state.claimedTeamSets = [];
      if (state.claimedTeamSets.includes(team)) return;
      state.claimedTeamSets.push(team);
      state.coins += 250;
      state.gems = (state.gems || 0) + 2;
      saveState();
      sfxStadiumHype();
      showToast(`🏈 ${team} Set complete! +250 Coins & +2 Gems!`);
      renderTeamSets();
    }

    const __origRenderBinder310 = renderBinder;
    renderBinder = function() {
      __origRenderBinder310();
      renderTeamSets();
    };

    // --- E. Draft / Arena Mode (5 temp picks, win 3 for +8 Gems) ---
    let draftState = { picks: [], step: 0, wins: 0, active: false };
    function openDraftArenaModal() {
      if (draftState.active && draftState.picks.length === 5) {
        renderDraftReadyUI();
        document.getElementById('draftModal').classList.remove('hidden');
        return;
      }
      if (state.coins < 250) { showToast('Need 250 Coins to enter a 5-Pick Draft Run!'); return; }
      state.coins -= 250;
      saveState();
      draftState = { picks: [], step: 0, wins: 0, active: true };
      renderDraftStepUI();
      document.getElementById('draftModal').classList.remove('hidden');
    }

    function renderDraftStepUI() {
      const slot = SLOTS[draftState.step];
      const body = document.getElementById('draftBody');
      const pool = PLAYERS.filter(p => p.pos === slot).sort(() => Math.random() - 0.5).slice(0, 3);
      document.getElementById('draftTitle').textContent = `PICK ${draftState.step + 1}/5 • CHOOSE ${slot}`;
      body.innerHTML = `
        <div class="flex items-center gap-1.5 mb-2">
          ${SLOTS.map((s, idx) => `<div class="flex-1 py-1 rounded-lg text-center text-[10px] font-extrabold border ${idx < draftState.step ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : idx === draftState.step ? 'bg-sky-500/25 border-sky-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'}">${s}</div>`).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">${pool.map(p => {
          const rCol = getRarityAccent(p.rarity);
          const topStats = (p.stats || []).slice(0, 2).map(([k, v]) => `
            <div class="flex items-center justify-between text-[10px] bg-slate-950/75 rounded-md px-2 py-1 border border-slate-800">
              <span class="text-slate-400 font-bold">${k}</span>
              <span class="text-white font-extrabold font-mono">${v}</span>
            </div>
          `).join('');
          return `
            <div onclick="selectDraftPick('${p.id}')" role="button" class="ui-tile-refined rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-1 transition flex flex-col justify-between" style="border: 1.5px solid ${rCol};">
              <div class="p-3 flex items-center justify-between" style="background: linear-gradient(135deg, ${p.c1}cc, #090d18 85%);">
                <div>
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-black/60 text-white">${p.pos} • #${p.num}</span>
                  <div class="text-[10px] font-bold text-slate-200 mt-1">${p.team} • ${p.rarity.toUpperCase()}</div>
                </div>
                <div class="w-11 h-11 rounded-xl bg-slate-950/90 border flex items-center justify-center font-display text-3xl leading-none" style="border-color:${rCol}; color:${rCol};">${p.ovr}</div>
              </div>
              <div class="p-3 space-y-2.5 bg-slate-900/90">
                <div class="font-display text-2xl text-white leading-none truncate">${p.name}</div>
                <div class="grid grid-cols-2 gap-1.5">${topStats}</div>
                <div class="w-full py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 font-extrabold text-[11px] text-center">DRAFT ${p.pos}</div>
              </div>
            </div>
          `;
        }).join('')}</div>`;
    }

    function selectDraftPick(pid) {
      const p = PLAYERS.find(x => x.id === pid);
      if (!p) return;
      draftState.picks.push(p);
      draftState.step++;
      playTone(560, 0.1, 'triangle', 0.1);
      if (draftState.step >= 5) renderDraftReadyUI();
      else renderDraftStepUI();
    }

    function renderDraftReadyUI() {
      const avg = Math.round(draftState.picks.reduce((s, p) => s + p.ovr, 0) / draftState.picks.length);
      document.getElementById('draftTitle').textContent = `ARENA RUN (${draftState.wins}/3 WINS • ${avg} OVR)`;
      document.getElementById('draftBody').innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center text-xs">${draftState.picks.map(p => {
          const rCol = getRarityAccent(p.rarity);
          return `
            <div class="ui-tile-refined rounded-xl p-2.5 space-y-1" style="border-top: 2.5px solid ${p.c1 || rCol};">
              <div class="flex items-center justify-between text-[10px]">
                <span class="font-extrabold text-amber-300">${p.pos}</span>
                <span class="font-mono font-bold" style="color:${rCol};">${p.ovr}</span>
              </div>
              <div class="font-bold text-white truncate">${p.name}</div>
              <div class="text-[9.5px] text-slate-400">${p.team} • #${p.num}</div>
            </div>
          `;
        }).join('')}</div>
        <div class="flex items-center gap-2 pt-1">
          ${[0, 1, 2].map(i => `<div class="flex-1 h-2 rounded-full ${i < draftState.wins ? 'bg-emerald-400' : 'bg-slate-800'}"></div>`).join('')}
        </div>
        <button type="button" onclick="playDraftArenaGame(${avg})" class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 text-slate-950 font-extrabold text-sm">
          🏈 Play Arena Match ${draftState.wins + 1}/3
        </button>
      `;
    }

    function playDraftArenaGame(draftOvr) {
      const oppOvr = 80 + draftState.wins * 4;
      const winChance = Math.max(0.25, Math.min(0.85, 0.55 + (draftOvr - oppOvr) * 0.03));
      if (Math.random() < winChance) {
        draftState.wins++;
        sfxStadiumHype();
        if (draftState.wins >= 3) {
          state.gems = (state.gems || 0) + 8;
          state.coins += 500;
          draftState.active = false;
          saveState();
          document.getElementById('draftModal').classList.add('hidden');
          showToast('🏆 3-0 ARENA CHAMPION! +8 Gems & +500 Coins!');
          return;
        }
        showToast(`Arena Win ${draftState.wins}/3! Keep going!`);
        renderDraftReadyUI();
      } else {
        draftState.active = false;
        state.coins += draftState.wins * 120;
        saveState();
        document.getElementById('draftModal').classList.add('hidden');
        showToast(`Arena run ended at ${draftState.wins} win(s). +${draftState.wins * 120} Coins consolation!`);
      }
    }

    // --- F. Pack Walkout Glow Teaser (G.O.A.T. / Legend / Event) ---
    const __origRipOpenPack310 = ripOpenPack;
    ripOpenPack = function() {
      const vis = document.getElementById('ripPackVisual');
      if (vis && activePack) {
        vis.classList.remove('tease-goat', 'tease-event', 'tease-legend');
        const pkId = activePack.id || '';
        if (pkId.includes('event_')) vis.classList.add('tease-event');
        else if (pkId.includes('goat') || Math.random() < (activePack.odds?.goat || 0) * 5) vis.classList.add('tease-goat');
        else if (activePack.guaranteedMin === 'legend') vis.classList.add('tease-legend');
      }
      __origRipOpenPack310();
    };

    // --- G. Better Rain & Snow + Weather Physics + Variant Auras + On-Fire Hot Streak ---
    let lastCatchRecId = null;
    let catchStreak = 0;

    const __origRbRender310 = rbRender;
    rbRender = function() {
      __origRbRender310();
      const cv = document.getElementById('rbCanvas');
      if (!cv || !rb) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = cv.getBoundingClientRect();
      const ctx = cv.getContext('2d');
      const t = rb.time || 0;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Subtle variant aura glow behind ball carrier & On-Fire streak
      if (rb.carrier) {
        const slotKey = rb.carrier.role === 'QB' ? 'QB' : rb.carrier.id?.toUpperCase();
        const entry = slotKey ? getLineupEntry(slotKey) : null;
        const isFire = catchStreak >= 2 && rb.carrier.id === lastCatchRecId;
        if ((entry && entry.variant !== 'normal') || isFire) {
          const scaleX = rect.width / 68;
          const scaleY = rect.height / RB_FIELD.worldH;
          const cx = (rb.carrier.x - rb.cameraX) * scaleX;
          const cy = rb.carrier.y * scaleY;
          const col = isFire ? 'rgba(249,115,22,0.55)' : entry.variant === 'ice' ? 'rgba(125,211,252,0.5)' : entry.variant === 'galaxy' ? 'rgba(192,132,252,0.55)' : 'rgba(253,224,71,0.45)';
          const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
          g.addColorStop(0, col);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, 28, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Upgraded atmospheric Rain (two parallax layers + turf splash ripples)
      if (rb.weather === 'rain') {
        ctx.fillStyle = 'rgba(10, 20, 40, 0.22)';
        ctx.fillRect(0, 0, rect.width, rect.height);
        for (let layer = 0; layer < 2; layer++) {
          ctx.strokeStyle = layer === 0 ? 'rgba(186,230,253,0.28)' : 'rgba(224,242,254,0.52)';
          ctx.lineWidth = layer === 0 ? 1.0 : 1.7;
          const count = layer === 0 ? 70 : 45;
          const spdY = layer === 0 ? 520 : 760;
          const len = layer === 0 ? 14 : 22;
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const rx = ((i * (layer === 0 ? 41 : 67) + t * (layer === 0 ? 160 : 240)) % (rect.width + 60)) - 30;
            const ry = ((i * (layer === 0 ? 53 : 89) + t * spdY) % (rect.height + 40)) - 20;
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - (layer === 0 ? 4 : 7), ry + len);
          }
          ctx.stroke();
        }
        // Turf splash ripples
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
          const ph = (t * 2.2 + i * 0.41) % 1;
          const sx = ((i * 97.3) % rect.width);
          const sy = rect.height * (0.18 + ((i * 0.19) % 0.68));
          ctx.globalAlpha = (1 - ph) * 0.5;
          ctx.beginPath();
          ctx.ellipse(sx, sy, 2 + ph * 9, 1 + ph * 3.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Upgraded layered Snow (soft frost haze + glowing varied-size drifting flakes)
      if (rb.weather === 'snow') {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.12)';
        ctx.fillRect(0, 0, rect.width, rect.height);
        for (let i = 0; i < 85; i++) {
          const big = i % 5 === 0;
          const spd = big ? 68 : (i % 2 === 0 ? 42 : 28);
          const drift = Math.sin(t * (big ? 1.8 : 1.2) + i) * (big ? 24 : 14);
          const sx = ((i * 73.1 + drift + t * 22) % (rect.width + 40) + (rect.width + 40)) % (rect.width + 40) - 20;
          const sy = ((i * 47.7 + t * spd) % (rect.height + 30)) - 15;
          const r = big ? 3.2 : (i % 3 === 0 ? 2.1 : 1.4);
          ctx.globalAlpha = big ? 0.92 : 0.62;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    };

    // Weather Physics: High Wind slightly curves long passes; Rain extends dive lunge
    const __origRbThrowPass310 = rbThrowPass;
    rbThrowPass = function() {
      if (rb && rb.weather === 'wind') {
        rb.aimVec.dy += (Math.random() - 0.5) * 1.1;
      }
      __origRbThrowPass310();
    };
    const __origRbDive310 = rbActionDive;
    rbActionDive = function() {
      __origRbDive310();
      if (rb && rb.weather === 'rain' && rb.carrier) rb.carrier.diveTimer = 0.44;
    };

    // --- H. PAT (+1) vs 2-Point (+2) & Playable Defense Choice ---
    function openDefCallModal(title, sub, buttons) {
      document.getElementById('defCallTitle').textContent = title;
      document.getElementById('defCallSub').textContent = sub;
      const wrap = document.getElementById('defCallButtons');
      wrap.innerHTML = buttons.map((b, idx) =>
        `<button type="button" onclick="window.__defChoiceCb(${idx})" class="py-2.5 px-2 rounded-xl ${b.cls} font-extrabold text-xs">${b.label}</button>`
      ).join('');
      window.__defChoiceCb = (i) => {
        const modal = document.getElementById('defCallModal');
        if (modal) modal.classList.add('hidden');
        const btn = buttons[i];
        if (btn && typeof btn.onClick === 'function') btn.onClick();
      };
      document.getElementById('defCallModal').classList.remove('hidden');
    }

    const __origRbStartOpp310 = rbStartOpponentDrive;
    rbStartOpponentDrive = function() {
      if (!rb) return;
      if (rb.phase === 'def_call') return;
      rb.phase = 'def_call';
      rbUpdateHUD();
      openDefCallModal(
        'CALL YOUR DEFENSE',
        `${rb.opp.name} is lining up. Pick your defensive call:`,
        [
          { label: '⚡ Blitz', cls: 'bg-rose-500 hover:bg-rose-400 text-white', onClick: () => { rb.lastDefCall = 'blitz'; __origRbStartOpp310(); } },
          { label: '🔒 Man Cover', cls: 'bg-sky-500 hover:bg-sky-400 text-slate-950', onClick: () => { rb.lastDefCall = 'man'; __origRbStartOpp310(); } },
          { label: '🛡️ Zone', cls: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950', onClick: () => { rb.lastDefCall = 'zone'; __origRbStartOpp310(); } }
        ]
      );
    };

    const __origRbEndPlay310 = rbEndPlay;
    rbEndPlay = function(reason, gainedYds, turnover = false, scored = false) {
      if (rb && reason.includes('CATCH')) {
        const recId = rb.carrier?.id || null;
        if (recId && recId === lastCatchRecId) catchStreak++;
        else { lastCatchRecId = recId; catchStreak = 1; }
        if (catchStreak === 2) rbShowCallout('ON FIRE! 🔥', '#fb923c', 1.1);
      }
      if (scored && rb) {
        if (rb.phase === 'pat' || rb.phase === 'def_call' || rb.phase === 'sim_opp' || rb.phase === 'gameover' || rb.phase === 'between') return;
        rb.phase = 'pat';
        if (rb.carrier && rb.carrier.x >= RB_FIELD.ezRight) rb.carrier.x = RB_FIELD.ezRight - 0.1;
        rb.phase = 'pat';
        if (rb.carrier) {
          rb.carrier.diving = false;
          rb.carrier.diveTimer = 0;
        }
        rbUpdateHUD();
        sfxTouchdownHorn();
        rb.uScore += 6;
        rbUpdateHUD();
        rbLogPlay(`Q${rb.qtr} • TOUCHDOWN! ${reason} (+6)`, true);
        rbShake(1.1);
        rbSpawnBurst(0.75, 0.5, ['#34d399', '#fde047', '#38bdf8', '#ffffff'], 78);
        openDefCallModal(
          'TOUCHDOWN! +6',
          'Go for the safe Extra Point (+1) or try a 2-Point Conversion (+2)?',
          [
            { label: '🥅 Kick XP (+1)', cls: 'bg-amber-400 hover:bg-amber-300 text-slate-950', onClick: () => {
              if (!rb) return;
              const good = Math.random() < 0.94;
              if (good) { rb.uScore += 1; rbLogPlay('Extra Point is GOOD (+1)!', true); }
              else rbLogPlay('Extra Point missed!', false);
              rbUpdateHUD();
              rbStartOpponentDrive();
            }},
            { label: '🔥 Go for 2 (+2)', cls: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950', onClick: () => {
              if (!rb) return;
              const good = Math.random() < 0.58;
              if (good) { rb.uScore += 2; rbLogPlay('2-Point Conversion GOOD (+2)!', true); }
              else rbLogPlay('2-Point Conversion stopped.', false);
              rbUpdateHUD();
              rbStartOpponentDrive();
            }}
          ]
        );
        return;
      }
      __origRbEndPlay310(reason, gainedYds, turnover, scored);
    };

    // --- I. Post Formatted Replay Card to Chat after a Match ---
    const __origRbFinish310 = rbFinishMatch;
    rbFinishMatch = function() {
      __origRbFinish310();
      if (!rb) return;
      const banner = document.getElementById('matchResultBanner');
      if (!banner) return;
      const u = rb.uScore, a = rb.aScore, opp = rb.opp.name;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mt-3 block mx-auto px-4 py-1.5 rounded-xl bg-fuchsia-500/25 border border-fuchsia-400/70 text-fuchsia-100 text-xs font-extrabold';
      btn.textContent = '📣 Post Game Card to Chat';
      btn.onclick = () => {
        postMessageToChat(`GAME FINAL: ${state.squadName || 'GRIDIRON XI'} ${u} – ${a} ${opp} (${u > a ? 'WIN' : 'LOSS'})!`);
        switchTab('chat');
      };
      banner.appendChild(btn);
    };


    /* =========================================================================
       37. v3.8.3: CLEAN ODDS & PITY, CARD LOCK, FLEX SHARE, PROMO DROPS,
           LOW-COIN SAFETY NET & BEAT-THE-DEV RIVAL
       ========================================================================= */

    // Extra promo codes
    if (typeof PROMO_CODES === 'object') {
      PROMO_CODES.FROST26 = {
        label: '+350 Coins & +2 Gems (Frost Drop)',
        grant: () => { state.coins += 350; state.gems = (state.gems || 0) + 2; }
      };
      PROMO_CODES.TURFBOOST = {
        label: '+400 Coins & 1 Free Pack (Turf Drop)',
        grant: () => { state.coins += 400; state.freePacks = (state.freePacks || 0) + 1; }
      };
    }

    // Clean Pack Odds & Dry-Streak Pity Modal (no clutter on pack cards!)
    function openPackOddsModal() {
      const dry = state.dryStreak || 0;
      const body = document.getElementById('packOddsBody');
      if (!body) return;
      const tiers = [
        ['common', '#cd7f32', 'Common'],
        ['rare',   '#cbd5e1', 'Rare'],
        ['epic',   '#f5b942', 'Epic'],
        ['legend', '#38bdf8', 'Legend'],
        ['goat',   '#ef4444', 'G.O.A.T.']
      ];
      const legendHTML = `<div class="flex flex-wrap items-center justify-center gap-2.5 text-[10px] font-bold text-slate-300 pb-1">
        ${tiers.map(([, c, lbl]) => `<span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm" style="background:${c};"></span>${lbl}</span>`).join('')}
      </div>`;
      const rows = PACKS.map(pk => {
        const segs = tiers.map(([k, c]) => {
          const pct = (pk.odds[k] || 0) * 100;
          return pct > 0 ? `<div title="${k.toUpperCase()}: ${pct.toFixed(1)}%" style="width:${pct}%; background:${c};" class="h-full"></div>` : '';
        }).join('');
        return `
          <div class="ui-tile-refined rounded-xl p-3 space-y-2" style="border-left: 3px solid ${pk.border};">
            <div class="flex items-center justify-between font-bold text-white">
              <span>${pk.name}</span>
              <span class="text-amber-300 font-mono">🪙 ${pk.price.toLocaleString()}</span>
            </div>
            <div class="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-950 border border-slate-800">${segs}</div>
            <div class="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-300">
              <span>G.O.A.T. <strong class="text-rose-300">${((pk.odds.goat || 0) * 100).toFixed(1)}%</strong> • Legend <strong class="text-sky-300">${((pk.odds.legend || 0) * 100).toFixed(1)}%</strong> • Epic <strong class="text-amber-300">${((pk.odds.epic || 0) * 100).toFixed(1)}%</strong></span>
              <span class="text-emerald-300 font-bold">Min: ${(pk.guaranteedMin || 'common').toUpperCase()}+</span>
            </div>
          </div>
        `;
      }).join('');
      body.innerHTML = `
        <div class="rounded-xl bg-fuchsia-950/40 border border-fuchsia-400/45 p-3">
          <div class="flex items-center justify-between font-bold text-fuchsia-200">
            <span>Dry-Streak Pity Counter</span>
            <span class="font-mono">${dry} / 8</span>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-950 mt-1.5 overflow-hidden">
            <div class="h-full bg-gradient-to-r from-fuchsia-400 to-amber-300 transition-all" style="width:${Math.min(100, Math.round((dry / 8) * 100))}%"></div>
          </div>
          <div class="text-[11px] text-slate-300 mt-1.5">At 8 packs without a Legend or G.O.A.T., you earn a guaranteed bonus Legend!</div>
        </div>
        ${legendHTML}
        ${rows}
      `;
      document.getElementById('packOddsModal').classList.remove('hidden');
    }

    // Track dry-streak pity on every pack rip
    const __origRipDone311 = ripOpenPack;
    ripOpenPack = function() {
      __origRipDone311();
      setTimeout(() => {
        if (!Array.isArray(currentPulledCards) || !currentPulledCards.length) return;
        const hitBig = currentPulledCards.some(c => c.rarity === 'goat' || c.rarity === 'legend');
        if (hitBig) {
          state.dryStreak = 0;
        } else {
          state.dryStreak = (state.dryStreak || 0) + 1;
          if (state.dryStreak >= 8) {
            const pool = PLAYERS.filter(p => p.rarity === 'legend');
            const bonusP = pool[Math.floor(Math.random() * pool.length)];
            if (bonusP) {
              const bKey = getCardKey(bonusP.id, 'normal');
              state.collection[bKey] = (state.collection[bKey] || 0) + 1;
              state.dryStreak = 0;
              showToast(`🍀 Pity triggered! Bonus Legend ${bonusP.name} added to your Binder!`);
            }
          }
        }
        saveState();
      }, 1300);
    };

    // Card Lock protection (prevents Quick-Sell Dupes from selling locked cards)
    function toggleLockInspectedCard() {
      if (!inspectedPlayerId) return;
      if (!Array.isArray(state.lockedCards)) state.lockedCards = [];
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const idx = state.lockedCards.indexOf(key);
      if (idx !== -1) {
        state.lockedCards.splice(idx, 1);
        showToast('Card unlocked.');
      } else {
        state.lockedCards.push(key);
        showToast('🔒 Card locked — protected from Quick-Sell!');
      }
      saveState();
      refreshLockBtnUI();
    }

    function refreshLockBtnUI() {
      const btn = document.getElementById('inspectLockBtn');
      if (!btn || !inspectedPlayerId) return;
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const locked = Array.isArray(state.lockedCards) && state.lockedCards.includes(key);
      btn.textContent = locked ? '🔒 Locked' : '🔓 Lock Card';
      btn.className = locked
        ? 'py-2 px-3 rounded-xl bg-amber-400/20 border border-amber-300/70 text-amber-200 font-extrabold text-xs transition'
        : 'py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/70 text-slate-200 font-bold text-xs transition';
    }

    const __origOpenInspect311 = openInspectModal;
    openInspectModal = function(id, variant = 'normal') {
      __origOpenInspect311(id, variant);
      refreshLockBtnUI();
    };

    quickSellAllDuplicates = function() {
      const lockedSet = new Set(Array.isArray(state.lockedCards) ? state.lockedCards : []);
      let earned = 0, sold = 0;
      for (const [k, c] of Object.entries(state.collection)) {
        if (lockedSet.has(k)) continue;
        if (c > 1) {
          const { playerId, variant } = parseCardKey(k);
          const p = PLAYERS.find(x => x.id === playerId);
          const val = getSellValue(p ? p.rarity : 'common', variant);
          earned += (c - 1) * val;
          sold += (c - 1);
          state.collection[k] = 1;
        }
      }
      if (!sold) { showToast('No unlocked duplicates to sell right now.'); return; }
      state.coins += earned;
      saveState();
      sfxCoin();
      renderBinder();
      showToast(`Sold ${sold} unlocked dupe(s) for +${earned.toLocaleString()} Coins!`);
    };

    // Flex Card summary share
    function shareFlexCardSummary() {
      if (!inspectedPlayerId) return;
      const rawP = PLAYERS.find(x => x.id === inspectedPlayerId);
      if (!rawP) return;
      const p = getDisplayPlayer(rawP, inspectedVariant);
      const ovr = getEffectiveOvr(rawP, inspectedVariant);
      const msg = `🏈 FLEX CARD: ${p.name} (${ovr} OVR • ${p.pos} • ${p.rarity.toUpperCase()} • ${VARIANTS[inspectedVariant]?.label || 'Normal'}) in Gridiron Legends! ${window.location.href}`;
      copyTextToClipboard(msg, 'Flex Card copied! Paste it in chat or Discord.');
    }

    // One-time Low-Coin Rescue
    const __origShowToast311 = showToast;
    showToast = function(msg) {
      if (typeof msg === 'string' && msg.includes('Not enough Coins') && (state.coins || 0) < 100 && !state.usedCoinRelief) {
        state.usedCoinRelief = true;
        state.coins += 200;
        saveState();
        sfxCoin();
        __origShowToast311('🪙 Low-Coin Rescue! +200 Coins granted so you can keep playing.');
        return;
      }
      __origShowToast311(msg);
    };

    // Beat the Dev Featured Rival (CHCKNLRD XI)
    function startBeatTheDevMatch() {
      beginMatch({ name: 'CHCKNLRD XI', aiOvr: 92, reward: 800, bonusPack: false }, false);
      if (rb) {
        rb.isDevRival = true;
        rbLogPlay('⚡ BEAT THE DEV MATCH — Win for +200 Pass XP & +1 Gem!', true);
      }
    }

    const __origRbFinish311 = rbFinishMatch;
    rbFinishMatch = function() {
      if (rb && rb.isDevRival && rb.uScore > rb.aScore) {
        state.gems = (state.gems || 0) + 1;
        addPassXp(200);
        showToast('⚡ You beat Chcknlrd XI! +200 Pass XP & +1 Gem!');
      }
      __origRbFinish311();
    };


    /* =========================================================================
       38. v3.8.3:
           - RANDOM FIRST TEAM NAME (City + Animal or Color)
           - LIVE NAME SYNC IN CHAT & LEAGUES
           - LEAGUE OWNER EDIT & KICK MEMBER CONTROLS
           - UPGRADED SVG DAILY SPIN WHEEL
           - ONE-TIME PIXELATED DRAKE MAYE TUTORIAL
           - HIDDEN INAPPROPRIATE LANGUAGE DETECTOR IN CHAT
       ========================================================================= */

    // --- 1. Random First Team Name Generator (City + Animal or Color) ---
    const RAND_CITIES = [
      'Boston', 'Seattle', 'Denver', 'Miami', 'Austin', 'Chicago', 'Dallas', 'Atlanta',
      'Phoenix', 'Portland', 'Detroit', 'Nashville', 'Charlotte', 'Tampa', 'Brooklyn',
      'Vegas', 'San Diego', 'Orlando', 'Pittsburgh', 'Baltimore', 'Cleveland', 'Houston',
      'Memphis', 'Oakland', 'Raleigh', 'Omaha', 'Boise', 'Tacoma', 'Fresno', 'St. Louis'
    ];
    const RAND_ANIMALS_COLORS = [
      // Animals
      'Wolves', 'Falcons', 'Hawks', 'Vipers', 'Tigers', 'Panthers', 'Eagles', 'Bears',
      'Ravens', 'Sharks', 'Cobras', 'Bison', 'Stallions', 'Jaguars', 'Lions', 'Foxes',
      'Owls', 'Badgers', 'Grizzlies', 'Scorpions', 'Coyotes', 'Rams', 'Bulls', 'Mustangs',
      // Colors
      'Crimson', 'Cobalt', 'Onyx', 'Emerald', 'Gold', 'Silver', 'Scarlet', 'Amber',
      'Indigo', 'Teal', 'Obsidian', 'Platinum', 'Azure', 'Copper', 'Sapphire', 'Jade'
    ];

    function generateRandomTeamIdentity() {
      const city = RAND_CITIES[Math.floor(Math.random() * RAND_CITIES.length)];
      const name = RAND_ANIMALS_COLORS[Math.floor(Math.random() * RAND_ANIMALS_COLORS.length)].toUpperCase();
      return { city, name };
    }

    // Apply random starter team name if this is a brand-new player (no prior saved team name)
    (function ensureInitialRandomTeamName() {
      const hasSave = !!localStorage.getItem(SAVE_KEY);
      if (!hasSave || state.squadName === 'GRIDIRON XI' && !state.squadCity && !localStorage.getItem('gl_name_assigned_v1')) {
        const rnd = generateRandomTeamIdentity();
        state.squadCity = rnd.city;
        state.squadName = rnd.name;
        localStorage.setItem('gl_name_assigned_v1', '1');
        saveState();
      }
    })();

    const __origConfirmReset320 = confirmResetSaveData;
    confirmResetSaveData = function() {
      __origConfirmReset320();
      const rnd = generateRandomTeamIdentity();
      state.squadCity = rnd.city;
      state.squadName = rnd.name;
      localStorage.setItem('gl_name_assigned_v1', '1');
      saveState();
      renderLineup();
      showToast(`Progress reset! New team: ${state.squadCity} ${state.squadName}`);
    };

    // --- 2. Sync Player Name in League & Chat when they change their name ---
    async function syncMyNameEverywhere() {
      const fb = window.glFirebase;
      const myId = getPlayerDeviceId();
      const fullName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const cOpts = typeof getMyCrestOpts === 'function' ? getMyCrestOpts() : { shape: 'classic', texture: 'matte', particle: 'none' };

      // Update local cache immediately so chat reflects the new name right away
      if (lastRankRowsCache[myId]) {
        lastRankRowsCache[myId].name = fullName;
        lastRankRowsCache[myId].logo = state.squadLogo || '🏈';
        lastRankRowsCache[myId].color = state.squadColor || '#f5b942';
      } else {
        lastRankRowsCache[myId] = {
          id: myId, name: fullName, logo: state.squadLogo || '🏈', color: state.squadColor || '#f5b942',
          shieldShape: cOpts.shape, shieldTexture: cOpts.texture, shieldParticle: cOpts.particle,
          score: computeRankScore(), cards: getUniqueOwnedCount(), wins: state.wins || 0, rings: state.rings || 0,
          tier: getRankTier(computeRankScore()), logoTier: state.logoTier || 1, isMe: true
        };
      }

      if (!fb) return;
      try { await submitGlobalScore(); } catch (_) {}

      // Update my entry inside my current league document
      if (currentLeagueId) {
        try {
          const ref = fb.doc(fb.collection(fb.db, 'leagues'), currentLeagueId);
          const snap = await fb.getDoc(ref);
          if (snap.exists()) {
            const data = snap.data();
            const members = Array.isArray(data.members) ? data.members : [];
            let changed = false;
            const updated = members.map(m => {
              if (m.id === myId) {
                changed = true;
                return { ...m, name: fullName, logo: state.squadLogo || '🏈', ovr: getSquadOvr() || m.ovr || 80 };
              }
              return m;
            });
            if (changed) {
              await fb.updateDoc(ref, { members: updated });
            }
          }
        } catch (err) {
          console.warn('League member name sync failed:', err);
        }
      }
    }

    const __origSaveProfile320 = saveProfileCustomization;
    saveProfileCustomization = function() {
      __origSaveProfile320();
      syncMyNameEverywhere();
    };

    const __origSaveSquad320 = saveSquadCustomization;
    saveSquadCustomization = function() {
      __origSaveSquad320();
      syncMyNameEverywhere();
    };

    // Update chat feed renderer so every message resolves the sender's CURRENT name from cache
    const __origSubscribeChat320 = subscribeChatFeed;
    subscribeChatFeed = function() {
      syncChatUI();
      if (!window.__chatEnabled) return;
      const fb = window.glFirebase;
      const feedEl = document.getElementById('glChatFeed');
      const hintEl = document.getElementById('chatStatusHint');
      if (!fb || !feedEl) return;
      if (chatUnsub) { chatUnsub(); chatUnsub = null; }

      if (window.__chatChannel === 'league' && !currentLeagueId) {
        if (hintEl) hintEl.textContent = 'Join a league to use League Chat';
        feedEl.innerHTML = '<div class="text-slate-400 text-xs py-6 text-center">Join or create a league in Showdown to chat with league members.</div>';
        return;
      }
      if (window.__chatChannel === 'dm' && !activeDmFriend) {
        if (hintEl) hintEl.textContent = 'Select a Mutual Friend';
        feedEl.innerHTML = '<div class="text-slate-400 text-xs py-6 text-center">Select a mutual friend above to open your private chat!</div>';
        return;
      }

      if (hintEl) {
        hintEl.textContent = window.__chatChannel === 'league'
          ? `League Chat (${currentLeagueId}) • Last 150`
          : window.__chatChannel === 'dm'
            ? `Private Chat: ${activeDmFriend.name} • Last 150`
            : 'Global Chat • Last 150';
      }

      const path = getChatCollectionPath();
      const colRef = path.length === 3
        ? fb.collection(fb.db, path[0], path[1], path[2])
        : fb.collection(fb.db, path[0]);
      const q = fb.query(colRef, fb.orderBy('createdAt', 'desc'), fb.limit(150));
      chatUnsub = fb.onSnapshot(q, (snap) => {
        const msgs = [];
        snap.forEach(d => msgs.push(d.data()));
        msgs.reverse();
        if (!msgs.length) {
          feedEl.innerHTML = '<div class="text-slate-500 text-xs py-6 text-center">No messages yet. Say hi or invite the chat to play!</div>';
          return;
        }
        const myId = getPlayerDeviceId();
        const myCurrentName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
        feedEl.innerHTML = msgs.map(m => {
          let displayName = m.sender || 'Player';
          if (m.senderId === myId) {
            displayName = myCurrentName;
          } else if (m.senderId && lastRankRowsCache[m.senderId] && lastRankRowsCache[m.senderId].name) {
            displayName = lastRankRowsCache[m.senderId].name;
          }
          const safeName = String(displayName).replace(/'/g, '');
          const inviteBtn = m.inviteRoomCode
            ? `<button type="button" onclick="acceptAndJoin1v1Room('${m.inviteRoomCode}')" class="mt-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-emerald-400 to-sky-400 text-slate-950 font-extrabold text-[11px] shadow hover:brightness-110 transition">🏈 JOIN 1v1 GAME</button>`
            : '';
          const senderTag = m.senderId
            ? `<button type="button" onclick="openOtherPlayerProfile('${m.senderId}', '${safeName}')" class="text-amber-300 font-bold hover:underline">${displayName}</button>`
            : `<strong class="text-amber-300">${displayName}</strong>`;
          return `
            <div class="px-3 py-2 rounded-xl bg-slate-900/90 border ${m.inviteRoomCode ? 'border-fuchsia-400/55 bg-fuchsia-950/25' : 'border-slate-800/90'}">
              <div class="text-xs text-slate-200 leading-snug">${senderTag}: ${m.text}</div>
              ${inviteBtn}
            </div>
          `;
        }).join('');
        feedEl.scrollTop = feedEl.scrollHeight;
      });
    };

    // --- 3. League Owner Controls (Edit League & Kick Members) ---
    let activeLeagueDataCache = null;
    let editLeagueLogoDraft = '🏈';
    let editLeagueColorDraft = '#f5b942';

    subscribeCurrentLeague = function(code) {
      const fb = window.glFirebase;
      if (!fb || !code) return;
      if (leagueUnsub) { leagueUnsub(); leagueUnsub = null; }
      leagueUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'leagues'), code), (snap) => {
        if (!snap.exists()) {
          leaveCurrentLeague();
          return;
        }
        const d = snap.data();
        activeLeagueDataCache = d;
        const myId = getPlayerDeviceId();
        const isOwner = d.ownerId === myId;
        const members = Array.isArray(d.members) ? d.members : [];

        // If owner removed me, leave gracefully
        if (members.length && !members.some(m => m.id === myId) && !isOwner) {
          showToast(`You were removed from "${d.name || 'League'}".`);
          leaveCurrentLeague();
          return;
        }

        const logoBox = document.getElementById('activeLeagueLogoBox');
        const tag = document.getElementById('activeLeaguePrivacyTag');
        const title = document.getElementById('activeLeagueTitle');
        const sub = document.getElementById('activeLeagueSub');
        const panel = document.getElementById('activeLeagueRosterPanel');
        const leaveBtn = document.getElementById('leaveLeagueBtn');
        const editBtn = document.getElementById('editLeagueOwnerBtn');
        const codeBadge = document.getElementById('leagueCodeBadge');
        const cntTxt = document.getElementById('leagueMemberCountText');
        const listEl = document.getElementById('leagueMembersList');

        const lIdx = Math.max(0, TEAM_LOGOS.indexOf(d.logo || '🏈'));
        if (logoBox) logoBox.innerHTML = buildTeamLogoSVG(d.logo || '🏈', lIdx, d.color || '#f5b942');
        if (tag) tag.textContent = d.privacy === 'invite' ? '🔒 INVITE-ONLY' : '🌐 PUBLIC LEAGUE';
        if (title) title.textContent = d.name || 'FRANCHISE LEAGUE';
        if (sub) sub.textContent = `Invite Code: ${d.inviteCode} • Tap any member to view profile or challenge.`;
        if (panel) panel.classList.remove('hidden');
        if (leaveBtn) leaveBtn.classList.remove('hidden');
        if (editBtn) editBtn.classList.toggle('hidden', !isOwner);
        if (codeBadge) codeBadge.textContent = d.inviteCode;
        if (cntTxt) cntTxt.textContent = `${members.length} Member${members.length === 1 ? '' : 's'}`;

        if (listEl) {
          listEl.innerHTML = members.map(m => {
            const liveName = (m.id === myId)
              ? `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`
              : (lastRankRowsCache[m.id]?.name || m.name || 'Player');
            const safeName = String(liveName).replace(/'/g, '');
            const isMemberOwner = m.id === d.ownerId;
            return `
              <div onclick="openOtherPlayerProfile('${m.id}', '${safeName}', '${m.logo || '🏈'}', ${m.ovr || 80})" role="button" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 hover:border-sky-400/60 border border-slate-800 cursor-pointer transition">
                <div class="flex items-center gap-2 truncate min-w-0">
                  <span class="font-bold text-white truncate">${liveName}</span>
                  ${isMemberOwner ? '<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/50 text-amber-200 font-extrabold shrink-0">OWNER</span>' : ''}
                  <span class="text-[10px] text-amber-300 font-mono shrink-0">${m.ovr || 80} OVR</span>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${m.id !== myId
                    ? `<button type="button" onclick="event.stopPropagation(); inviteLeagueMemberToGame('${safeName}', '${m.id}')" class="px-2 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/50 text-fuchsia-200 text-[10px] font-extrabold">⚔️ Play</button>`
                    : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-200 font-bold">YOU</span>`
                  }
                  ${isOwner && m.id !== myId
                    ? `<button type="button" onclick="event.stopPropagation(); removeLeagueMember('${m.id}', '${safeName}')" title="Remove from league" class="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/55 text-rose-200 text-[10px] font-extrabold">Remove</button>`
                    : ''
                  }
                </div>
              </div>
            `;
          }).join('');
        }
      });
    };

    function openEditLeagueModal() {
      if (!activeLeagueDataCache || activeLeagueDataCache.ownerId !== getPlayerDeviceId()) {
        showToast('Only the league owner can edit this league.');
        return;
      }
      editLeagueLogoDraft = activeLeagueDataCache.logo || '🏈';
      editLeagueColorDraft = activeLeagueDataCache.color || '#f5b942';
      const nInp = document.getElementById('editLeagueNameInput');
      const pSel = document.getElementById('editLeaguePrivacySelect');
      if (nInp) nInp.value = activeLeagueDataCache.name || '';
      if (pSel) pSel.value = activeLeagueDataCache.privacy || 'public';
      renderEditLeaguePickers();
      document.getElementById('editLeagueModal').classList.remove('hidden');
    }

    function closeEditLeagueModal() {
      document.getElementById('editLeagueModal').classList.add('hidden');
    }

    function renderEditLeaguePickers() {
      const sw = document.getElementById('editLeagueColorSwatches');
      if (sw) {
        sw.innerHTML = SQUAD_COLORS.map(c =>
          `<button type="button" onclick="editLeagueColorDraft='${c}'; renderEditLeaguePickers();" class="w-7 h-7 rounded-full border-2 ${editLeagueColorDraft === c ? 'border-white scale-110' : 'border-transparent'}" style="background:${c};"></button>`
        ).join('');
      }
      const lg = document.getElementById('editLeagueLogoGrid');
      if (lg) {
        lg.innerHTML = TEAM_LOGOS.map((e, i) =>
          `<button type="button" onclick="editLeagueLogoDraft='${e}'; renderEditLeaguePickers();" class="logo-svg-btn ${editLeagueLogoDraft === e ? 'is-selected' : ''}" title="Crest #${i+1}">${buildTeamLogoSVG(e, i, editLeagueColorDraft)}</button>`
        ).join('');
      }
    }

    async function saveEditedLeague() {
      const fb = window.glFirebase;
      if (!fb || !currentLeagueId || !activeLeagueDataCache) return;
      if (activeLeagueDataCache.ownerId !== getPlayerDeviceId()) return;
      const name = (document.getElementById('editLeagueNameInput')?.value || '').trim().slice(0, 24) || activeLeagueDataCache.name;
      const privacy = document.getElementById('editLeaguePrivacySelect')?.value || 'public';
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'leagues'), currentLeagueId), {
          name,
          privacy,
          logo: editLeagueLogoDraft || '🏈',
          color: editLeagueColorDraft || '#f5b942'
        });
        closeEditLeagueModal();
        showToast(`Updated league "${name}"!`);
      } catch (err) {
        showToast(`Could not update league: ${err.message}`);
      }
    }

    async function removeLeagueMember(memberId, memberName) {
      const fb = window.glFirebase;
      if (!fb || !currentLeagueId || !activeLeagueDataCache) return;
      if (activeLeagueDataCache.ownerId !== getPlayerDeviceId()) return;
      const members = Array.isArray(activeLeagueDataCache.members) ? activeLeagueDataCache.members : [];
      const filtered = members.filter(m => m.id !== memberId);
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'leagues'), currentLeagueId), { members: filtered });
        showToast(`Removed ${memberName} from the league.`);
      } catch (err) {
        showToast(`Could not remove member: ${err.message}`);
      }
    }

    // --- 4. Upgraded SVG Daily Spin Wheel Renderer & Physics ---
    function renderSpinWheelSVG() {
      const g = document.getElementById('spinWheelSlices');
      if (!g) return;
      const labels = ['+250 🪙', '+500 🪙', '1 PACK', '+3 💎', 'CHARM', 'EVENT'];
      const subLabels = ['COINS', 'COINS', 'FREE', 'GEMS', 'LUCKY', 'PACK'];
      const fills = ['url(#wS0)', 'url(#wS1)', 'url(#wS2)', 'url(#wS3)', 'url(#wS4)', 'url(#wS5)'];
      const cx = 150, cy = 150, r = 148;
      let html = '';
      for (let i = 0; i < 6; i++) {
        const a0 = ((i * 60) - 90) * Math.PI / 180;
        const a1 = (((i + 1) * 60) - 90) * Math.PI / 180;
        const x1 = cx + r * Math.cos(a0), y1 = cy + r * Math.sin(a0);
        const x2 = cx + r * Math.cos(a1), y2 = cy + r * Math.sin(a1);
        const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
        const midDeg = i * 60 + 30;
        const rad = (midDeg - 90) * Math.PI / 180;
        const tx = cx + 92 * Math.cos(rad);
        const ty = cy + 92 * Math.sin(rad);
        html += `<path d="${d}" fill="${fills[i]}" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>`;
        html += `<g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${midDeg})">
          <text x="0" y="-3" text-anchor="middle" fill="#0f172a" font-family="'Teko','Oswald',sans-serif" font-size="22" font-weight="700" stroke="rgba(255,255,255,0.65)" stroke-width="0.6">${labels[i]}</text>
          <text x="0" y="13" text-anchor="middle" fill="#ffffff" font-family="'Inter',sans-serif" font-size="9" font-weight="900" letter-spacing="1.2">${subLabels[i]}</text>
        </g>`;
      }
      g.innerHTML = html;
    }

    let spinWheelDeg = 0;
    openSpinWheelModal = function() {
      renderSpinWheelSVG();
      const today = getTodayISO();
      const ready = state.lastSpinDate !== today;
      const btn = document.getElementById('spinGoBtn');
      const txt = document.getElementById('spinResultText');
      if (btn) btn.disabled = !ready;
      if (txt) txt.textContent = ready ? 'Tap Spin to test your luck!' : 'Already spun today — come back tomorrow!';
      document.getElementById('spinModal').classList.remove('hidden');
    };

    runDailySpin = function() {
      const today = getTodayISO();
      if (state.lastSpinDate === today) { showToast('Come back tomorrow for your next free spin!'); return; }
      const idx = Math.floor(Math.random() * SPIN_PRIZES.length);
      const wheel = document.getElementById('spinWheelVisual');
      const btn = document.getElementById('spinGoBtn');
      if (btn) btn.disabled = true;

      // Align chosen slice center cleanly under the 12 o'clock pointer
      const targetSliceOffset = (360 - (idx * 60 + 30)) % 360;
      spinWheelDeg = spinWheelDeg + 1800 + targetSliceOffset - (spinWheelDeg % 360);
      if (wheel) wheel.style.transform = `rotate(${spinWheelDeg}deg)`;
      state.lastSpinDate = today;
      saveState();
      playTone(420, 0.12, 'triangle', 0.1);
      setTimeout(() => {
        const prize = SPIN_PRIZES[idx];
        document.getElementById('spinResultText').textContent = `🎉 You won ${prize.label}!`;
        if (prize.label.includes('Event Pack')) document.getElementById('spinModal').classList.add('hidden');
        prize.grant();
        saveState();
        sfxStadiumHype();
        spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#fde047', '#38bdf8', '#34d399', '#e879f9'], 56);
        const sTxt = document.getElementById('spinStatusText');
        if (sTxt) sTxt.textContent = 'Used today • resets tomorrow!';
      }, 3650);
    };

    // --- 5. Hidden Chat Inappropriate Language Detector (Client-side, invisible until triggered) ---
    function containsFlaggedLanguage(raw) {
      if (!raw || typeof raw !== 'string') return false;
      const lowered = raw.toLowerCase();
      // Normalize common substitutions and strip separators
      const normalized = lowered
        .replace(/[@4]/g, 'a')
        .replace(/[3]/g, 'e')
        .replace(/[1!|]/g, 'i')
        .replace(/[0]/g, 'o')
        .replace(/[5$]/g, 's')
        .replace(/[7]/g, 't')
        .replace(/[^a-z\s]/g, '');
      const squished = normalized.replace(/\s+/g, '');

      const wordPatterns = [
        /\bf+u+c+k+\w*\b/,
        /\bs+h+i+t+\w*\b/,
        /\bb+i+t+c+h+\w*\b/,
        /\ba+s+s+h+o+l+e+\w*\b/,
        /\bb+a+s+t+a+r+d+\w*\b/,
        /\bd+a+m+n+\b/,
        /\bc+u+n+t+\w*\b/,
        /\bd+i+c+k+\w*\b/,
        /\bp+u+s+s+y+\w*\b/,
        /\bc+o+c+k+\w*\b/,
        /\bw+h+o+r+e+\w*\b/,
        /\bs+l+u+t+\w*\b/,
        /\bn+i+g+g+\w*\b/,
        /\bf+a+g+\w*\b/,
        /\br+e+t+a+r+d+\w*\b/,
        /\bkill\s*your\s*self\b/,
        /\bkys\b/
      ];
      const squishedTerms = ['fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'nigger', 'nigga', 'faggot', 'retard', 'killyourself'];
      if (wordPatterns.some(rx => rx.test(normalized))) return true;
      if (squishedTerms.some(t => squished.includes(t))) return true;
      return false;
    }

    const __origPostMsg320 = postMessageToChat;
    postMessageToChat = async function(text, extra = {}) {
      if (containsFlaggedLanguage(text)) {
        const modal = document.getElementById('chatReprimandModal');
        if (modal) modal.classList.remove('hidden');
        try { playTone(160, 0.28, 'sawtooth', 0.14); } catch (_) {}
        return;
      }
      return __origPostMsg320(text, extra);
    };

    // --- 6. One-Time Chest-Up Pixelated Drake Maye Spotlight Tutorial (v3.8.3) ---
    function drawPixelDrakeMaye() {
      const cv = document.getElementById('drakeMayePixelCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const P = 6; // 24x24 grid * 6 = 144x144 (tight crisp chest-up crop)
      ctx.clearRect(0, 0, cv.width, cv.height);

      // Clean stadium night backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, cv.height);
      bg.addColorStop(0, '#00152e');
      bg.addColorStop(0.65, '#002244');
      bg.addColorStop(1, '#061022');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cv.width, cv.height);

      // Stadium light bokeh pixels
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      [[2,2],[3,2],[20,2],[21,2],[1,4],[22,4]].forEach(([x,y]) => ctx.fillRect(x*P, y*P, P, P));

      const pal = {
        '.': null,
        'H': '#5a3a22',
        'h': '#8a5d3b',
        'l': '#b08256',
        'S': '#f1c2a5',
        's': '#dc9f7d',
        'k': '#fbe0ce',
        'e': '#1e293b',
        'w': '#ffffff',
        'r': '#C60C30',
        'n': '#002244',
        'N': '#00152c',
        'g': '#B0B7BC',
        'm': '#c97a7a'
      };

      // 24x24 tight chest-up pixel portrait of #10 Drake Maye (Patriots navy & red)
      const grid = [
        '........hlllhhH.........',
        '.......hllhllhhH........',
        '......hhlhllhhhHH.......',
        '......hhHkkkkHhhH.......',
        '......HSkkkkkkkSH.......',
        '......HSkeSSekSSH.......',
        '......SSeeSSeeSSS.......',
        '......SSSwSSwSSSS.......',
        '......sSSSSSSsSSs.......',
        '......sSSSsSSSSs........',
        '.......sSwwwwSs.........',
        '.......sSsmmsSs.........',
        '........sSSSSs..........',
        '.........ssss...........',
        '......rrwwwwwwrr........',
        '....nnnnNrrrrNnnnn......',
        '...nnnnnNnnnnNnnnnn.....',
        '..wwnnNNnwwwwnNNnnww....',
        '..rrnnNNnwNNwnNNnnrr....',
        '..wwnnNNnwwwwnNNnnww....',
        '..nnnnNNnnwwnnNNnnnn....',
        '..nnnnNNnwwwwnNNnnnn....',
        '..nnnnNNnnNNnnNNnnnn....',
        '.nnnnnNNnwwwwnNNnnnnn...'
      ];

      for (let y = 0; y < grid.length; y++) {
        const row = grid[y];
        for (let x = 0; x < row.length; x++) {
          const col = pal[row[x]];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(x * P, y * P, P, P);
        }
      }

      // Stamp crisp pixel "#10" on the chest
      ctx.fillStyle = '#002244';
      ctx.fillRect(7 * P, 17 * P, 10 * P, 6 * P);
      ctx.fillStyle = '#C60C30';
      ctx.fillRect(6 * P, 15 * P, 12 * P, 1 * P);
      // Pixel "1"
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9 * P, 17 * P, 1 * P, 5 * P);
      ctx.fillRect(8 * P, 18 * P, 1 * P, 1 * P);
      ctx.fillRect(8 * P, 22 * P, 3 * P, 1 * P);
      // Pixel "0"
      ctx.fillRect(12 * P, 17 * P, 3 * P, 1 * P);
      ctx.fillRect(12 * P, 22 * P, 3 * P, 1 * P);
      ctx.fillRect(12 * P, 18 * P, 1 * P, 4 * P);
      ctx.fillRect(14 * P, 18 * P, 1 * P, 4 * P);
    }

    const DRAKE_TUTORIAL_STEPS = [
      {
        tab: 'store',
        selector: 'header button[data-tab="profile"]',
        title: "HEY, I'M DRAKE MAYE!",
        text: "Welcome to Gridiron Legends! You already got a random starter team name. Tap your team crest up here anytime to customize your city, name, colors, and logo!"
      },
      {
        tab: 'store',
        selector: '#freePacksBanner, #packsGrid',
        title: "RIP YOUR FREE PACKS",
        text: "Right here is where you open your Free Starter Packs and buy new ones. Rip them to pull Legends, G.O.A.T.s, and Event cards!"
      },
      {
        tab: 'store',
        selector: '#storeOddsPityBtn',
        title: "CHECK ODDS & PITY",
        text: "Tap 'Odds & Pity' right here to view exact drop rates and track your 8-pack Legend pity counter."
      },
      {
        tab: 'store',
        selector: '#dailySpinBtn',
        title: "DAILY FREE SPIN",
        text: "Come back every day for a free spin on the wheel to grab bonus Coins, Gems, Lucky Charms, or a free pack!"
      },
      {
        tab: 'play',
        selector: 'button[onclick="autoFillLineup()"]',
        title: "BUILD YOUR LINEUP",
        text: "Inside Showdown, tap 'Auto-Fill Best' to instantly put your highest OVR stars on the field, then play live football to win Coins and Rings!"
      },
      {
        tab: 'store',
        selector: 'header button[data-tab="rankings"]',
        title: "GO WIN IT ALL!",
        text: "Climb the Global Rankings, join Franchise Leagues, and trade with friends. You're all set — let's get to work!"
      }
    ];

    let drakeStepIdx = 0;
    let drakeTourActive = false;

    function positionDrakeSpotlight(selector) {
      const ring = document.getElementById('drakeSpotlightRing');
      if (!ring) return;
      const sels = (selector || '').split(',').map(s => s.trim()).filter(Boolean);
      let target = null;
      for (const s of sels) {
        const el = document.querySelector(s);
        if (el && !el.classList.contains('hidden')) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) { target = el; break; }
        }
      }
      if (!target) {
        ring.classList.add('hidden');
        return;
      }
      const rect = target.getBoundingClientRect();
      const pad = 6;
      ring.style.top = `${Math.max(4, rect.top - pad)}px`;
      ring.style.left = `${Math.max(4, rect.left - pad)}px`;
      ring.style.width = `${Math.min(window.innerWidth - 8, rect.width + pad * 2)}px`;
      ring.style.height = `${Math.min(window.innerHeight - 8, rect.height + pad * 2)}px`;
      ring.classList.remove('hidden');
    }

    function maybeLaunchDrakeTutorial() {
      if (localStorage.getItem('gl_tutorial_done_v1') === '1' || state.tutorialDone) return;
      drakeStepIdx = 0;
      drakeTourActive = true;
      drawPixelDrakeMaye();
      document.getElementById('drakeTutorialOverlay').classList.remove('hidden');
      renderDrakeTutorialStep();
    }

    function renderDrakeTutorialStep() {
      const s = DRAKE_TUTORIAL_STEPS[drakeStepIdx];
      if (!s) return;
      if (s.tab && typeof switchTab === 'function') {
        switchTab(s.tab);
      }
      document.getElementById('drakeStepBadge').textContent = `STEP ${drakeStepIdx + 1} OF ${DRAKE_TUTORIAL_STEPS.length}`;
      document.getElementById('drakeStepTitle').textContent = s.title;
      document.getElementById('drakeStepText').textContent = s.text;
      const prev = document.getElementById('drakePrevBtn');
      const next = document.getElementById('drakeNextBtn');
      if (prev) prev.classList.toggle('hidden', drakeStepIdx === 0);
      if (next) next.textContent = drakeStepIdx === DRAKE_TUTORIAL_STEPS.length - 1 ? "Let's Play! 🏈" : 'Next ›';

      // Scroll highlighted target into view cleanly, then lock the spotlight ring on it
      setTimeout(() => {
        const sels = (s.selector || '').split(',').map(x => x.trim()).filter(Boolean);
        let el = null;
        for (const q of sels) {
          const cand = document.querySelector(q);
          if (cand && !cand.classList.contains('hidden')) { el = cand; break; }
        }
        if (el && el.scrollIntoView) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        }
        setTimeout(() => positionDrakeSpotlight(s.selector), 260);
      }, 90);
    }

    function drakeTutorialStep(delta) {
      drakeStepIdx += delta;
      if (drakeStepIdx < 0) drakeStepIdx = 0;
      if (drakeStepIdx >= DRAKE_TUTORIAL_STEPS.length) {
        finishDrakeTutorial();
        return;
      }
      renderDrakeTutorialStep();
    }

    function finishDrakeTutorial() {
      drakeTourActive = false;
      localStorage.setItem('gl_tutorial_done_v1', '1');
      state.tutorialDone = true;
      saveState();
      const ov = document.getElementById('drakeTutorialOverlay');
      const ring = document.getElementById('drakeSpotlightRing');
      if (ov) ov.classList.add('hidden');
      if (ring) ring.classList.add('hidden');
      if (typeof switchTab === 'function') switchTab('store');
      try { sfxCoin(); } catch (_) {}
    }

    window.addEventListener('resize', () => {
      if (drakeTourActive) positionDrakeSpotlight(DRAKE_TUTORIAL_STEPS[drakeStepIdx]?.selector);
    });
    window.addEventListener('scroll', () => {
      if (drakeTourActive) positionDrakeSpotlight(DRAKE_TUTORIAL_STEPS[drakeStepIdx]?.selector);
    }, { passive: true });

    // Trigger one-time Drake Maye tutorial right after the intro overlay is dismissed
    const __origDismissIntro321 = dismissIntroOverlay;
    dismissIntroOverlay = function() {
      __origDismissIntro321();
      setTimeout(() => {
        maybeLaunchDrakeTutorial();
      }, 520);
    };


    /* =========================================================================
       39. v3.8.3: MANAGER DASHBOARD INTEGRATION
           - Live Firestore Limited-Time Event Override (`config/active_event`)
           - Temporary Block / Ban Enforcement (`bans/{deviceId}`)
           - Chcknlrd Official Creator Messages in Inbox & Chat
       ========================================================================= */
    let activeBanInfo = null;
    let adminEventOverride = null;

    // Override refreshSpecialEvent so an active Manager event takes priority
    const __origRefreshEvent322 = refreshSpecialEvent;
    refreshSpecialEvent = function() {
      if (adminEventOverride && adminEventOverride.endsAt > Date.now()) {
        currentEvent = adminEventOverride;
        eventEndsAt = adminEventOverride.endsAt;
        const iconEl = document.getElementById('eventIcon');
        if (!iconEl) return;
        iconEl.textContent = currentEvent.icon || '⚡';
        document.getElementById('eventTitle').textContent = currentEvent.name || 'LIMITED EVENT';
        document.getElementById('eventDesc').innerHTML = currentEvent.desc || 'Special limited-time event active now!';
        return;
      }
      adminEventOverride = null;
      __origRefreshEvent322();
    };

    // Allow custom pack price for Manager-released Limited-Time Events
    const __origBuildEventPack322 = buildEventPackObj;
    buildEventPackObj = function(ev = currentEvent) {
      const obj = __origBuildEventPack322(ev);
      if (ev && typeof ev.price === 'number' && ev.price >= 0) {
        obj.price = ev.price;
      }
      return obj;
    };

    buyEventPack = function() {
      const price = (currentEvent && typeof currentEvent.price === 'number') ? currentEvent.price : 450;
      if (state.coins < price) { showToast(`Not enough Coins! Need ${price} Coins.`); return; }
      state.coins -= price;
      saveState();
      launchPackModal(buildEventPackObj(currentEvent));
    };

    function subscribeAdminEventConfig() {
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'active_event'), (snap) => {
          if (!snap.exists()) {
            adminEventOverride = null;
            refreshSpecialEvent();
            return;
          }
          const d = snap.data();
          if (d && d.active && Number(d.endsAt || 0) > Date.now()) {
            adminEventOverride = {
              id: d.id || 'limited_custom',
              variant: d.variant || 'galaxy',
              icon: d.icon || '🔥',
              name: d.name || 'LIMITED-TIME EVENT',
              desc: d.desc || 'Released by Chcknlrd!',
              gradient: d.gradient || 'linear-gradient(145deg, #1e1b4b 0%, #581c87 50%, #09090b 100%)',
              border: d.border || '#fde047',
              accent: d.accent || '#fef08a',
              price: typeof d.price === 'number' ? d.price : 450,
              endsAt: Number(d.endsAt)
            };
            refreshSpecialEvent();
            updateEventTimer();
            const buyBtn = document.querySelector('#specialEventBanner button[onclick="buyEventPack()"]');
            if (buyBtn) buyBtn.textContent = `OPEN EVENT PACK (🪙 ${adminEventOverride.price})`;
          } else {
            adminEventOverride = null;
            refreshSpecialEvent();
            const buyBtn = document.querySelector('#specialEventBanner button[onclick="buyEventPack()"]');
            if (buyBtn) buyBtn.textContent = 'OPEN EVENT PACK (🪙 450)';
          }
        }, () => {});
      } catch (_) {}
    }

    function updateAdminBanOverlay() {
      const modal = document.getElementById('adminBanModal');
      if (!modal) return;
      if (!activeBanInfo || Number(activeBanInfo.expiresAt || 0) <= Date.now()) {
        activeBanInfo = null;
        modal.classList.add('hidden');
        return;
      }
      const remMs = Math.max(0, Number(activeBanInfo.expiresAt) - Date.now());
      const hrs = Math.floor(remMs / 3600000);
      const mins = Math.floor((remMs % 3600000) / 60000);
      const secs = Math.floor((remMs % 60000) / 1000);
      document.getElementById('adminBanReason').textContent = activeBanInfo.reason || 'Temporary suspension by Chcknlrd.';
      document.getElementById('adminBanRemaining').textContent = hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : `${mins}m ${secs}s`;
      modal.classList.remove('hidden');
    }
    setInterval(updateAdminBanOverlay, 1000);

    function subscribeMyBanStatus() {
      const fb = window.glFirebase;
      if (!fb) return;
      const myId = getPlayerDeviceId();
      try {
        fb.onSnapshot(fb.doc(fb.collection(fb.db, 'bans'), myId), (snap) => {
          if (!snap.exists()) {
            activeBanInfo = null;
            updateAdminBanOverlay();
            return;
          }
          const d = snap.data();
          if (d && d.active !== false && Number(d.expiresAt || 0) > Date.now()) {
            activeBanInfo = d;
          } else {
            activeBanInfo = null;
          }
          updateAdminBanOverlay();
        }, () => {});
      } catch (_) {}
    }

    // Highlight official Chcknlrd messages in Chat
    const __origSubChat322 = subscribeChatFeed;
    subscribeChatFeed = function() {
      syncChatUI();
      if (!window.__chatEnabled) return;
      const fb = window.glFirebase;
      const feedEl = document.getElementById('glChatFeed');
      const hintEl = document.getElementById('chatStatusHint');
      if (!fb || !feedEl) return;
      if (chatUnsub) { chatUnsub(); chatUnsub = null; }

      if (window.__chatChannel === 'league' && !currentLeagueId) {
        if (hintEl) hintEl.textContent = 'Join a league to use League Chat';
        feedEl.innerHTML = '<div class="text-slate-400 text-xs py-6 text-center">Join or create a league in Showdown to chat with league members.</div>';
        return;
      }
      if (window.__chatChannel === 'dm' && !activeDmFriend) {
        if (hintEl) hintEl.textContent = 'Select a Mutual Friend';
        feedEl.innerHTML = '<div class="text-slate-400 text-xs py-6 text-center">Select a mutual friend above to open your private chat!</div>';
        return;
      }

      if (hintEl) {
        hintEl.textContent = window.__chatChannel === 'league'
          ? `League Chat (${currentLeagueId}) • Last 150`
          : window.__chatChannel === 'dm'
            ? `Private Chat: ${activeDmFriend.name} • Last 150`
            : 'Global Chat • Last 150';
      }

      const path = getChatCollectionPath();
      const colRef = path.length === 3
        ? fb.collection(fb.db, path[0], path[1], path[2])
        : fb.collection(fb.db, path[0]);
      const q = fb.query(colRef, fb.orderBy('createdAt', 'desc'), fb.limit(150));
      chatUnsub = fb.onSnapshot(q, (snap) => {
        const msgs = [];
        snap.forEach(d => msgs.push(d.data()));
        msgs.reverse();
        if (!msgs.length) {
          feedEl.innerHTML = '<div class="text-slate-500 text-xs py-6 text-center">No messages yet. Say hi or invite the chat to play!</div>';
          return;
        }
        const myId = getPlayerDeviceId();
        const myCurrentName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
        feedEl.innerHTML = msgs.map(m => {
          const isCreator = !!(m.isCreator || m.sender === 'Chcknlrd');
          let displayName = m.sender || 'Player';
          if (!isCreator) {
            if (m.senderId === myId) displayName = myCurrentName;
            else if (m.senderId && lastRankRowsCache[m.senderId]?.name) displayName = lastRankRowsCache[m.senderId].name;
          }
          const safeName = String(displayName).replace(/'/g, '');
          const inviteBtn = m.inviteRoomCode
            ? `<button type="button" onclick="acceptAndJoin1v1Room('${m.inviteRoomCode}')" class="mt-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-emerald-400 to-sky-400 text-slate-950 font-extrabold text-[11px] shadow hover:brightness-110 transition">🏈 JOIN 1v1 GAME</button>`
            : '';
          const senderTag = isCreator
            ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/70 text-amber-200 font-extrabold text-[10px] mr-1">★ Chcknlrd</span>`
            : (m.senderId
              ? `<button type="button" onclick="openOtherPlayerProfile('${m.senderId}', '${safeName}')" class="text-amber-300 font-bold hover:underline">${displayName}</button>`
              : `<strong class="text-amber-300">${displayName}</strong>`);
          const isOwnMsg = !isCreator && m.senderId && m.senderId === myId;
          const timeStr = m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
          return `
            <div class="px-3.5 py-2.5 rounded-xl border transition ${isCreator ? 'bg-amber-950/35 border-amber-400/60' : m.inviteRoomCode ? 'bg-fuchsia-950/25 border-fuchsia-400/55' : isOwnMsg ? 'bg-sky-950/35 border-sky-400/35' : 'bg-slate-900/85 border-slate-800/80'}">
              <div class="flex items-baseline justify-between gap-2">
                <div class="text-xs ${isCreator ? 'text-amber-50 font-semibold' : 'text-slate-200'} leading-relaxed break-words">${senderTag}${isCreator ? '' : ':'} ${m.text}</div>
                ${timeStr ? `<span class="text-[9px] font-mono text-slate-500 shrink-0">${timeStr}</span>` : ''}
              </div>
              ${inviteBtn}
            </div>
          `;
        }).join('');
        feedEl.scrollTop = feedEl.scrollHeight;
      });
    };

    // Display official Chcknlrd admin messages in Inbox with optional bonus reward claim
    const __origRenderInbox322 = renderInboxList;
    renderInboxList = function() {
      const list = document.getElementById('inboxList');
      if (!list) return;
      if (!inboxItems.length) {
        list.innerHTML = '<div class="text-center py-8 text-slate-400">Your inbox is empty.</div>';
        return;
      }
      const now = Date.now();
      list.innerHTML = inboxItems.map(it => {
        if (it.type === 'admin_message') {
          const giftSection = it.giftLabel
            ? `<div class="mt-1.5 px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-300/50 text-amber-200 text-[11px] font-bold">🎁 Gift: ${it.giftLabel}</div>
               <button type="button" onclick="respondInboxItem('${it.id}', 'accept')" class="w-full py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px]">🎁 Claim ${it.giftLabel}</button>`
            : '';
          return `
            <div class="rounded-2xl bg-amber-950/35 border-2 border-amber-400/65 p-3 space-y-2 shadow-[0_0_18px_rgba(251,191,36,0.15)]">
              <div class="flex items-center justify-between gap-2">
                <span class="font-extrabold text-amber-200 flex items-center gap-1.5">★ ${it.fromName || 'Chcknlrd'} <span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black">CREATOR</span></span>
                <span class="text-[10px] text-amber-300/80 font-bold">${it.title || 'Message'}</span>
              </div>
              <div class="text-xs text-slate-100 leading-relaxed">${it.text || ''}</div>
              ${giftSection}
            </div>
          `;
        }
        const secsLeft = Math.max(0, Math.round(((it.expiresAt || (it.createdAt + 180000)) - now) / 1000));
        let icon = '⚔️', desc = `1v1 Retro Bowl Challenge`;
        if (it.type === 'trade') {
          icon = '🤝';
          desc = `Offers <strong>${it.offerLabel || 'a card'}</strong>${it.wantLabel ? ` for <strong>${it.wantLabel}</strong>` : ''}`;
        } else if (it.type === 'league_invite') {
          icon = '🏆';
          desc = `Invited you to join their Franchise League`;
        } else if (it.type === 'gift') {
          icon = '🎁';
          desc = `Sent you a gift: <strong class="text-amber-300">${it.giftLabel || 'Gift'}</strong>`;
        }
        return `
          <div class="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-3 space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-white">${icon} ${it.fromName || 'Player'}</span>
              <span class="text-[10px] font-mono text-rose-300">${secsLeft > 300 ? Math.round(secsLeft/60)+'m' : secsLeft+'s'} left</span>
            </div>
            <div class="text-[11px] text-slate-300">${desc}</div>
            <div class="flex gap-2">
              <button type="button" onclick="respondInboxItem('${it.id}', 'accept')" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">${it.type === 'gift' ? 'Claim Gift' : 'Accept'}</button>
              <button type="button" onclick="respondInboxItem('${it.id}', 'decline')" class="flex-1 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-bold text-[11px]">Decline</button>
            </div>
          </div>
        `;
      }).join('');
    };

    const __origRespondInbox322 = respondInboxItem;
    respondInboxItem = async function(itemId, action) {
      const item = inboxItems.find(x => x.id === itemId);
      if (item && item.type === 'admin_message') {
        if (action === 'accept' && item.giftKind && Number(item.giftAmount || 0) > 0) {
          const amt = Number(item.giftAmount);
          if (item.giftKind === 'coins') state.coins += amt;
          else if (item.giftKind === 'gems') state.gems = (state.gems || 0) + amt;
          else if (item.giftKind === 'pack') state.freePacks = (state.freePacks || 0) + amt;
          saveState();
          sfxStadiumHype();
          showToast(`🎁 Claimed ${item.giftLabel} from Chcknlrd!`);
        }
        await __origRespondInbox322(itemId, 'decline');
        return;
      }
      await __origRespondInbox322(itemId, action);
    };


    // Keep Chcknlrd admin messages cleanly in Inbox without Accept/Decline popups
    const __origShowPopup322 = showBottomRightPopup;
    showBottomRightPopup = function(item) {
      if (item && item.type === 'admin_message') {
        if (typeof showToast === 'function') {
          showToast(item.giftLabel ? '📬 New message + gift from Chcknlrd in your Inbox!' : '📬 New message from Chcknlrd in your Inbox!');
        }
        return;
      }
      __origShowPopup322(item);
    };

    const __origFbReady322 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady322 === 'function') __origFbReady322();
      subscribeAdminEventConfig();
      subscribeMyBanStatus();
    };

    /* =========================================================================
       40. KONAMI CODE LISTENER -> REVEALS HIDDEN MANAGER ACCESS BUTTON
           Sequence: Up, Up, Down, Down, Left, Right, Left, Right, B, A
       ========================================================================= */
    (function initKonamiManagerUnlock() {
      const KONAMI_SEQ = [
        'ArrowUp', 'ArrowUp',
        'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight',
        'ArrowLeft', 'ArrowRight',
        'KeyB', 'KeyA'
      ];
      let konamiIdx = 0;
      window.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (e.code === KONAMI_SEQ[konamiIdx]) {
          konamiIdx++;
          if (konamiIdx === KONAMI_SEQ.length) {
            konamiIdx = 0;
            const btn = document.getElementById('konamiMgrBtn');
            if (btn) btn.classList.remove('hidden');
            try { sfxCoin(); } catch (_) {}
            if (typeof showToast === 'function') showToast('Manager access unlocked.');
          }
        } else {
          konamiIdx = (e.code === KONAMI_SEQ[0]) ? 1 : 0;
        }
      });
    })();


    /* =========================================================================
       41. v3.8.3:
           - Creator Feedback / Bug Report Submission (`feedback` collection)
           - Auction House Anti-Duplicate Listing & Remove Own Listing
           - Fixed Turn-Based Live 1v1 Retro Bowl (Random Coin Flip, Spectator Mode,
             Real-Time Possession Swap on TD / FG / Punt / Turnover)
       ========================================================================= */

    // --- 41A. Creator Feedback Page ---
    async function submitCreatorFeedback() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is still connecting...'); return; }
      const category = document.getElementById('fbCategorySelect')?.value || 'idea';
      const inp = document.getElementById('fbMessageInput');
      const statusEl = document.getElementById('fbStatusMsg');
      const text = (inp?.value || '').trim().slice(0, 500);
      if (!text) { showToast('Write a quick message first!'); return; }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const id = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'feedback'), id), {
          category,
          text,
          senderId: getPlayerDeviceId(),
          senderName: myName,
          status: 'open',
          createdAt: Date.now()
        });
        if (inp) inp.value = '';
        if (statusEl) {
          statusEl.textContent = '✅ Sent directly to Chcknlrd! Thanks for helping improve Gridiron Legends.';
          statusEl.classList.remove('hidden');
        }
        try { sfxCoin(); } catch (_) {}
        showToast('Sent to Chcknlrd!');
      } catch (err) {
        showToast(`Could not send (${err.message}). Publish /feedback Firestore rule.`);
      }
    }

    // --- 41B. Auction House: Prevent Duplicate Listing & Allow Removing Own Listings ---
    window.__myActiveAuctionKeys = new Set();

    refreshAuctionHouseUI = async function() {
      const grid = document.getElementById('auctionListingsGrid');
      const fb = window.glFirebase;
      if (!grid || !fb) return;
      const myId = getPlayerDeviceId();
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'auctions'), fb.orderBy('createdAt', 'desc'), fb.limit(30)));
        const items = [];
        const myKeys = new Set();
        snap.forEach(d => {
          const x = d.data();
          if (!x.sold && !x.removed) {
            items.push({ id: d.id, ...x });
            if (x.sellerId === myId && x.cardKey) myKeys.add(x.cardKey);
          }
        });
        window.__myActiveAuctionKeys = myKeys;

        if (!items.length) {
          grid.innerHTML = '<div class="col-span-full text-slate-400 text-center py-4">No active auction listings yet — list a duplicate above!</div>';
          return;
        }
        grid.innerHTML = items.map(it => {
          const isMine = it.sellerId === myId;
          const actionBtn = isMine
            ? `<button type="button" onclick="removeAuctionListing('${it.id}')" class="w-full py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/60 text-rose-200 font-extrabold text-[11px] transition">🗑️ Remove Listing</button>`
            : `<button type="button" onclick="buyAuctionListing('${it.id}')" class="w-full py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px] transition">Buy (${Number(it.price || 500).toLocaleString()} 🪙)</button>`;
          return `
            <div class="rounded-2xl bg-slate-900/90 border ${isMine ? 'border-amber-400/55' : 'border-slate-700/80'} p-3 flex flex-col justify-between gap-2">
              <div>
                <div class="flex items-center justify-between gap-1">
                  <div class="font-bold text-white truncate">${it.cardName || 'Card'}</div>
                  ${isMine ? '<span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 text-[9px] font-black shrink-0">YOURS</span>' : ''}
                </div>
                <div class="text-[10px] text-sky-300">${it.ovr || 80} OVR • ${it.variantLabel || 'Normal'} • Seller: ${it.sellerName || 'Player'}</div>
              </div>
              ${actionBtn}
            </div>
          `;
        }).join('');
      } catch (err) {
        grid.innerHTML = `<div class="col-span-full text-slate-400 text-center py-3">Auction House syncing...</div>`;
      }
    };

    openAuctionDupesModal = async function() {
      const modal = document.getElementById('auctionDupesModal');
      const listEl = document.getElementById('auctionDupesList');
      if (!modal || !listEl) return;
      modal.classList.remove('hidden');
      listEl.innerHTML = '<div class="text-center py-6 text-slate-400">Checking your active listings...</div>';
      await refreshAuctionHouseUI();

      const dupes = [];
      Object.entries(state.collection || {}).forEach(([k, c]) => {
        if (c > 1) {
          const { playerId, variant } = parseCardKey(k);
          const p = PLAYERS.find(x => x.id === playerId);
          if (p) {
            dupes.push({
              key: k,
              name: p.name,
              pos: p.pos,
              team: p.team,
              rarity: p.rarity,
              ovr: getEffectiveOvr(p, variant),
              variantLabel: VARIANTS[variant]?.label || 'Normal',
              dupeCount: c - 1,
              alreadyListed: window.__myActiveAuctionKeys && window.__myActiveAuctionKeys.has(k)
            });
          }
        }
      });
      dupes.sort((a, b) => b.ovr - a.ovr);

      if (!dupes.length) {
        listEl.innerHTML = '<div class="text-center py-8 text-slate-400">No duplicate cards to list yet! Open packs to pull duplicates.</div>';
        return;
      }
      listEl.innerHTML = dupes.map(d => {
        const safeKey = d.key.replace(/'/g, "\\'");
        return `
          <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border ${d.alreadyListed ? 'border-amber-400/50 opacity-75' : 'border-slate-700/80'}">
            <div class="min-w-0">
              <div class="font-bold text-white truncate">${d.name} <span class="text-emerald-300 text-[11px]">(x${d.dupeCount} dupe)</span></div>
              <div class="text-[10px] text-slate-400 uppercase">${d.pos} • ${d.team} • ${d.ovr} OVR • ${d.variantLabel} • ${d.rarity}</div>
            </div>
            ${d.alreadyListed
              ? `<span class="px-2.5 py-1.5 rounded-lg bg-amber-400/20 border border-amber-300/60 text-amber-200 font-extrabold text-[10px] shrink-0">Already Listed</span>`
              : `<button type="button" onclick="confirmListAuctionDupe('${safeKey}')" class="px-3.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px] shrink-0 transition active:scale-95">List Dupe</button>`
            }
          </div>
        `;
      }).join('');
    };

    const __origConfirmList323 = confirmListAuctionDupe;
    confirmListAuctionDupe = async function(key) {
      if (window.__myActiveAuctionKeys && window.__myActiveAuctionKeys.has(key)) {
        showToast('You already have this card up for auction! Remove it first to relist.');
        return;
      }
      window.__myActiveAuctionKeys.add(key);
      await __origConfirmList323(key);
      setTimeout(refreshAuctionHouseUI, 350);
    };

    async function removeAuctionListing(listingId) {
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'auctions'), listingId);
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) { refreshAuctionHouseUI(); return; }
        const data = snap.data();
        if (data.sellerId !== getPlayerDeviceId()) { showToast('You can only remove your own listings.'); return; }
        if (data.sold) { showToast('That card was already bought!'); refreshAuctionHouseUI(); return; }
        await fb.updateDoc(ref, { removed: true });
        if (data.cardKey) {
          state.collection[data.cardKey] = (state.collection[data.cardKey] || 0) + 1;
          window.__myActiveAuctionKeys.delete(data.cardKey);
          saveState();
          renderBinder();
        }
        try { sfxCoin(); } catch (_) {}
        showToast(`Removed ${data.cardName || 'card'} from auction — returned to your Binder!`);
        refreshAuctionHouseUI();
      } catch (err) {
        showToast(`Remove failed: ${err.message}`);
      }
    }

    // --- 41C. Fixed Turn-Based Live 1v1 Retro Bowl ---
    // Random coin flip chooses offense first; defense watches live and swaps on TD/FG/Turnover/Punt.
    let mpLiveMatchUnsub = null;
    let mpLastSeenOffense = null;

    createFirebaseRoom = async function() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is still connecting...'); return; }
      const code = genRoomCode();
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const firstOffense = Math.random() < 0.5 ? 'host' : 'guest';
      activeMpRoom = { code, role: 'host' };
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'rooms'), code), {
          hostName: myName,
          guestName: '',
          quarter: 1,
          clock: 30,
          status: 'waiting',
          offense: firstOffense,
          hostScore: 0,
          guestScore: 0,
          los: RB_FIELD.ezLeft + 25,
          down: 1,
          firstDown: RB_FIELD.ezLeft + 35,
          lastPlay: `Coin flip: ${firstOffense === 'host' ? myName : 'Opponent'} receives first!`,
          driveSeq: 1,
          createdAt: Date.now()
        });
        subscribeMpRoom(code, 'host');
        showToast(`Match created! Coin flip complete.`);
      } catch (err) {
        showToast(`Room error: ${err.message}`);
      }
    };

    function syncSpectatorOverlay(d, role) {
      const ov = document.getElementById('mpSpectatorOverlay');
      if (!ov) return;
      if (!rb || !rb.isLive1v1 || d.status === 'finished') {
        ov.classList.add('hidden');
        return;
      }
      const isMyOffense = (d.offense === role);
      if (isMyOffense) {
        ov.classList.add('hidden');
        return;
      }
      ov.classList.remove('hidden');
      const offName = d.offense === 'host' ? (d.hostName || 'HOST') : (d.guestName || 'OPPONENT');
      const losVal = Number(d.los || (RB_FIELD.ezLeft + 25));
      const fdVal = Number(d.firstDown || (losVal + 10));
      const toGo = Math.max(1, Math.round(fdVal - losVal));
      const pct = Math.max(5, Math.min(95, ((losVal - RB_FIELD.ezLeft) / 100) * 100));
      document.getElementById('mpSpecOffenseName').textContent = `${offName} ON OFFENSE`;
      document.getElementById('mpSpecLiveStatus').textContent = `${rbOrdinal(d.down || 1)} & ${toGo} • ${rbFormatSpot(losVal)}`;
      document.getElementById('mpSpecYardBar').style.width = `${pct}%`;
      document.getElementById('mpSpecLastPlay').textContent = d.lastPlay || 'Live drive in progress...';
    }

    function pushLive1v1State(extra = {}) {
      const fb = window.glFirebase;
      if (!fb || !rb || !rb.isLive1v1 || !rb.roomCode) return;
      const myRole = rb.mpRole;
      const payload = {
        [myRole === 'host' ? 'hostScore' : 'guestScore']: rb.uScore,
        quarter: rb.qtr,
        clock: Math.round(rb.clock),
        los: rb.los,
        down: rb.down,
        firstDown: rb.firstDown,
        ...extra
      };
      fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), rb.roomCode), payload).catch(() => {});
    }

    subscribeMpRoom = function(code, role) {
      const fb = window.glFirebase;
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      mpLastSeenOffense = null;
      document.getElementById('live1v1RoomPanel').classList.remove('hidden');
      document.getElementById('mpActiveCode').textContent = 'LIVE';
      document.getElementById('mpRoleTag').textContent = role.toUpperCase();
      document.getElementById('mpStatusBadge').textContent = 'Match Live';

      mpUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'rooms'), code), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const myOffense = d.offense === role;
        const offLabel = myOffense ? 'YOUR OFFENSE' : `${d.offense === 'host' ? (d.hostName || 'Host') : (d.guestName || 'Guest')} ON OFFENSE`;

        document.getElementById('mpHostName').textContent = d.hostName || 'Host';
        document.getElementById('mpGuestName').textContent = d.guestName || 'Waiting...';
        document.getElementById('mpHostPts').textContent = d.hostScore || 0;
        document.getElementById('mpGuestPts').textContent = d.guestScore || 0;
        document.getElementById('mpQuarterLabel').textContent = d.status === 'finished' ? 'FINAL' : `Q${d.quarter || 1} • ${offLabel}`;

        const promptEl = document.getElementById('mpTurnPrompt');
        const btn = document.getElementById('mpLaunchLiveBtn');
        if (d.status === 'waiting') {
          if (promptEl) promptEl.textContent = 'Waiting for your opponent to accept your invite...';
          if (btn) btn.classList.add('hidden');
        } else if (d.status === 'active') {
          if (promptEl) promptEl.textContent = myOffense
            ? '🎲 Coin flip / Possession: YOU are on OFFENSE!'
            : '👀 Opponent is on OFFENSE — watch live until they score or turn it over!';
          if (btn) btn.classList.remove('hidden');

          if (rb && rb.isLive1v1 && rb.roomCode === code) {
            rb.aScore = role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
            rb.qtr = Number(d.quarter || rb.qtr);
            rb.clock = Number(d.clock !== undefined ? d.clock : rb.clock);
            rb.isMyOffense = myOffense;

            if (mpLastSeenOffense !== d.offense) {
              mpLastSeenOffense = d.offense;
              if (myOffense) {
                rb.los = RB_FIELD.ezLeft + 25;
                rb.down = 1;
                rb.firstDown = rb.los + 10;
                rbSetupPlay(true);
                rbShowCallout('YOUR BALL!', '#34d399', 1.4);
                rbLogPlay('🔄 Possession swapped! YOU are now on OFFENSE.', true);
              } else {
                rb.phase = 'watching';
              }
            }
            syncSpectatorOverlay(d, role);
          }
        } else if (d.status === 'finished') {
          if (promptEl) promptEl.textContent = `FINAL SCORE: ${d.hostName} ${d.hostScore} – ${d.guestScore} ${d.guestName}`;
          if (btn) btn.classList.add('hidden');
          const ov = document.getElementById('mpSpectatorOverlay');
          if (ov) ov.classList.add('hidden');
          if (rb && rb.isLive1v1 && rb.phase !== 'gameover') {
            rb.aScore = role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
            rbFinishMatch();
          }
        }
      });
    };

    launchLive1v1RetroBowl = function() {
      if (!activeMpRoom || !activeMpRoom.code) return;
      const ovr = getSquadOvr();
      if (!ovr) { showToast('Auto-fill your lineup first!'); return; }
      const oppName = activeMpRoom.role === 'host'
        ? (document.getElementById('mpGuestName')?.textContent || 'OPPONENT')
        : (document.getElementById('mpHostName')?.textContent || 'OPPONENT');

      const opp = { name: oppName, aiOvr: Math.max(78, ovr), reward: 500, bonusPack: false };
      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rbLastTime = 0;
      mpLastSeenOffense = null;

      rb = {
        opp,
        ovr,
        isPlayoff: false,
        isLive1v1: true,
        roomCode: activeMpRoom.code,
        mpRole: activeMpRoom.role,
        isMyOffense: false,
        qtr: 1,
        isOT: false,
        clock: 30,
        uScore: 0,
        aScore: 0,
        los: RB_FIELD.ezLeft + 25,
        down: 1,
        firstDown: RB_FIELD.ezLeft + 35,
        phase: 'watching',
        cameraX: 8,
        flashText: '',
        flashTimer: 0,
        playName: 'DEEP POST',
        particles: [],
        shake: 0,
        time: 0
      };

      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = oppName;
      document.getElementById('playByPlay').innerHTML = '';
      document.getElementById('matchResultBanner').classList.add('hidden');

      rbBindInputs();
      rbSetupPlay(true);
      rb.phase = 'watching';
      rbLogPlay(`LIVE 1v1 RETRO BOWL vs ${oppName} — Coin flip decides first offense!`, true);
      rbRafId = requestAnimationFrame(rbLoop);

      // Sync current offense room doc immediately so coin flip applies right away
      const fb = window.glFirebase;
      if (fb) {
        fb.getDoc(fb.doc(fb.collection(fb.db, 'rooms'), activeMpRoom.code)).then(snap => {
          if (!snap.exists()) return;
          const d = snap.data();
          mpLastSeenOffense = d.offense;
          rb.isMyOffense = (d.offense === activeMpRoom.role);
          rb.aScore = activeMpRoom.role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
          if (rb.isMyOffense) {
            rbSetupPlay(true);
            rbShowCallout('YOU START ON OFFENSE!', '#34d399', 1.5);
          } else {
            rb.phase = 'watching';
          }
          syncSpectatorOverlay(d, activeMpRoom.role);
        }).catch(() => {});
      }

      if (live1v1SyncTimer) clearInterval(live1v1SyncTimer);
      live1v1SyncTimer = setInterval(() => {
        if (!rb || !rb.isLive1v1) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; return; }
        if (rb.isMyOffense && rb.phase !== 'gameover') {
          pushLive1v1State();
        }
      }, 900);

      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: IS_TOUCH_DEVICE ? 'auto' : 'smooth' });
      }, 40);
    };

    // Intercept possession swap in Live 1v1 instead of simulating an AI opponent drive!
    const __origRbStartOpp323 = rbStartOpponentDrive;
    rbStartOpponentDrive = function() {
      if (rb && rb.isLive1v1 && rb.roomCode) {
        const nextOffense = rb.mpRole === 'host' ? 'guest' : 'host';
        rb.isMyOffense = false;
        rb.phase = 'watching';
        const lastTxt = document.querySelector('#playByPlay > div')?.textContent || 'Possession swapped!';
        pushLive1v1State({
          offense: nextOffense,
          los: RB_FIELD.ezLeft + 25,
          down: 1,
          firstDown: RB_FIELD.ezLeft + 35,
          lastPlay: lastTxt
        });
        rbUpdateHUD();
        return;
      }
      __origRbStartOpp323();
    };


    /* =========================================================================
       42. v3.8.3: FULL FEATURE UPDATE
           - Auto-Skip Intro Setting
           - 1v1 Live Defensive Play Call (Blitz / Zone / Man)
           - Custom Playbook Builder + Hail Mary & QB Sneak
           - Post-Game Box Score & MVP + Top 3 Highlights Feed
           - Completion Badges (Team Sets / Rarity / Variant)
           - Auction House 24-Hr Timer, Highest Bid & Filters
           - Live Firestore Promo Codes (`promo_codes`)
           - Team Motto / Bio & Showcase Cards on Other Profiles
           - League Weekly Standings & Unread DM Indicators
       ========================================================================= */

    // --- 42A. Auto-Skip Intro ---
    function syncAutoSkipIntroUI() {
      const lbl = document.getElementById('autoSkipIntroLabel');
      if (lbl) {
        lbl.textContent = state.autoSkipIntro ? 'ON' : 'OFF';
        lbl.className = state.autoSkipIntro ? 'text-emerald-300 font-extrabold' : 'text-slate-400';
      }
    }
    function toggleAutoSkipIntro() {
      state.autoSkipIntro = !state.autoSkipIntro;
      saveState();
      syncAutoSkipIntroUI();
      showToast(state.autoSkipIntro ? 'Auto-Skip Intro ON' : 'Auto-Skip Intro OFF');
    }
    syncAutoSkipIntroUI();
    if (state.autoSkipIntro && typeof dismissIntroOverlay === 'function') {
      setTimeout(() => { try { dismissIntroOverlay(); } catch (_) {} }, 50);
    }

    // --- 42B. Add Hail Mary & QB Sneak to Playbook + Custom Playbook Builder ---
    if (!RB_PLAYBOOK.some(p => p.name === 'HAIL MARY')) {
      RB_PLAYBOOK.push(
        { name: 'HAIL MARY', wr: [[18, 0], [36, 2], [58, 0]], te: [[16, -2], [32, -4], [52, -2]], rb: [[10, 0], [22, 4], [40, 2]] },
        { name: 'QB SNEAK',  wr: [[4, 0], [8, 0], [12, 0]],   te: [[4, 0], [8, 0], [12, 0]],    rb: [[3, 0], [6, 0], [9, 0]] }
      );
    }

    function openPlaybookModal() {
      const list = document.getElementById('playbookChecksList');
      if (!list) return;
      const favs = new Set(Array.isArray(state.moneyPlays) ? state.moneyPlays : [0, 1, 2]);
      list.innerHTML = RB_PLAYBOOK.map((p, i) => `
        <label class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 cursor-pointer">
          <span class="font-bold text-white">${p.name}</span>
          <input type="checkbox" class="pb-chk accent-sky-400" value="${i}" ${favs.has(i) ? 'checked' : ''} />
        </label>
      `).join('');
      document.getElementById('playbookModal').classList.remove('hidden');
    }

    function saveCustomPlaybook() {
      const picked = Array.from(document.querySelectorAll('.pb-chk:checked')).map(el => parseInt(el.value, 10)).slice(0, 4);
      state.moneyPlays = picked.length ? picked : [0, 1, 2];
      saveState();
      document.getElementById('playbookModal').classList.add('hidden');
      showToast(`Saved ${state.moneyPlays.length} Money Plays to your Playbook!`);
    }

    // --- 42C. 1v1 Live Defensive Play Call (Blitz / Zone / Man) ---
    async function sendMpDefenseCall(call) {
      const fb = window.glFirebase;
      if (!fb || !activeMpRoom || !activeMpRoom.code) return;
      const labels = { blitz: '🔥 BLITZ (Fast Rush)', zone: '🛡️ ZONE (Stop Deep Pass)', man: '🔒 MAN (Tight Coverage)' };
      const tag = document.getElementById('mpSpecDefTag');
      if (tag) tag.textContent = `Defense Call: ${labels[call] || 'Balanced'}`;
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), activeMpRoom.code), {
          defCall: call,
          defCallAt: Date.now()
        });
        playTone(460, 0.08, 'triangle', 0.1);
        showToast(`Called ${call.toUpperCase()} defense!`);
      } catch (_) {}
    }

    // --- 42D. Post-Game Box Score, MVP & Top 3 Highlights ---
    function recordHighlight(label, yds) {
      if (!Array.isArray(state.highlights)) state.highlights = [];
      state.highlights.push({ label, yds: Math.round(yds || 0), date: new Date().toLocaleDateString() });
      state.highlights.sort((a, b) => b.yds - a.yds);
      state.highlights = state.highlights.slice(0, 3);
      saveState();
    }

    function renderProfileHighlightsAndBadges() {
      // Highlights
      const hlBox = document.getElementById('profileHighlightsList');
      if (hlBox) {
        const hs = Array.isArray(state.highlights) ? state.highlights : [];
        hlBox.innerHTML = hs.length
          ? hs.map((h, i) => `<div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800"><span><strong class="text-amber-300">#${i+1}</strong> ${h.label}</span><span class="font-mono text-emerald-300">${h.yds} YDS</span></div>`).join('')
          : '<div class="text-slate-400">Play Showdown or 1v1 games to record your top 3 biggest plays!</div>';
      }

      // Completion Badges
      const badges = computePlayerBadges();
      const bBox = document.getElementById('profileBadgesGrid');
      if (bBox) {
        bBox.innerHTML = badges.length
          ? badges.map(b => `<span class="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 font-bold text-[11px]">${b}</span>`).join('')
          : '<span class="text-slate-400 text-xs">Complete rarity tiers, teams, or win rings to earn badges!</span>';
      }
    }

    function computePlayerBadges() {
      const b = [];
      if ((state.rings || 0) >= 1) b.push(`💍 ${state.rings}x Champ`);
      if (getUniqueOwnedCount() >= 50) b.push('🗂️ 50+ Cards');
      if (getUniqueOwnedCount() >= 150) b.push('👑 Vault Master');
      if ((state.bestStreak || 0) >= 5) b.push('🔥 5+ Streak');
      ['common', 'rare', 'epic', 'legend', 'goat'].forEach(r => {
        const allR = PLAYERS.filter(p => p.rarity === r);
        if (allR.length && allR.every(p => getPlayerTotalOwned(p.id) > 0)) {
          b.push(`🏅 All ${r.toUpperCase()}`);
        }
      });
      return b;
    }

    function bragHighlightToChat() {
      const hs = Array.isArray(state.highlights) ? state.highlights : [];
      if (!hs.length) { showToast('Play a game first to earn a highlight!'); return; }
      const top = hs[0];
      postMessageToChat(`🎬 HIGHLIGHT: ${top.label} (${top.yds} YDS)!`);
      switchTab('chat');
    }

    const __origRbEndPlay330 = rbEndPlay;
    rbEndPlay = function(reason, gainedYds, turnover = false, scored = false) {
      if (rb) {
        if (!rb.stats) rb.stats = { passYds: 0, rushYds: 0, tds: 0, brokenTackles: 0 };
        if (gainedYds > 0) {
          if (rb.carrier && rb.carrier.id === 'rb') rb.stats.rushYds += Math.round(gainedYds);
          else rb.stats.passYds += Math.round(gainedYds);
        }
        if (scored) rb.stats.tds++;
        if (rb.carrier && rb.carrier.brokenTackles) rb.stats.brokenTackles = Math.max(rb.stats.brokenTackles, rb.carrier.brokenTackles);
        if (scored || gainedYds >= 30) {
          recordHighlight(scored ? `TD: ${reason}` : reason, Math.max(1, gainedYds));
        }
      }
      __origRbEndPlay330(reason, gainedYds, turnover, scored);
    };

    const __origRbFinish330 = rbFinishMatch;
    rbFinishMatch = function() {
      const stats = (rb && rb.stats) || { passYds: 0, rushYds: 0, tds: 0, brokenTackles: 0 };
      __origRbFinish330();
      const panel = document.getElementById('matchBoxScorePanel');
      const grid = document.getElementById('boxScoreStatsGrid');
      const mvpEl = document.getElementById('boxScoreMvpTag');
      if (panel && grid) {
        panel.classList.remove('hidden');
        const mvpPos = stats.rushYds >= stats.passYds ? 'RB' : 'QB/WR';
        const mvpBonus = 50;
        state.coins += mvpBonus;
        saveState();
        if (mvpEl) mvpEl.textContent = `MVP: ${mvpPos} (+${mvpBonus} 🪙)`;
        grid.innerHTML = `
          <div class="rounded-xl bg-slate-900 border border-slate-800 p-2"><div class="text-[9px] text-slate-400">PASS YDS</div><div class="font-display text-2xl text-sky-300">${stats.passYds}</div></div>
          <div class="rounded-xl bg-slate-900 border border-slate-800 p-2"><div class="text-[9px] text-slate-400">RUSH YDS</div><div class="font-display text-2xl text-emerald-300">${stats.rushYds}</div></div>
          <div class="rounded-xl bg-slate-900 border border-slate-800 p-2"><div class="text-[9px] text-slate-400">TDS</div><div class="font-display text-2xl text-amber-300">${stats.tds}</div></div>
          <div class="rounded-xl bg-slate-900 border border-slate-800 p-2"><div class="text-[9px] text-slate-400">BROKEN TKL</div><div class="font-display text-2xl text-fuchsia-300">${stats.brokenTackles}</div></div>
        `;
      }
    };

    // --- 42E. Auction House: 24-Hr Timer, Highest Bid & Filters ---
    refreshAuctionHouseUI = async function() {
      const grid = document.getElementById('auctionListingsGrid');
      const fb = window.glFirebase;
      if (!grid || !fb) return;
      const myId = getPlayerDeviceId();
      const qSearch = (document.getElementById('auctionSearchInput')?.value || '').trim().toLowerCase();
      const qRar = document.getElementById('auctionRarityFilter')?.value || 'all';
      const qVar = document.getElementById('auctionVariantFilter')?.value || 'all';
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'auctions'), fb.orderBy('createdAt', 'desc'), fb.limit(50)));
        const now = Date.now();
        const items = [];
        const myKeys = new Set();
        snap.forEach(d => {
          const x = d.data();
          const exp = x.expiresAt || (Number(x.createdAt || now) + 86400000);
          if (!x.sold && !x.removed && exp > now) {
            if (x.sellerId === myId && x.cardKey) myKeys.add(x.cardKey);
            const { playerId, variant } = parseCardKey(x.cardKey || '');
            const pObj = PLAYERS.find(p => p.id === playerId);
            if (qSearch && !(x.cardName || '').toLowerCase().includes(qSearch)) return;
            if (qRar !== 'all' && (!pObj || pObj.rarity !== qRar)) return;
            if (qVar !== 'all' && variant !== qVar) return;
            items.push({ id: d.id, expiresAt: exp, ...x });
          }
        });
        window.__myActiveAuctionKeys = myKeys;
        if (!items.length) {
          grid.innerHTML = '<div class="col-span-full text-slate-400 text-center py-4">No active auction listings match your filter.</div>';
          return;
        }
        grid.innerHTML = items.map(it => {
          const isMine = it.sellerId === myId;
          const hrsLeft = Math.max(1, Math.round((it.expiresAt - now) / 3600000));
          const curBid = Number(it.highestBid || 0);
          const buyBtn = isMine
            ? `<button type="button" onclick="removeAuctionListing('${it.id}')" class="w-full py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/60 text-rose-200 font-extrabold text-[11px]">🗑️ Remove</button>`
            : `<div class="flex gap-1.5">
                <button type="button" onclick="buyAuctionListing('${it.id}')" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[10px]">Buy ${Number(it.price || 500).toLocaleString()}</button>
                <button type="button" onclick="placeAuctionBid('${it.id}', ${Math.max(curBid + 50, Math.round((it.price || 500) * 0.7))})" class="px-2.5 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 font-extrabold text-[10px]">Bid</button>
              </div>`;
          const { playerId: aucPid } = parseCardKey(it.cardKey || '');
          const aucPl = PLAYERS.find(x => x.id === aucPid);
          const aucCol = getRarityAccent(aucPl ? aucPl.rarity : 'rare');
          return `
            <div class="ui-tile-refined rounded-2xl p-3 flex flex-col justify-between gap-2.5 ${isMine ? 'border-amber-400/60' : ''}" style="border-left: 3.5px solid ${aucCol};">
              <div class="space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="font-bold text-white truncate">${it.cardName || 'Card'}</div>
                    <div class="text-[10px] text-slate-400 truncate">${it.variantLabel || 'Normal'} • ${it.sellerName || 'Player'}</div>
                  </div>
                  <div class="flex flex-col items-end shrink-0 gap-0.5">
                    <span class="px-1.5 py-0.5 rounded bg-slate-950 border font-display text-lg leading-none" style="border-color:${aucCol}; color:${aucCol};">${it.ovr || 80}</span>
                    <span class="text-[9px] font-mono text-sky-300">${hrsLeft}h left</span>
                  </div>
                </div>
                ${curBid > 0 ? `<div class="text-[10px] text-amber-300 font-bold bg-amber-400/10 border border-amber-400/25 rounded-lg px-2 py-0.5">Top Bid: ${curBid.toLocaleString()} 🪙 (${it.bidderName || 'Player'})</div>` : ''}
              </div>
              ${buyBtn}
            </div>
          `;
        }).join('');
      } catch (err) {
        grid.innerHTML = `<div class="col-span-full text-slate-400 text-center py-3">Auction House syncing...</div>`;
      }
    };

    async function placeAuctionBid(listingId, suggestedBid) {
      const fb = window.glFirebase;
      if (!fb) return;
      const amt = Math.max(suggestedBid, parseInt(prompt(`Enter your bid in Coins (min ${suggestedBid}):`, String(suggestedBid)), 10) || 0);
      if (!amt || amt < suggestedBid) return;
      if (state.coins < amt) { showToast(`Need ${amt.toLocaleString()} Coins to bid!`); return; }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'auctions'), listingId), {
          highestBid: amt,
          bidderId: getPlayerDeviceId(),
          bidderName: myName
        });
        showToast(`Placed bid of ${amt.toLocaleString()} Coins!`);
        refreshAuctionHouseUI();
      } catch (err) {
        showToast(`Bid failed: ${err.message}`);
      }
    }

    // --- 42F. Live Firestore Promo Codes (`promo_codes` collection) ---
    redeemPromoCode = async function() {
      const inp = document.getElementById('promoCodeInput');
      const code = (inp?.value || '').trim().toUpperCase();
      if (!code) { showToast('Enter a promo code first.'); return; }
      if (!Array.isArray(state.redeemedCodes)) state.redeemedCodes = [];
      if (state.redeemedCodes.includes(code)) { showToast('You already redeemed that code!'); return; }
      const fb = window.glFirebase;
      if (fb) {
        try {
          const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'promo_codes'), code));
          if (snap.exists()) {
            const d = snap.data();
            if (d.active === false || (d.expiresAt && Number(d.expiresAt) < Date.now())) {
              showToast('That promo code has expired.');
              return;
            }
            const coins = Number(d.coins || 0);
            const gems = Number(d.gems || 0);
            const packs = Number(d.packs || 0);
            state.coins += coins;
            state.gems = (state.gems || 0) + gems;
            state.freePacks = (state.freePacks || 0) + packs;
            state.redeemedCodes.push(code);
            saveState();
            if (inp) inp.value = '';
            sfxStadiumHype();
            showToast(`🎉 Redeemed ${code}! +${coins} 🪙 +${gems} 💎 +${packs} Pack(s)!`);
            return;
          }
        } catch (_) {}
      }
      showToast('Invalid or expired promo code.');
    };

    // --- 42G. Motto, Badges & Pinned Showcase Cards on Profile + Other Profiles ---
    const __origRenderProf330 = renderProfilePage;
    renderProfilePage = function() {
      __origRenderProf330();
      const mInp = document.getElementById('profileMottoInput');
      if (mInp) mInp.value = state.squadMotto || '';
      renderProfileHighlightsAndBadges();
    };

    const __origSaveProf330 = saveProfileCustomization;
    saveProfileCustomization = function() {
      const mInp = document.getElementById('profileMottoInput');
      if (mInp) state.squadMotto = mInp.value.trim().slice(0, 80);
      __origSaveProf330();
    };

    const __origSubmitScore330 = submitGlobalScore;
    submitGlobalScore = async function() {
      const res = await __origSubmitScore330();
      const fb = window.glFirebase;
      if (fb) {
        try {
          await fb.setDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), getPlayerDeviceId()), {
            motto: state.squadMotto || '',
            badges: computePlayerBadges(),
            showcase: (state.favorites || []).slice(0, 5),
            updatedAt: Date.now()
          }, { merge: true });
        } catch (_) {}
      }
      return res;
    };

    const __origOpenOther330 = openOtherPlayerProfile;
    openOtherPlayerProfile = async function(playerId, fallbackName = 'Player', fallbackLogo = '🏈', fallbackOvr = 80) {
      await __origOpenOther330(playerId, fallbackName, fallbackLogo, fallbackOvr);
      const mottoEl = document.getElementById('otherProfileMotto');
      const badgesEl = document.getElementById('otherProfileBadges');
      const scGrid = document.getElementById('otherProfileShowcaseGrid');
      const fb = window.glFirebase;
      if (!fb || !playerId) return;
      try {
        const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), playerId));
        const d = snap.exists() ? snap.data() : {};
        if (mottoEl) mottoEl.textContent = d.motto ? `"${d.motto}"` : 'No team motto set yet.';
        if (badgesEl) {
          const bs = Array.isArray(d.badges) ? d.badges : [];
          badgesEl.innerHTML = bs.map(b => `<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 font-bold text-[10px]">${b}</span>`).join('');
        }
        if (scGrid) {
          const keys = Array.isArray(d.showcase) ? d.showcase.slice(0, 5) : [];
          scGrid.innerHTML = keys.length
            ? keys.map(k => {
                const { playerId: pid, variant } = parseCardKey(k);
                const p = PLAYERS.find(x => x.id === pid);
                return p ? createCardHTML(p, { variant }) : '';
              }).join('')
            : '<div class="col-span-full text-slate-400 text-xs">No showcase cards pinned yet.</div>';
        }
      } catch (_) {}
    };

    // --- 42H. League Weekly Standings ---
    const __origSubLeague330 = subscribeCurrentLeague;
    subscribeCurrentLeague = function(code) {
      __origSubLeague330(code);
      const fb = window.glFirebase;
      if (!fb || !code) return;
      fb.getDoc(fb.doc(fb.collection(fb.db, 'leagues'), code)).then(snap => {
        if (!snap.exists()) return;
        const bar = document.getElementById('leagueWeeklyStandingsBar');
        if (!bar) return;
        const members = Array.isArray(snap.data().members) ? [...snap.data().members] : [];
        members.sort((a, b) => Number(b.score || (b.ovr || 80) * 15) - Number(a.score || (a.ovr || 80) * 15));
        const top = members[0];
        if (top) {
          bar.textContent = `🏆 Weekly League Leader: ${top.name} (${Number(top.score || (top.ovr || 80) * 15).toLocaleString()} PTS) • ${members.length} team(s) competing`;
        }
      }).catch(() => {});
    };

    // --- 42I. Unread DM Dot Clearing ---
    const __origSetChatCh330 = setChatChannel;
    setChatChannel = function(ch) {
      if (ch === 'dm') {
        const d1 = document.getElementById('navChatUnreadDot');
        const d2 = document.getElementById('dmUnreadDot');
        if (d1) d1.classList.add('hidden');
        if (d2) d2.classList.add('hidden');
      }
      __origSetChatCh330(ch);
    };


    /* =========================================================================
       43. v3.8.3:
           - X-Factor / Signature Abilities
           - Two-Point Conversions & Onside Kicks
           - True Weather Gameplay Effects
           - Practice / Freeplay Mode
           - Card Evolution (Play-to-Upgrade)
           - Pull History Log (Last 20)
           - Trade Block (Toggle & Other Profiles)
           - Hourly Flash Deals
           - 1v1 Live Crowd Reactions
           - Global Community Goal (`config/community_goal`)
           - Live Polls from Chcknlrd (`config/live_poll`)
           - League Commissioner Announcements
           - Stadium Jukebox Music Toggle
       ========================================================================= */

    // --- 43A. X-Factor / Signature Abilities ---
    function getCardXFactor(p) {
      if (!p || (p.rarity !== 'legend' && p.rarity !== 'goat')) return null;
      if (p.pos === 'QB') return { name: 'Cannon Arm', icon: '⚡', desc: '+18% throw power & faster pass speed' };
      if (p.pos === 'RB') return { name: 'Truck Stick', icon: '💪', desc: '+15% broken-tackle chance' };
      if (p.pos === 'WR' || p.pos === 'TE') return { name: "Moss'd", icon: '🙌', desc: 'Larger catch radius on deep balls' };
      return { name: 'Lockdown', icon: '🔒', desc: 'Tighter coverage & fewer opp TDs' };
    }

    const __origOpenInspect340 = openInspectModal;
    openInspectModal = function(id, variant = 'normal') {
      __origOpenInspect340(id, variant);
      const p = PLAYERS.find(x => x.id === id);
      const xf = getCardXFactor(p);
      const xfEl = document.getElementById('inspectXFactorBadge');
      if (xfEl) {
        if (xf) {
          xfEl.textContent = `${xf.icon} X-Factor: ${xf.name} — ${xf.desc}`;
          xfEl.classList.remove('hidden');
        } else {
          xfEl.classList.add('hidden');
        }
      }
      refreshTradeBlockBtnUI();
    };

    // --- 43B. Trade Block ---
    function refreshTradeBlockBtnUI() {
      const btn = document.getElementById('inspectTradeBlockBtn');
      if (!btn || !inspectedPlayerId) return;
      if (!Array.isArray(state.tradeBlock)) state.tradeBlock = [];
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const onBlock = state.tradeBlock.includes(key);
      btn.textContent = onBlock ? '✅ On Trade Block (Remove)' : '🔄 Add to Trade Block';
    }

    function toggleTradeBlockCard() {
      if (!inspectedPlayerId) return;
      if (!Array.isArray(state.tradeBlock)) state.tradeBlock = [];
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const idx = state.tradeBlock.indexOf(key);
      if (idx !== -1) {
        state.tradeBlock.splice(idx, 1);
        showToast('Removed from your Trade Block.');
      } else {
        if (state.tradeBlock.length >= 6) { showToast('Trade Block holds up to 6 cards.'); return; }
        state.tradeBlock.push(key);
        showToast('Added to your Trade Block!');
      }
      saveState();
      refreshTradeBlockBtnUI();
      if (typeof submitGlobalScore === 'function') submitGlobalScore();
    }

    const __origSubmit340 = submitGlobalScore;
    submitGlobalScore = async function() {
      const res = await __origSubmit340();
      const fb = window.glFirebase;
      if (fb) {
        try {
          await fb.setDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), getPlayerDeviceId()), {
            tradeBlock: (state.tradeBlock || []).slice(0, 6)
          }, { merge: true });
        } catch (_) {}
      }
      return res;
    };

    const __origOpenOther340 = openOtherPlayerProfile;
    openOtherPlayerProfile = async function(playerId, fallbackName = 'Player', fallbackLogo = '🏈', fallbackOvr = 80) {
      await __origOpenOther340(playerId, fallbackName, fallbackLogo, fallbackOvr);
      const tbGrid = document.getElementById('otherProfileTradeBlockGrid');
      const fb = window.glFirebase;
      if (!tbGrid || !fb || !playerId) return;
      try {
        const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), playerId));
        const keys = (snap.exists() && Array.isArray(snap.data().tradeBlock)) ? snap.data().tradeBlock : [];
        tbGrid.innerHTML = keys.length
          ? keys.map(k => {
              const { playerId: pid, variant } = parseCardKey(k);
              const p = PLAYERS.find(x => x.id === pid);
              return p ? `<span class="px-2.5 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/55 text-fuchsia-100 font-bold text-[11px]">${p.name} (${VARIANTS[variant]?.label || variant})</span>` : '';
            }).join('')
          : '<span class="text-slate-400 text-xs">No cards on Trade Block.</span>';
      } catch (_) {}
    };

    // --- 43C. Pull History Log (Last 20) ---
    function recordPullHistory(cards) {
      if (!Array.isArray(state.pullHistory)) state.pullHistory = [];
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      cards.forEach(c => {
        state.pullHistory.unshift({ name: c.name, rarity: c.rarity, variant: c.variant || 'normal', time: ts });
      });
      state.pullHistory = state.pullHistory.slice(0, 20);
      saveState();
      renderPullHistoryUI();
    }

    function renderPullHistoryUI() {
      const box = document.getElementById('pullHistoryList');
      if (!box) return;
      const list = Array.isArray(state.pullHistory) ? state.pullHistory : [];
      if (!list.length) {
        box.innerHTML = '<div class="text-slate-400 py-2">Open a pack to start tracking your pull history!</div>';
        return;
      }
      box.innerHTML = list.map(h => `
        <div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800">
          <span><strong class="${h.rarity === 'goat' ? 'text-rose-400' : h.rarity === 'legend' ? 'text-sky-300' : h.rarity === 'epic' ? 'text-amber-300' : 'text-slate-200'}">${h.name}</strong> <span class="text-[10px] text-slate-400 uppercase">${h.rarity} • ${h.variant}</span></span>
          <span class="text-[10px] font-mono text-slate-500">${h.time}</span>
        </div>
      `).join('');
    }

    const __origRenderBinder340 = renderBinder;
    renderBinder = function() {
      __origRenderBinder340();
      renderPullHistoryUI();
    };

    // Hook ripOpenPack to log pulls & increment Global Community Goal
    const __origRip340 = ripOpenPack;
    ripOpenPack = function() {
      __origRip340();
      setTimeout(() => {
        if (currentPulledCards && currentPulledCards.length) recordPullHistory(currentPulledCards);
        incrementCommunityGoal();
      }, 1350);
    };

    // --- 43D. Practice / Freeplay Mode ---
    function startPracticeMatch() {
      const ovr = getSquadOvr() || 80;
      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rbLastTime = 0;
      rb = {
        opp: { name: 'PRACTICE D', aiOvr: Math.max(70, ovr - 12), reward: 0, bonusPack: false },
        ovr, isPlayoff: false, isPractice: true, qtr: 1, isOT: false, clock: 99,
        uScore: 0, aScore: 0, los: RB_FIELD.ezLeft + 25, down: 1, firstDown: RB_FIELD.ezLeft + 35,
        phase: 'pre_snap', cameraX: 8, flashText: '', flashTimer: 0, playName: 'DEEP POST',
        particles: [], shake: 0, time: 0
      };
      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = 'PRACTICE D';
      document.getElementById('playByPlay').innerHTML = '';
      document.getElementById('matchResultBanner').classList.add('hidden');
      rbBindInputs();
      rbSetupPlay(true);
      rbLogPlay('Practice Field (Free) — Test your plays, throws, Jukes & Dives!', true);
      rbRafId = requestAnimationFrame(rbLoop);
      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 110;
        window.scrollTo({ top: Math.max(0, y), behavior: IS_TOUCH_DEVICE ? 'auto' : 'smooth' });
      }, 40);
    }

    // --- 43E. Post-TD Conversion (XP vs 2-PT) & Onside Kick ---
    // v3.8.3 FIX: Removed duplicate rbEndPlay wrapper that fell through to the v3.1.0
    // handler on the next animation frame and double-counted touchdowns (+12 instead of +6).
    let pendingTdConversion = false;

    function resolveTdConversion(pts) {
      document.getElementById('tdConvModal').classList.add('hidden');
      pendingTdConversion = false;
      if (!rb) return;
      if (pts === 1) {
        const good = Math.random() < 0.92;
        if (good) { rb.uScore += 1; rbShowCallout('XP GOOD! +1', '#34d399', 1.1); rbLogPlay('Extra point kick is GOOD (+1)!', true); }
        else { rbShowCallout('XP MISSED', '#fb7185', 1.1); rbLogPlay('Extra point missed!', false); }
      } else {
        const good = Math.random() < 0.52;
        if (good) { rb.uScore += 2; rbShowCallout('2-PT GOOD! +2', '#fde047', 1.2); rbLogPlay('2-Point conversion GOOD (+2)!', true); sfxCoin(); }
        else { rbShowCallout('2-PT FAILED', '#fb7185', 1.2); rbLogPlay('2-Point conversion stopped!', false); }
      }
      rbUpdateHUD();
      rbStartOpponentDrive();
    }

    function rbActionOnsideKick() {
      if (!rb || rb.phase !== 'pre_snap') return;
      const recovered = Math.random() < 0.32;
      if (recovered) {
        rb.los = RB_FIELD.ezLeft + 48;
        rb.down = 1;
        rb.firstDown = rb.los + 10;
        sfxStadiumHype();
        rbShowCallout('ONSIDE RECOVERED!', '#fde047', 1.6);
        rbLogPlay('🔥 Recovered the ONSIDE KICK at midfield!', true);
        rbSetupPlay(true);
      } else {
        rbShowCallout('ONSIDE FAILED', '#fb7185', 1.3);
        rbLogPlay('Onside kick recovered by opponent.', false);
        rbStartOpponentDrive();
      }
    }

    const __origRbUpdateHUD340 = rbUpdateHUD;
    rbUpdateHUD = function() {
      __origRbUpdateHUD340();
      const osBtn = document.getElementById('rbOnsideBtn');
      if (osBtn && rb) {
        osBtn.classList.toggle('hidden', !(rb.phase === 'pre_snap' && rb.qtr === 4 && rb.uScore < rb.aScore));
      }
    };

    // --- 43F. True Weather Gameplay Effects ---
    const __origRbUpdate340 = rbUpdate;
    rbUpdate = function(dt) {
      if (rb && rb.weather === 'wind' && rb.phase === 'air' && rb.ball) {
        rb.ball.targetY = Math.max(RB_FIELD.topPad + 1, Math.min(RB_FIELD.worldH - RB_FIELD.botPad - 1, rb.ball.targetY + Math.sin(rb.time * 2) * 0.04));
      }
      if (rb && rb.weather === 'snow' && rb.defenders) {
        rb.defenders.forEach(d => { if (!d.__snowApplied) { d.spd *= 0.9; d.__snowApplied = true; } });
      }
      __origRbUpdate340(dt);
    };

    // --- 43G. Card Evolution (Play-to-Upgrade) ---
    const __origRbFinish340 = rbFinishMatch;
    rbFinishMatch = function() {
      if (rb && !rb.isPractice) {
        if (!state.cardMatchXp || typeof state.cardMatchXp !== 'object') state.cardMatchXp = {};
        SLOTS.forEach(slot => {
          const rawKey = state.lineup[slot];
          if (!rawKey) return;
          state.cardMatchXp[rawKey] = (state.cardMatchXp[rawKey] || 0) + 1;
          const { playerId, variant } = parseCardKey(rawKey);
          if (variant === 'normal' && state.cardMatchXp[rawKey] >= 3) {
            const holoKey = getCardKey(playerId, 'holo');
            state.collection[holoKey] = (state.collection[holoKey] || 0) + 1;
            state.lineup[slot] = holoKey;
            state.cardMatchXp[rawKey] = 0;
            const p = PLAYERS.find(x => x.id === playerId);
            if (p) showToast(`✨ ${p.name} evolved from Normal → HOLO FOIL!`);
          }
        });
        saveState();
      }
      __origRbFinish340();
    };

    // --- 43H. Hourly Flash Deals ---
    function getHourlyFlashDeal() {
      const hourSlot = Math.floor(Date.now() / 3600000);
      const deals = [
        { id: 'fd_charm',  title: '🍀 Lucky Charm (40% OFF)', desc: '+20% Gem upgrade odds', cost: 5, cur: 'gems', grant: () => { state.luckyCharms = (state.luckyCharms || 0) + 1; } },
        { id: 'fd_packs',  title: '🎁 3x Starter Packs',      desc: 'Bundle discount!',      cost: 450, cur: 'coins', grant: () => { state.freePacks = (state.freePacks || 0) + 3; } },
        { id: 'fd_gems',   title: '💎 3 Gems Flash Deal',     desc: 'Limited hourly price',  cost: 1800, cur: 'coins', grant: () => { state.gems = (state.gems || 0) + 3; } },
        { id: 'fd_legend', title: '🌟 Random Legend Card',    desc: 'Instant binder signing', cost: 750, cur: 'coins', grant: () => {
          const pool = PLAYERS.filter(p => p.rarity === 'legend');
          const pick = pool[hourSlot % pool.length] || PLAYERS[0];
          state.collection[getCardKey(pick.id, 'normal')] = (state.collection[getCardKey(pick.id, 'normal')] || 0) + 1;
        }}
      ];
      return { slot: hourSlot, ...deals[hourSlot % deals.length] };
    }

    function renderHourlyFlashDeal() {
      const d = getHourlyFlashDeal();
      const tEl = document.getElementById('flashDealTitle');
      const dEl = document.getElementById('flashDealDesc');
      const btn = document.getElementById('flashDealBuyBtn');
      const timerEl = document.getElementById('flashDealTimer');
      if (tEl) tEl.textContent = d.title;
      if (dEl) dEl.textContent = d.desc;
      if (timerEl) {
        const rem = Math.max(0, (d.slot + 1) * 3600000 - Date.now());
        const m = String(Math.floor(rem / 60000)).padStart(2, '0');
        const s = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
        timerEl.textContent = `${m}:${s}`;
      }
      if (btn) {
        const bought = state.lastFlashDealSlot === d.slot;
        btn.disabled = bought;
        btn.textContent = bought ? 'Claimed ✓' : `Buy (${d.cost.toLocaleString()} ${d.cur === 'gems' ? '💎' : '🪙'})`;
      }
    }

    function buyHourlyFlashDeal() {
      const d = getHourlyFlashDeal();
      if (state.lastFlashDealSlot === d.slot) { showToast('Already claimed this hour!'); return; }
      if (d.cur === 'gems') {
        if ((state.gems || 0) < d.cost) { showToast(`Need ${d.cost} Gems!`); return; }
        state.gems -= d.cost;
      } else {
        if (state.coins < d.cost) { showToast(`Need ${d.cost.toLocaleString()} Coins!`); return; }
        state.coins -= d.cost;
      }
      d.grant();
      state.lastFlashDealSlot = d.slot;
      saveState();
      sfxStadiumHype();
      showToast(`Claimed Flash Deal: ${d.title}!`);
      renderHourlyFlashDeal();
    }
    setInterval(renderHourlyFlashDeal, 1000);

    // --- 43I. 1v1 Live Crowd Reactions ---
    async function sendMpReaction(emoji) {
      const fb = window.glFirebase;
      if (!fb || !activeMpRoom || !activeMpRoom.code) return;
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), activeMpRoom.code), {
          reaction: emoji,
          reactionAt: Date.now()
        });
      } catch (_) {}
    }

    let lastSeenReactionAt = 0;
    const __origSubMp340 = subscribeMpRoom;
    subscribeMpRoom = function(code, role) {
      __origSubMp340(code, role);
      const fb = window.glFirebase;
      if (!fb) return;
      fb.onSnapshot(fb.doc(fb.collection(fb.db, 'rooms'), code), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        if (d.reaction && d.reactionAt && d.reactionAt !== lastSeenReactionAt) {
          lastSeenReactionAt = d.reactionAt;
          const el = document.getElementById('rbReactionPop');
          if (el) {
            el.textContent = d.reaction;
            el.classList.remove('hidden', 'reaction-pop');
            void el.offsetWidth;
            el.classList.add('reaction-pop');
            setTimeout(() => el.classList.add('hidden'), 1850);
          }
        }
      }, () => {});
    };

    // --- 43J. Global Community Goal & Live Polls ---
    async function incrementCommunityGoal() {
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'config'), 'community_goal');
        const snap = await fb.getDoc(ref);
        const cur = snap.exists() ? Number(snap.data().count || 0) : 0;
        const goal = snap.exists() ? Number(snap.data().goal || 500) : 500;
        await fb.setDoc(ref, { count: cur + 1, goal, updatedAt: Date.now() }, { merge: true });
      } catch (_) {}
    }

    function claimCommunityGoalReward() {
      const slot = localStorage.getItem('gl_comm_goal_claimed') || '';
      if (slot === 'v340') { showToast('Already claimed!'); return; }
      localStorage.setItem('gl_comm_goal_claimed', 'v340');
      state.freePacks = (state.freePacks || 0) + 1;
      saveState();
      sfxStadiumHype();
      showToast('🎁 Claimed 1 Free Pack from the Community Goal!');
      const btn = document.getElementById('commGoalClaimBtn');
      if (btn) btn.classList.add('hidden');
    }

    function subscribeCommunityAndPolls() {
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'community_goal'), (snap) => {
          const d = snap.exists() ? snap.data() : { count: 0, goal: 500 };
          const count = Number(d.count || 0);
          const goal = Number(d.goal || 500);
          const pct = Math.min(100, Math.round((count / goal) * 100));
          const tEl = document.getElementById('commGoalCountText');
          const bEl = document.getElementById('commGoalBar');
          const cBtn = document.getElementById('commGoalClaimBtn');
          if (tEl) tEl.textContent = `${count.toLocaleString()} / ${goal.toLocaleString()} Packs`;
          if (bEl) bEl.style.width = `${pct}%`;
          if (cBtn) {
            const done = count >= goal && localStorage.getItem('gl_comm_goal_claimed') !== 'v340';
            cBtn.classList.toggle('hidden', !done);
          }
        }, () => {});
      } catch (_) {}

      try {
        fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'live_poll'), (snap) => {
          const card = document.getElementById('livePollCard');
          if (!card) return;
          if (!snap.exists() || snap.data().active === false) { card.classList.add('hidden'); return; }
          const d = snap.data();
          card.classList.remove('hidden');
          const qEl = document.getElementById('livePollQuestion');
          const oEl = document.getElementById('livePollOptions');
          const totEl = document.getElementById('livePollVotesTotal');
          const opts = Array.isArray(d.options) ? d.options : [];
          const votes = Array.isArray(d.votes) ? d.votes : opts.map(() => 0);
          const total = votes.reduce((a, b) => a + Number(b || 0), 0);
          if (qEl) qEl.textContent = d.question || 'Community Poll';
          if (totEl) totEl.textContent = `${total} vote${total === 1 ? '' : 's'}`;
          const votedId = localStorage.getItem('gl_poll_voted_' + (d.id || '1'));
          if (oEl) {
            oEl.innerHTML = opts.map((opt, idx) => {
              const v = Number(votes[idx] || 0);
              const pct = total ? Math.round((v / total) * 100) : 0;
              return `<button type="button" onclick="voteInLivePoll('${d.id || '1'}', ${idx})" ${votedId ? 'disabled' : ''} class="w-full text-left px-3 py-2 rounded-xl bg-slate-900/90 hover:border-fuchsia-400 border border-slate-700 transition">
                <div class="flex justify-between font-bold text-slate-100"><span>${opt}</span><span class="text-fuchsia-300">${pct}%</span></div>
                <div class="w-full h-1 rounded-full bg-slate-800 mt-1 overflow-hidden"><div class="h-full bg-fuchsia-400" style="width:${pct}%"></div></div>
              </button>`;
            }).join('');
          }
        }, () => {});
      } catch (_) {}
    }

    async function voteInLivePoll(pollId, optIdx) {
      const fb = window.glFirebase;
      if (!fb) return;
      if (localStorage.getItem('gl_poll_voted_' + pollId)) { showToast('You already voted!'); return; }
      try {
        const ref = fb.doc(fb.collection(fb.db, 'config'), 'live_poll');
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) return;
        const d = snap.data();
        const votes = Array.isArray(d.votes) ? [...d.votes] : (d.options || []).map(() => 0);
        votes[optIdx] = Number(votes[optIdx] || 0) + 1;
        await fb.updateDoc(ref, { votes });
        localStorage.setItem('gl_poll_voted_' + pollId, '1');
        showToast('Thanks for voting!');
      } catch (_) {}
    }

    // --- 43K. League Commissioner Announcements ---
    const __origSubLeague340 = subscribeCurrentLeague;
    subscribeCurrentLeague = function(code) {
      __origSubLeague340(code);
      const fb = window.glFirebase;
      if (!fb || !code) return;
      fb.getDoc(fb.doc(fb.collection(fb.db, 'leagues'), code)).then(snap => {
        if (!snap.exists()) return;
        const d = snap.data();
        const txt = document.getElementById('leagueCommAnnouncementText');
        const btn = document.getElementById('editLeagueCommBtn');
        if (txt) txt.textContent = d.announcement ? `📢 Commissioner: ${d.announcement}` : '📢 Commissioner Note: Welcome to the league!';
        if (btn) btn.classList.toggle('hidden', d.ownerId !== getPlayerDeviceId());
      }).catch(() => {});
    };

    async function editLeagueAnnouncement() {
      const fb = window.glFirebase;
      if (!fb || !currentLeagueId) return;
      const msg = prompt('Enter pinned announcement for your league (max 120 chars):', '');
      if (msg === null) return;
      try {
        await fb.updateDoc(fb.doc(fb.collection(fb.db, 'leagues'), currentLeagueId), {
          announcement: msg.trim().slice(0, 120)
        });
        showToast('League announcement updated!');
      } catch (err) {
        showToast('Error: ' + err.message);
      }
    }

    // --- 43L. Stadium Jukebox Music Toggle (subtle retro organ loop) ---
    let jukeboxOn = false;
    let jukeboxTimer = null;
    function toggleJukeboxMusic() {
      jukeboxOn = !jukeboxOn;
      const lbl = document.getElementById('jukeboxMusicLabel');
      if (lbl) {
        lbl.textContent = jukeboxOn ? 'ON' : 'OFF';
        lbl.className = jukeboxOn ? 'text-emerald-300 font-extrabold' : 'text-slate-400';
      }
      if (jukeboxOn) {
        const notes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 392.00, 440.00];
        let step = 0;
        jukeboxTimer = setInterval(() => {
          if (!jukeboxOn) return;
          try { playTone(notes[step % notes.length], 0.22, 'triangle', 0.035); } catch (_) {}
          step++;
        }, 420);
        showToast('Stadium Jukebox ON 🎵');
      } else {
        if (jukeboxTimer) { clearInterval(jukeboxTimer); jukeboxTimer = null; }
        showToast('Stadium Jukebox OFF');
      }
    }

    const __origFbReady340 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady340 === 'function') __origFbReady340();
      subscribeCommunityAndPolls();
      renderHourlyFlashDeal();
    };


    /* =========================================================================
       44. v3.8.3:
           - Remove / Delete Inbox Messages (permanently from Firestore)
           - Full-Width Searchable Trade Hub (no dropdown menus!) + Counter-Offers
           - Pinned Status / Trash Talk Line
           - Mutual Friend Online Indicator (green dot)
           - Card Wishlist (up to 3 cards on profile & other profiles)
           - League-Only 4-Player Mini Tournament
           - Head-to-Head Rivalry Tracker
           - Global Pull Ticker (`config/pull_ticker`)
           - Post-Game GG & Rematch Buttons
           - Invite-a-Friend Referral Code (+250 Coins & 1 Free Pack)
           - Copy My Profile Card Brag Summary
       ========================================================================= */

    // --- 44A. Remove / Delete Inbox Messages ---
    async function deleteInboxMessage(itemId) {
      const fb = window.glFirebase;
      inboxItems = inboxItems.filter(x => x.id !== itemId);
      updateInboxBadge();
      renderInboxList();
      if (fb) {
        try {
          await fb.deleteDoc(fb.doc(fb.collection(fb.db, 'inbox'), itemId));
          showToast('Message removed from inbox.');
        } catch (err) {
          try {
            await fb.updateDoc(fb.doc(fb.collection(fb.db, 'inbox'), itemId), { status: 'deleted' });
            showToast('Message removed from inbox.');
          } catch (_) {
            showToast('Could not remove message.');
          }
        }
      }
    }

    function openTradeCounter(fromId, fromName) {
      closeInboxModal();
      tradeSelectedTarget = { id: fromId, name: fromName };
      switchTab('trade');
      updateTradeSelectionLabels();
      showToast(`Counter-offer pre-filled for ${fromName}!`);
    }

    const __origRenderInbox341 = renderInboxList;
    renderInboxList = function() {
      const list = document.getElementById('inboxList');
      if (!list) return;
      if (!inboxItems.length) {
        list.innerHTML = '<div class="text-center py-8 text-slate-400">Your inbox is empty.</div>';
        return;
      }
      const now = Date.now();
      list.innerHTML = inboxItems.map(it => {
        const secsLeft = Math.max(0, Math.round(((it.expiresAt || (it.createdAt + 180000)) - now) / 1000));
        let icon = '⚔️', desc = `1v1 Retro Bowl Challenge`;
        if (it.type === 'trade') {
          icon = '🤝';
          desc = `Offers <strong>${it.offerLabel || 'a card'}</strong>${it.wantLabel ? ` for <strong>${it.wantLabel}</strong>` : ''}`;
        } else if (it.type === 'league_invite') {
          icon = '🏆';
          desc = `Invited you to join their Franchise League`;
        } else if (it.type === 'gift') {
          icon = '🎁';
          desc = `Sent you a gift: <strong class="text-amber-300">${it.giftLabel || 'Gift'}</strong>`;
        } else if (it.type === 'admin_message') {
          icon = '★';
          desc = `<div class="text-amber-200 font-bold mb-0.5">${it.title || 'Announcement'}</div><div>${it.text || ''}</div>${it.giftLabel ? `<div class="mt-1 text-emerald-300 font-bold">🎁 Bonus: ${it.giftLabel}</div>` : ''}`;
        }
        const safeFrom = String(it.fromName || 'Player').replace(/'/g, '');
        return `
          <div class="rounded-2xl bg-slate-900/90 border ${it.isCreator ? 'border-amber-400/65 bg-amber-950/25' : 'border-slate-700/80'} p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold ${it.isCreator ? 'text-amber-300' : 'text-white'} truncate">${icon} ${it.fromName || 'Player'}</span>
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-[10px] font-mono text-rose-300">${secsLeft > 300 ? Math.round(secsLeft/60)+'m' : secsLeft+'s'}</span>
                <button type="button" onclick="deleteInboxMessage('${it.id}')" title="Remove message" class="w-6 h-6 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white font-bold text-xs flex items-center justify-center transition">✕</button>
              </div>
            </div>
            <div class="text-[11px] text-slate-300">${desc}</div>
            <div class="flex flex-wrap gap-1.5">
              ${it.type === 'admin_message'
                ? (it.giftKind ? `<button type="button" onclick="respondInboxItem('${it.id}', 'accept')" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">Claim Bonus</button>` : '')
                : `<button type="button" onclick="respondInboxItem('${it.id}', 'accept')" class="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[11px]">${it.type === 'gift' ? 'Claim Gift' : 'Accept'}</button>`
              }
              ${it.type === 'trade' && it.fromId ? `<button type="button" onclick="openTradeCounter('${it.fromId}', '${safeFrom}')" class="px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 font-bold text-[11px]">Counter</button>` : ''}
              <button type="button" onclick="deleteInboxMessage('${it.id}')" class="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-bold text-[11px]">Remove</button>
            </div>
          </div>
        `;
      }).join('');
    };

    // --- 44B. Full-Width Searchable Trade Hub (Replaces dropdowns!) ---
    let tradeSelectedTarget = null;
    let tradeSelectedOffer = null;
    let tradeSelectedWant = null;
    let tradePlayersCache = [];

    function updateTradeSelectionLabels() {
      const pEl = document.getElementById('tradeSelPlayerLabel');
      const oEl = document.getElementById('tradeSelOfferLabel');
      const wEl = document.getElementById('tradeSelWantLabel');
      if (pEl) pEl.textContent = tradeSelectedTarget ? tradeSelectedTarget.name : 'Select a player below';
      if (oEl) oEl.textContent = tradeSelectedOffer ? tradeSelectedOffer.label : 'Pick your card below';
      if (wEl) wEl.textContent = tradeSelectedWant ? tradeSelectedWant.label : 'Any fair offer';
    }

    function clearTradeWant() {
      tradeSelectedWant = null;
      updateTradeSelectionLabels();
      renderTradeHubWants();
    }

    function selectTradePlayer(id, name) {
      tradeSelectedTarget = { id, name };
      updateTradeSelectionLabels();
      renderTradeHubPlayers();
    }

    function selectTradeOffer(key, label) {
      tradeSelectedOffer = { key, label };
      updateTradeSelectionLabels();
      renderTradeHubOffers();
    }

    function selectTradeWant(key, label) {
      tradeSelectedWant = { key, label };
      updateTradeSelectionLabels();
      renderTradeHubWants();
    }

    function renderTradeHubPlayers() {
      const box = document.getElementById('tradePlayersList');
      const cnt = document.getElementById('tradePlayersCount');
      if (!box) return;
      const q = (document.getElementById('tradePlayerSearchInput')?.value || '').trim().toLowerCase();
      const filtered = tradePlayersCache.filter(p => !q || p.name.toLowerCase().includes(q) || (p.status || '').toLowerCase().includes(q));
      if (cnt) cnt.textContent = `${filtered.length} player${filtered.length === 1 ? '' : 's'}`;
      if (!filtered.length) {
        box.innerHTML = '<div class="text-center py-6 text-slate-400">No players match your search.</div>';
        return;
      }
      box.innerHTML = filtered.slice(0, 60).map(p => {
        const sel = tradeSelectedTarget && tradeSelectedTarget.id === p.id;
        const safeName = String(p.name || 'Player').replace(/'/g, '');
        const online = Number(p.updatedAt || 0) > Date.now() - 15 * 60000;
        return `<button type="button" onclick="selectTradePlayer('${p.id}', '${safeName}')" class="trade-pick-item w-full text-left px-3 py-2.5 rounded-xl bg-slate-900/90 hover:border-sky-400/70 border border-slate-800 transition flex items-center justify-between gap-2 ${sel ? 'is-selected' : ''}">
          <div class="min-w-0">
            <div class="font-bold text-white truncate flex items-center">${online ? '<span class="online-dot" title="Active recently"></span>' : ''}${p.name}</div>
            <div class="text-[10px] text-slate-400 truncate">${p.status || p.tier || 'Player'}</div>
          </div>
          <span class="text-[10px] font-mono text-amber-300 shrink-0">${Number(p.score || 0).toLocaleString()}</span>
        </button>`;
      }).join('');
    }

    function renderTradeHubOffers() {
      const box = document.getElementById('tradeOfferList');
      const cnt = document.getElementById('tradeOfferCount');
      if (!box) return;
      const q = (document.getElementById('tradeOfferSearchInput')?.value || '').trim().toLowerCase();
      const owned = [];
      Object.entries(state.collection || {}).forEach(([k, c]) => {
        if (c <= 0) return;
        const { playerId, variant } = parseCardKey(k);
        const p = PLAYERS.find(x => x.id === playerId);
        if (!p) return;
        const vLabel = VARIANTS[variant]?.label || variant;
        const ovr = getEffectiveOvr(p, variant);
        const hay = `${p.name} ${p.pos} ${p.team} ${p.rarity} ${vLabel}`.toLowerCase();
        if (q && !hay.includes(q)) return;
        owned.push({ key: k, name: p.name, pos: p.pos, rarity: p.rarity, vLabel, ovr, count: c, label: `${p.name} (${ovr} • ${vLabel})` });
      });
      owned.sort((a, b) => b.ovr - a.ovr);
      if (cnt) cnt.textContent = `${owned.length} card${owned.length === 1 ? '' : 's'}`;
      if (!owned.length) {
        box.innerHTML = '<div class="text-center py-6 text-slate-400">No owned cards match your search.</div>';
        return;
      }
      box.innerHTML = owned.slice(0, 60).map(o => {
        const sel = tradeSelectedOffer && tradeSelectedOffer.key === o.key;
        const safeLbl = o.label.replace(/'/g, '');
        const rCol = getRarityAccent(o.rarity);
        return `<button type="button" onclick="selectTradeOffer('${o.key}', '${safeLbl}')" class="trade-pick-item w-full text-left px-3 py-2 rounded-xl bg-slate-900/90 hover:border-emerald-400/70 border border-slate-800 transition flex items-center justify-between gap-2 ${sel ? 'is-selected' : ''}" style="border-left: 3px solid ${rCol};">
          <div class="min-w-0">
            <div class="font-bold text-white truncate">${o.name} <span class="text-[10px] text-amber-300 font-mono">x${o.count}</span></div>
            <div class="text-[10px] text-slate-400 uppercase">${o.pos} • <span style="color:${rCol};">${o.rarity}</span> • ${o.vLabel}</div>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-slate-950 border font-display text-xl leading-none shrink-0" style="border-color:${rCol}55; color:${rCol};">${o.ovr}</span>
        </button>`;
      }).join('');
    }

    function renderTradeHubWants() {
      const box = document.getElementById('tradeWantList');
      if (!box) return;
      const q = (document.getElementById('tradeWantSearchInput')?.value || '').trim().toLowerCase();
      const pool = PLAYERS.filter(p => !q || `${p.name} ${p.pos} ${p.team} ${p.rarity}`.toLowerCase().includes(q));
      pool.sort((a, b) => b.ovr - a.ovr);
      box.innerHTML = pool.slice(0, 60).map(p => {
        const key = getCardKey(p.id, 'normal');
        const label = `${p.name} (${p.ovr} • ${p.pos})`;
        const sel = tradeSelectedWant && tradeSelectedWant.key === key;
        const safeLbl = label.replace(/'/g, '');
        const rCol = getRarityAccent(p.rarity);
        return `<button type="button" onclick="selectTradeWant('${key}', '${safeLbl}')" class="trade-pick-item w-full text-left px-3 py-2 rounded-xl bg-slate-900/90 hover:border-amber-400/70 border border-slate-800 transition flex items-center justify-between gap-2 ${sel ? 'is-selected' : ''}" style="border-left: 3px solid ${rCol};">
          <div class="min-w-0">
            <div class="font-bold text-white truncate">${p.name}</div>
            <div class="text-[10px] text-slate-400 uppercase">${p.pos} • ${p.team} • <span style="color:${rCol};">${p.rarity}</span></div>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-slate-950 border font-display text-xl leading-none shrink-0" style="border-color:${rCol}55; color:${rCol};">${p.ovr}</span>
        </button>`;
      }).join('') || '<div class="text-center py-6 text-slate-400">No cards match your search.</div>';
    }

    loadFullTradePage = async function() {
      updateTradeSelectionLabels();
      renderTradeHubOffers();
      renderTradeHubWants();
      const fb = window.glFirebase;
      const myId = getPlayerDeviceId();
      if (fb) {
        try {
          const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leaderboard'), fb.limit(100)));
          const players = [];
          snap.forEach(d => {
            if (d.id === myId) return;
            const data = d.data();
            players.push({
              id: d.id,
              name: data.displayName || data.squadName || 'Player',
              score: Number(data.score || 0),
              tier: data.tier || getRankTier(Number(data.score || 0)),
              status: data.statusLine || '',
              updatedAt: Number(data.updatedAt || 0)
            });
          });
          players.sort((a, b) => b.score - a.score);
          tradePlayersCache = players;
        } catch (_) {}
      }
      renderTradeHubPlayers();
    };

    submitTradeOffer = async function() {
      const fb = window.glFirebase;
      if (!fb) { showToast('Firebase is connecting...'); return; }
      if (!tradeSelectedTarget || !tradeSelectedOffer) {
        showToast('Pick a player and one of your cards to offer!');
        return;
      }
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const id = `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'inbox'), id), {
          type: 'trade',
          toId: tradeSelectedTarget.id,
          fromId: getPlayerDeviceId(),
          fromName: myName,
          offerKey: tradeSelectedOffer.key,
          offerLabel: tradeSelectedOffer.label,
          wantKey: tradeSelectedWant ? tradeSelectedWant.key : '',
          wantLabel: tradeSelectedWant ? tradeSelectedWant.label : '',
          status: 'pending',
          createdAt: Date.now(),
          expiresAt: Date.now() + 180000
        });
        showToast(`Trade offer sent to ${tradeSelectedTarget.name}!`);
      } catch (err) {
        showToast(`Trade failed: ${err.message}`);
      }
    };

    // --- 44C. Pinned Status / Trash Talk Line & Card Wishlist ---
    function refreshWishlistBtnUI() {
      const btn = document.getElementById('inspectWishlistBtn');
      if (!btn || !inspectedPlayerId) return;
      if (!Array.isArray(state.wishlist)) state.wishlist = [];
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const onList = state.wishlist.includes(key);
      btn.textContent = onList ? '✅ On Wishlist (Remove)' : '🎯 Add to Card Wishlist';
    }

    function toggleWishlistCard() {
      if (!inspectedPlayerId) return;
      if (!Array.isArray(state.wishlist)) state.wishlist = [];
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const idx = state.wishlist.indexOf(key);
      if (idx !== -1) {
        state.wishlist.splice(idx, 1);
        showToast('Removed from your Wishlist.');
      } else {
        if (state.wishlist.length >= 3) { showToast('Wishlist holds up to 3 cards!'); return; }
        state.wishlist.push(key);
        showToast('Added to your Card Wishlist!');
      }
      saveState();
      refreshWishlistBtnUI();
      renderProfileWishlist();
      if (typeof submitGlobalScore === 'function') submitGlobalScore();
    }

    function renderProfileWishlist() {
      const grid = document.getElementById('profileWishlistGrid');
      const cnt = document.getElementById('profileWishlistCount');
      const keys = Array.isArray(state.wishlist) ? state.wishlist : [];
      if (cnt) cnt.textContent = keys.length;
      if (!grid) return;
      grid.innerHTML = keys.length
        ? keys.map(k => {
            const { playerId, variant } = parseCardKey(k);
            const p = PLAYERS.find(x => x.id === playerId);
            return p ? `<span class="px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/55 text-sky-100 font-bold text-[11px]">🎯 ${p.name} (${VARIANTS[variant]?.label || variant})</span>` : '';
          }).join('')
        : '<span class="text-slate-400 text-xs">No cards on your wishlist yet — open any card in the Binder to pin up to 3!</span>';
    }

    const __origOpenInsp341 = openInspectModal;
    openInspectModal = function(id, variant = 'normal') {
      __origOpenInsp341(id, variant);
      refreshWishlistBtnUI();
    };

    const __origRenderProf341 = renderProfilePage;
    renderProfilePage = function() {
      __origRenderProf341();
      const sInp = document.getElementById('profileStatusInput');
      if (sInp) sInp.value = state.statusLine || '';
      const rTxt = document.getElementById('myReferralCodeText');
      if (rTxt) rTxt.textContent = getMyReferralCode();
      renderProfileWishlist();
    };

    const __origSaveProf341 = saveProfileCustomization;
    saveProfileCustomization = function() {
      const sInp = document.getElementById('profileStatusInput');
      if (sInp) state.statusLine = sInp.value.trim().slice(0, 48);
      __origSaveProf341();
    };

    const __origSubmit341 = submitGlobalScore;
    submitGlobalScore = async function() {
      const res = await __origSubmit341();
      const fb = window.glFirebase;
      if (fb) {
        try {
          await fb.setDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), getPlayerDeviceId()), {
            statusLine: state.statusLine || '',
            wishlist: (state.wishlist || []).slice(0, 3)
          }, { merge: true });
        } catch (_) {}
      }
      return res;
    };

    const __origOpenOther341 = openOtherPlayerProfile;
    openOtherPlayerProfile = async function(playerId, fallbackName = 'Player', fallbackLogo = '🏈', fallbackOvr = 80) {
      await __origOpenOther341(playerId, fallbackName, fallbackLogo, fallbackOvr);
      const wlGrid = document.getElementById('otherProfileWishlistGrid');
      const fb = window.glFirebase;
      if (!wlGrid || !fb || !playerId) return;
      try {
        const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), playerId));
        const keys = (snap.exists() && Array.isArray(snap.data().wishlist)) ? snap.data().wishlist : [];
        wlGrid.innerHTML = keys.length
          ? keys.map(k => {
              const { playerId: pid, variant } = parseCardKey(k);
              const p = PLAYERS.find(x => x.id === pid);
              return p ? `<span class="px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/55 text-sky-100 font-bold text-[11px]">🎯 ${p.name} (${VARIANTS[variant]?.label || variant})</span>` : '';
            }).join('')
          : '<span class="text-slate-400 text-xs">No wishlist cards set.</span>';
      } catch (_) {}
    };

    // --- 44D. Mutual Friend Online Dot & H2H Rivalry Tracker ---
    function getH2HRecord(opponentId) {
      if (!state.h2h || typeof state.h2h !== 'object') state.h2h = {};
      return state.h2h[opponentId] || { w: 0, l: 0 };
    }

    function recordH2HResult(opponentId, won) {
      if (!opponentId) return;
      if (!state.h2h || typeof state.h2h !== 'object') state.h2h = {};
      if (!state.h2h[opponentId]) state.h2h[opponentId] = { w: 0, l: 0 };
      if (won) state.h2h[opponentId].w++;
      else state.h2h[opponentId].l++;
      saveState();
    }

    const __origRenderFriends341 = renderFriendsChips;
    renderFriendsChips = function() {
      const chips = document.getElementById('friendsListChips');
      const cnt = document.getElementById('friendsCountLabel');
      if (!chips) return;
      const fIds = getMutualFriends();
      if (cnt) cnt.textContent = fIds.length;
      if (!fIds.length) {
        chips.innerHTML = '<span class="text-slate-400">No mutual friends yet — tap Find Players to follow someone!</span>';
        return;
      }
      chips.innerHTML = fIds.map(id => {
        const p = lastRankRowsCache[id] || socialDirectory.find(x => x.id === id) || { id, name: 'Friend' };
        const active = activeDmFriend && activeDmFriend.id === id;
        const safeName = (p.name || 'Friend').replace(/'/g, '');
        const online = Number(p.updatedAt || 0) > Date.now() - 15 * 60000;
        return `<button type="button" onclick="openPrivateChatWithFriend('${id}', '${safeName}')" class="px-3 py-1.5 rounded-full border font-bold transition flex items-center ${active ? 'bg-emerald-500/30 border-emerald-300 text-white' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400/60'}">${online ? '<span class="online-dot" title="Online"></span>' : '👥 '}${p.name}</button>`;
      }).join('');

      const riv = document.getElementById('dmRivalryBadge');
      if (riv) {
        if (window.__chatChannel === 'dm' && activeDmFriend) {
          const rec = getH2HRecord(activeDmFriend.id);
          riv.textContent = `H2H: ${rec.w}W – ${rec.l}L`;
          riv.classList.remove('hidden');
        } else {
          riv.classList.add('hidden');
        }
      }
    };

    // --- 44E. Global Pull Ticker (`config/pull_ticker`) ---
    async function broadcastBigPullToTicker(card) {
      const fb = window.glFirebase;
      if (!fb || !card) return;
      if (card.rarity !== 'goat' && card.rarity !== 'legend' && !EVENT_ONLY_VARIANTS.has(card.variant)) return;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      try {
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'config'), 'pull_ticker'), {
          text: `★ ${myName} just pulled ${VARIANTS[card.variant]?.label || ''} ${card.name} (${card.rarity.toUpperCase()} • ${getEffectiveOvr(card, card.variant)} OVR)!`,
          updatedAt: Date.now()
        });
      } catch (_) {}
    }

    function subscribeGlobalPullTicker() {
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'pull_ticker'), (snap) => {
          const el = document.getElementById('pullTickerText');
          if (!el || !snap.exists()) return;
          if (snap.data().text) el.textContent = snap.data().text;
        }, () => {});
      } catch (_) {}
    }

    const __origRip341 = ripOpenPack;
    ripOpenPack = function() {
      __origRip341();
      setTimeout(() => {
        if (currentPulledCards && currentPulledCards.length) {
          const best = [...currentPulledCards].sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity])[0];
          broadcastBigPullToTicker(best);
        }
      }, 1500);
    };

    // --- 44F. League-Only 4-Player Mini Tournament ---
    async function startLeagueMiniTournament() {
      const fb = window.glFirebase;
      if (!fb || !currentLeagueId) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'leagues'), currentLeagueId);
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) return;
        const d = snap.data();
        const mems = Array.isArray(d.members) ? d.members.slice(0, 4) : [];
        if (mems.length < 2) { showToast('Need at least 2 members in the league to start a bracket!'); return; }
        while (mems.length < 4) mems.push({ id: 'bye_' + mems.length, name: 'BYE' });
        const semi1 = `${mems[0].name} vs ${mems[1].name}`;
        const semi2 = `${mems[2].name} vs ${mems[3].name}`;
        await fb.updateDoc(ref, { tournament: { semi1, semi2, createdAt: Date.now() } });
        showToast('🏆 Started 4-Player Mini Tournament!');
      } catch (err) {
        showToast('Tournament error: ' + err.message);
      }
    }

    // --- 44G. Post-Game GG & Rematch Buttons ---
    const __origRbFinish341 = rbFinishMatch;
    rbFinishMatch = function() {
      if (rb && rb.isLive1v1 && rb.oppId) {
        recordH2HResult(rb.oppId, rb.uScore > rb.aScore);
      }
      __origRbFinish341();
      const bar = document.getElementById('postGameSocialBar');
      if (bar) bar.classList.remove('hidden');
    };

    async function sendPostGameGG() {
      if (typeof postMessageToChat === 'function') {
        const prev = window.__chatChannel;
        window.__chatChannel = 'global';
        await postMessageToChat(`👏 GG to ${rb?.opp?.name || 'my opponent'}!`);
        window.__chatChannel = prev;
      }
      showToast('Sent GG! 👏');
    }

    function requestPostGameRematch() {
      const bar = document.getElementById('postGameSocialBar');
      if (bar) bar.classList.add('hidden');
      if (rb && rb.isLive1v1) {
        launchLive1v1RetroBowl();
      } else if (rb && rb.isPractice) {
        startPracticeMatch();
      } else {
        startShowdown('pro');
      }
    }

    // --- 44H. Invite-a-Friend Referral Code & Profile Brag Card ---
    function getMyReferralCode() {
      const id = getPlayerDeviceId();
      return 'GL-' + id.slice(-5).toUpperCase();
    }

    function copyReferralInvite() {
      const code = getMyReferralCode();
      const msg = `🏈 Join me on Gridiron Legends! Open your first pack and enter referral code ${code} in Profile for +250 Coins & 1 Free Pack! ${window.location.href}`;
      copyTextToClipboard(msg, `Referral invite copied (${code})!`);
    }

    function redeemFriendReferral() {
      if (localStorage.getItem('gl_referral_redeemed')) {
        showToast('You already redeemed a friend referral code!');
        return;
      }
      const code = (document.getElementById('redeemReferralInput')?.value || '').trim().toUpperCase();
      if (!code.startsWith('GL-') || code === getMyReferralCode()) {
        showToast('Enter a valid friend referral code (starts with GL-).');
        return;
      }
      localStorage.setItem('gl_referral_redeemed', code);
      state.coins += 250;
      state.freePacks = (state.freePacks || 0) + 1;
      saveState();
      sfxStadiumHype();
      showToast(`🎁 Redeemed ${code}! +250 Coins & 1 Free Pack!`);
    }

    function copyProfileBragCard() {
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const status = state.statusLine ? ` — "${state.statusLine}"` : '';
      const msg = `🏈 ${myName}${status}\nOVR: ${getSquadOvr()} • Rings: ${state.rings || 0} • Record: ${state.wins}W–${state.losses}L • Rank Score: ${computeRankScore().toLocaleString()} PTS\nPlay Gridiron Legends: ${window.location.href}`;
      copyTextToClipboard(msg, 'Profile Brag Card copied!');
    }

    const __origFbReady341 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady341 === 'function') __origFbReady341();
      subscribeGlobalPullTicker();
    };


    /* =========================================================================
       45. v3.8.3: HYPE & RIVALS UPDATE
           - Pack Wars (1v1 Live Pack Opening Battles)
           - League vs. League (LvL) Turf Wars
           - Shareable Squad Poster (PNG Download) & Direct Challenge Links
           - Global Server Raid Boss Event (`config/raid_boss`)
           - Real Tiered Referral Rewards (`referrals/{code}` in Firestore)
           - Live Pack-Drop Flash Vault (`config/flash_vault` limited stock)
       ========================================================================= */

    // --- 45A. Pack Wars (1v1 Live Pack Opening Battles) ---
    function openPackWarsModal() {
      const m = document.getElementById('packWarsModal');
      if (m) m.classList.remove('hidden');
    }

    function closePackWarsModal() {
      const m = document.getElementById('packWarsModal');
      if (m) m.classList.add('hidden');
    }

    function startPackWarBattle() {
      const stake = parseInt(document.getElementById('pwStakeSelect')?.value, 10) || 250;
      if (state.coins < stake) { showToast(`Need ${stake.toLocaleString()} Coins to enter Pack Wars!`); return; }
      state.coins -= stake;
      saveState();

      const pk = PACKS[Math.min(PACKS.length - 1, stake >= 1000 ? 3 : stake >= 500 ? 2 : 1)];
      const rollSet = () => {
        const arr = [];
        for (let i = 0; i < 5; i++) {
          const r = rollRarity(pk.odds, i === 4 ? pk.guaranteedMin : null);
          const v = rollVariant(pk.variantOdds, false);
          const pool = PLAYERS.filter(p => p.rarity === r);
          const pl = pool[Math.floor(Math.random() * pool.length)];
          arr.push({ p: pl, v, ovr: getEffectiveOvr(pl, v) });
        }
        return arr;
      };

      const mine = rollSet();
      const opp = rollSet();
      const myTotal = mine.reduce((s, x) => s + x.ovr, 0);
      const oppTotal = opp.reduce((s, x) => s + x.ovr, 0);

      // Keep your own pulled cards regardless
      mine.forEach(x => {
        const k = getCardKey(x.p.id, x.v);
        state.collection[k] = (state.collection[k] || 0) + 1;
      });

      const arena = document.getElementById('pwArenaBox');
      const res = document.getElementById('pwResultBanner');
      if (arena) arena.classList.remove('hidden');
      const oppPool = socialDirectory.length ? socialDirectory : [{ name: 'RIVAL CHALLENGER' }];
      const rival = oppPool[Math.floor(Math.random() * oppPool.length)];
      document.getElementById('pwOppNameLabel').textContent = (rival.name || 'RIVAL').toUpperCase();
      document.getElementById('pwMyOvrTotal').textContent = `${myTotal} OVR`;
      document.getElementById('pwOppOvrTotal').textContent = `${oppTotal} OVR`;

      const fmtRow = (x) => {
        const rCol = getRarityAccent(x.p.rarity);
        return `<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-950/85 border border-slate-800" style="border-left: 3px solid ${rCol};">
          <span class="truncate text-slate-100 font-medium">${x.p.name} ${x.v !== 'normal' ? `<span class="text-[9px] text-amber-300 uppercase font-bold ml-1">${x.v}</span>` : ''}</span>
          <span class="font-display text-lg leading-none ml-2 shrink-0" style="color:${rCol};">${x.ovr}</span>
        </div>`;
      };
      const myShare = Math.max(15, Math.min(85, Math.round((myTotal / Math.max(1, myTotal + oppTotal)) * 100)));
      const pwBar = document.getElementById('pwTugBar');
      if (pwBar) {
        pwBar.classList.remove('hidden');
        pwBar.innerHTML = `<div class="h-full bg-emerald-400 transition-all duration-500" style="width:${myShare}%"></div><div class="h-full bg-rose-500 transition-all duration-500" style="width:${100 - myShare}%"></div>`;
      }
      document.getElementById('pwMyPulls').innerHTML = mine.map(fmtRow).join('');
      document.getElementById('pwOppPulls').innerHTML = opp.map(fmtRow).join('');

      if (res) {
        res.classList.remove('hidden');
        if (myTotal > oppTotal) {
          const pot = stake * 2;
          state.coins += pot;
          state.totalCoinsEarned = (state.totalCoinsEarned || 0) + pot;
          res.className = 'rounded-2xl p-3.5 text-center font-display text-3xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300';
          res.textContent = `🏆 YOU WON! +${pot.toLocaleString()} COINS JACKPOT!`;
          sfxStadiumHype();
          spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#34d399', '#fde047', '#38bdf8'], 64);
          addLeagueWarPoints(50);
        } else if (myTotal === oppTotal) {
          state.coins += stake;
          res.className = 'rounded-2xl p-3.5 text-center font-display text-3xl bg-amber-400/20 border border-amber-300/60 text-amber-200';
          res.textContent = `TIE! ${stake.toLocaleString()} COINS REFUNDED`;
        } else {
          res.className = 'rounded-2xl p-3.5 text-center font-display text-3xl bg-rose-500/20 border border-rose-400/60 text-rose-300';
          res.textContent = `RIVAL WINS (${oppTotal} vs ${myTotal}) — Cards Kept!`;
        }
      }
      saveState();
    }

    function copyPackWarChallenge() {
      const stake = document.getElementById('pwStakeSelect')?.value || '250';
      const msg = `⚔️ Think you have better pack luck? Challenge me to a ${stake}-Coin PACK WAR in Gridiron Legends! ${window.location.href}`;
      copyTextToClipboard(msg, 'Pack War challenge copied!');
    }

    // --- 45B. League vs. League (LvL) Turf Wars ---
    async function addLeagueWarPoints(pts) {
      const fb = window.glFirebase;
      if (!fb || !currentLeagueId) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'leagues'), currentLeagueId);
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) return;
        const cur = Number(snap.data().warPoints || 0);
        await fb.updateDoc(ref, { warPoints: cur + pts });
      } catch (_) {}
    }

    async function startOrRefreshTurfWar() {
      const fb = window.glFirebase;
      const txtEl = document.getElementById('leagueTurfWarText');
      const myBar = document.getElementById('lvlWarMyBar');
      const oppBar = document.getElementById('lvlWarOppBar');
      if (!fb || !currentLeagueId || !txtEl) return;
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leagues'), fb.limit(20)));
        const all = [];
        snap.forEach(d => all.push({ id: d.id, ...d.data() }));
        const me = all.find(x => x.id === currentLeagueId);
        const others = all.filter(x => x.id !== currentLeagueId);
        if (!me) return;
        const rival = others.length ? others[Math.abs(currentLeagueId.charCodeAt(0)) % others.length] : { name: 'Rival League', warPoints: 120 };
        const myPts = Number(me.warPoints || 0);
        const oppPts = Number(rival.warPoints || 0);
        const total = Math.max(1, myPts + oppPts);
        const myPct = Math.max(12, Math.min(88, Math.round((myPts / total) * 100)));
        if (myBar) myBar.style.width = `${myPct}%`;
        if (oppBar) oppBar.style.width = `${100 - myPct}%`;
        txtEl.innerHTML = `<strong class="text-emerald-300">${me.name}: ${myPts} PTS</strong> vs <strong class="text-rose-300">${rival.name}: ${oppPts} PTS</strong>`;
      } catch (_) {}
    }

    // --- 45C. Shareable Squad Poster (PNG Download) & Direct Challenge Links ---
    function copyDirectChallengeLink() {
      const base = window.location.origin + window.location.pathname;
      const url = `${base}?challenge=${encodeURIComponent(getPlayerDeviceId())}`;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      copyTextToClipboard(`⚔️ Can you beat my ${getSquadOvr()} OVR ${myName} squad in Gridiron Legends? ${url}`, 'Direct challenge link copied!');
    }

    function downloadSquadPosterPNG() {
      const cv = document.createElement('canvas');
      cv.width = 960; cv.height = 540;
      const ctx = cv.getContext('2d');

      const bg = ctx.createLinearGradient(0, 0, 960, 540);
      bg.addColorStop(0, '#040710');
      bg.addColorStop(0.5, '#0f172a');
      bg.addColorStop(1, '#064e3b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 960, 540);

      ctx.strokeStyle = state.squadColor || '#f5b942';
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, 924, 504);

      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`.toUpperCase();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText('GRIDIRON LEGENDS • OFFICIAL SQUAD POSTER', 48, 66);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 58px Teko, Oswald, sans-serif';
      ctx.fillText(myName, 48, 128);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 26px Inter, sans-serif';
      ctx.fillText(`OVR: ${getSquadOvr() || '--'}   •   RECORD: ${state.wins}W–${state.losses}L   •   RINGS: ${state.rings || 0}`, 48, 168);

      // Draw Starting 5 card tiles
      SLOTS.forEach((slot, i) => {
        const x = 48 + i * 176;
        const y = 212;
        const entry = getLineupEntry(slot);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(x, y, 160, 230);
        ctx.strokeStyle = entry ? (entry.player.rarity === 'goat' ? '#ef4444' : entry.player.rarity === 'legend' ? '#38bdf8' : '#f5b942') : '#334155';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, 160, 230);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 16px Inter, sans-serif';
        ctx.fillText(slot, x + 14, y + 30);

        if (entry) {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 52px Teko, sans-serif';
          ctx.fillText(String(getEffectiveOvr(entry.player, entry.variant)), x + 14, y + 88);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 18px Inter, sans-serif';
          ctx.fillText(entry.player.name.slice(0, 14), x + 14, y + 148);
          ctx.fillStyle = '#34d399';
          ctx.font = 'bold 13px Inter, sans-serif';
          ctx.fillText(`${entry.player.rarity.toUpperCase()} • ${entry.player.team}`, x + 14, y + 178);
        } else {
          ctx.fillStyle = '#64748b';
          ctx.font = 'bold 16px Inter, sans-serif';
          ctx.fillText('EMPTY', x + 48, y + 125);
        }
      });

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.fillText(`Referral Code: ${getMyReferralCode()}  •  Play Gridiron Legends!`, 48, 492);

      const link = document.createElement('a');
      link.download = `${(state.squadName || 'gridiron-squad').toLowerCase().replace(/\s+/g, '-')}-poster.png`;
      link.href = cv.toDataURL('image/png');
      link.click();
      showToast('📸 Squad Poster PNG downloaded!');
    }

    function checkDirectChallengeQueryParam() {
      const params = new URLSearchParams(window.location.search);
      const cid = params.get('challenge');
      if (!cid || cid === getPlayerDeviceId()) return;
      const fb = window.glFirebase;
      const modal = document.getElementById('directChallengeModal');
      if (!modal) return;
      document.getElementById('dcDesc').textContent = `A rival sent you a direct squad challenge! Jump in and play them live.`;
      document.getElementById('dcAcceptBtn').onclick = () => {
        modal.classList.add('hidden');
        challengePlayerTo1v1(cid, 'Rival');
      };
      modal.classList.remove('hidden');
      if (fb) {
        fb.getDoc(fb.doc(fb.collection(fb.db, 'leaderboard'), cid)).then(snap => {
          if (snap.exists()) {
            const d = snap.data();
            document.getElementById('dcTitle').textContent = `BEAT ${d.displayName || 'RIVAL'}?`;
            document.getElementById('dcDesc').textContent = `Score: ${Number(d.score || 0).toLocaleString()} PTS • ${d.wins || 0}W • ${d.rings || 0} Rings. Think you can take them?`;
            document.getElementById('dcAcceptBtn').onclick = () => {
              modal.classList.add('hidden');
              challengePlayerTo1v1(cid, d.displayName || 'Rival');
            };
          }
        }).catch(() => {});
      }
    }

    // --- 45D. Global Server Raid Boss (`config/raid_boss`) ---
    let activeRaidBossId = '';
    function subscribeRaidBoss() {
      const fb = window.glFirebase;
      if (!fb) return;
      fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'raid_boss'), (snap) => {
        const hpTxt = document.getElementById('raidBossHpText');
        const hpBar = document.getElementById('raidBossHpBar');
        const nameEl = document.getElementById('raidBossName');
        const claimBtn = document.getElementById('raidClaimBtn');
        const myDmgEl = document.getElementById('raidMyDmgText');
        if (myDmgEl) myDmgEl.textContent = (state.raidDmg || 0).toLocaleString();
        if (!snap.exists()) return;
        const d = snap.data();
        activeRaidBossId = d.id || 'default_raid';
        const maxHp = Math.max(1, Number(d.maxHp || 1000000));
        const hp = Math.max(0, Number(d.hp ?? maxHp));
        const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
        if (nameEl) nameEl.textContent = d.name || 'THE ALL-TIME JUGGERNAUT';
        if (hpTxt) hpTxt.textContent = hp <= 0 ? 'DEFEATED! 🎉' : `${hp.toLocaleString()} / ${maxHp.toLocaleString()} HP`;
        if (hpBar) hpBar.style.width = `${pct}%`;
        const alreadyClaimed = localStorage.getItem('gl_raid_claimed_' + activeRaidBossId);
        if (claimBtn) claimBtn.classList.toggle('hidden', !(hp <= 0 && !alreadyClaimed));
      }, () => {});
    }

    async function dealRaidBossDamage(dmg) {
      if (!dmg || dmg <= 0) return;
      state.raidDmg = (state.raidDmg || 0) + dmg;
      saveState();
      const myDmgEl = document.getElementById('raidMyDmgText');
      if (myDmgEl) myDmgEl.textContent = state.raidDmg.toLocaleString();
      const fb = window.glFirebase;
      if (!fb) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'config'), 'raid_boss');
        const snap = await fb.getDoc(ref);
        if (!snap.exists()) return;
        const curHp = Math.max(0, Number(snap.data().hp || 0));
        if (curHp <= 0) return;
        await fb.updateDoc(ref, { hp: Math.max(0, curHp - dmg) });
      } catch (_) {}
    }

    function claimRaidBossReward() {
      const key = 'gl_raid_claimed_' + (activeRaidBossId || 'default_raid');
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
      state.gems = (state.gems || 0) + 5;
      const pool = PLAYERS.filter(p => p.rarity === 'goat' || p.rarity === 'legend');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) state.collection[getCardKey(pick.id, 'galaxy')] = (state.collection[getCardKey(pick.id, 'galaxy')] || 0) + 1;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#c084fc', '#fde047', '#34d399'], 80);
      showToast(`👹 RAID DEFEATED! +5 Gems & Exclusive Galaxy ${pick ? pick.name : 'Legend'}!`);
      const btn = document.getElementById('raidClaimBtn');
      if (btn) btn.classList.add('hidden');
    }

    // Hook Showdown finish to deal raid boss damage + add LvL War Points
    const __origRbFinish350 = rbFinishMatch;
    rbFinishMatch = function() {
      if (rb) {
        const dmg = Math.max(100, rb.uScore * 85 + (rb.uScore > rb.aScore ? 350 : 100));
        dealRaidBossDamage(dmg);
        addLeagueWarPoints(rb.uScore > rb.aScore ? 100 : 25);
      }
      __origRbFinish350();
    };

    // --- 45E. Real Tiered Referral Rewards (`referrals/{code}`) ---
    const REFERRAL_MILESTONES = [
      { count: 1, label: '1 Friend: +500 🪙 + 1 Pack', reward: () => { state.coins += 500; state.freePacks = (state.freePacks || 0) + 1; } },
      { count: 3, label: '3 Friends: +5 💎 & Badge', reward: () => { state.gems = (state.gems || 0) + 5; } },
      { count: 5, label: '5 Friends: 🐐 G.O.A.T.', reward: () => {
        const pool = PLAYERS.filter(p => p.rarity === 'goat');
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) state.collection[getCardKey(pick.id, 'normal')] = (state.collection[getCardKey(pick.id, 'normal')] || 0) + 1;
      }},
      { count: 10, label: '10 Friends: VIP Crest', reward: () => { state.gems = (state.gems || 0) + 15; } }
    ];

    async function renderReferralTiersUI() {
      const grid = document.getElementById('referralTiersGrid');
      const cntEl = document.getElementById('referralCountText');
      let count = Number(state.referralCount || 0);
      const fb = window.glFirebase;
      if (fb) {
        try {
          const snap = await fb.getDoc(fb.doc(fb.collection(fb.db, 'referrals'), getMyReferralCode()));
          if (snap.exists()) {
            count = Math.max(count, Number(snap.data().count || 0));
            state.referralCount = count;
          }
        } catch (_) {}
      }
      if (cntEl) cntEl.textContent = count;
      if (!grid) return;
      if (!Array.isArray(state.claimedRefTiers)) state.claimedRefTiers = [];
      grid.innerHTML = REFERRAL_MILESTONES.map(m => {
        const unlocked = count >= m.count;
        const claimed = state.claimedRefTiers.includes(m.count);
        return `<div class="referral-tier-pill rounded-xl border border-slate-700 bg-slate-900/90 p-2 text-center ${unlocked ? 'is-unlocked' : 'text-slate-400'}">
          <div class="font-bold">${m.label}</div>
          ${claimed ? '<div class="text-[9px] text-emerald-300 font-black mt-0.5">CLAIMED</div>' : unlocked ? `<button type="button" onclick="claimRefTier(${m.count})" class="mt-1 px-2 py-0.5 rounded bg-emerald-400 text-slate-950 font-black text-[9px]">CLAIM</button>` : `<div class="text-[9px] text-slate-500 mt-0.5">${count}/${m.count}</div>`}
        </div>`;
      }).join('');
    }

    function claimRefTier(req) {
      const m = REFERRAL_MILESTONES.find(x => x.count === req);
      if (!m) return;
      if (!Array.isArray(state.claimedRefTiers)) state.claimedRefTiers = [];
      if (state.claimedRefTiers.includes(req) || (state.referralCount || 0) < req) return;
      state.claimedRefTiers.push(req);
      m.reward();
      saveState();
      sfxStadiumHype();
      showToast(`🎁 Claimed Referral Tier: ${m.label}!`);
      renderReferralTiersUI();
    }

    const __origRedeemRef350 = redeemFriendReferral;
    redeemFriendReferral = async function() {
      const code = (document.getElementById('redeemReferralInput')?.value || '').trim().toUpperCase();
      __origRedeemRef350();
      const fb = window.glFirebase;
      if (fb && code.startsWith('GL-') && code !== getMyReferralCode()) {
        try {
          const ref = fb.doc(fb.collection(fb.db, 'referrals'), code);
          const snap = await fb.getDoc(ref);
          const cur = snap.exists() ? Number(snap.data().count || 0) : 0;
          await fb.setDoc(ref, { count: cur + 1, updatedAt: Date.now() }, { merge: true });
        } catch (_) {}
      }
    };

    const __origRenderProf350 = renderProfilePage;
    renderProfilePage = function() {
      __origRenderProf350();
      renderReferralTiersUI();
    };

    // --- 45F. Live Flash Vault Limited Stock Packs (`config/flash_vault`) ---
    let activeFlashVault = null;
    function subscribeFlashVault() {
      const fb = window.glFirebase;
      if (!fb) return;
      fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'flash_vault'), (snap) => {
        const banner = document.getElementById('flashVaultBanner');
        if (!banner) return;
        if (!snap.exists() || !snap.data().active || Number(snap.data().remainingStock || 0) <= 0) {
          banner.classList.add('hidden');
          activeFlashVault = null;
          return;
        }
        const d = snap.data();
        activeFlashVault = d;
        banner.classList.remove('hidden');
        document.getElementById('flashVaultTitle').textContent = d.title || 'HAPPY HOUR DROP';
        document.getElementById('flashVaultStockBadge').textContent = `${d.remainingStock} / ${d.totalStock || d.remainingStock} LEFT`;
        document.getElementById('flashVaultBuyBtn').textContent = `OPEN FLASH VAULT (🪙 ${Number(d.price || 500).toLocaleString()})`;
      }, () => {});
    }

    async function buyFlashVaultPack() {
      if (!activeFlashVault || !activeFlashVault.active) return;
      const price = Number(activeFlashVault.price || 500);
      if (state.coins < price) { showToast(`Need ${price.toLocaleString()} Coins!`); return; }
      const fb = window.glFirebase;
      if (fb) {
        try {
          const ref = fb.doc(fb.collection(fb.db, 'config'), 'flash_vault');
          const snap = await fb.getDoc(ref);
          const rem = snap.exists() ? Number(snap.data().remainingStock || 0) : 0;
          if (rem <= 0) { showToast('SOLD OUT! Too slow!'); return; }
          await fb.updateDoc(ref, { remainingStock: rem - 1 });
        } catch (_) {}
      }
      state.coins -= price;
      saveState();
      const v = activeFlashVault.variant || 'galaxy';
      launchPackModal({
        id: `event_fv_${v}`,
        name: activeFlashVault.title || 'FLASH VAULT PACK',
        price,
        cards: 5,
        gradient: 'linear-gradient(145deg,#1e1b4b,#be185d,#0f172a)',
        border: '#fde047',
        accent: '#fef08a',
        desc: 'Limited-stock Flash Vault Drop!',
        guaranteedMin: 'epic',
        odds: { common: 0.25, rare: 0.35, epic: 0.25, legend: 0.11, goat: 0.04 },
        variantOdds: { normal: 0.1, [v]: 0.8, holo: 0.1 }
      });
    }

    // Boot v3.8.3 live listeners
    const __origFbReady350 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady350 === 'function') __origFbReady350();
      subscribeRaidBoss();
      subscribeFlashVault();
      startOrRefreshTurfWar();
      checkDirectChallengeQueryParam();
    };


    /* =========================================================================
       46. v3.8.3: CRITICAL 1v1 MULTIPLAYER FIXES
           - Fixes infinite 1v1 games (pushes status: 'finished' at end of Q4/OT)
           - Fixes opponent leaving not ending the game (forfeit + disconnect)
           - Fixes stale "opponent on offense" overlay leaking into future games
       ========================================================================= */
    function hideMpSpectatorOverlayNow() {
      const ov = document.getElementById('mpSpectatorOverlay');
      if (ov) ov.classList.add('hidden');
    }

    function markActive1v1RoomFinished(reasonText = 'Opponent left the game.') {
      const fb = window.glFirebase;
      const code = (rb && rb.isLive1v1 && rb.roomCode) || (activeMpRoom && activeMpRoom.code);
      const role = (rb && rb.mpRole) || (activeMpRoom && activeMpRoom.role) || 'host';
      if (fb && code) {
        fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), code), {
          status: 'finished',
          forfeitBy: role,
          lastPlay: reasonText,
          clock: 0,
          endedAt: Date.now()
        }).catch(() => {});
      }
    }

    // 1. Clean leaveMpRoom: ends the match for the other player too + hides overlay
    leaveMpRoom = function() {
      markActive1v1RoomFinished('Opponent left the match.');
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
      activeMpRoom = null;
      mpLastSeenOffense = null;
      hideMpSpectatorOverlayNow();
      if (rb && rb.isLive1v1) {
        rb.isLive1v1 = false;
        rb.roomCode = null;
        rb.isMyOffense = true;
      }
      const p = document.getElementById('live1v1RoomPanel');
      if (p) p.classList.add('hidden');
    };

    // 2. Clean rbActionQuitMatch: ends room & stops timers + hides overlay
    const __origRbActionQuit351 = rbActionQuitMatch;
    rbActionQuitMatch = function() {
      if (rb && rb.isLive1v1 && rb.roomCode) {
        markActive1v1RoomFinished('Opponent quit the game.');
      }
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
      activeMpRoom = null;
      mpLastSeenOffense = null;
      hideMpSpectatorOverlayNow();
      const p = document.getElementById('live1v1RoomPanel');
      if (p) p.classList.add('hidden');
      __origRbActionQuit351();
    };

    // 3. Clean beginMatch (ALL solo games): force-clear any lingering 1v1 state & overlay!
    const __origBeginMatch351 = beginMatch;
    beginMatch = function(opp, isPlayoff = false) {
      if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
      if (mpUnsub) { mpUnsub(); mpUnsub = null; }
      activeMpRoom = null;
      mpLastSeenOffense = null;
      hideMpSpectatorOverlayNow();
      const p = document.getElementById('live1v1RoomPanel');
      if (p) p.classList.add('hidden');
      __origBeginMatch351(opp, isPlayoff);
      if (rb) {
        rb.isLive1v1 = false;
        rb.roomCode = null;
        rb.isMyOffense = true;
      }
      hideMpSpectatorOverlayNow();
    };

    // 4. Bulletproof syncSpectatorOverlay: never show in solo games or finished games
    const __origSyncSpec351 = syncSpectatorOverlay;
    syncSpectatorOverlay = function(d, role) {
      if (!rb || !rb.isLive1v1 || rb.phase === 'gameover' || !d || d.status === 'finished') {
        hideMpSpectatorOverlayNow();
        return;
      }
      __origSyncSpec351(d, role);
    };

    // 5. Fix rbStartOpponentDrive in Live 1v1: advance quarter when clock hits 0, stop infinite loop!
    const __origRbStartOpp351 = rbStartOpponentDrive;
    rbStartOpponentDrive = function() {
      if (rb && rb.isLive1v1 && rb.roomCode) {
        if (rb.clock <= 0) {
          rbAdvanceQuarter();
          if (!rb || rb.phase === 'gameover') return;
        }
        const nextOffense = rb.mpRole === 'host' ? 'guest' : 'host';
        rb.isMyOffense = false;
        rb.phase = 'watching';
        const lastTxt = document.querySelector('#playByPlay > div')?.textContent || 'Possession swapped!';
        pushLive1v1State({
          offense: nextOffense,
          los: RB_FIELD.ezLeft + 25,
          down: 1,
          firstDown: RB_FIELD.ezLeft + 35,
          quarter: rb.qtr,
          clock: Math.max(0, Math.round(rb.clock)),
          lastPlay: lastTxt
        });
        rbUpdateHUD();
        return;
      }
      __origRbStartOpp351();
    };

    // 6. Fix rbFinishMatch: push status:'finished' to Firestore & stop sync timer
    const __origRbFinish351 = rbFinishMatch;
    rbFinishMatch = function() {
      const was1v1 = !!(rb && rb.isLive1v1 && rb.roomCode);
      const roomCode = was1v1 ? rb.roomCode : null;
      const myRole = was1v1 ? rb.mpRole : null;
      const myScore = rb ? rb.uScore : 0;
      if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
      hideMpSpectatorOverlayNow();
      __origRbFinish351();
      if (was1v1 && roomCode) {
        const fb = window.glFirebase;
        if (fb) {
          fb.updateDoc(fb.doc(fb.collection(fb.db, 'rooms'), roomCode), {
            [myRole === 'host' ? 'hostScore' : 'guestScore']: myScore,
            quarter: 4,
            clock: 0,
            status: 'finished',
            endedAt: Date.now()
          }).catch(() => {});
        }
      }
    };

    // 7. Auto-end Live 1v1 if opponent closes the tab/browser
    window.addEventListener('beforeunload', () => {
      if ((rb && rb.isLive1v1 && rb.roomCode) || (activeMpRoom && activeMpRoom.code)) {
        markActive1v1RoomFinished('Opponent disconnected.');
      }
    });

    // 8. Show clean forfeit toast when the other player leaves in subscribeMpRoom
    const __origSubMp351 = subscribeMpRoom;
    subscribeMpRoom = function(code, role) {
      __origSubMp351(code, role);
      const fb = window.glFirebase;
      if (!fb || !code) return;
      const prevUnsub = mpUnsub;
      mpUnsub = fb.onSnapshot(fb.doc(fb.collection(fb.db, 'rooms'), code), (snap) => {
        if (!snap.exists()) {
          hideMpSpectatorOverlayNow();
          if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
          if (rb && rb.isLive1v1 && rb.phase !== 'gameover') {
            rbLogPlay('Opponent left the game — Match ended!', true);
            showToast('Opponent left the match!');
            rbFinishMatch();
          }
          return;
        }
        const d = snap.data();
        if (d.status === 'finished') {
          hideMpSpectatorOverlayNow();
          if (live1v1SyncTimer) { clearInterval(live1v1SyncTimer); live1v1SyncTimer = null; }
          if (d.forfeitBy && d.forfeitBy !== role && rb && rb.isLive1v1 && rb.phase !== 'gameover') {
            rbLogPlay('🏆 Opponent left — You win by forfeit!', true);
            showToast('Opponent left — you win by forfeit!');
            rb.uScore = Math.max(rb.uScore, (rb.aScore || 0) + 1);
            rbFinishMatch();
          } else if (rb && rb.isLive1v1 && rb.phase !== 'gameover') {
            rb.aScore = role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
            rbFinishMatch();
          }
          return;
        }
        if (rb && rb.isLive1v1 && rb.roomCode === code) {
          rb.aScore = role === 'host' ? (d.guestScore || 0) : (d.hostScore || 0);
          rb.qtr = Number(d.quarter || rb.qtr);
          if (d.clock !== undefined) rb.clock = Number(d.clock);
          const myOffense = d.offense === role;
          rb.isMyOffense = myOffense;
          if (mpLastSeenOffense !== d.offense) {
            mpLastSeenOffense = d.offense;
            if (myOffense) {
              rb.los = RB_FIELD.ezLeft + 25;
              rb.down = 1;
              rb.firstDown = rb.los + 10;
              rbSetupPlay(true);
              rbShowCallout('YOUR BALL!', '#34d399', 1.4);
              rbLogPlay('🔄 Possession swapped! YOU are now on OFFENSE.', true);
            } else {
              rb.phase = 'watching';
            }
          }
          syncSpectatorOverlay(d, role);
        }
      });
      if (prevUnsub) { try { prevUnsub(); } catch (_) {} }
    };


    /* =========================================================================
       47. v3.8.3: WEEKLY CYCLING RAID BOSS + LIVE DAMAGE FIX
           - Rotates automatically every week (Monday UTC) across 8 named bosses
           - Auto-creates `config/raid_boss` in Firestore if missing (fixes 0 DMG)
           - Deals live damage on every TD, FG, 1st down, and Showdown finish
       ========================================================================= */
    const WEEKLY_RAID_BOSSES = [
      { id: 'ironclad_titan',    name: 'IRONCLAD TITAN',    maxHp: 1000000 },
      { id: 'blitzbreaker_rex',  name: 'BLITZBREAKER REX',  maxHp: 1000000 },
      { id: 'zero_hour_colossus',name: 'ZERO-HOUR COLOSSUS',maxHp: 1200000 },
      { id: 'obsidian_overlord', name: 'OBSIDIAN OVERLORD', maxHp: 1250000 },
      { id: 'tempest_sovereign', name: 'TEMPEST SOVEREIGN', maxHp: 1100000 },
      { id: 'voidline_vanguard', name: 'VOIDLINE VANGUARD', maxHp: 1000000 },
      { id: 'solar_dreadnought', name: 'SOLAR DREADNOUGHT', maxHp: 1300000 },
      { id: 'frostbite_monarch', name: 'FROSTBITE MONARCH', maxHp: 1150000 }
    ];

    function getCurrentWeeklyRaidInfo() {
      const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
      // Align week rollover to Monday 00:00 UTC (epoch 1970-01-01 was Thursday, +3 days = Sunday/Monday offset)
      const OFFSET_MS = 3 * 24 * 60 * 60 * 1000;
      const weekIndex = Math.floor((Date.now() + OFFSET_MS) / WEEK_MS);
      const endsAt = (weekIndex + 1) * WEEK_MS - OFFSET_MS;
      const boss = WEEKLY_RAID_BOSSES[((weekIndex % WEEKLY_RAID_BOSSES.length) + WEEKLY_RAID_BOSSES.length) % WEEKLY_RAID_BOSSES.length];
      return {
        weekId: `week_${weekIndex}_${boss.id}`,
        weekIndex,
        endsAt,
        name: boss.name,
        maxHp: boss.maxHp
      };
    }

    function updateRaidBossUI(bossData = null) {
      const wk = getCurrentWeeklyRaidInfo();
      const useDoc = bossData && bossData.id === wk.weekId;
      const maxHp = Math.max(1, Number((useDoc ? bossData.maxHp : wk.maxHp) || wk.maxHp));
      const hp = Math.max(0, Number(useDoc && bossData.hp !== undefined ? bossData.hp : maxHp));
      const name = (useDoc && bossData.name) ? bossData.name : wk.name;

      activeRaidBossId = wk.weekId;
      // Reset per-week personal damage automatically when a new week starts
      if (state.raidWeekId !== wk.weekId) {
        state.raidWeekId = wk.weekId;
        state.raidDmg = 0;
        saveState();
      }

      const nameEl = document.getElementById('raidBossName');
      const hpTxt = document.getElementById('raidBossHpText');
      const hpBar = document.getElementById('raidBossHpBar');
      const myDmgEl = document.getElementById('raidMyDmgText');
      const claimBtn = document.getElementById('raidClaimBtn');

      if (nameEl) nameEl.textContent = name;
      if (hpTxt) hpTxt.textContent = hp <= 0 ? 'DEFEATED! 🎉' : `${hp.toLocaleString()} / ${maxHp.toLocaleString()} HP`;
      if (hpBar) hpBar.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
      if (myDmgEl) myDmgEl.textContent = (state.raidDmg || 0).toLocaleString();
      const alreadyClaimed = localStorage.getItem('gl_raid_claimed_' + wk.weekId);
      if (claimBtn) claimBtn.classList.toggle('hidden', !(hp <= 0 && !alreadyClaimed));
    }

    function updateRaidBossCountdown() {
      const el = document.getElementById('raidBossTimer');
      if (!el) return;
      const wk = getCurrentWeeklyRaidInfo();
      const rem = Math.max(0, wk.endsAt - Date.now());
      const days = Math.floor(rem / 86400000);
      const hrs = Math.floor((rem % 86400000) / 3600000);
      const mins = Math.floor((rem % 3600000) / 60000);
      el.textContent = `RESETS IN ${days}d ${hrs}h ${mins}m`;
    }

    // Override subscribeRaidBoss so it auto-cycles every week and renders immediately even offline
    subscribeRaidBoss = function() {
      updateRaidBossUI(null);
      updateRaidBossCountdown();
      const fb = window.glFirebase;
      if (!fb) return;
      fb.onSnapshot(fb.doc(fb.collection(fb.db, 'config'), 'raid_boss'), (snap) => {
        const wk = getCurrentWeeklyRaidInfo();
        if (!snap.exists() || snap.data().id !== wk.weekId) {
          // Initialize the new week's boss doc in Firestore
          fb.setDoc(fb.doc(fb.collection(fb.db, 'config'), 'raid_boss'), {
            id: wk.weekId,
            active: true,
            name: wk.name,
            maxHp: wk.maxHp,
            hp: wk.maxHp,
            createdAt: Date.now()
          }, { merge: true }).catch(() => {});
          updateRaidBossUI(null);
          return;
        }
        updateRaidBossUI(snap.data());
      }, () => {
        updateRaidBossUI(null);
      });
    };

    // Override dealRaidBossDamage so it always counts locally AND upserts Firestore reliably
    dealRaidBossDamage = async function(dmg) {
      const amount = Math.round(Number(dmg) || 0);
      if (amount <= 0) return;
      const wk = getCurrentWeeklyRaidInfo();
      if (state.raidWeekId !== wk.weekId) {
        state.raidWeekId = wk.weekId;
        state.raidDmg = 0;
      }
      state.raidDmg = (state.raidDmg || 0) + amount;
      saveState();

      const myDmgEl = document.getElementById('raidMyDmgText');
      if (myDmgEl) myDmgEl.textContent = state.raidDmg.toLocaleString();

      const fb = window.glFirebase;
      if (!fb) return;
      try {
        const ref = fb.doc(fb.collection(fb.db, 'config'), 'raid_boss');
        const snap = await fb.getDoc(ref);
        if (!snap.exists() || snap.data().id !== wk.weekId) {
          const nextHp = Math.max(0, wk.maxHp - amount);
          await fb.setDoc(ref, {
            id: wk.weekId,
            active: true,
            name: wk.name,
            maxHp: wk.maxHp,
            hp: nextHp,
            createdAt: Date.now()
          });
          updateRaidBossUI({ id: wk.weekId, name: wk.name, maxHp: wk.maxHp, hp: nextHp });
          return;
        }
        const curHp = Math.max(0, Number(snap.data().hp ?? wk.maxHp));
        if (curHp <= 0) return;
        const nextHp = Math.max(0, curHp - amount);
        await fb.setDoc(ref, { hp: nextHp, updatedAt: Date.now() }, { merge: true });
      } catch (err) {
        console.warn('Raid boss damage sync failed:', err);
      }
    };

    // Deal LIVE damage on every TD, FG, and 1st down during Showdown drives!
    const __origRbEndPlay352 = rbEndPlay;
    rbEndPlay = function(reason, gainedYds, turnover = false, scored = false) {
      if (rb) {
        if (scored) dealRaidBossDamage(350);
        else if (!turnover && gainedYds > 0 && rb.los + gainedYds >= rb.firstDown) dealRaidBossDamage(120);
        else if (!turnover && gainedYds >= 5) dealRaidBossDamage(40);
      }
      __origRbEndPlay352(reason, gainedYds, turnover, scored);
    };

    const __origRbKickFG352 = rbActionKickFG;
    rbActionKickFG = function() {
      const prevScore = rb ? rb.uScore : 0;
      __origRbKickFG352();
      if (rb && rb.uScore > prevScore) dealRaidBossDamage(180);
    };

    // Render boss & countdown immediately on load (don't wait for Firebase)
    updateRaidBossUI(null);
    updateRaidBossCountdown();
    setInterval(updateRaidBossCountdown, 60000);


    /* =========================================================================
       48. v3.8.3: BESPOKE SVG OVERLAYS FOR ALL 18 EVENT CARD VARIANTS
       ========================================================================= */
    function buildEventOverlayHTML(variant, uid) {
      if (!variant || variant === 'normal' || variant === 'holo' || variant === 'jersey' || variant === 'auto' || variant === 'custom') {
        return '';
      }

      if (variant === 'music') {
        return `
          <div class="ev-card-overlay ev-music-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="musEq_${uid}" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.85"/>
                  <stop offset="55%" stop-color="#ec4899" stop-opacity="0.85"/>
                  <stop offset="100%" stop-color="#fde047" stop-opacity="0.95"/>
                </linearGradient>
              </defs>
              <!-- Flowing 5-line musical staff -->
              <g fill="none" stroke="rgba(253,224,71,0.38)" stroke-width="1">
                <path d="M-4 66 Q50 48 100 66 T204 62"/>
                <path d="M-4 72 Q50 54 100 72 T204 68"/>
                <path d="M-4 78 Q50 60 100 78 T204 74"/>
                <path d="M-4 84 Q50 66 100 84 T204 80"/>
                <path d="M-4 90 Q50 72 100 90 T204 86"/>
              </g>
              <g fill="none" stroke="rgba(244,114,182,0.32)" stroke-width="0.9">
                <path d="M-4 222 Q55 204 105 224 T204 216"/>
                <path d="M-4 228 Q55 210 105 230 T204 222"/>
                <path d="M-4 234 Q55 216 105 236 T204 228"/>
              </g>
              <!-- Bottom soundwave equalizer bars -->
              <g fill="url(#musEq_${uid})" opacity="0.55">
                <rect class="ev-eq" x="6"   y="264" width="6" height="24" rx="2"/>
                <rect class="ev-eq" x="18"  y="254" width="6" height="34" rx="2" style="animation-delay:-0.4s"/>
                <rect class="ev-eq" x="30"  y="268" width="6" height="20" rx="2" style="animation-delay:-0.8s"/>
                <rect class="ev-eq" x="42"  y="258" width="6" height="30" rx="2" style="animation-delay:-0.2s"/>
                <rect class="ev-eq" x="152" y="256" width="6" height="32" rx="2" style="animation-delay:-0.6s"/>
                <rect class="ev-eq" x="164" y="266" width="6" height="22" rx="2" style="animation-delay:-1.0s"/>
                <rect class="ev-eq" x="176" y="252" width="6" height="36" rx="2" style="animation-delay:-0.3s"/>
                <rect class="ev-eq" x="188" y="262" width="6" height="26" rx="2" style="animation-delay:-0.7s"/>
              </g>
              <!-- Subtle corner treble accents -->
              <text x="8" y="96" fill="#fde047" font-size="40" font-family="serif" opacity="0.88" style="filter:drop-shadow(0 0 6px rgba(236,72,153,0.9));">𝄞</text>
              <text x="168" y="72" fill="#f9a8d4" font-size="22" font-family="serif" opacity="0.9">♫</text>
              <text x="16" y="206" fill="#c4b5fd" font-size="24" font-family="serif" opacity="0.85">♪</text>
              <text x="166" y="220" fill="#fde047" font-size="26" font-family="serif" opacity="0.85">𝄞</text>
              <text x="154" y="136" fill="#a78bfa" font-size="18" font-family="serif" opacity="0.8">♪</text>
              <text x="10" y="148" fill="#f472b6" font-size="17" font-family="serif" opacity="0.82">♫</text>
            </svg>
          </div>`;
      }

      if (variant === 'forest') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Pine tree silhouettes along bottom edge -->
              <g fill="#052e16" opacity="0.78">
                <polygon points="10,288 22,232 34,288"/>
                <polygon points="2,288 12,248 22,288"/>
                <polygon points="164,288 178,228 192,288"/>
                <polygon points="180,288 192,244 204,288"/>
              </g>
              <g fill="#10b981" opacity="0.28">
                <polygon points="18,288 26,246 34,288"/>
                <polygon points="170,288 180,242 190,288"/>
              </g>
              <!-- Corner leafy branches -->
              <path d="M0,48 Q22,24 54,6" fill="none" stroke="#34d399" stroke-width="2" opacity="0.7"/>
              <path d="M200,48 Q178,24 146,6" fill="none" stroke="#34d399" stroke-width="2" opacity="0.7"/>
              <g fill="#4ade80" opacity="0.78">
                <ellipse cx="14" cy="34" rx="7" ry="3.5" transform="rotate(-38 14 34)"/>
                <ellipse cx="32" cy="18" rx="6" ry="3" transform="rotate(-22 32 18)"/>
                <ellipse cx="186" cy="34" rx="7" ry="3.5" transform="rotate(38 186 34)"/>
                <ellipse cx="168" cy="18" rx="6" ry="3" transform="rotate(22 168 18)"/>
                <!-- Drifting leaves -->
                <ellipse class="ev-float" cx="16" cy="134" rx="5.5" ry="2.6" transform="rotate(28 16 134)"/>
                <ellipse class="ev-float" cx="184" cy="168" rx="6" ry="2.8" transform="rotate(-32 184 168)" style="animation-delay:-1.2s"/>
              </g>
              <!-- Soft firefly dots -->
              <g fill="#bef264" opacity="0.85">
                <circle class="ev-twinkle" cx="24" cy="96" r="1.8"/>
                <circle class="ev-twinkle" cx="176" cy="112" r="2.1" style="animation-delay:-0.9s"/>
                <circle class="ev-twinkle" cx="162" cy="212" r="1.7" style="animation-delay:-1.7s"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'underwater') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Caustic water surface waves at top -->
              <path d="M0,18 Q25,6 50,18 T100,18 T150,18 T200,18 L200,0 L0,0 Z" fill="rgba(186,230,253,0.38)"/>
              <path d="M0,26 Q35,14 70,26 T140,26 T200,24" fill="none" stroke="rgba(125,211,252,0.55)" stroke-width="1.5"/>
              <!-- Swaying kelp stalks along bottom corners -->
              <path d="M12,288 Q4,252 14,224 Q20,200 10,178" fill="none" stroke="#2dd4bf" stroke-width="4" stroke-linecap="round" opacity="0.62"/>
              <path d="M24,288 Q32,260 22,238" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
              <path d="M188,288 Q196,250 184,220 Q178,196 190,174" fill="none" stroke="#2dd4bf" stroke-width="4" stroke-linecap="round" opacity="0.62"/>
              <path d="M176,288 Q168,262 178,240" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
              <!-- Translucent rising bubbles -->
              <g fill="rgba(224,242,254,0.22)" stroke="rgba(224,242,254,0.85)" stroke-width="1.1">
                <circle class="ev-bubble" cx="14" cy="146" r="5"/>
                <circle class="ev-bubble" cx="24" cy="118" r="3" style="animation-delay:-1s"/>
                <circle class="ev-bubble" cx="182" cy="140" r="6" style="animation-delay:-0.5s"/>
                <circle class="ev-bubble" cx="174" cy="96" r="3.5" style="animation-delay:-1.6s"/>
                <circle class="ev-bubble" cx="16" cy="74" r="3.5" style="animation-delay:-2.1s"/>
                <circle class="ev-bubble" cx="186" cy="204" r="4" style="animation-delay:-0.8s"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'rainforest') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Hanging jungle vines -->
              <g fill="none" stroke="#22c55e" stroke-width="2" opacity="0.7">
                <path d="M18,0 Q26,38 14,76 Q8,98 18,120"/>
                <path d="M182,0 Q174,42 186,82 Q192,102 182,126"/>
              </g>
              <!-- Lush tropical leaf fans in corners -->
              <g fill="#16a34a" opacity="0.78">
                <path d="M0,0 Q34,8 46,38 Q18,38 0,0 Z"/>
                <path d="M200,0 Q166,8 154,38 Q182,38 200,0 Z"/>
                <path d="M0,288 Q36,274 52,240 Q18,242 0,288 Z"/>
                <path d="M200,288 Q164,274 148,240 Q182,242 200,288 Z"/>
              </g>
              <g fill="#84cc16" opacity="0.55">
                <ellipse cx="14" cy="64" rx="8" ry="3.5" transform="rotate(24 14 64)"/>
                <ellipse cx="186" cy="70" rx="8" ry="3.5" transform="rotate(-24 186 70)"/>
              </g>
              <!-- Subtle diagonal tropical rain streaks -->
              <g stroke="rgba(186,230,253,0.42)" stroke-width="1.2" stroke-linecap="round">
                <line x1="28" y1="54" x2="22" y2="70"/>
                <line x1="168" y1="90" x2="162" y2="106"/>
                <line x1="18" y1="158" x2="12" y2="174"/>
                <line x1="182" y1="176" x2="176" y2="192"/>
                <line x1="60" y1="22" x2="54" y2="38"/>
                <line x1="140" y1="30" x2="134" y2="46"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'desert') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Blazing sun & rays in top-right -->
              <circle cx="172" cy="36" r="18" fill="rgba(254,243,199,0.28)"/>
              <circle cx="172" cy="36" r="11" fill="rgba(251,191,36,0.55)"/>
              <g stroke="rgba(254,243,199,0.4)" stroke-width="1.5" stroke-linecap="round">
                <line x1="172" y1="10" x2="172" y2="18"/>
                <line x1="146" y1="36" x2="154" y2="36"/>
                <line x1="154" y1="18" x2="160" y2="24"/>
                <line x1="190" y1="18" x2="184" y2="24"/>
              </g>
              <!-- Layered sand dunes along bottom -->
              <path d="M0,260 Q48,236 106,258 T200,250 L200,288 L0,288 Z" fill="rgba(180,83,9,0.52)"/>
              <path d="M0,272 Q65,254 128,274 T200,264 L200,288 L0,288 Z" fill="rgba(245,158,11,0.42)"/>
              <!-- Cactus silhouettes -->
              <g fill="#451a03" opacity="0.7">
                <rect x="12" y="236" width="6" height="44" rx="3"/>
                <path d="M12,256 Q5,256 5,248 L5,242" fill="none" stroke="#451a03" stroke-width="4" stroke-linecap="round"/>
                <path d="M18,250 Q25,250 25,242 L25,237" fill="none" stroke="#451a03" stroke-width="3.5" stroke-linecap="round"/>
              </g>
              <!-- Drifting heat dust -->
              <g fill="#fef3c7" opacity="0.65">
                <circle cx="28" cy="140" r="1.4"/><circle cx="176" cy="154" r="1.6"/>
                <circle cx="164" cy="196" r="1.3"/><circle cx="20" cy="186" r="1.5"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'candy') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Glossy pink frosting drips across the top -->
              <path d="M0,0 L200,0 L200,14 C190,14 188,28 180,28 C172,28 170,12 158,12 C146,12 142,22 134,22 C126,22 122,10 108,10 C94,10 88,24 80,24 C72,24 68,12 54,12 C40,12 36,26 26,26 C18,26 14,14 0,18 Z" fill="rgba(249,168,212,0.72)"/>
              <!-- Lollipop swirl accents in corners -->
              <g transform="translate(18,268)">
                <circle r="13" fill="#f472b6" stroke="#ffffff" stroke-width="1.5"/>
                <path d="M0,0 m-9,0 a9,9 0 1,1 18,0 a6,6 0 1,1 -12,0 a3,3 0 1,1 6,0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
              </g>
              <g transform="translate(182,268)">
                <circle r="13" fill="#22d3ee" stroke="#ffffff" stroke-width="1.5"/>
                <path d="M0,0 m-9,0 a9,9 0 1,1 18,0 a6,6 0 1,1 -12,0 a3,3 0 1,1 6,0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
              </g>
              <!-- Colorful candy sprinkles -->
              <g stroke-linecap="round" stroke-width="3">
                <line x1="16" y1="88" x2="22" y2="94" stroke="#fde047"/>
                <line x1="180" y1="96" x2="186" y2="90" stroke="#f472b6"/>
                <line x1="14" y1="166" x2="22" y2="164" stroke="#22d3ee"/>
                <line x1="184" y1="172" x2="178" y2="180" stroke="#a78bfa"/>
                <line x1="12" y1="216" x2="18" y2="210" stroke="#34d399"/>
                <line x1="186" y1="136" x2="180" y2="142" stroke="#fde047"/>
                <line x1="88" y1="6" x2="94" y2="10" stroke="#22d3ee"/>
                <line x1="128" y1="6" x2="134" y2="9" stroke="#fde047"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'pink') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Soft floating hearts -->
              <g fill="#f9a8d4" opacity="0.82">
                <path class="ev-float" transform="translate(10,82) scale(0.7)" d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>
                <path class="ev-float" transform="translate(174,104) scale(0.65)" style="animation-delay:-1s" d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>
                <path class="ev-float" transform="translate(12,194) scale(0.6)" style="animation-delay:-1.7s" d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>
                <path class="ev-float" transform="translate(170,214) scale(0.75)" style="animation-delay:-0.4s" d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>
              </g>
              <!-- Blossom petals & sparkle stars -->
              <g fill="#ffffff" opacity="0.9">
                <path class="ev-twinkle" d="M18,48 L20,54 L26,56 L20,58 L18,64 L16,58 L10,56 L16,54 Z"/>
                <path class="ev-twinkle" style="animation-delay:-1.1s" d="M182,62 L183.5,67 L188.5,68.5 L183.5,70 L182,75 L180.5,70 L175.5,68.5 L180.5,67 Z"/>
                <circle cx="172" cy="156" r="1.8"/><circle cx="24" cy="146" r="1.6"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'dark') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Obsidian shadow vignette & crescent eclipse -->
              <circle cx="182" cy="24" r="14" fill="rgba(226,232,240,0.22)"/>
              <circle cx="177" cy="20" r="12" fill="#020617"/>
              <!-- Crisp shattered obsidian cracks -->
              <g fill="none" stroke="rgba(203,213,225,0.48)" stroke-width="1.2" stroke-linejoin="round">
                <polyline points="0,34 18,46 14,68 32,82"/>
                <polyline points="200,248 178,236 184,214 166,200"/>
                <polyline points="0,236 22,226 16,204"/>
              </g>
              <g fill="#94a3b8" opacity="0.4">
                <polygon points="0,0 26,0 0,28"/>
                <polygon points="200,0 174,0 200,28"/>
                <polygon points="0,288 26,288 0,260"/>
                <polygon points="200,288 174,288 200,260"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'blackgreen') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Glowing cyber circuit board traces -->
              <g fill="none" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round" opacity="0.72">
                <polyline points="0,56 18,56 26,64 26,96"/>
                <polyline points="0,72 14,72 14,116"/>
                <polyline points="200,64 182,64 174,72 174,104"/>
                <polyline points="0,224 20,224 28,216 28,188"/>
                <polyline points="200,218 180,218 172,210 172,178"/>
              </g>
              <!-- Pulsing green power nodes -->
              <g fill="#4ade80">
                <circle class="ev-twinkle" cx="26" cy="96" r="3"/>
                <circle class="ev-twinkle" cx="14" cy="116" r="2.4" style="animation-delay:-0.5s"/>
                <circle class="ev-twinkle" cx="174" cy="104" r="3" style="animation-delay:-1.0s"/>
                <circle class="ev-twinkle" cx="28" cy="188" r="2.6" style="animation-delay:-1.5s"/>
                <circle class="ev-twinkle" cx="172" cy="178" r="2.8" style="animation-delay:-0.3s"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'bluegold') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Regal art-deco gold corner filigree -->
              <g fill="none" stroke="#fbbf24" stroke-width="2" opacity="0.88">
                <polyline points="6,36 6,6 36,6"/>
                <polyline points="164,6 194,6 194,36"/>
                <polyline points="6,252 6,282 36,282"/>
                <polyline points="164,282 194,282 194,252"/>
              </g>
              <g fill="none" stroke="#fef08a" stroke-width="1" opacity="0.65">
                <rect x="10" y="10" width="180" height="268" rx="9"/>
              </g>
              <!-- Diamond star accents -->
              <g fill="#fde047">
                <path class="ev-twinkle" d="M18,54 L20,60 L26,62 L20,64 L18,70 L16,64 L10,62 L16,60 Z"/>
                <path class="ev-twinkle" style="animation-delay:-0.8s" d="M182,218 L184,224 L190,226 L184,228 L182,234 L180,228 L174,226 L180,224 Z"/>
                <polygon points="100,2 106,8 100,14 94,8" opacity="0.9"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'flames') {
        return `
          <div class="flames-edge-overlay"></div>
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="flm_${uid}" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stop-color="#dc2626" stop-opacity="0.88"/>
                  <stop offset="55%" stop-color="#f97316" stop-opacity="0.72"/>
                  <stop offset="100%" stop-color="#fde047" stop-opacity="0.2"/>
                </linearGradient>
              </defs>
              <!-- Licking flame tongues along bottom -->
              <path d="M0,288 L0,256 Q10,238 18,258 Q26,228 38,256 Q48,244 56,264 L56,288 Z" fill="url(#flm_${uid})"/>
              <path d="M144,288 L144,264 Q154,240 164,260 Q176,226 186,256 Q194,240 200,254 L200,288 Z" fill="url(#flm_${uid})"/>
              <!-- Rising embers -->
              <g fill="#fde047">
                <circle class="ev-bubble" cx="14" cy="212" r="2.2"/>
                <circle class="ev-bubble" cx="26" cy="184" r="1.6" style="animation-delay:-0.8s"/>
                <circle class="ev-bubble" cx="184" cy="204" r="2.4" style="animation-delay:-0.4s"/>
                <circle class="ev-bubble" cx="172" cy="168" r="1.7" style="animation-delay:-1.3s"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'rainbow') {
        return `
          <div class="ev-card-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Prismatic rainbow corner arcs -->
              <g fill="none" stroke-width="2.5" opacity="0.62">
                <path d="M-4,44 A48,48 0 0,1 44,-4" stroke="#fde047"/>
                <path d="M-4,52 A56,56 0 0,1 52,-4" stroke="#38bdf8"/>
                <path d="M204,244 A48,48 0 0,1 156,292" stroke="#f472b6"/>
                <path d="M204,236 A56,56 0 0,1 148,292" stroke="#34d399"/>
              </g>
              <!-- White prism sparkles -->
              <g fill="#ffffff">
                <path class="ev-twinkle" d="M22,64 L24,72 L32,74 L24,76 L22,84 L20,76 L12,74 L20,72 Z"/>
                <path class="ev-twinkle" style="animation-delay:-1.1s" d="M178,208 L180,214 L186,216 L180,218 L178,224 L176,218 L170,216 L176,214 Z"/>
              </g>
            </svg>
          </div>`;
      }

      if (variant === 'toxic') {
        return `
          <div class="toxic-sludge-overlay">
            <svg viewBox="0 0 200 56" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="sludgeGrad_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#bef264" />
                  <stop offset="55%" stop-color="#84cc16" />
                  <stop offset="100%" stop-color="#15803d" />
                </linearGradient>
              </defs>
              <path d="M0,0 L200,0 L200,14 C190,14 188,36 182,36 C176,36 174,16 164,16 C152,16 150,24 140,24 C132,24 128,44 121,44 C114,44 112,18 100,18 C88,18 86,32 78,32 C70,32 68,14 56,14 C46,14 44,48 36,48 C28,48 26,18 16,18 C8,18 6,28 0,28 Z" fill="url(#sludgeGrad_${uid})" opacity="0.92" />
              <circle class="sludge-drip" cx="36" cy="49" r="3.5" fill="#bef264" />
              <circle class="sludge-drip sludge-drip-2" cx="121" cy="45" r="3" fill="#a3e635" />
              <circle class="sludge-drip" cx="182" cy="38" r="2.6" fill="#bef264" />
            </svg>
          </div>`;
      }

      if (variant === 'ice') return buildFrostbiteOverlaySVG(uid);
      if (variant === 'pixel') return buildPixelArcadeOverlaySVG();

      if (variant === 'galaxy') {
        return `
          <div class="galaxy-orbit-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="neb_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85" />
                  <stop offset="50%" stop-color="#e879f9" stop-opacity="0.7" />
                  <stop offset="100%" stop-color="#f472b6" stop-opacity="0.85" />
                </linearGradient>
              </defs>
              <ellipse cx="100" cy="130" rx="86" ry="30" transform="rotate(-18 100 130)" fill="none" stroke="url(#neb_${uid})" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.65" />
              <ellipse cx="100" cy="130" rx="96" ry="38" transform="rotate(14 100 130)" fill="none" stroke="#c084fc" stroke-width="0.9" opacity="0.45" />
              <!-- Mini ringed planet accent -->
              <g transform="translate(174,58)">
                <circle r="7.5" fill="url(#neb_${uid})" opacity="0.9"/>
                <ellipse rx="13" ry="3.2" transform="rotate(-22)" fill="none" stroke="#e9d5ff" stroke-width="1.4"/>
              </g>
              <g fill="#ffffff">
                <circle cx="22" cy="48" r="1.8" /><circle cx="176" cy="52" r="1.5" />
                <circle cx="16" cy="196" r="1.6" /><circle cx="184" cy="212" r="2" />
                <circle cx="148" cy="28" r="1.3" /><circle cx="48" cy="242" r="1.4" />
              </g>
            </svg>
          </div>
          <div class="galaxy-stars-overlay">
            <span class="galaxy-star" style="top:16%; left:8px;">✦</span>
            <span class="galaxy-star" style="top:32%; right:10px; animation-delay:-1s;">✧</span>
            <span class="galaxy-star" style="bottom:30%; left:10px; animation-delay:-2s;">✦</span>
            <span class="galaxy-star" style="bottom:18%; right:12px; animation-delay:-0.5s;">✦</span>
          </div>`;
      }

      if (variant === 'iron') {
        return `
          <div class="iron-armor-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="steel_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.9" />
                  <stop offset="50%" stop-color="#94a3b8" stop-opacity="0.7" />
                  <stop offset="100%" stop-color="#334155" stop-opacity="0.9" />
                </linearGradient>
              </defs>
              <polygon points="0,0 32,0 0,32" fill="url(#steel_${uid})" opacity="0.82" />
              <polygon points="200,0 168,0 200,32" fill="url(#steel_${uid})" opacity="0.82" />
              <polygon points="0,288 32,288 0,256" fill="url(#steel_${uid})" opacity="0.82" />
              <polygon points="200,288 168,288 200,256" fill="url(#steel_${uid})" opacity="0.82" />
              <g fill="#e2e8f0" stroke="#0f172a" stroke-width="0.9">
                <circle cx="9" cy="9" r="2.6" /><circle cx="191" cy="9" r="2.6" />
                <circle cx="9" cy="279" r="2.6" /><circle cx="191" cy="279" r="2.6" />
                <circle cx="9" cy="144" r="2.2" /><circle cx="191" cy="144" r="2.2" />
              </g>
              <rect x="3" y="3" width="194" height="282" rx="11" fill="none" stroke="#e2e8f0" stroke-opacity="0.4" stroke-width="1.2" />
            </svg>
          </div>`;
      }

      if (variant === 'neon') {
        return `
          <div class="neon-lightning-overlay">
            <svg viewBox="0 0 200 280" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <polyline class="lightning-bolt" points="6,14 28,22 18,46 42,64 12,110 26,158 8,210 22,262" stroke="#22d3ee" stroke-width="2.6" />
              <polyline class="lightning-bolt lightning-bolt-alt" points="194,18 170,38 184,72 162,118 190,162 174,218 192,266" stroke="#f472b6" stroke-width="2.6" />
              <polyline class="lightning-bolt lightning-bolt-alt" points="28,6 76,14 98,4 138,16 172,6" stroke="#cffafe" stroke-width="2.2" />
              <polyline class="lightning-bolt" points="18,274 68,262 108,275 148,260 184,274" stroke="#67e8f9" stroke-width="2.2" />
            </svg>
          </div>`;
      }

      return '';
    }


    /* =========================================================================
       49. v3.8.3: MEGA UPDATE — ALL 12 COMMUNITY FEATURES
           1. Chemistry & Famous Duo Boosts
           2. Card Evolution / Prestige Challenges
           3. Themed Era & Position Pack Drops
           4. Event Variant Set Completion Rewards
           5. Free Daily Two-Minute Drill Challenge
           6. Skill Move Combos (Spin + Stiff-Arm) & Slow-Mo Impact
           7. Live Replay / Highlight Card Post-Game
           8. Playable Defense Quick-Time Mini-Game
           9. Weekly Raid Boss Top 10 Leaderboard
          10. League Season Top-4 Playoffs Bracket
          11. 3D Showcase Gallery Room
          12. Automatic Weekend Double Pull / 2x Hype Modifier
       ========================================================================= */

    // --- 12. Weekend Double Pull / Happy Hour ---
    function isWeekendDoubleActive() {
      const day = new Date().getDay(); // 0 = Sun, 6 = Sat
      return day === 0 || day === 6;
    }

    function updateWeekendBanner() {
      const el = document.getElementById('weekendBonusBanner');
      if (el) el.classList.toggle('hidden', !isWeekendDoubleActive());
    }

    const __origAddPassXp370 = addPassXp;
    addPassXp = function(amount) {
      const mult = isWeekendDoubleActive() ? 2 : 1;
      return __origAddPassXp370(amount * mult);
    };

    const __origDealRaidDmg370 = dealRaidBossDamage;
    dealRaidBossDamage = function(dmg) {
      const mult = isWeekendDoubleActive() ? 2 : 1;
      return __origDealRaidDmg370(Math.round((Number(dmg) || 0) * mult));
    };

    // --- 1. Chemistry & Famous Duo Boosts ---
    const FAMOUS_DUOS = [
      { names: ['Patrick Mahomes', 'Travis Kelce'], label: 'KC DYNASTY DUO', bonus: 2 },
      { names: ['Tom Brady', 'Randy Moss'],         label: '07 RECORD DUO',  bonus: 2 },
      { names: ['Tom Brady', 'Rob Gronkowski'],     label: 'PATRIOTS LEGACY',bonus: 2 },
      { names: ['Joe Montana', 'Jerry Rice'],       label: 'SF GOLDEN DUO',  bonus: 2 },
      { names: ['Josh Allen', 'Stefon Diggs'],      label: 'BUFFALO AIR',    bonus: 2 },
      { names: ['Joe Burrow', "Ja'Marr Chase"],     label: 'BAYOU BENGALS',  bonus: 2 },
      { names: ['Lamar Jackson', 'Mark Andrews'],   label: 'RAVENS LINK',    bonus: 2 },
      { names: ['Jalen Hurts', 'A.J. Brown'],       label: 'PHILLY CONNECT', bonus: 2 }
    ];

    function getActiveDuos() {
      const entries = SLOTS.map(s => getLineupEntry(s)).filter(Boolean);
      const nameSet = new Set(entries.map(e => e.player.name));
      const matched = [];
      FAMOUS_DUOS.forEach(d => {
        if (d.names.every(n => nameSet.has(n))) matched.push(d);
      });
      return matched;
    }

    const __origGetSquadChem370 = getSquadChemistry;
    getSquadChemistry = function() {
      const base = __origGetSquadChem370();
      const duos = getActiveDuos();
      const duoBonus = duos.reduce((s, d) => s + d.bonus, 0);
      if (duoBonus > 0) {
        return {
          bonus: base.bonus + duoBonus,
          label: `${base.label ? base.label + ' • ' : ''}+${duoBonus} DUO`
        };
      }
      return base;
    };

    function renderDuoChemistryBar() {
      const bar = document.getElementById('duoChemistryBar');
      if (!bar) return;
      const duos = getActiveDuos();
      if (!duos.length) {
        bar.classList.add('hidden');
        return;
      }
      bar.classList.remove('hidden');
      bar.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-extrabold uppercase tracking-wider text-emerald-300">🔗 ACTIVE DUO LINKS:</span>
          ${duos.map(d => `<span class="duo-pill">⚡ ${d.label} (+${d.bonus} OVR)</span>`).join('')}
        </div>
        <span class="text-[11px] font-bold text-amber-300">Chemistry Boost Active!</span>
      `;
    }

    // --- 2. Card Evolution / Prestige Challenges ---
    function ensureEvoState() {
      if (!state.cardEvo || typeof state.cardEvo !== 'object') state.cardEvo = {};
      if (!state.cardEvoProg || typeof state.cardEvoProg !== 'object') state.cardEvoProg = {};
      if (!Array.isArray(state.claimedEventSets)) state.claimedEventSets = [];
    }

    function recordLineupEvoProgress(tds = 0, yds = 0) {
      ensureEvoState();
      SLOTS.forEach(slot => {
        const entry = getLineupEntry(slot);
        if (!entry) return;
        const k = entry.key;
        if (!state.cardEvoProg[k]) state.cardEvoProg[k] = { tds: 0, yds: 0 };
        state.cardEvoProg[k].tds += tds;
        state.cardEvoProg[k].yds += yds;
      });
      saveState();
    }

    function getEvoRequirements(curTier) {
      return {
        tds: 3 + curTier * 3,
        yds: 120 + curTier * 150
      };
    }

    const __origGetEffOvr370 = getEffectiveOvr;
    getEffectiveOvr = function(player, variant = 'normal') {
      const base = __origGetEffOvr370(player, variant);
      const evoLvl = (state && state.cardEvo && state.cardEvo[getCardKey(player.id, variant)]) || 0;
      return Math.min(120, base + evoLvl);
    };

    function refreshInspectEvoUI() {
      if (!inspectedPlayerId) return;
      ensureEvoState();
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const tier = state.cardEvo[key] || 0;
      const prog = state.cardEvoProg[key] || { tds: 0, yds: 0 };
      const req = getEvoRequirements(tier);
      const badge = document.getElementById('inspectEvoTierBadge');
      const txt = document.getElementById('inspectEvoProgressText');
      const bar = document.getElementById('inspectEvoBar');
      const btn = document.getElementById('inspectEvoClaimBtn');

      if (badge) badge.textContent = `EVO ${tier}/3`;
      const pctTd = Math.min(1, prog.tds / req.tds);
      const pctYd = Math.min(1, prog.yds / req.yds);
      const pct = Math.round(((pctTd + pctYd) / 2) * 100);
      if (bar) bar.style.width = `${tier >= 3 ? 100 : pct}%`;

      if (tier >= 3) {
        if (txt) txt.textContent = '✨ Max Prestige Evolution reached (+3 OVR)!';
        if (btn) btn.classList.add('hidden');
      } else {
        const ready = prog.tds >= req.tds || prog.yds >= req.yds;
        if (txt) txt.textContent = `TDs: ${prog.tds}/${req.tds}  •  Yds: ${Math.round(prog.yds)}/${req.yds} (hit either to evolve!)`;
        if (btn) btn.classList.toggle('hidden', !ready);
      }
    }

    function claimCardEvolution() {
      if (!inspectedPlayerId) return;
      ensureEvoState();
      const key = getCardKey(inspectedPlayerId, inspectedVariant);
      const tier = state.cardEvo[key] || 0;
      if (tier >= 3) return;
      const prog = state.cardEvoProg[key] || { tds: 0, yds: 0 };
      const req = getEvoRequirements(tier);
      if (prog.tds < req.tds && prog.yds < req.yds) return;

      state.cardEvo[key] = tier + 1;
      state.cardEvoProg[key] = { tds: 0, yds: 0 };
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#34d399', '#fde047', '#38bdf8'], 60);
      showToast(`🧬 EVOLVED to Prestige Tier ${tier + 1}! +1 OVR bonus!`);
      refreshInspectEvoUI();
      openInspectModal(inspectedPlayerId, inspectedVariant);
      renderBinder();
      renderLineup();
    }

    const __origOpenInspect370 = openInspectModal;
    openInspectModal = function(id, variant = 'normal') {
      __origOpenInspect370(id, variant);
      refreshInspectEvoUI();
    };

    // --- 3. Themed Era & Position Pack Drops ---
    const THEMED_PACKS = [
      { id: 'tp_90s', name: '90s LEGENDS', price: 650, desc: 'Boosted Legend & G.O.A.T. icons', filter: p => p.era === 'LEGEND' || p.era === 'G.O.A.T.', color: 'border-amber-400/60 from-amber-950/70 to-slate-900' },
      { id: 'tp_qb',  name: 'QB VAULT',    price: 450, desc: 'Guaranteed 5 Quarterbacks',        filter: p => p.pos === 'QB', color: 'border-sky-400/60 from-sky-950/70 to-slate-900' },
      { id: 'tp_def', name: 'ALL-DEFENSE', price: 400, desc: 'Guaranteed 5 Defensive Stars',     filter: p => p.pos === 'DEF', color: 'border-rose-400/60 from-rose-950/70 to-slate-900' },
      { id: 'tp_skill',name: 'PLAYMAKERS', price: 480, desc: 'Only RB, WR & TE weapons',         filter: p => p.pos === 'RB' || p.pos === 'WR' || p.pos === 'TE', color: 'border-emerald-400/60 from-emerald-950/70 to-slate-900' }
    ];

    function buildThemedPackBadgeSVG(tpId) {
      if (tpId === 'tp_90s') {
        return `<svg class="w-10 h-10 shrink-0" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#451a03" stroke="#fde047" stroke-width="2"/><polygon points="24,8 28,18 39,19 31,26 33,37 24,31 15,37 17,26 9,19 20,18" fill="#fbbf24" stroke="#fff" stroke-width="1"/></svg>`;
      }
      if (tpId === 'tp_qb') {
        return `<svg class="w-10 h-10 shrink-0" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#082f49" stroke="#38bdf8" stroke-width="2"/><g transform="translate(24,24) rotate(-32)"><ellipse cx="0" cy="0" rx="13" ry="8" fill="#c2410c" stroke="#fde68a" stroke-width="1.4"/><path d="M-5 0 L5 0 M-2.5 -2.5 L-2.5 2.5 M0 -2.5 L0 2.5 M2.5 -2.5 L2.5 2.5" stroke="#fff" stroke-width="1.3"/></g></svg>`;
      }
      if (tpId === 'tp_def') {
        return `<svg class="w-10 h-10 shrink-0" viewBox="0 0 48 48"><path d="M24 4 L42 12 L38 32 L24 44 L10 32 L6 12 Z" fill="#4c0519" stroke="#fb7185" stroke-width="2"/><path d="M26 12 L16 25 H23 L21 36 L33 22 H25 Z" fill="#fde047"/></svg>`;
      }
      return `<svg class="w-10 h-10 shrink-0" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#064e3b" stroke="#34d399" stroke-width="2"/><path d="M13 30 L24 14 L35 30 L29 30 L24 22 L19 30 Z" fill="#6ee7b7"/><circle cx="24" cy="33" r="3" fill="#fde047"/></svg>`;
    }

    function renderThemedPacks() {
      const grid = document.getElementById('themedPacksGrid');
      if (!grid) return;
      grid.innerHTML = THEMED_PACKS.map(tp => `
        <div onclick="buyThemedPack('${tp.id}')" role="button" class="themed-pack-sleeve rounded-2xl p-4 border-2 ${tp.color} bg-gradient-to-br flex flex-col justify-between gap-3 cursor-pointer relative overflow-hidden transition hover:-translate-y-1">
          <div class="flex items-center gap-3 relative z-10">
            ${buildThemedPackBadgeSVG(tp.id)}
            <div class="min-w-0">
              <div class="font-display text-2xl sm:text-3xl text-white leading-none truncate">${tp.name}</div>
              <div class="text-[11px] text-slate-200/85 mt-0.5 leading-snug">${tp.desc}</div>
            </div>
          </div>
          <button type="button" onclick="event.stopPropagation(); buyThemedPack('${tp.id}')" class="relative z-10 w-full py-2 rounded-xl bg-gradient-to-b from-white to-slate-200 hover:brightness-105 text-slate-950 font-extrabold text-xs shadow transition">Open Pack (${tp.price} 🪙)</button>
        </div>
      `).join('');
    }

    function buyThemedPack(tpId) {
      const tp = THEMED_PACKS.find(x => x.id === tpId);
      if (!tp) return;
      if (state.coins < tp.price) { showToast(`Need ${tp.price} Coins!`); return; }
      state.coins -= tp.price;
      let pool = PLAYERS.filter(tp.filter);
      if (pool.length < 5) pool = PLAYERS;

      const pulled = [];
      for (let i = 0; i < 5; i++) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const vPool = ['normal', 'normal', 'normal', 'holo', 'jersey', 'auto'];
        const variant = (isWeekendDoubleActive() && Math.random() < 0.25) ? 'holo' : vPool[Math.floor(Math.random() * vPool.length)];
        const key = getCardKey(pick.id, variant);
        state.collection[key] = (state.collection[key] || 0) + 1;
        pulled.push(`${pick.name} (${VARIANTS[variant]?.label || variant})`);
      }
      state.packsOpened = (state.packsOpened || 0) + 1;
      saveState();
      addPassXp(75);
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#38bdf8', '#fde047', '#34d399'], 56);
      showToast(`📦 ${tp.name}: Pulled ${pulled.slice(0, 3).join(', ')} +2 more!`);
      renderBinder();
    }

    // --- 4. Event Variant Completion Rewards ---
    function renderEventSets() {
      ensureEvoState();
      const grid = document.getElementById('eventSetsGrid');
      if (!grid) return;
      const evVars = Array.from(EVENT_ONLY_VARIANTS);
      const evColors = {
        galaxy:'#c084fc', flames:'#fb923c', iron:'#cbd5e1', neon:'#22d3ee', ice:'#7dd3fc',
        toxic:'#a3e635', pixel:'#22c55e', rainbow:'#fde047', forest:'#34d399', music:'#a78bfa',
        underwater:'#38bdf8', rainforest:'#4ade80', desert:'#fbbf24', dark:'#64748b',
        pink:'#f472b6', candy:'#f9a8d4', blackgreen:'#22c55e', bluegold:'#fbbf24'
      };
      grid.innerHTML = evVars.map(v => {
        const owned = Object.entries(state.collection || {}).filter(([k, c]) => c > 0 && parseCardKey(k).variant === v).length;
        const tiers = [5, 15, 30];
        const nextGoal = tiers.find(t => !state.claimedEventSets.includes(`${v}_${t}`)) || 30;
        const ready = owned >= nextGoal && !state.claimedEventSets.includes(`${v}_${nextGoal}`);
        const pct = Math.min(100, Math.round((owned / nextGoal) * 100));
        const col = evColors[v] || '#c084fc';
        return `
          <div class="ui-tile-refined rounded-xl p-2.5 space-y-1.5 ${ready ? 'border-amber-400/80 bg-amber-950/25' : ''}" style="border-top: 2px solid ${col};">
            <div class="flex items-center justify-between gap-1">
              <span class="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase truncate" style="color:${col};">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${col};"></span>
                <span class="truncate">${VARIANTS[v]?.label || v}</span>
              </span>
              <span class="text-[10px] font-mono text-white shrink-0">${owned}/${nextGoal}</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div class="h-full rounded-full transition-all" style="width:${pct}%; background:${col};"></div>
            </div>
            ${ready
              ? `<button type="button" onclick="claimEventSetReward('${v}', ${nextGoal})" class="w-full py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[9px]">CLAIM</button>`
              : `<div class="text-[9px] text-slate-400 text-center">${owned >= 30 ? 'MAXED' : `${pct}% to Tier`}</div>`
            }
          </div>
        `;
      }).join('');
    }

    function claimEventSetReward(variant, goal) {
      ensureEvoState();
      const k = `${variant}_${goal}`;
      if (state.claimedEventSets.includes(k)) return;
      state.claimedEventSets.push(k);
      const cBonus = goal * 30;
      const gBonus = goal >= 30 ? 5 : goal >= 15 ? 2 : 1;
      state.coins += cBonus;
      state.gems = (state.gems || 0) + gBonus;
      saveState();
      sfxStadiumHype();
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['#c084fc', '#fde047', '#34d399'], 52);
      showToast(`🌌 ${VARIANTS[variant]?.label || variant} Set (${goal})! +${cBonus} Coins & +${gBonus} Gems!`);
      renderEventSets();
    }

    // --- 5. Free Daily Two-Minute Drill Challenge ---
    function startTwoMinuteDrill() {
      const ovr = getSquadOvr();
      if (!ovr) { showToast('Auto-fill your lineup first!'); return; }
      const today = new Date().toISOString().slice(0, 10);
      if (state.lastTwoMinDrill === today) {
        showToast('You already beat today’s Two-Minute Drill! Come back tomorrow.');
        return;
      }
      if (rbRafId) { cancelAnimationFrame(rbRafId); rbRafId = null; }
      rbLastTime = 0;

      rb = {
        opp: { name: 'DRILL DEFENSE', aiOvr: 84, reward: 250, bonusPack: false },
        ovr,
        isPlayoff: false,
        isTwoMinDrill: true,
        qtr: 4,
        isOT: false,
        clock: 45,
        uScore: 17,
        aScore: 21,
        los: RB_FIELD.ezLeft + 25,
        down: 1,
        firstDown: RB_FIELD.ezLeft + 35,
        phase: 'pre_snap',
        cameraX: 8,
        flashText: '0:45 — NEED A TD!',
        flashTimer: 1.8,
        playName: 'TWO-MIN DRILL',
        particles: [],
        shake: 0,
        time: 0
      };

      const arena = document.getElementById('matchArena');
      arena.classList.remove('hidden');
      document.getElementById('matchSquadName').textContent = state.squadName || 'GRIDIRON XI';
      document.getElementById('matchUserOvr').textContent = `(${ovr})`;
      document.getElementById('matchAiName').textContent = 'DRILL DEFENSE';
      document.getElementById('playByPlay').innerHTML = '';
      document.getElementById('matchResultBanner').classList.add('hidden');
      rbBindInputs();
      rbSetupPlay(true);
      rbLogPlay('⏱️ TWO-MINUTE DRILL: Down 21–17 at OWN 25 with 0:45 left. Score a TD to win +250 🪙 & +100 XP!', true);
      rbRafId = requestAnimationFrame(rbLoop);
      setTimeout(() => {
        const y = arena.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: IS_TOUCH_DEVICE ? 'auto' : 'smooth' });
      }, 40);
    }

    // --- 6. Skill Move Combos: Spin & Stiff-Arm ---
    function rbActionSpin() {
      if (!rb || rb.phase !== 'run' || !rb.carrier) return;
      const c = rb.carrier;
      if (c.jukeCooldown > 0) return;
      c.jukeTimer = 0.34;
      c.jukeCooldown = 1.05;
      c.x = Math.min(RB_FIELD.ezRight, c.x + 1.8);
      playTone(620, 0.12, 'triangle', 0.12);
      rbSpawnParticles(c.x, c.y, '#c084fc', 16, 11);
      rbShake(0.35);
      rbShowCallout('SPIN MOVE!', '#c084fc', 0.6);
    }

    function rbActionStiffArm() {
      if (!rb || rb.phase !== 'run' || !rb.carrier) return;
      const c = rb.carrier;
      if (c.jukeCooldown > 0) return;
      c.jukeCooldown = 1.1;
      let pushed = false;
      rb.defenders.forEach(d => {
        if (Math.hypot(d.x - c.x, d.y - c.y) < 4.5) {
          d.stunned = 1.15;
          d.x += 2.2;
          pushed = true;
        }
      });
      playTone(210, 0.14, 'sawtooth', 0.12);
      rbSpawnParticles(c.x + 1.2, c.y, '#fb7185', 14, 10);
      rbShake(pushed ? 0.65 : 0.25);
      rbShowCallout(pushed ? 'STIFF-ARM!' : 'BRACE!', '#fb7185', 0.65);
    }

    const __origRbUpdateHUD370 = rbUpdateHUD;
    rbUpdateHUD = function() {
      __origRbUpdateHUD370();
      if (!rb) return;
      const inRun = rb.phase === 'run';
      const sBtn = document.getElementById('rbSpinBtn');
      const stBtn = document.getElementById('rbStiffBtn');
      if (sBtn) sBtn.classList.toggle('hidden', !inRun);
      if (stBtn) stBtn.classList.toggle('hidden', !inRun);
    };

    // --- 7. Live Replay / Highlight Card ---
    let lastBigHighlight = null;

    function maybeRecordHighlight(reason, yds, scored) {
      if (!rb) return;
      if (scored || yds >= 25) {
        if (!lastBigHighlight || yds >= (lastBigHighlight.yds || 0)) {
          lastBigHighlight = {
            title: scored ? `TOUCHDOWN! ${Math.round(yds)} YDS` : `BIG GAIN • ${Math.round(yds)} YDS`,
            desc: `${rb.playName || 'Showdown'} — ${reason} (${state.squadName || 'YOU'} ${rb.uScore}–${rb.aScore})`,
            yds: Math.round(yds)
          };
          const hc = document.getElementById('matchHighlightCard');
          const t = document.getElementById('hlCardTitle');
          const d = document.getElementById('hlCardDesc');
          if (hc && t && d) {
            t.textContent = lastBigHighlight.title;
            d.textContent = lastBigHighlight.desc;
            hc.classList.remove('hidden');
          }
        }
      }
    }

    function postHighlightCardToChat() {
      if (!lastBigHighlight) { showToast('No highlight yet — score a big TD first!'); return; }
      if (typeof postMessageToChat === 'function') {
        postMessageToChat(`⚡ HIGHLIGHT: ${lastBigHighlight.title} — ${lastBigHighlight.desc}`);
      }
    }

    const __origRbEndPlay370 = rbEndPlay;
    rbEndPlay = function(reason, gainedYds, turnover = false, scored = false) {
      if (rb) {
        if (scored) recordLineupEvoProgress(1, Math.max(0, gainedYds));
        else if (!turnover && gainedYds > 0) recordLineupEvoProgress(0, gainedYds);
        maybeRecordHighlight(reason, Math.max(0, gainedYds), scored);
      }
      __origRbEndPlay370(reason, gainedYds, turnover, scored);
    };

    const __origRbFinish370 = rbFinishMatch;
    rbFinishMatch = function() {
      if (rb && rb.isTwoMinDrill) {
        const won = rb.uScore > rb.aScore;
        if (won) {
          state.lastTwoMinDrill = new Date().toISOString().slice(0, 10);
          state.coins += 250;
          addPassXp(100);
          saveState();
          showToast('⏱️ DRILL COMPLETE! +250 Coins & +100 Pass XP!');
          const st = document.getElementById('twoMinDrillStatus');
          if (st) st.textContent = 'Completed Today!';
        } else {
          showToast('Almost! Try the Two-Minute Drill again for free.');
        }
      }
      __origRbFinish370();
    };

    // --- 8. Playable Defense Quick-Time Mini-Game ---
    let defMgRaf = null;
    let defMgPos = 0;
    let defMgDir = 1;

    function openDefMinigame() {
      const m = document.getElementById('defMinigameModal');
      if (!m) return;
      m.classList.remove('hidden');
      defMgPos = 0;
      defMgDir = 1;
      if (defMgRaf) cancelAnimationFrame(defMgRaf);
      const tick = () => {
        if (m.classList.contains('hidden')) return;
        defMgPos += defMgDir * 2.4;
        if (defMgPos >= 94) { defMgPos = 94; defMgDir = -1; }
        if (defMgPos <= 0) { defMgPos = 0; defMgDir = 1; }
        const mk = document.getElementById('defRingMarker');
        if (mk) mk.style.left = `${defMgPos}%`;
        defMgRaf = requestAnimationFrame(tick);
      };
      defMgRaf = requestAnimationFrame(tick);
    }

    function triggerDefMinigameTap() {
      const m = document.getElementById('defMinigameModal');
      if (m) m.classList.add('hidden');
      if (defMgRaf) { cancelAnimationFrame(defMgRaf); defMgRaf = null; }
      const hit = defMgPos >= 36 && defMgPos <= 62;
      if (hit && rb) {
        sfxStadiumHype();
        rb.clock = Math.max(0, rb.clock - 10);
        rbShowCallout('TURNOVER! PICK!', '#34d399', 1.5);
        rbLogPlay(`Q${rb.qtr} • CLUTCH DEFENSE! You timed the ring & forced a turnover!`, true);
        rb.los = RB_FIELD.ezLeft + 40;
        if (rb.clock <= 0) rbAdvanceQuarter();
        else rbSetupPlay(true);
        rbUpdateHUD();
      } else {
        rbResolveOpponentDrive();
      }
    }

    function skipDefMinigame() {
      const m = document.getElementById('defMinigameModal');
      if (m) m.classList.add('hidden');
      if (defMgRaf) { cancelAnimationFrame(defMgRaf); defMgRaf = null; }
      rbResolveOpponentDrive();
    }

    const __origRbStartOpp370 = rbStartOpponentDrive;
    rbStartOpponentDrive = function() {
      if (rb && !rb.isLive1v1 && !rb.isTwoMinDrill && Math.random() < 0.6) {
        rb.phase = 'def_call';
        rbUpdateHUD();
        openDefMinigame();
        return;
      }
      __origRbStartOpp370();
    };

    // --- 9. Raid Boss Weekly Top 10 Leaderboard ---
    function toggleRaidLeaderboard() {
      const box = document.getElementById('raidLeaderboardBox');
      if (!box) return;
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) renderRaidLeaderboard();
    }

    async function renderRaidLeaderboard() {
      const box = document.getElementById('raidLeaderboardBox');
      if (!box) return;
      const myName = `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`;
      const myDmg = state.raidDmg || 0;
      const fb = window.glFirebase;
      if (!fb) {
        box.innerHTML = `<div class="col-span-full text-slate-300">Your DMG: <strong>${myDmg.toLocaleString()}</strong></div>`;
        return;
      }
      try {
        const wk = getCurrentWeeklyRaidInfo();
        const myId = getPlayerDeviceId();
        await fb.setDoc(fb.doc(fb.collection(fb.db, 'raid_lb'), `${wk.weekId}_${myId}`), {
          weekId: wk.weekId,
          playerId: myId,
          name: myName,
          dmg: myDmg,
          updatedAt: Date.now()
        }, { merge: true });
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'raid_lb'), fb.limit(40)));
        const rows = [];
        snap.forEach(d => {
          const x = d.data();
          if (x.weekId === wk.weekId) rows.push(x);
        });
        rows.sort((a, b) => Number(b.dmg || 0) - Number(a.dmg || 0));
        const top = rows.slice(0, 10);
        box.innerHTML = top.length ? top.map((r, i) => `
          <div class="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800">
            <span class="truncate"><strong class="text-amber-300">#${i + 1}</strong> ${r.name || 'Player'}</span>
            <span class="font-mono text-rose-300 font-bold">${Number(r.dmg || 0).toLocaleString()}</span>
          </div>
        `).join('') : '<div class="col-span-full text-slate-400">Deal damage to appear on the Top 10!</div>';
      } catch (_) {
        box.innerHTML = `<div class="col-span-full text-slate-300">Your DMG this week: <strong>${myDmg.toLocaleString()}</strong></div>`;
      }
    }

    // --- 10. League Season Top-4 Playoffs Bracket ---
    async function renderLeaguePlayoffsBracket() {
      const grid = document.getElementById('leaguePlayoffBracketGrid');
      const champBadge = document.getElementById('reigningChampLeagueBadge');
      if (!grid) return;
      const fb = window.glFirebase;
      if (!fb) {
        grid.innerHTML = '<div class="col-span-full text-slate-400">Connect to Firebase to view live League Playoffs.</div>';
        return;
      }
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leagues'), fb.limit(20)));
        const leagues = [];
        snap.forEach(d => {
          const x = d.data();
          const mems = Array.isArray(x.members) ? x.members : [];
          const score = mems.reduce((s, m) => s + Number(m.score || (m.ovr || 80) * 15), 0);
          leagues.push({ name: x.name || 'League', score, members: mems.length });
        });
        leagues.sort((a, b) => b.score - a.score);
        if (champBadge) champBadge.textContent = leagues[0] ? `👑 Reigning #1: ${leagues[0].name}` : 'No Leagues Yet';
        const l1 = leagues[0] || { name: 'TBD Seed #1', score: 0 };
        const l2 = leagues[1] || { name: 'TBD Seed #2', score: 0 };
        const l3 = leagues[2] || { name: 'TBD Seed #3', score: 0 };
        const l4 = leagues[3] || { name: 'TBD Seed #4', score: 0 };
        grid.innerHTML = `
          <div class="rounded-2xl bg-slate-900/90 border border-amber-400/40 p-3 space-y-1">
            <div class="text-[10px] font-extrabold text-amber-300">SEMIFINAL A</div>
            <div class="flex justify-between font-bold text-white"><span>#1 ${l1.name}</span><span class="font-mono text-amber-300">${l1.score.toLocaleString()}</span></div>
            <div class="flex justify-between text-slate-300"><span>#4 ${l4.name}</span><span class="font-mono">${l4.score.toLocaleString()}</span></div>
          </div>
          <div class="rounded-2xl bg-slate-900/90 border border-sky-400/40 p-3 space-y-1">
            <div class="text-[10px] font-extrabold text-sky-300">SEMIFINAL B</div>
            <div class="flex justify-between font-bold text-white"><span>#2 ${l2.name}</span><span class="font-mono text-sky-300">${l2.score.toLocaleString()}</span></div>
            <div class="flex justify-between text-slate-300"><span>#3 ${l3.name}</span><span class="font-mono">${l3.score.toLocaleString()}</span></div>
          </div>
        `;
      } catch (_) {}
    }

    // --- 11. 3D Showcase Gallery Modal ---
    function openShowcaseGalleryModal() {
      const title = document.getElementById('galleryModalTitle');
      const row = document.getElementById('galleryCardsRow');
      const otherName = document.getElementById('otherProfileName')?.textContent || 'PLAYER';
      if (title) title.textContent = `${otherName} — 3D GALLERY`;
      if (!row) return;
      const favKeys = (state.favorites || []).filter(k => (state.collection[k] || 0) > 0);
      const showKeys = favKeys.length ? favKeys : Object.entries(state.collection || {}).filter(([k, c]) => c > 0).slice(0, 5).map(([k]) => k);
      row.innerHTML = showKeys.length ? showKeys.map(k => {
        const { playerId, variant } = parseCardKey(k);
        const p = PLAYERS.find(x => x.id === playerId);
        return p ? `<div class="gallery-card-slide">${createCardHTML(p, { variant, count: state.collection[k] || 1 })}</div>` : '';
      }).join('') : '<div class="text-slate-400 py-8 text-sm">No pinned showcase cards yet!</div>';
      row.querySelectorAll('.card-scene').forEach(attachCardTilt);
      document.getElementById('showcaseGalleryModal').classList.remove('hidden');
    }

    // Wire up UI refreshes on existing render hooks
    const __origRenderStore370 = renderStore;
    renderStore = function() {
      __origRenderStore370();
      renderThemedPacks();
      updateWeekendBanner();
    };

    const __origRenderBinder370 = renderBinder;
    renderBinder = function() {
      __origRenderBinder370();
      renderEventSets();
    };

    const __origRenderLineup370 = renderLineup;
    renderLineup = function() {
      __origRenderLineup370();
      renderDuoChemistryBar();
    };

    const __origLoadRankings370 = loadFullRankingsPage;
    loadFullRankingsPage = async function() {
      await __origLoadRankings370();
      renderLeaguePlayoffsBracket();
    };

    // Initial boot calls
    updateWeekendBanner();
    renderThemedPacks();
    renderEventSets();
    renderDuoChemistryBar();
    renderLeaguePlayoffsBracket();


    /* =========================================================================
       50. v3.8.3: LEAGUE PERSISTENCE & AUTO-DISCOVERY FIX
           - Syncs currentLeagueId into save state (state.leagueId) as backup
           - Never silently wipes gl_league_id on transient/offline snapshots
           - Auto-discovers owned/joined leagues from Firestore on startup
           - Shows your own (including Invite-Only) leagues inside Browse/My Leagues
       ========================================================================= */
    function persistLeagueId(code) {
      currentLeagueId = code || '';
      if (currentLeagueId) {
        try { localStorage.setItem('gl_league_id', currentLeagueId); } catch (_) {}
        if (state && typeof state === 'object') {
          state.leagueId = currentLeagueId;
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
        }
      } else {
        try { localStorage.removeItem('gl_league_id'); } catch (_) {}
        if (state && typeof state === 'object') {
          state.leagueId = '';
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
        }
      }
    }

    // Restore from save backup immediately if gl_league_id is missing
    if (!currentLeagueId && state && state.leagueId) {
      currentLeagueId = state.leagueId;
      try { localStorage.setItem('gl_league_id', currentLeagueId); } catch (_) {}
    }

    function renderLeagueDocUI(d, code) {
      if (!d) return;
      activeLeagueDataCache = d;
      const myId = getPlayerDeviceId();
      const isOwner = d.ownerId === myId;
      const members = Array.isArray(d.members) ? d.members : [];

      const logoBox = document.getElementById('activeLeagueLogoBox');
      const tag = document.getElementById('activeLeaguePrivacyTag');
      const title = document.getElementById('activeLeagueTitle');
      const sub = document.getElementById('activeLeagueSub');
      const panel = document.getElementById('activeLeagueRosterPanel');
      const leaveBtn = document.getElementById('leaveLeagueBtn');
      const editBtn = document.getElementById('editLeagueOwnerBtn');
      const codeBadge = document.getElementById('leagueCodeBadge');
      const cntTxt = document.getElementById('leagueMemberCountText');
      const listEl = document.getElementById('leagueMembersList');
      const commTxt = document.getElementById('leagueCommAnnouncementText');
      const commBtn = document.getElementById('editLeagueCommBtn');

      const lIdx = Math.max(0, TEAM_LOGOS.indexOf(d.logo || '🏈'));
      if (logoBox) logoBox.innerHTML = buildTeamLogoSVG(d.logo || '🏈', lIdx, d.color || '#f5b942');
      if (tag) tag.textContent = d.privacy === 'invite' ? '🔒 INVITE-ONLY' : '🌐 PUBLIC LEAGUE';
      if (title) title.textContent = d.name || 'FRANCHISE LEAGUE';
      if (sub) sub.textContent = `Invite Code: ${d.inviteCode || code} • Tap any member to view profile or challenge.`;
      if (panel) panel.classList.remove('hidden');
      if (leaveBtn) leaveBtn.classList.remove('hidden');
      if (editBtn) editBtn.classList.toggle('hidden', !isOwner);
      if (codeBadge) codeBadge.textContent = d.inviteCode || code;
      if (cntTxt) cntTxt.textContent = `${members.length} Member${members.length === 1 ? '' : 's'}`;
      if (commTxt) commTxt.textContent = d.announcement ? `📢 Commissioner: ${d.announcement}` : '📢 Commissioner Note: Welcome to the league!';
      if (commBtn) commBtn.classList.toggle('hidden', !isOwner);

      if (listEl) {
        listEl.innerHTML = members.map(m => {
          const liveName = (m.id === myId)
            ? `${state.squadCity ? state.squadCity + ' ' : ''}${state.squadName || 'GRIDIRON XI'}`
            : (lastRankRowsCache[m.id]?.name || m.name || 'Player');
          const safeName = String(liveName).replace(/'/g, '');
          return `
            <div onclick="openOtherPlayerProfile('${m.id}', '${safeName}', '${m.logo || '🏈'}', ${m.ovr || 80})" role="button" class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 hover:border-sky-400/60 border border-slate-800 cursor-pointer transition">
              <div class="flex items-center gap-2 truncate">
                <span class="font-bold text-white truncate">${liveName}</span>
                <span class="text-[10px] text-amber-300 font-mono">${m.ovr || 80} OVR</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                ${m.id !== myId
                  ? `<button type="button" onclick="event.stopPropagation(); inviteLeagueMemberToGame('${safeName}', '${m.id}')" class="px-2 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/50 text-fuchsia-200 text-[10px] font-extrabold">⚔️ Play</button>`
                  : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 font-bold">YOU</span>`
                }
                ${(isOwner && m.id !== myId)
                  ? `<button type="button" onclick="event.stopPropagation(); kickLeagueMember('${m.id}', '${safeName}')" class="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 text-[10px] font-bold">Kick</button>`
                  : ''
                }
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // Hardened subscribeCurrentLeague: never silently wipes league on transient errors
    subscribeCurrentLeague = function(code) {
      const fb = window.glFirebase;
      if (!code) return;
      persistLeagueId(code);
      if (!fb) return;
      if (leagueUnsub) { leagueUnsub(); leagueUnsub = null; }

      const ref = fb.doc(fb.collection(fb.db, 'leagues'), code);
      leagueUnsub = fb.onSnapshot(ref, (snap) => {
        if (!snap.exists()) {
          // Don't auto-delete on empty cached snapshot; try discovering other leagues first
          discoverMyLeagues(true);
          return;
        }
        const d = snap.data();
        const myId = getPlayerDeviceId();
        const isOwner = d.ownerId === myId;
        const members = Array.isArray(d.members) ? d.members : [];
        if (members.length && !members.some(m => m.id === myId) && !isOwner) {
          showToast(`You were removed from "${d.name || 'League'}".`);
          leaveCurrentLeague();
          return;
        }
        renderLeagueDocUI(d, code);

        // Update Weekly Standings bar
        const bar = document.getElementById('leagueWeeklyStandingsBar');
        if (bar) {
          const sorted = [...members].sort((a, b) => Number(b.score || (b.ovr || 80) * 15) - Number(a.score || (a.ovr || 80) * 15));
          const top = sorted[0];
          if (top) {
            bar.textContent = `🏆 Weekly League Leader: ${top.name} (${Number(top.score || (top.ovr || 80) * 15).toLocaleString()} PTS) • ${members.length} team(s) competing`;
          }
        }
      }, (err) => {
        console.warn('League snapshot warning:', err);
      });
    };

    // Auto-discover any leagues this player owns or belongs to from Firestore
    async function discoverMyLeagues(fallbackOnly = false) {
      const fb = window.glFirebase;
      if (!fb) return [];
      const myId = getPlayerDeviceId();
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leagues'), fb.limit(60)));
        const mine = [];
        snap.forEach(d => {
          const x = d.data();
          const mems = Array.isArray(x.members) ? x.members : [];
          if (x.ownerId === myId || mems.some(m => m.id === myId)) {
            mine.push({ id: d.id, ...x });
          }
        });
        if (mine.length && (!currentLeagueId || fallbackOnly)) {
          const pick = mine[0];
          persistLeagueId(pick.inviteCode || pick.id);
          renderLeagueDocUI(pick, pick.inviteCode || pick.id);
          subscribeCurrentLeague(pick.inviteCode || pick.id);
        }
        return mine;
      } catch (err) {
        console.warn('League auto-discovery warning:', err);
        return [];
      }
    }

    // Upgrade loadPublicLeaguesList to show YOUR leagues (even Invite-Only!) + Public Leagues
    loadPublicLeaguesList = async function() {
      const fb = window.glFirebase;
      const box = document.getElementById('publicLeaguesList');
      if (!fb || !box) return;
      box.innerHTML = '<div class="text-slate-400 py-2">Loading your leagues &amp; public leagues...</div>';
      const myId = getPlayerDeviceId();
      try {
        const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'leagues'), fb.limit(60)));
        const mine = [];
        const pub = [];
        snap.forEach(d => {
          const x = { id: d.id, ...d.data() };
          const mems = Array.isArray(x.members) ? x.members : [];
          const isMine = (x.ownerId === myId) || mems.some(m => m.id === myId) || (x.inviteCode === currentLeagueId || x.id === currentLeagueId);
          if (isMine) mine.push(x);
          else if (x.privacy === 'public') pub.push(x);
        });

        const renderRow = (lg, isMine) => {
          const code = lg.inviteCode || lg.id;
          const idx = Math.max(0, TEAM_LOGOS.indexOf(lg.logo || '🏈'));
          const active = code === currentLeagueId;
          return `
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-900/90 border ${active ? 'border-amber-400/80' : isMine ? 'border-indigo-400/55' : 'border-slate-700/80'}">
              <div class="flex items-center gap-2.5 min-w-0">
                ${buildTeamLogoSVG(lg.logo || '🏈', idx, lg.color || '#f5b942').replace('w-9 h-9', 'w-8 h-8')}
                <div class="min-w-0">
                  <div class="font-bold text-white truncate">${lg.name || 'League'} ${isMine ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200 text-[9px] font-black uppercase">YOURS</span>' : ''} ${lg.privacy === 'invite' ? '<span class="ml-1 text-[9px] text-amber-300">🔒</span>' : ''}</div>
                  <div class="text-[10px] text-slate-400">Code: <span class="font-mono text-amber-300">${code}</span> • ${(lg.members || []).length} member(s)</div>
                </div>
              </div>
              <button type="button" onclick="joinLeagueByCode('${code}')" class="px-3 py-1.5 rounded-lg ${active ? 'bg-amber-400' : 'bg-emerald-400'} text-slate-950 font-extrabold text-xs shrink-0">${active ? 'Active' : isMine ? 'Open' : 'Join'}</button>
            </div>
          `;
        };

        let html = '';
        if (mine.length) {
          html += `<div class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 pt-1">Your Leagues (${mine.length})</div>`;
          html += mine.map(lg => renderRow(lg, true)).join('');
        }
        if (pub.length) {
          html += `<div class="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 pt-2">Open Public Leagues (${pub.length})</div>`;
          html += pub.map(lg => renderRow(lg, false)).join('');
        }
        if (!html) {
          html = '<div class="text-slate-400 py-2">No leagues found yet — create the first one!</div>';
        }
        box.innerHTML = html;
      } catch (err) {
        box.innerHTML = `<div class="text-rose-300">Could not load leagues: ${err.message}</div>`;
      }
    };

    // Ensure leaveCurrentLeague clears state.leagueId too
    const __origLeave371 = leaveCurrentLeague;
    leaveCurrentLeague = function() {
      persistLeagueId('');
      __origLeave371();
    };

    // Hook Firebase ready to restore or auto-discover leagues immediately
    const __origFbReady371 = window.onFirebaseReady;
    window.onFirebaseReady = function() {
      if (typeof __origFbReady371 === 'function') __origFbReady371();
      if (currentLeagueId) {
        subscribeCurrentLeague(currentLeagueId);
      } else {
        discoverMyLeagues(false);
      }
    };

    // Also auto-check when opening the Showdown tab
    const __origRenderLineup371 = renderLineup;
    renderLineup = function() {
      __origRenderLineup371();
      if (window.glFirebase) {
        if (currentLeagueId && !leagueUnsub) subscribeCurrentLeague(currentLeagueId);
        else if (!currentLeagueId) discoverMyLeagues(false);
      }
    };

