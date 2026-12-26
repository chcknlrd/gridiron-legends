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
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.014);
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

    function refreshSpecialEvent(forceNew = false) {
      const slot = Math.floor(Date.now() / (15 * 60 * 1000));
      const pool = SPECIAL_EVENTS.filter(ev => !currentEvent || ev.id !== currentEvent.id);
      currentEvent = (forceNew || SPECIAL_EVENTS.length > 1) ? pool[Math.floor(Math.random() * pool.length)] : SPECIAL_EVENTS[0];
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
      return Math.min(99, player.ovr + (VARIANTS[variant]?.ovrBonus || 0));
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
      totalCoinsEarned: 500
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
      } catch (e) { console.warn('Load failed', e); }
    }

    function saveState() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { console.warn('Save failed', e); }
      updateHUD();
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
      const isMythic = p.rarity === 'goat' || p.rarity === 'legend';
      const strokeAccent = p.rarity === 'goat' ? '#fde047' : p.rarity === 'legend' ? '#38bdf8' : p.c2;

      return `
        <svg viewBox="0 0 180 180" class="w-full h-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.72)]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="j_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${p.c1}" />
              <stop offset="55%" stop-color="${p.c1}" />
              <stop offset="100%" stop-color="#060912" />
            </linearGradient>
            <linearGradient id="h_${uid}" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.6" />
              <stop offset="28%" stop-color="${p.c1}" />
              <stop offset="100%" stop-color="#04070e" />
            </linearGradient>
            <linearGradient id="visor_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.72" />
              <stop offset="45%" stop-color="#090d16" />
              <stop offset="100%" stop-color="${p.c2}" stop-opacity="0.55" />
            </linearGradient>
            <radialGradient id="glow_${uid}" cx="50%" cy="38%" r="58%">
              <stop offset="0%" stop-color="${strokeAccent}" stop-opacity="${isMythic ? '0.68' : '0.36'}" />
              <stop offset="65%" stop-color="${p.c1}" stop-opacity="0.2" />
              <stop offset="100%" stop-color="transparent" stop-opacity="0" />
            </radialGradient>
          </defs>
          <!-- Stadium Spotlight Burst -->
          <circle cx="90" cy="78" r="78" fill="url(#glow_${uid})" />
          <polygon points="10,180 90,12 170,180" fill="${strokeAccent}" fill-opacity="${isMythic ? '0.09' : '0.05'}" />
          <!-- Athletic Shoulder Pads & Jersey -->
          <path d="M18 180 L30 122 Q44 102 68 99 L90 96 L112 99 Q136 102 150 122 L162 180 Z" fill="url(#j_${uid})" stroke="${strokeAccent}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Chest depth & collar shadow -->
          <path d="M52 104 Q90 126 128 104" fill="none" stroke="#000000" stroke-opacity="0.38" stroke-width="6" />
          <path d="M64 100 L90 128 L116 100" fill="none" stroke="${p.c2}" stroke-width="5" stroke-linejoin="round" />
          <path d="M68 99 L90 122 L112 99" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Shoulder stripes -->
          <path d="M27 136 L54 108 M153 136 L126 108" stroke="${p.c2}" stroke-width="9" stroke-linecap="round" />
          <path d="M30 144 L58 116 M150 144 L122 116" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.72" />
          <!-- Bold Jersey Number with outer keyline -->
          <text x="90" y="162" text-anchor="middle" fill="#ffffff" font-family="'Teko','Oswald',sans-serif" font-size="48" font-weight="700" letter-spacing="1" stroke="#000000" stroke-width="3.2" paint-order="stroke">${p.num}</text>
          <text x="90" y="162" text-anchor="middle" fill="#ffffff" font-family="'Teko','Oswald',sans-serif" font-size="48" font-weight="700" letter-spacing="1" stroke="${p.c2}" stroke-width="1.2">${p.num}</text>
          <!-- Neck & chin guard -->
          <rect x="74" y="88" width="32" height="14" rx="5" fill="#090d16" />
          <!-- Sculpted Helmet Shell -->
          <ellipse cx="90" cy="60" rx="36" ry="33" fill="url(#h_${uid})" stroke="${strokeAccent}" stroke-width="2.2" />
          <!-- Center Helmet Stripe -->
          <path d="M82 28 Q90 25 98 28 L100 58 Q90 55 80 58 Z" fill="${p.c2}" />
          <path d="M88 27 L92 27 L93 56 L87 56 Z" fill="#ffffff" opacity="0.4" />
          <!-- Specular Helmet Glint -->
          <path d="M62 48 Q70 33 85 33" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.55" />
          <!-- Tinted Pro Visor -->
          <path d="M60 63 Q90 56 120 63 Q118 85 90 88 Q62 85 60 63 Z" fill="url(#visor_${uid})" stroke="${strokeAccent}" stroke-width="1.8" />
          <path d="M66 66 Q88 61 112 66" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.8" stroke-linecap="round" />
          <!-- Pro Facemask Cage -->
          <path d="M61 70 Q90 78 119 70 M63 79 Q90 87 117 79 M75 66 L77 88 M90 66 L90 90 M105 66 L103 88" fill="none" stroke="#e2e8f0" stroke-width="2.7" stroke-linecap="round" />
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

    function createCardHTML(p, opts = {}) {
      const { faceDown = false, count = 0, missing = false, extraClass = '', variant = 'normal', isNew = false, showDupeBadge = false } = opts;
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

      let eventOverlayHTML = '';
      if (variant === 'toxic') {
        eventOverlayHTML = `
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
      } else if (variant === 'ice') {
        eventOverlayHTML = buildFrostbiteOverlaySVG(uid);
      } else if (variant === 'pixel') {
        eventOverlayHTML = buildPixelArcadeOverlaySVG();
      } else if (variant === 'flames') {
        eventOverlayHTML = `<div class="flames-edge-overlay"></div>`;
      } else if (variant === 'galaxy') {
        eventOverlayHTML = `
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
      } else if (variant === 'iron') {
        eventOverlayHTML = `
          <div class="iron-armor-overlay">
            <svg viewBox="0 0 200 288" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="steel_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.9" />
                  <stop offset="50%" stop-color="#94a3b8" stop-opacity="0.7" />
                  <stop offset="100%" stop-color="#334155" stop-opacity="0.9" />
                </linearGradient>
              </defs>
              <!-- Corner armor plates -->
              <polygon points="0,0 32,0 0,32" fill="url(#steel_${uid})" opacity="0.82" />
              <polygon points="200,0 168,0 200,32" fill="url(#steel_${uid})" opacity="0.82" />
              <polygon points="0,288 32,288 0,256" fill="url(#steel_${uid})" opacity="0.82" />
              <polygon points="200,288 168,288 200,256" fill="url(#steel_${uid})" opacity="0.82" />
              <!-- Rivets -->
              <g fill="#e2e8f0" stroke="#0f172a" stroke-width="0.9">
                <circle cx="9" cy="9" r="2.6" /><circle cx="191" cy="9" r="2.6" />
                <circle cx="9" cy="279" r="2.6" /><circle cx="191" cy="279" r="2.6" />
                <circle cx="9" cy="144" r="2.2" /><circle cx="191" cy="144" r="2.2" />
              </g>
              <rect x="3" y="3" width="194" height="282" rx="11" fill="none" stroke="#e2e8f0" stroke-opacity="0.4" stroke-width="1.2" />
            </svg>
          </div>`;
      } else if (variant === 'neon') {
        eventOverlayHTML = `
          <div class="neon-lightning-overlay">
            <svg viewBox="0 0 200 280" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <polyline class="lightning-bolt" points="6,14 28,22 18,46 42,64 12,110 26,158 8,210 22,262" stroke="#22d3ee" stroke-width="2.6" />
              <polyline class="lightning-bolt lightning-bolt-alt" points="194,18 170,38 184,72 162,118 190,162 174,218 192,266" stroke="#f472b6" stroke-width="2.6" />
              <polyline class="lightning-bolt lightning-bolt-alt" points="28,6 76,14 98,4 138,16 172,6" stroke="#cffafe" stroke-width="2.2" />
              <polyline class="lightning-bolt" points="18,274 68,262 108,275 148,260 184,274" stroke="#67e8f9" stroke-width="2.2" />
            </svg>
          </div>`;
      }

      const topBadge = variant === 'custom'
        ? '<div class="custom-top-banner">CUSTOM</div>'
        : isNew
        ? '<div class="new-badge">NEW!</div>'
        : showDupeBadge
          ? `<div class="dupe-badge">DUPE +${getSellValue(p.rarity, variant)} 🪙</div>`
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
              ${topBadge}
              ${eventOverlayHTML}
              ${(p.rarity === 'epic' || p.rarity === 'legend' || p.rarity === 'goat' || ['holo','auto','galaxy','flames','iron','neon','ice','toxic','pixel'].includes(variant)) ? '<div class="foil-sweep"></div>' : ''}
              <div class="card-glare"></div>

              <div class="relative z-10 flex items-start justify-between gap-1">
                <div class="flex items-center gap-1.5">
                  <div class="ovr-shield w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex flex-col items-center justify-center shadow-lg leading-none">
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
                  <div class="text-[9px] text-slate-300 font-bold">${p.team}</div>
                </div>
              </div>

              <div class="relative z-10 flex-1 my-1.5 flex items-center justify-center rounded-xl overflow-hidden"
                   style="background: radial-gradient(circle at 50% 58%, ${p.c2}48, ${p.c1}88 68%, #040710 100%); border: 1px solid rgba(255,255,255,0.16);">
                ${variant === 'custom' ? '<div class="custom-question-mark">?</div>' : buildPlayerSVG(p)}
                ${variant === 'jersey' ? `<div class="jersey-swatch" style="background-color:${p.c1};">PATCH</div>` : ''}
                ${variant === 'auto' ? `<div class="auto-signature">${shortSig} #${p.num}</div>` : ''}
                ${count > 1 ? `<span class="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-amber-400/60 text-amber-300 text-[9px] font-extrabold">x${count}</span>` : ''}
                ${p.era === 'G.O.A.T.' || p.era === 'LEGEND' ? `<span class="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[8px] font-extrabold text-amber-200 tracking-wider border border-white/15">${p.era}</span>` : ''}
              </div>

              <div class="relative z-10 text-center bg-black/45 border border-white/10 rounded-lg py-0.5 px-1 mb-1.5">
                <div class="font-cond text-sm sm:text-base font-extrabold uppercase tracking-wide leading-tight truncate text-white">${p.name}</div>
              </div>

              <div class="relative z-10 grid grid-cols-2 gap-1">
                ${statBars}
              </div>
            </div>

            <div class="card-face card-back p-3 text-center">
              <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-sky-500 flex items-center justify-center shadow-lg mb-3 border border-white/40">
                <span class="font-display text-3xl text-slate-950 font-bold">GL</span>
              </div>
              <div class="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-200 text-[10px] sm:text-xs font-extrabold tracking-widest uppercase animate-pulse shadow-lg">
                TAP TO REVEAL
              </div>
              <div class="text-[9px] uppercase tracking-[0.22em] text-slate-400 font-bold mt-2">${p.rarity} • ${vMeta.label}</div>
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
      ['store', 'binder', 'play', 'lab', 'trophies'].forEach(t => {
        const el = document.getElementById(`tab-${t}`);
        if (el) el.classList.toggle('hidden', t !== tab);
      });
      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      if (tab === 'binder') renderBinder();
      if (tab === 'play') renderLineup();
      if (tab === 'lab') renderLab();
      if (tab === 'trophies') renderTrophies();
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
      return Math.min(99, Math.round(sum / count) + getSquadChemistry().bonus);
    }

    function updateHUD() {
      document.getElementById('coinDisplay').textContent = state.coins.toLocaleString();
      const ovr = getSquadOvr();
      document.getElementById('headerOvr').textContent = ovr > 0 ? ovr : '--';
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

    function renderStore() {
      document.getElementById('packsGrid').innerHTML = PACKS.map(pk => `
        <div onclick="buyPack('${pk.id}')" role="button" tabindex="0" class="pack-wrapper flex flex-col justify-between border-2 cursor-pointer active:scale-95" style="background:${pk.gradient}; border-color:${pk.border}; min-height: 310px;">
          <div class="pack-teeth-top"></div>
          <div class="relative z-10 text-center space-y-2.5 px-4 py-5 flex-1 flex flex-col items-center justify-center">
            <div class="px-2.5 py-0.5 rounded-full bg-black/45 border border-white/25 text-[9px] font-extrabold uppercase tracking-[0.2em]" style="color:${pk.accent};">GRIDIRON VAULT • 2026</div>
            <div class="pack-crest text-4xl">🏈</div>
            <div class="font-display text-4xl text-white leading-none tracking-wide drop-shadow">${pk.name}</div>
            <div class="text-xs font-semibold px-2" style="color:${pk.accent};">${pk.desc}</div>
            <div class="text-[10px] uppercase tracking-widest text-white/80 font-bold pt-1">Tap Pack to Open</div>
          </div>
          <div class="relative z-10 px-4 pb-3 space-y-1.5">
            <div class="w-full py-2.5 rounded-xl bg-white/95 text-slate-950 font-extrabold text-sm shadow-lg flex items-center justify-center gap-1.5"><span>🪙</span><span>${pk.price.toLocaleString()}</span></div>
            <div class="flex gap-1.5">
              <button type="button" onclick="event.stopPropagation(); buyMultiPack('${pk.id}', 3)" class="flex-1 py-1 rounded-lg bg-black/55 hover:bg-black/80 border border-white/25 text-white text-[10px] font-bold transition">Open 3x</button>
              <button type="button" onclick="event.stopPropagation(); buyMultiPack('${pk.id}', 5)" class="flex-1 py-1 rounded-lg bg-black/55 hover:bg-black/80 border border-white/25 text-amber-200 text-[10px] font-bold transition">Open 5x</button>
            </div>
          </div>
          <div class="pack-teeth-bottom"></div>
        </div>
      `).join('');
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
      vis.style.background = pk.gradient;
      vis.style.borderColor = pk.border;
      vis.innerHTML = `
        <div class="pack-teeth-top"></div>
        <div class="relative z-10 flex-1 flex flex-col items-center justify-center p-4 gap-2">
          <div class="px-3 py-0.5 rounded-full bg-black/45 border border-white/25 text-[9px] font-extrabold uppercase tracking-[0.22em]" style="color:${pk.accent};">SEALED FOIL PACK</div>
          <div class="pack-crest text-5xl my-1">🏈</div>
          <div class="font-display text-4xl text-white tracking-wider drop-shadow">${pk.name}</div>
          <div class="text-xs font-bold uppercase tracking-widest" style="color:${pk.accent};">${pk.cards} HOLO CARDS</div>
        </div>
        <div class="pack-teeth-bottom"></div>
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
      vis.classList.add('shaking');
      sfxPackRip();

      setTimeout(() => {
        vis.classList.remove('shaking');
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
      }, 450);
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
      document.getElementById('inspectName').textContent = p.name;
      document.getElementById('inspectMeta').textContent = `${p.pos} • #${p.num} • ${p.team} • ${getEffectiveOvr(p, variant)} OVR`;
      document.getElementById('inspectBio').textContent = p.bio;
      document.getElementById('inspectCount').textContent = count;
      const sellVal = getSellValue(p.rarity, variant);
      document.getElementById('inspectValue').textContent = sellVal;
      const sellBtn = document.getElementById('inspectSellBtn');
      sellBtn.textContent = `Sell 1 Duplicate (+${sellVal} 🪙)`;
      const gradeBtn = document.getElementById('inspectGradeBtn');
      const curGrade = (state.grades && state.grades[getCardKey(id, variant)]) || 0;
      if (gradeBtn) {
        if (curGrade) {
          gradeBtn.textContent = `💎 Graded: PSA ${curGrade}`;
          gradeBtn.disabled = true;
        } else {
          gradeBtn.textContent = '💎 Grade Card (150 🪙)';
          gradeBtn.disabled = false;
        }
      }
      document.getElementById('inspectSellBtn').disabled = count <= 1;
      const favBtn = document.getElementById('inspectFavBtn');
      const isFav = Array.isArray(state.favorites) && state.favorites.includes(getCardKey(id, variant));
      if (favBtn) favBtn.textContent = isFav ? '★ Pinned' : '☆ Pin';
      const backFace = slot.querySelector('.card-back');
      if (backFace) {
        backFace.innerHTML = `<div class="inspect-back-stats"><div class="font-display text-2xl text-amber-300 leading-none">${p.name}</div><div class="text-[10px] uppercase tracking-widest text-sky-300 font-bold">${p.era} • ${p.team} • #${p.num}</div><p class="text-[11px] text-slate-200 leading-snug bg-slate-900/75 rounded-lg p-2 border border-white/10">${p.bio}</p><div class="text-[10px] text-amber-200 font-bold">Tap Flip to return</div></div>`;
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
              <div class="trophy-canvas-box">
                <canvas class="trophy-3d-canvas" width="144" height="152" data-locked="${claimed ? '0' : '1'}" data-seed="${t.id}"></canvas>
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

    function checkDailyLoginBonus() {
      const today = new Date().toISOString().slice(0, 10);
      if (state.lastDailyClaim !== today) {
        state.lastDailyClaim = today;
        state.coins += 150;
        state.freePacks = (state.freePacks || 0) + 1;
        saveState();
        setTimeout(() => showToast('🎁 Daily Login Bonus: +150 Coins & +1 Free Pack!'), 600);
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
      document.getElementById('trophyClaimIcon').textContent = t.icon;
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

    function renderMilestones() {
      const grid = document.getElementById('milestonesGrid');
      if (!grid) return;
      const tiers = ['common', 'rare', 'epic', 'legend', 'goat'];
      grid.innerHTML = tiers.map(r => {
        const total = PLAYERS.filter(p => p.rarity === r).length;
        const owned = PLAYERS.filter(p => p.rarity === r && getPlayerTotalOwned(p.id) > 0).length;
        const pct = total ? Math.round((owned / total) * 100) : 0;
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
          <div class="bg-slate-900/90 border border-slate-700/70 rounded-xl p-2 text-center">
            <div class="font-bold uppercase text-[10px] text-amber-300">${r}</div>
            <div class="font-display text-xl text-white leading-tight">${pct}%</div>
            <div class="text-[9px] text-slate-400">${owned}/${total}</div>
          </div>
        `;
      }).join('');
    }

    /* =========================================================================
       17. v1.7.5: PURE SVG PROCEDURAL TEAM LOGO GENERATOR (50 Unique Crests — No Emojis)
       ========================================================================= */
    function buildTeamLogoSVG(emblemKey, idx = 0, accent = '#f5b942') {
      const shapes = [
        'M24 2 L44 10 L40 31 L24 46 L8 31 L4 10 Z',       // Classic Shield
        'M24 2 L45 14 L45 34 L24 46 L3 34 L3 14 Z',       // Hexagon Crest
        'M24 2 L44 24 L24 46 L4 24 Z',                     // Diamond Badge
        'M8 4 L40 4 L44 24 L24 46 L4 24 Z',                // Pennant Shield
        'M24 3 A21 21 0 1 1 23.9 3 Z'                      // Roundel
      ];
      const icons = [
        '<path d="M27 9 L14 26 L23 26 L20 39 L34 22 L25 22 Z" fill="#fff"/>',
        `<path d="M24 10 C32 18 35 26 30 34 C27 38 21 38 18 34 C13 26 16 18 24 10 Z" fill="#fff"/><path d="M24 20 C27 24 28 29 24 33 C20 29 21 24 24 20 Z" fill="${accent}"/>`,
        '<polygon points="24,9 28.5,18.5 39,19.8 31.3,27.2 33.2,37.7 24,32.7 14.8,37.7 16.7,27.2 9,19.8 19.5,18.5" fill="#fff"/>',
        '<path d="M12 31 L14 15 L20 22 L24 12 L28 22 L34 15 L36 31 Z" fill="#fff"/><rect x="12" y="33" width="24" height="3.5" rx="1.5" fill="#fff"/>',
        `<polygon points="24,9 36,24 24,39 12,24" fill="#fff"/><polygon points="24,15 30,24 24,33 18,24" fill="${accent}"/>`,
        '<path d="M12 35 L33 12 L36 15 L15 38 Z M36 35 L15 12 L12 15 L33 38 Z" fill="#fff"/>',
        `<ellipse cx="24" cy="24" rx="14" ry="8.5" transform="rotate(-35 24 24)" fill="#fff"/><path d="M18 24 L30 24 M21 21 L21 27 M24 21 L24 27 M27 21 L27 27" transform="rotate(-35 24 24)" stroke="${accent}" stroke-width="1.8"/>`,
        `<path d="M24 11 L37 35 L11 35 Z" fill="#fff"/><path d="M24 20 L30 31 L18 31 Z" fill="${accent}"/>`,
        '<path d="M10 18 Q24 10 38 18 L34 34 Q24 40 14 34 Z" fill="none" stroke="#fff" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="#fff"/>',
        '<path d="M14 14 L24 14 Q36 14 36 24 Q36 34 24 34 L14 34 Z M20 20 L20 28 L24 28 Q29 28 29 24 Q29 20 24 20 Z" fill="#fff"/>'
      ];
      const shield = shapes[idx % shapes.length];
      const icon = icons[idx % icons.length];
      const gid = `lg_${idx}_${String(accent).replace('#', '')}`;
      return `<svg viewBox="0 0 48 48" class="w-9 h-9" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${accent}" />
            <stop offset="100%" stop-color="#090d16" />
          </linearGradient>
        </defs>
        <path d="${shield}" fill="url(#${gid})" stroke="#ffffff" stroke-opacity="0.85" stroke-width="2" stroke-linejoin="round" />
        ${icon}
      </svg>`;
    }

    /* =========================================================================
       18. v1.8.0: REAL 3D ROTATING TROPHY RENDERER (CANVAS SURFACE OF REVOLUTION)
       ========================================================================= */
    let trophyAnimRunning = false;
    function start3DTrophyLoop() {
      if (trophyAnimRunning) return;
      trophyAnimRunning = true;
      let angle = 0;
      // Smooth 3D cup profile: [radius, y] from top rim to base bottom
      const profile = [
        [24, -44], [24, -40], [22, -32], [19, -22], [14, -12], [9, -6],
        [6, 0], [5, 10], [6, 16], [11, 20], [16, 24], [18, 28],
        [22, 30], [22, 42], [24, 44], [0, 44]
      ];
      function drawTrophy(canvas, a) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        const cx = w / 2, cy = h / 2 + 4;
        const locked = canvas.dataset.locked === '1';
        ctx.clearRect(0, 0, w, h);

        // Soft floor shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 48, 26, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        const segs = 20;
        const faces = [];
        const light = { x: -0.45, y: -0.55, z: 0.7 };
        const lLen = Math.hypot(light.x, light.y, light.z);
        light.x /= lLen; light.y /= lLen; light.z /= lLen;

        function rotY(p, ang) {
          const ca = Math.cos(ang), sa = Math.sin(ang);
          return { x: p.x * ca - p.z * sa, y: p.y, z: p.x * sa + p.z * ca };
        }
        function proj(p) {
          const fov = 260;
          const sc = fov / (fov + p.z + 40);
          return { x: cx + p.x * sc, y: cy + p.y * sc, z: p.z };
        }

        // Build 3D quad faces around the Y axis
        for (let i = 0; i < profile.length - 1; i++) {
          const [r1, y1] = profile[i];
          const [r2, y2] = profile[i + 1];
          const isBase = y1 >= 26;
          for (let j = 0; j < segs; j++) {
            const t1 = (j / segs) * Math.PI * 2;
            const t2 = ((j + 1) / segs) * Math.PI * 2;
            const p1 = rotY({ x: r1 * Math.cos(t1), y: y1, z: r1 * Math.sin(t1) }, a);
            const p2 = rotY({ x: r1 * Math.cos(t2), y: y1, z: r1 * Math.sin(t2) }, a);
            const p3 = rotY({ x: r2 * Math.cos(t2), y: y2, z: r2 * Math.sin(t2) }, a);
            const p4 = rotY({ x: r2 * Math.cos(t1), y: y2, z: r2 * Math.sin(t1) }, a);
            // Face normal
            const ux = p2.x - p1.x, uy = p2.y - p1.y, uz = p2.z - p1.z;
            const vx = p4.x - p1.x, vy = p4.y - p1.y, vz = p4.z - p1.z;
            let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen; ny /= nLen; nz /= nLen;
            if (nz < -0.15) continue; // backface cull
            const diff = Math.max(0, nx * light.x + ny * light.y + nz * light.z);
            const spec = Math.pow(Math.max(0, nz * 0.8 + diff * 0.4), 10);
            const avgZ = (p1.z + p2.z + p3.z + p4.z) / 4;
            faces.push({ pts: [proj(p1), proj(p2), proj(p3), proj(p4)], z: avgZ, diff, spec, isBase });
          }
        }

        // Painter's algorithm sort (back to front)
        faces.sort((f1, f2) => f2.z - f1.z);
        for (const f of faces) {
          ctx.beginPath();
          ctx.moveTo(f.pts[0].x, f.pts[0].y);
          ctx.lineTo(f.pts[1].x, f.pts[1].y);
          ctx.lineTo(f.pts[2].x, f.pts[2].y);
          ctx.lineTo(f.pts[3].x, f.pts[3].y);
          ctx.closePath();
          if (locked) {
            const g = Math.round(32 + f.diff * 45);
            ctx.fillStyle = `rgb(${g},${g+4},${g+10})`;
          } else if (f.isBase) {
            const r = Math.round(45 + f.diff * 65 + f.spec * 40);
            const g = Math.round(24 + f.diff * 32 + f.spec * 20);
            const b = Math.round(12 + f.diff * 15);
            ctx.fillStyle = `rgb(${Math.min(255,r)},${Math.min(255,g)},${Math.min(255,b)})`;
          } else {
            const r = Math.round(135 + f.diff * 105 + f.spec * 85);
            const g = Math.round(92 + f.diff * 98 + f.spec * 78);
            const b = Math.round(12 + f.diff * 45 + f.spec * 65);
            ctx.fillStyle = `rgb(${Math.min(255,r)},${Math.min(255,g)},${Math.min(255,b)})`;
          }
          ctx.fill();
        }
      }
      function frame() {
        angle += 0.025;
        document.querySelectorAll('canvas.trophy-3d-canvas').forEach(c => drawTrophy(c, angle));
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
