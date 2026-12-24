/* ==========================================================================
   ZAZA — CORE APPLICATION ENGINE
   Modular Vanilla JS Architecture:
     1. Palette & Configuration Constants
     2. Static World, Collectibles, Arcade & Achievement Definitions
     3. Safe LocalStorage Persistence & State Store
     4. Web Audio Retro Synthesizer (OFF by default)
     5. Persistent 3D Wireframe Terrain & Starfield Canvas
     6. Achievements, Inventory & Profile UI Renderer
     7. Explore Void — 4 Interactive Cyberpunk Sectors
     8. Arcade Mode — Signal Smasher, Void Runner, Memory Glitch
     9. Cyber Terminal & Easter Eggs
    10. Router, HUD Clock, Glitch Mode & Initialization
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. PALETTE & CONFIGURATION CONSTANTS
     ------------------------------------------------------------------------ */
  const PALETTE = Object.freeze({
    snow: '#FFF3F2',
    petal: '#FFCAE4',
    rose: '#F10291',
    raspberry: '#89235B',
    mahogany: '#250209'
  });

  const STORAGE_KEY = 'zaza_save_v1';
  const REDUCED_MOTION_QUERY = window.matchMedia('(prefers-reduced-motion: reduce)');
  const KONAMI_SEQUENCE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

  /* ------------------------------------------------------------------------
     2. WORLD, COLLECTIBLE, ARCADE & ACHIEVEMENT DATA
     ------------------------------------------------------------------------ */
  const COLLECTIBLES = [
    {
      id: 'neon_fragment',
      name: 'NEON FRAGMENT',
      icon: './assets/icons/item-fragment.svg',
      sector: '01 // THE NEON DISTRICT',
      desc: 'Crystallized photon shard vibrating at 88.4 MHz.'
    },
    {
      id: 'lost_signal',
      name: 'LOST SIGNAL',
      icon: './assets/icons/item-signal.svg',
      sector: '01 // THE NEON DISTRICT',
      desc: 'Encrypted distress waveform intercepted from Sector 00.'
    },
    {
      id: 'digital_key',
      name: 'DIGITAL KEY',
      icon: './assets/icons/item-key.svg',
      sector: '02 // THE LOST ARCADE',
      desc: 'Hardware cipher key extracted from Cabinet #04.'
    },
    {
      id: 'void_crystal',
      name: 'VOID CRYSTAL',
      icon: './assets/icons/item-crystal.svg',
      sector: '03 // THE SIGNAL GARDEN',
      desc: 'Harmonic lattice grown from linked bioluminescent spores.'
    },
    {
      id: 'secret_file',
      name: 'ARCHIVE_00.LOG',
      icon: './assets/icons/item-file.svg',
      sector: '04 // THE VOID CORE',
      desc: 'Origin log of the ZAZA alternate-universe arcade grid.'
    }
  ];

  const SECTORS = [
    {
      id: 'district',
      code: 'SECTOR 01',
      title: 'THE NEON DISTRICT',
      image: './assets/images/sector-district.svg',
      desc: 'Towering holographic monoliths hum above rain-slicked grid avenues. Tune stray carrier waves to harvest lost data.',
      lore: 'Sub-grid transceivers still broadcast ghost arcade telemetry across the skyline. Lock the carrier harmonic to 88.4 MHz and intercept the stray beacon.',
      relicIds: ['neon_fragment', 'lost_signal'],
      requires: []
    },
    {
      id: 'arcade',
      code: 'SECTOR 02',
      title: 'THE LOST ARCADE',
      image: './assets/images/sector-arcade.svg',
      desc: 'Rows of silent CRT cabinets stand frozen inside a forgotten hall. Restore the power bus to retrieve a cipher key.',
      lore: 'Unit #04 refuses to boot under standard voltage. Route the four auxiliary breaker relays to match the target diagnostic pattern.',
      relicIds: ['digital_key'],
      requires: []
    },
    {
      id: 'garden',
      code: 'SECTOR 03',
      title: 'THE SIGNAL GARDEN',
      image: './assets/images/sector-garden.svg',
      desc: 'Surreal wire-flora bloom with drifting rose particles. Link the five spore nodes to crystallize a Void resonance.',
      lore: 'Every luminous spore carries a fragment of residual memory. Touch all five nodes in the field to weave a harmonic constellation.',
      relicIds: ['void_crystal'],
      requires: []
    },
    {
      id: 'core',
      code: 'SECTOR 04',
      title: 'THE VOID CORE',
      image: './assets/images/sector-core.svg',
      desc: 'An encrypted containment chamber beyond the outer grid. Accessible only after forging the Digital Key and Void Crystal.',
      lore: 'Three rotating magnetic rings guard the heart of ZAZA. Bring all rings into 0-degree phase alignment to unseal ARCHIVE_00.LOG.',
      relicIds: ['secret_file'],
      requires: ['digital_key', 'void_crystal']
    }
  ];

  const ARCADE_GAMES = [
    {
      id: 'smasher',
      unit: 'UNIT 01',
      title: 'SIGNAL SMASHER',
      desc: 'Intercept flickering neon targets before they decay. Reach 1,500 points within 30 seconds to clear the transmission.',
      targetLabel: 'TARGET: 1,500 PTS',
      instructions: 'Click or tap neon reticle targets before their outer ring collapses. Reach 1,500 points before the 30s timer expires.'
    },
    {
      id: 'runner',
      unit: 'UNIT 02',
      title: 'VOID RUNNER',
      desc: 'Sprint across the endless neon wireframe highway, leap over laser barriers, and survive past the 300m sector gate.',
      targetLabel: 'MILESTONE: 300m',
      instructions: 'Press SPACE, UP ARROW, W, tap the canvas, or use the JUMP button below to leap over approaching grid obstacles.'
    },
    {
      id: 'memory',
      unit: 'UNIT 03',
      title: 'MEMORY GLITCH',
      desc: 'Decode escalating sequences of illuminated cyber glyphs. Clear 5 harmonic levels to master the glitch matrix.',
      targetLabel: 'MILESTONE: LVL 05',
      instructions: 'Watch the illuminated glyph sequence carefully, then repeat it using mouse clicks, touch taps, or keys 1–4.'
    }
  ];

  const ACHIEVEMENTS = [
    {
      id: 'first_contact',
      title: 'FIRST CONTACT',
      desc: 'Boot into the ZAZA digital system.',
      max: 1,
      progress: (s) => (s.achievements.includes('first_contact') ? 1 : 0)
    },
    {
      id: 'signal_hunter',
      title: 'SIGNAL HUNTER',
      desc: 'Score 1,500+ points in Signal Smasher.',
      max: 1500,
      progress: (s) => Math.min(1500, s.highScores.smasher)
    },
    {
      id: 'void_explorer',
      title: 'VOID EXPLORER',
      desc: 'Visit all four dimensional sectors.',
      max: 4,
      progress: (s) => s.discoveredSectors.length
    },
    {
      id: 'memory_master',
      title: 'MEMORY MASTER',
      desc: 'Complete 5 levels in Memory Glitch.',
      max: 5,
      progress: (s) => Math.min(5, s.highScores.memory)
    },
    {
      id: 'secret_finder',
      title: 'SECRET FINDER',
      desc: 'Uncover a hidden Easter egg in the system.',
      max: 1,
      progress: (s) => (s.easterEggFound ? 1 : 0)
    },
    {
      id: 'arcade_legend',
      title: 'ARCADE LEGEND',
      desc: 'Clear the milestone in all three arcade units.',
      max: 3,
      progress: (s) => s.completedGames.length
    },
    {
      id: 'collector_prime',
      title: 'COLLECTOR PRIME',
      desc: 'Recover all 5 digital artifacts from the Void.',
      max: 5,
      progress: (s) => s.inventory.length
    }
  ];

  /* ------------------------------------------------------------------------
     3. SAFE LOCALSTORAGE PERSISTENCE & STATE STORE
     ------------------------------------------------------------------------ */
  function createDefaultState() {
    return {
      nickname: 'PLAYER',
      gamesPlayed: 0,
      highScores: {
        smasher: 0,
        runner: 0,
        memory: 0
      },
      completedGames: [],
      discoveredSectors: [],
      inventory: [],
      achievements: [],
      easterEggFound: false,
      settings: {
        soundEnabled: false,
        glitchEnabled: false
      }
    };
  }

  function loadState() {
    const base = createDefaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        nickname: typeof parsed.nickname === 'string' && parsed.nickname.trim()
          ? parsed.nickname.trim().slice(0, 18)
          : base.nickname,
        gamesPlayed: Number.isFinite(parsed.gamesPlayed) ? Math.max(0, parsed.gamesPlayed) : 0,
        highScores: {
          smasher: Number(parsed?.highScores?.smasher) || 0,
          runner: Number(parsed?.highScores?.runner) || 0,
          memory: Number(parsed?.highScores?.memory) || 0
        },
        completedGames: Array.isArray(parsed.completedGames) ? parsed.completedGames : [],
        discoveredSectors: Array.isArray(parsed.discoveredSectors) ? parsed.discoveredSectors : [],
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
        easterEggFound: Boolean(parsed.easterEggFound),
        settings: {
          soundEnabled: Boolean(parsed?.settings?.soundEnabled),
          glitchEnabled: Boolean(parsed?.settings?.glitchEnabled)
        }
      };
    } catch {
      return base;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Safe fallback when storage quota or privacy mode restricts writes
    }
  }

  function getOverallHighestScore() {
    return Math.max(state.highScores.smasher, state.highScores.runner, state.highScores.memory * 250);
  }

  function getPlayerRank() {
    const score = state.achievements.length * 2 + state.inventory.length + state.completedGames.length * 2;
    if (score >= 20) return 'VOID ARCHITECT';
    if (score >= 14) return 'CYBERNETIC ACE';
    if (score >= 9) return 'GRID PHANTOM';
    if (score >= 4) return 'SIGNAL SCOUT';
    return 'INITIATE';
  }

  /* ------------------------------------------------------------------------
     4. RETRO ELECTRONIC WEB AUDIO SYNTHESIZER
     ------------------------------------------------------------------------ */
  const SoundEngine = (() => {
    let ctx = null;
    let lastHoverTime = 0;

    function ensureContext() {
      if (!state.settings.soundEnabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => { });
      }
      return ctx;
    }

    function playTone({ freq = 440, endFreq = null, dur = 0.08, type = 'square', vol = 0.12, delay = 0 }) {
      const audio = ensureContext();
      if (!audio) return;
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    return {
      playClick() {
        playTone({ freq: 860, endFreq: 420, dur: 0.055, type: 'square', vol: 0.08 });
      },
      playHover() {
        const now = performance.now();
        if (now - lastHoverTime < 70) return;
        lastHoverTime = now;
        playTone({ freq: 1180, endFreq: 1380, dur: 0.032, type: 'triangle', vol: 0.035 });
      },
      playHit() {
        playTone({ freq: 740, endFreq: 190, dur: 0.12, type: 'sawtooth', vol: 0.1 });
      },
      playJump() {
        playTone({ freq: 280, endFreq: 680, dur: 0.11, type: 'square', vol: 0.09 });
      },
      playPad(index) {
        const freqs = [329.63, 440, 554.37, 659.25];
        playTone({ freq: freqs[index % freqs.length], dur: 0.18, type: 'triangle', vol: 0.12 });
      },
      playTerminal() {
        playTone({ freq: 1020, endFreq: 880, dur: 0.04, type: 'square', vol: 0.05 });
      },
      playAchievement() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone({ freq: f, dur: 0.14, type: 'square', vol: 0.1, delay: idx * 0.075 });
        });
      },
      playWin() {
        [440, 554.37, 659.25, 880].forEach((f, idx) => {
          playTone({ freq: f, dur: 0.15, type: 'triangle', vol: 0.12, delay: idx * 0.08 });
        });
      },
      playGameOver() {
        playTone({ freq: 380, endFreq: 260, dur: 0.16, type: 'sawtooth', vol: 0.11, delay: 0 });
        playTone({ freq: 260, endFreq: 140, dur: 0.28, type: 'sawtooth', vol: 0.11, delay: 0.15 });
      }
    };
  })();

  /* ------------------------------------------------------------------------
     5. PERSISTENT 3D WIREFRAME TERRAIN & STARFIELD BACKGROUND
     ------------------------------------------------------------------------ */
  const VoidBackground = (() => {
    const canvas = document.getElementById('void-canvas');
    const ctx = canvas.getContext('2d');
    const coordEl = document.getElementById('hud-coordinates');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let travelZ = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let stars = [];
    let particles = [];
    let shootingStar = null;
    let nextShootAt = 2400;

    function initEntities() {
      const starCount = Math.min(130, Math.max(60, Math.floor((width * height) / 14000)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random(),
        y: Math.random() * 0.62,
        r: Math.random() < 0.16 ? 2 : 1.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2.1,
        diamond: Math.random() < 0.09
      }));

      const particleCount = Math.min(34, Math.max(16, Math.floor(width / 46)));
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: 14 + Math.random() * 26,
        vx: (Math.random() - 0.5) * 12,
        size: 1.5 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.55
      }));
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initEntities();
      if (REDUCED_MOTION_QUERY.matches) {
        renderFrame(0, 0);
      }
    }

    function terrainHeight(worldX, worldZ) {
      // Valley in the middle, undulating synthwave wireframe mountains along left & right
      const ridgeMask = Math.min(1.45, Math.pow(Math.abs(worldX) / 3.8, 1.35));
      const wave1 = Math.sin(worldX * 0.85 + worldZ * 0.42) * 0.55;
      const wave2 = Math.cos(worldX * 1.45 - worldZ * 0.28) * 0.35;
      const wave3 = Math.sin((worldX + worldZ) * 0.5) * 0.25;
      return Math.max(0.04, (1.05 + wave1 + wave2 + wave3) * ridgeMask);
    }

    function drawDiamondStar(x, y, radius, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = PALETTE.petal;
      ctx.beginPath();
      ctx.moveTo(x, y - radius * 2.3);
      ctx.quadraticCurveTo(x, y, x + radius * 2.3, y);
      ctx.quadraticCurveTo(x, y, x, y + radius * 2.3);
      ctx.quadraticCurveTo(x, y, x - radius * 2.3, y);
      ctx.quadraticCurveTo(x, y, x, y - radius * 2.3);
      ctx.fill();
      ctx.restore();
    }

    function renderFrame(timeMs, dt) {
      const glitchOn = state.settings.glitchEnabled;
      smoothX += (pointerX - smoothX) * Math.min(1, dt * 4.5 + 0.08);
      smoothY += (pointerY - smoothY) * Math.min(1, dt * 4.5 + 0.08);

      const horizonY = height * 0.53 + smoothY * 18;
      const vanishX = width * 0.5 + smoothX * 42;

      // Deep Rich Mahogany Void Backdrop + Horizon Neon Glow
      ctx.fillStyle = PALETTE.mahogany;
      ctx.fillRect(0, 0, width, height);

      const glowGrad = ctx.createRadialGradient(
        vanishX,
        horizonY,
        10,
        vanishX,
        horizonY,
        Math.max(width, height) * 0.62
      );
      glowGrad.addColorStop(0, 'rgba(241, 2, 145, 0.32)');
      glowGrad.addColorStop(0.35, 'rgba(137, 35, 91, 0.22)');
      glowGrad.addColorStop(1, 'rgba(37, 2, 9, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // Distant Segmented Horizon Sun Halo
      const sunRadius = Math.min(width, height) * 0.13;
      if (sunRadius > 26) {
        ctx.save();
        const sunGrad = ctx.createLinearGradient(0, horizonY - sunRadius, 0, horizonY);
        sunGrad.addColorStop(0, 'rgba(255, 243, 242, 0.32)');
        sunGrad.addColorStop(0.5, 'rgba(255, 202, 228, 0.26)');
        sunGrad.addColorStop(1, 'rgba(241, 2, 145, 0.34)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(vanishX, horizonY + sunRadius * 0.14, sunRadius, Math.PI, 0);
        ctx.fill();

        // Retro horizontal sun stripes
        ctx.fillStyle = PALETTE.mahogany;
        for (let i = 0; i < 4; i++) {
          const sliceY = horizonY - sunRadius * (0.14 + i * 0.16);
          ctx.fillRect(vanishX - sunRadius - 4, sliceY, sunRadius * 2 + 8, 2 + i * 1.1);
        }
        ctx.restore();
      }

      // Starfield
      for (const s of stars) {
        const sx = s.x * width + smoothX * (s.r * 9);
        const sy = s.y * height + smoothY * (s.r * 5);
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(timeMs * 0.002 * s.speed + s.phase));
        if (s.diamond) {
          drawDiamondStar(sx, sy, s.r * 1.3, twinkle * 0.85);
        } else {
          ctx.fillStyle = s.r > 1.5 ? PALETTE.petal : PALETTE.snow;
          ctx.globalAlpha = twinkle * 0.85;
          ctx.fillRect(sx, sy, s.r, s.r);
        }
      }
      ctx.globalAlpha = 1;

      // Occasional Shooting Star
      if (!REDUCED_MOTION_QUERY.matches) {
        if (!shootingStar && timeMs > nextShootAt) {
          shootingStar = {
            x: width * (0.15 + Math.random() * 0.65),
            y: height * (0.06 + Math.random() * 0.22),
            vx: 560 + Math.random() * 240,
            vy: 180 + Math.random() * 120,
            life: 0,
            maxLife: 0.55
          };
          nextShootAt = timeMs + 4200 + Math.random() * 5500;
        }
        if (shootingStar) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          shootingStar.life += dt;
          const fade = Math.max(0, 1 - shootingStar.life / shootingStar.maxLife);
          const tailGrad = ctx.createLinearGradient(
            shootingStar.x,
            shootingStar.y,
            shootingStar.x - 95,
            shootingStar.y - 34
          );
          tailGrad.addColorStop(0, `rgba(255, 243, 242, ${fade})`);
          tailGrad.addColorStop(0.4, `rgba(241, 2, 145, ${fade * 0.75})`);
          tailGrad.addColorStop(1, 'rgba(37, 2, 9, 0)');
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - 95, shootingStar.y - 34);
          ctx.stroke();
          if (shootingStar.life >= shootingStar.maxLife) {
            shootingStar = null;
          }
        }
      }

      // 3D Undulating Wireframe Terrain Mesh (Inspired by Reference Aesthetic)
      const cols = width < 640 ? 22 : 34;
      const rows = 20;
      const zStep = 1.0;
      const zOffset = travelZ % zStep;
      const fov = Math.min(width, height) * 0.74;
      const cameraHeight = 2.6;
      const projectedRows = [];

      for (let r = 0; r < rows; r++) {
        const z = 1.4 + (r * zStep) + (zStep - zOffset);
        const rowPts = [];
        for (let c = 0; c <= cols; c++) {
          const normX = (c / cols) * 2 - 1;
          const worldX = normX * 11.5;
          const worldZ = Math.floor(travelZ) + (rows - r);
          const elev = terrainHeight(worldX, worldZ);
          const scale = fov / z;
          const px = vanishX + worldX * scale * 0.24;
          const py = horizonY + (cameraHeight - elev * 1.42) * scale * 0.22;
          rowPts.push({ x: px, y: py, z });
        }
        projectedRows.push(rowPts);
      }

      // Draw mesh from back to front with filled terrain occlusion so mountains layer cleanly
      for (let r = rows - 1; r >= 0; r--) {
        const row = projectedRows[r];
        const depthRatio = 1 - r / rows;
        const lineAlpha = Math.min(0.92, 0.14 + depthRatio * 0.78);

        // Occlude background behind hill silhouettes
        ctx.beginPath();
        ctx.moveTo(row[0].x, height);
        for (let c = 0; c < row.length; c++) {
          ctx.lineTo(row[c].x, row[c].y);
        }
        ctx.lineTo(row[row.length - 1].x, height);
        ctx.closePath();
        ctx.fillStyle = 'rgba(37, 2, 9, 0.76)';
        ctx.fill();

        // Horizontal ridge wireframe
        ctx.beginPath();
        for (let c = 0; c < row.length; c++) {
          if (c === 0) ctx.moveTo(row[c].x, row[c].y);
          else ctx.lineTo(row[c].x, row[c].y);
        }
        ctx.strokeStyle = depthRatio > 0.65
          ? `rgba(241, 2, 145, ${lineAlpha})`
          : `rgba(137, 35, 91, ${lineAlpha + 0.12})`;
        ctx.lineWidth = depthRatio > 0.72 ? 1.45 : 1;
        ctx.stroke();

        // Longitudinal wireframe ribs connecting to next nearer row
        if (r > 0) {
          const nearRow = projectedRows[r - 1];
          ctx.beginPath();
          for (let c = 0; c < row.length; c++) {
            ctx.moveTo(row[c].x, row[c].y);
            ctx.lineTo(nearRow[c].x, nearRow[c].y);
          }
          ctx.strokeStyle = `rgba(241, 2, 145, ${lineAlpha * 0.65})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      // Floating Pink Particles
      for (const p of particles) {
        if (!REDUCED_MOTION_QUERY.matches) {
          p.y -= p.vy * dt;
          p.x += (p.vx + smoothX * 14) * dt;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }
        ctx.fillStyle = p.size > 2.8 ? PALETTE.petal : PALETTE.rose;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Subtle Glitch Mode Scan Tears
      if (glitchOn && !REDUCED_MOTION_QUERY.matches && Math.random() < 0.22) {
        const sliceY = Math.random() * height;
        const sliceH = 4 + Math.random() * 14;
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(241, 2, 145, 0.16)' : 'rgba(255, 202, 228, 0.12)';
        ctx.fillRect(0, sliceY, width, sliceH);
      }
    }

    let lastTime = 0;
    function loop(now) {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      if (!REDUCED_MOTION_QUERY.matches) {
        travelZ += dt * (state.settings.glitchEnabled ? 2.4 : 1.35);
      }
      renderFrame(now, dt);
      rafId = window.requestAnimationFrame(loop);
    }

    function updateMouseTelemetry(clientX, clientY) {
      if (!width || !height) return;
      pointerX = (clientX / width - 0.5) * 2;
      pointerY = (clientY / height - 0.5) * 2;
      if (coordEl) {
        const cx = (139.69 + pointerX * 2.4).toFixed(2).padStart(6, '0');
        const cy = (35.68 - pointerY * 1.8).toFixed(2).padStart(5, '0');
        coordEl.textContent = `X: ${cx} // Y: ${cy} // 88.4 MHz`;
      }
    }

    return {
      init() {
        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', (e) => updateMouseTelemetry(e.clientX, e.clientY), { passive: true });
        if (!REDUCED_MOTION_QUERY.matches) {
          rafId = window.requestAnimationFrame(loop);
        }
        REDUCED_MOTION_QUERY.addEventListener('change', () => {
          if (REDUCED_MOTION_QUERY.matches && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
            renderFrame(0, 0);
          } else if (!REDUCED_MOTION_QUERY.matches && !rafId) {
            lastTime = 0;
            rafId = window.requestAnimationFrame(loop);
          }
        });
      }
    };
  })();

  /* ------------------------------------------------------------------------
     6. ACHIEVEMENTS, INVENTORY, TOASTS & PROFILE RENDERING
     ------------------------------------------------------------------------ */
  const toastContainer = document.getElementById('toast-container');

  function showToast(kicker, title, desc) {
    const toast = document.createElement('div');
    toast.className = 'cyber-toast';
    toast.innerHTML = `
      <div class="cyber-toast__kicker">${kicker}</div>
      <div class="cyber-toast__title">${title}</div>
      <div class="cyber-toast__desc">${desc}</div>
    `;
    toastContainer.appendChild(toast);
    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      window.setTimeout(() => toast.remove(), 260);
    }, 4200);
  }

  function unlockAchievement(id) {
    if (state.achievements.includes(id)) return false;
    const ach = ACHIEVEMENTS.find((item) => item.id === id);
    if (!ach) return false;
    state.achievements.push(id);
    saveState();
    SoundEngine.playAchievement();
    showToast('// ACHIEVEMENT UNLOCKED', ach.title, ach.desc);
    syncAllViews();
    return true;
  }

  function grantCollectible(itemId) {
    if (state.inventory.includes(itemId)) return false;
    const item = COLLECTIBLES.find((entry) => entry.id === itemId);
    if (!item) return false;
    state.inventory.push(itemId);
    saveState();
    SoundEngine.playAchievement();
    showToast('// RELIC ACQUIRED', item.name, item.desc);
    evaluateAchievements();
    syncAllViews();
    return true;
  }

  function markSectorDiscovered(sectorId) {
    if (!state.discoveredSectors.includes(sectorId)) {
      state.discoveredSectors.push(sectorId);
      saveState();
    }
    evaluateAchievements();
    syncAllViews();
  }

  function markGameCompleted(gameId) {
    if (!state.completedGames.includes(gameId)) {
      state.completedGames.push(gameId);
      saveState();
    }
    evaluateAchievements();
    syncAllViews();
  }

  function evaluateAchievements() {
    if (state.highScores.smasher >= 1500) unlockAchievement('signal_hunter');
    if (state.discoveredSectors.length >= 4) unlockAchievement('void_explorer');
    if (state.highScores.memory >= 5) unlockAchievement('memory_master');
    if (state.easterEggFound) unlockAchievement('secret_finder');
    if (state.completedGames.length >= 3) unlockAchievement('arcade_legend');
    if (state.inventory.length >= COLLECTIBLES.length) unlockAchievement('collector_prime');
  }

  function renderProfileAndStats() {
    const rank = getPlayerRank();
    const highest = getOverallHighestScore();

    document.getElementById('hero-player-name').textContent = state.nickname;
    document.getElementById('home-discovery-summary').textContent =
      `${state.discoveredSectors.length} / ${SECTORS.length} SECTORS // ${state.achievements.length} / ${ACHIEVEMENTS.length} BADGES`;

    document.getElementById('profile-rank-badge').textContent = rank;
    document.getElementById('stat-rank').textContent = rank;
    document.getElementById('stat-games-played').textContent = String(state.gamesPlayed);
    document.getElementById('stat-highest-score').textContent = highest.toLocaleString();
    document.getElementById('stat-locations').textContent = `${state.discoveredSectors.length} / ${SECTORS.length}`;
    document.getElementById('stat-achievements').textContent = `${state.achievements.length} / ${ACHIEVEMENTS.length}`;
    document.getElementById('stat-collectibles').textContent = `${state.inventory.length} / ${COLLECTIBLES.length}`;

    const nickInput = document.getElementById('input-nickname');
    if (document.activeElement !== nickInput) {
      nickInput.value = state.nickname;
    }

    // Inventory list
    document.getElementById('inventory-count-label').textContent = `${state.inventory.length} / ${COLLECTIBLES.length} RELICS`;
    const invGrid = document.getElementById('inventory-grid');
    invGrid.innerHTML = COLLECTIBLES.map((item) => {
      const owned = state.inventory.includes(item.id);
      return `
        <div class="inventory-item ${owned ? 'is-collected' : 'is-locked'}">
          <img src="${item.icon}" alt="${item.name}" class="inventory-item__icon" width="44" height="44">
          <div class="inventory-item__meta">
            <div class="inventory-item__name">${owned ? item.name : 'ENCRYPTED RELIC'}</div>
            <div class="inventory-item__desc">${owned ? item.desc : `LOCATE IN ${item.sector}`}</div>
          </div>
          <span class="inventory-item__tag">${owned ? 'COLLECTED' : 'MISSING'}</span>
        </div>
      `;
    }).join('');

    // Achievements list
    document.getElementById('achievements-count-label').textContent =
      `${state.achievements.length} / ${ACHIEVEMENTS.length} UNLOCKED`;
    const achGrid = document.getElementById('achievements-grid');
    achGrid.innerHTML = ACHIEVEMENTS.map((ach) => {
      const unlocked = state.achievements.includes(ach.id);
      const current = unlocked ? ach.max : ach.progress(state);
      const pct = Math.round((current / ach.max) * 100);
      return `
        <article class="achievement-card ${unlocked ? 'is-unlocked' : ''}">
          <div class="achievement-card__top">
            <h3 class="achievement-card__title">${ach.title}</h3>
            <span class="achievement-card__state">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
          </div>
          <p class="achievement-card__desc">${ach.desc}</p>
          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
          <div class="progress-label">
            <span>PROGRESS</span>
            <span>${current} / ${ach.max}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     7. EXPLORE VOID — INTERACTIVE SECTORS & EXPERIENCES
     ------------------------------------------------------------------------ */
  const sectorModal = document.getElementById('sector-modal');
  const sectorModalBody = document.getElementById('sector-modal-body');
  let activeSectorCleanup = null;

  function renderExploreGrid() {
    document.getElementById('explore-discovered-count').textContent =
      `${state.discoveredSectors.length} / ${SECTORS.length}`;
    document.getElementById('explore-relic-count').textContent =
      `${state.inventory.length} / ${COLLECTIBLES.length}`;

    const grid = document.getElementById('explore-grid');
    grid.innerHTML = SECTORS.map((sector) => {
      const discovered = state.discoveredSectors.includes(sector.id);
      const missingReq = sector.requires.filter((req) => !state.inventory.includes(req));
      const locked = missingReq.length > 0;
      const missingNames = missingReq
        .map((id) => COLLECTIBLES.find((c) => c.id === id)?.name || id)
        .join(' + ');

      const collectedCount = sector.relicIds.filter((id) => state.inventory.includes(id)).length;
      const statusPill = locked
        ? `<span class="sector-pill sector-pill--locked">LOCKED</span>`
        : discovered
          ? `<span class="sector-pill sector-pill--discovered">DISCOVERED</span>`
          : `<span class="sector-pill">OPEN ACCESS</span>`;

      return `
        <article class="sector-card ${locked ? 'is-locked' : ''}">
          <div class="sector-card__art">
            <img src="${sector.image}" alt="${sector.title}" loading="lazy">
            <div class="sector-card__badges">
              <span class="sector-pill">${sector.code}</span>
              ${statusPill}
            </div>
          </div>
          <div class="sector-card__body">
            <h3 class="sector-card__title">${sector.title}</h3>
            <p class="sector-card__desc">${sector.desc}</p>
            <div class="sector-card__footer">
              <span class="sector-relic-note">
                ${locked ? `REQUIRES: ${missingNames}` : `RELICS: ${collectedCount} / ${sector.relicIds.length}`}
              </span>
              <button
                type="button"
                class="cyber-btn ${locked ? 'cyber-btn--ghost' : 'cyber-btn--primary'} cyber-btn--sm"
                data-enter-sector="${sector.id}"
              >
                ${locked ? 'ENCRYPTED' : 'ENTER SECTOR'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function closeSectorModal() {
    if (typeof activeSectorCleanup === 'function') {
      activeSectorCleanup();
      activeSectorCleanup = null;
    }
    sectorModal.hidden = true;
    sectorModalBody.innerHTML = '';
  }

  function openSector(sectorId) {
    const sector = SECTORS.find((s) => s.id === sectorId);
    if (!sector) return;

    const missingReq = sector.requires.filter((req) => !state.inventory.includes(req));
    if (missingReq.length > 0) {
      const names = missingReq.map((id) => COLLECTIBLES.find((c) => c.id === id)?.name || id).join(' & ');
      SoundEngine.playGameOver();
      showToast('// ACCESS DENIED', `${sector.title} LOCKED`, `Collect ${names} in Sectors 02 & 03 first.`);
      return;
    }

    SoundEngine.playClick();
    markSectorDiscovered(sector.id);
    if (typeof activeSectorCleanup === 'function') {
      activeSectorCleanup();
      activeSectorCleanup = null;
    }

    document.getElementById('sector-modal-code').textContent = sector.code;
    document.getElementById('sector-modal-title').textContent = sector.title;
    sectorModal.hidden = false;

    if (sector.id === 'district') mountDistrictExperience(sector);
    else if (sector.id === 'arcade') mountArcadeExperience(sector);
    else if (sector.id === 'garden') mountGardenExperience(sector);
    else if (sector.id === 'core') mountCoreExperience(sector);
  }

  function mountDistrictExperience(sector) {
    const hasFragment = state.inventory.includes('neon_fragment');
    const hasSignal = state.inventory.includes('lost_signal');

    sectorModalBody.innerHTML = `
      <div class="sector-stage">
        <div class="sector-lore-box">${sector.lore}</div>
        <div class="interactive-lab">
          <div class="interactive-lab__header">
            <span class="interactive-lab__title">// BILLBOARD HARMONIC TUNER [TARGET: 88 - 44 - 66]</span>
            <span class="interactive-lab__status" id="district-status">${hasFragment ? 'HARMONIC LOCKED' : 'AWAITING CALIBRATION'}</span>
          </div>
          <canvas id="district-wave-canvas" class="lab-canvas" width="680" height="190"></canvas>
          <div class="tuner-sliders">
            <div class="tuner-row">
              <label for="tuner-a">CARRIER (88)</label>
              <input id="tuner-a" class="cyber-range" type="range" min="10" max="100" value="${hasFragment ? 88 : 42}">
              <span id="tuner-a-val">${hasFragment ? 88 : 42} MHz</span>
            </div>
            <div class="tuner-row">
              <label for="tuner-b">PHASE (44)</label>
              <input id="tuner-b" class="cyber-range" type="range" min="10" max="100" value="${hasFragment ? 44 : 76}">
              <span id="tuner-b-val">${hasFragment ? 44 : 76} deg</span>
            </div>
            <div class="tuner-row">
              <label for="tuner-c">ECHO (66)</label>
              <input id="tuner-c" class="cyber-range" type="range" min="10" max="100" value="${hasFragment ? 66 : 25}">
              <span id="tuner-c-val">${hasFragment ? 66 : 25}%</span>
            </div>
          </div>
        </div>
        <div class="sector-reward-banner">
          <div>
            <strong>STRAY TRANSMISSION DETECTED</strong>
            <div id="stray-signal-msg">${hasSignal ? 'DECODED: "MEET AT THE VOID CORE AFTER RECOVERING THE KEY AND CRYSTAL."' : 'Unparsed ghost packet pulsing near Tower 07.'}</div>
          </div>
          <button type="button" class="cyber-btn cyber-btn--secondary cyber-btn--sm" id="btn-intercept-signal">
            ${hasSignal ? 'PACKET DECODED' : 'INTERCEPT PACKET'}
          </button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('district-wave-canvas');
    const cctx = canvas.getContext('2d');
    const sA = document.getElementById('tuner-a');
    const sB = document.getElementById('tuner-b');
    const sC = document.getElementById('tuner-c');
    const statusEl = document.getElementById('district-status');
    let animId = null;
    let t = 0;

    function checkLock() {
      const a = Number(sA.value);
      const b = Number(sB.value);
      const c = Number(sC.value);
      document.getElementById('tuner-a-val').textContent = `${a} MHz`;
      document.getElementById('tuner-b-val').textContent = `${b} deg`;
      document.getElementById('tuner-c-val').textContent = `${c}%`;
      const aligned = Math.abs(a - 88) <= 4 && Math.abs(b - 44) <= 4 && Math.abs(c - 66) <= 4;
      if (aligned) {
        statusEl.textContent = 'HARMONIC LOCKED — NEON FRAGMENT STABILIZED';
        grantCollectible('neon_fragment');
      } else {
        statusEl.textContent = 'TUNING... MATCH TARGETS (88 / 44 / 66)';
      }
    }

    [sA, sB, sC].forEach((input) => input.addEventListener('input', checkLock));

    document.getElementById('btn-intercept-signal').addEventListener('click', (e) => {
      SoundEngine.playClick();
      grantCollectible('lost_signal');
      e.currentTarget.textContent = 'PACKET DECODED';
      document.getElementById('stray-signal-msg').textContent =
        'DECODED: "MEET AT THE VOID CORE AFTER RECOVERING THE KEY AND CRYSTAL."';
    });

    function drawWave() {
      t += 0.05;
      const a = Number(sA.value);
      const b = Number(sB.value);
      const c = Number(sC.value);
      cctx.fillStyle = PALETTE.mahogany;
      cctx.fillRect(0, 0, canvas.width, canvas.height);

      // Reference target wave in Dark Raspberry
      cctx.strokeStyle = PALETTE.raspberry;
      cctx.lineWidth = 1.5;
      cctx.beginPath();
      for (let x = 0; x < canvas.width; x += 6) {
        const y = 95 + Math.sin(x * 0.025 + t) * 44 * Math.cos(x * 0.008);
        if (x === 0) cctx.moveTo(x, y);
        else cctx.lineTo(x, y);
      }
      cctx.stroke();

      // Player tuned wave in Electric Rose / Snow
      const aligned = Math.abs(a - 88) <= 4 && Math.abs(b - 44) <= 4 && Math.abs(c - 66) <= 4;
      cctx.strokeStyle = aligned ? PALETTE.snow : PALETTE.rose;
      cctx.lineWidth = 2.5;
      cctx.beginPath();
      for (let x = 0; x < canvas.width; x += 4) {
        const freq = 0.015 + (a / 88) * 0.01;
        const amp = 18 + (c / 66) * 26;
        const phase = (b / 44) * Math.PI * 0.35;
        const y = 95 + Math.sin(x * freq + t + phase) * amp * Math.cos(x * 0.008);
        if (x === 0) cctx.moveTo(x, y);
        else cctx.lineTo(x, y);
      }
      cctx.stroke();

      if (!REDUCED_MOTION_QUERY.matches) {
        animId = window.requestAnimationFrame(drawWave);
      }
    }

    drawWave();
    activeSectorCleanup = () => {
      if (animId) window.cancelAnimationFrame(animId);
    };
  }

  function mountArcadeExperience(sector) {
    const targetPattern = [true, false, true, true];
    const hasKey = state.inventory.includes('digital_key');
    const switches = hasKey ? [...targetPattern] : [false, false, false, false];

    sectorModalBody.innerHTML = `
      <div class="sector-stage">
        <div class="sector-lore-box">${sector.lore}</div>
        <div class="interactive-lab">
          <div class="interactive-lab__header">
            <span class="interactive-lab__title">// CABINET #04 RELAY MATRIX [TARGET: ON - OFF - ON - ON]</span>
            <span class="interactive-lab__status" id="arcade-lab-status">${hasKey ? 'CABINET BOOTED — DIGITAL KEY EXTRACTED' : 'VOLTAGE OFFLINE'}</span>
          </div>
          <div class="arcade-switches" id="arcade-switches"></div>
          <div class="sector-lore-box" id="cabinet-crt-log">
            ${hasKey ? 'CRT BOOT LOG: "ARCHIVE_00 REQUIRES BOTH KEY AND CRYSTAL AT SECTOR 04."' : 'CRT SCREEN BLANK — ALIGN RELAY CODE 1-0-1-1 TO INITIALIZE.'}
          </div>
        </div>
      </div>
    `;

    const wrap = document.getElementById('arcade-switches');
    const statusEl = document.getElementById('arcade-lab-status');
    const logEl = document.getElementById('cabinet-crt-log');

    function renderSwitches() {
      wrap.innerHTML = switches.map((isOn, idx) => `
        <button type="button" class="switch-node ${isOn ? 'is-on' : ''}" data-switch-idx="${idx}">
          <span class="switch-node__label">RELAY 0${idx + 1}</span>
          <span class="switch-node__state">${isOn ? '1 // ON' : '0 // OFF'}</span>
        </button>
      `).join('');
    }

    wrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-switch-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.switchIdx);
      switches[idx] = !switches[idx];
      SoundEngine.playClick();
      renderSwitches();
      const matched = switches.every((val, i) => val === targetPattern[i]);
      if (matched) {
        statusEl.textContent = 'CABINET BOOTED — DIGITAL KEY EXTRACTED';
        logEl.textContent = 'CRT BOOT LOG: "ARCHIVE_00 REQUIRES BOTH KEY AND CRYSTAL AT SECTOR 04."';
        grantCollectible('digital_key');
      } else {
        statusEl.textContent = `RELAY STATE: ${switches.map((v) => (v ? '1' : '0')).join('-')} (TARGET: 1-0-1-1)`;
      }
    });

    renderSwitches();
  }

  function mountGardenExperience(sector) {
    const hasCrystal = state.inventory.includes('void_crystal');
    sectorModalBody.innerHTML = `
      <div class="sector-stage">
        <div class="sector-lore-box">${sector.lore}</div>
        <div class="interactive-lab">
          <div class="interactive-lab__header">
            <span class="interactive-lab__title">// CONSTELLATION SPORE FIELD [CLICK ALL 5 NODES]</span>
            <span class="interactive-lab__status" id="garden-status">${hasCrystal ? '5 / 5 NODES LINKED — CRYSTAL HARMONIZED' : '0 / 5 NODES LINKED'}</span>
          </div>
          <canvas id="garden-canvas" class="lab-canvas" width="680" height="220"></canvas>
        </div>
      </div>
    `;

    const canvas = document.getElementById('garden-canvas');
    canvas.style.height = '220px';
    const gctx = canvas.getContext('2d');
    const statusEl = document.getElementById('garden-status');
    const nodes = [
      { bx: 110, by: 110, linked: hasCrystal, phase: 0.2 },
      { bx: 230, by: 58, linked: hasCrystal, phase: 1.4 },
      { bx: 350, by: 145, linked: hasCrystal, phase: 2.3 },
      { bx: 475, by: 62, linked: hasCrystal, phase: 3.1 },
      { bx: 585, by: 122, linked: hasCrystal, phase: 4.5 }
    ];
    let animId = null;
    let time = 0;

    function getNodePos(n) {
      return {
        x: n.bx + Math.cos(time * 0.9 + n.phase) * 14,
        y: n.by + Math.sin(time * 1.1 + n.phase) * 14
      };
    }

    function onClick(e) {
      const rect = canvas.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (canvas.width / rect.width);
      const py = (e.clientY - rect.top) * (canvas.height / rect.height);
      for (const n of nodes) {
        const pos = getNodePos(n);
        if (Math.hypot(px - pos.x, py - pos.y) <= 28 && !n.linked) {
          n.linked = true;
          SoundEngine.playPad(nodes.indexOf(n));
          break;
        }
      }
      const linkedCount = nodes.filter((n) => n.linked).length;
      if (linkedCount === nodes.length) {
        statusEl.textContent = '5 / 5 NODES LINKED — VOID CRYSTAL CRYSTALLIZED';
        grantCollectible('void_crystal');
      } else {
        statusEl.textContent = `${linkedCount} / 5 NODES LINKED`;
      }
    }

    canvas.addEventListener('click', onClick);

    function drawGarden() {
      if (!REDUCED_MOTION_QUERY.matches) time += 0.03;
      gctx.fillStyle = PALETTE.mahogany;
      gctx.fillRect(0, 0, canvas.width, canvas.height);

      const linkedPositions = nodes.filter((n) => n.linked).map(getNodePos);
      if (linkedPositions.length > 1) {
        gctx.strokeStyle = PALETTE.rose;
        gctx.lineWidth = 2;
        gctx.beginPath();
        linkedPositions.forEach((p, idx) => {
          if (idx === 0) gctx.moveTo(p.x, p.y);
          else gctx.lineTo(p.x, p.y);
        });
        gctx.stroke();
      }

      nodes.forEach((n, idx) => {
        const p = getNodePos(n);
        gctx.beginPath();
        gctx.arc(p.x, p.y, n.linked ? 16 : 13, 0, Math.PI * 2);
        gctx.fillStyle = n.linked ? PALETTE.rose : 'rgba(137, 35, 91, 0.55)';
        gctx.fill();
        gctx.lineWidth = 2;
        gctx.strokeStyle = n.linked ? PALETTE.snow : PALETTE.petal;
        gctx.stroke();

        gctx.fillStyle = PALETTE.snow;
        gctx.font = 'bold 12px monospace';
        gctx.textAlign = 'center';
        gctx.textBaseline = 'middle';
        gctx.fillText(`0${idx + 1}`, p.x, p.y);
      });

      if (!REDUCED_MOTION_QUERY.matches) {
        animId = window.requestAnimationFrame(drawGarden);
      }
    }

    drawGarden();
    activeSectorCleanup = () => {
      if (animId) window.cancelAnimationFrame(animId);
      canvas.removeEventListener('click', onClick);
    };
  }

  function mountCoreExperience(sector) {
    const hasFile = state.inventory.includes('secret_file');
    const rings = hasFile ? [0, 0, 0] : [90, 180, 270];

    sectorModalBody.innerHTML = `
      <div class="sector-stage">
        <div class="sector-lore-box">${sector.lore}</div>
        <div class="interactive-lab">
          <div class="interactive-lab__header">
            <span class="interactive-lab__title">// CORE RING STABILIZER [ALIGN ALL RINGS TO 0°]</span>
            <span class="interactive-lab__status" id="core-status">${hasFile ? 'CORE STABILIZED — ARCHIVE_00.LOG DECRYPTED' : 'PHASE DESYNC DETECTED'}</span>
          </div>
          <canvas id="core-canvas" class="lab-canvas" width="680" height="220"></canvas>
          <div class="core-rings-controls" id="core-controls">
            <button type="button" class="cyber-btn cyber-btn--secondary cyber-btn--sm" data-ring="0">ROTATE OUTER RING (+90°)</button>
            <button type="button" class="cyber-btn cyber-btn--secondary cyber-btn--sm" data-ring="1">ROTATE MIDDLE RING (+90°)</button>
            <button type="button" class="cyber-btn cyber-btn--secondary cyber-btn--sm" data-ring="2">ROTATE INNER RING (+90°)</button>
          </div>
        </div>
        <div class="sector-lore-box" id="core-archive-box" ${hasFile ? '' : 'hidden'}>
          <strong>ARCHIVE_00.LOG // DECRYPTED:</strong> "ZAZA WAS NEVER AN ARCADE CABINET — IT IS A BEACON SENT ACROSS 198X TO FIND PLAYERS WHO REFUSE TO STOP EXPLORING."
        </div>
      </div>
    `;

    const canvas = document.getElementById('core-canvas');
    canvas.style.height = '220px';
    const kctx = canvas.getContext('2d');
    const statusEl = document.getElementById('core-status');
    const archiveBox = document.getElementById('core-archive-box');

    function drawRings() {
      kctx.fillStyle = PALETTE.mahogany;
      kctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      // Target alignment notch at top (0 deg)
      kctx.strokeStyle = PALETTE.snow;
      kctx.lineWidth = 2;
      kctx.beginPath();
      kctx.moveTo(cx, cy - 95);
      kctx.lineTo(cx, cy - 12);
      kctx.stroke();

      const radii = [78, 56, 34];
      const colors = [PALETTE.raspberry, PALETTE.rose, PALETTE.petal];
      rings.forEach((deg, i) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        kctx.save();
        kctx.beginPath();
        kctx.arc(cx, cy, radii[i], rad + 0.28, rad + Math.PI * 2 - 0.28);
        kctx.strokeStyle = deg % 360 === 0 ? PALETTE.snow : colors[i];
        kctx.lineWidth = 6;
        kctx.stroke();
        kctx.restore();
      });

      kctx.fillStyle = rings.every((r) => r % 360 === 0) ? PALETTE.snow : PALETTE.rose;
      kctx.beginPath();
      kctx.arc(cx, cy, 9, 0, Math.PI * 2);
      kctx.fill();
    }

    document.getElementById('core-controls').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ring]');
      if (!btn) return;
      const idx = Number(btn.dataset.ring);
      rings[idx] = (rings[idx] + 90) % 360;
      SoundEngine.playClick();
      drawRings();
      if (rings.every((r) => r % 360 === 0)) {
        statusEl.textContent = 'CORE STABILIZED — ARCHIVE_00.LOG DECRYPTED';
        archiveBox.hidden = false;
        state.easterEggFound = true;
        saveState();
        grantCollectible('secret_file');
        evaluateAchievements();
      } else {
        statusEl.textContent = `RING ANGLES: ${rings.join('° / ')}° (ALIGN ALL TO 0°)`;
      }
    });

    drawRings();
  }

  /* ------------------------------------------------------------------------
     8. ARCADE MODE — SIGNAL SMASHER, VOID RUNNER, MEMORY GLITCH
     ------------------------------------------------------------------------ */
  const Arcade = (() => {
    const LOGICAL_W = 780;
    const LOGICAL_H = 440;

    const hubEl = document.getElementById('arcade-hub');
    const stageEl = document.getElementById('arcade-stage');
    const canvas = document.getElementById('arcade-canvas');
    const ctx = canvas.getContext('2d');
    const memoryBoard = document.getElementById('memory-board');
    const memoryStatusEl = document.getElementById('memory-status-banner');
    const memoryPads = Array.from(document.querySelectorAll('.memory-pad'));
    const overlayEl = document.getElementById('game-overlay');
    const runnerTouchBar = document.getElementById('runner-touch-bar');

    let activeGameId = null;
    let isPaused = false;
    let isEnded = false;
    let rafId = null;
    let timers = [];

    function clearTimers() {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
    }

    function addTimer(fn, ms) {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    }

    function setupCanvasDPR() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function setHud(s1L, s1V, s2L, s2V, s3L, s3V, highV) {
      document.getElementById('hud-stat-1-label').textContent = s1L;
      document.getElementById('hud-stat-1-val').textContent = s1V;
      document.getElementById('hud-stat-2-label').textContent = s2L;
      document.getElementById('hud-stat-2-val').textContent = s2V;
      document.getElementById('hud-stat-3-label').textContent = s3L;
      document.getElementById('hud-stat-3-val').textContent = s3V;
      document.getElementById('hud-stat-high-val').textContent = highV;
    }

    function showOverlay({ kicker, title, msg, primaryText, secondaryText, onPrimary, onSecondary }) {
      document.getElementById('overlay-kicker').textContent = kicker;
      document.getElementById('overlay-title').textContent = title;
      document.getElementById('overlay-msg').textContent = msg;
      const pBtn = document.getElementById('btn-overlay-primary');
      const sBtn = document.getElementById('btn-overlay-secondary');
      pBtn.textContent = primaryText;
      sBtn.textContent = secondaryText;
      pBtn.onclick = onPrimary;
      sBtn.onclick = onSecondary;
      overlayEl.hidden = false;
    }

    function hideOverlay() {
      overlayEl.hidden = true;
    }

    function renderHub() {
      document.getElementById('arcade-cleared-count').textContent =
        `${state.completedGames.length} / ${ARCADE_GAMES.length}`;
      document.getElementById('arcade-best-overall').textContent =
        getOverallHighestScore().toLocaleString();

      hubEl.innerHTML = ARCADE_GAMES.map((game) => {
        const cleared = state.completedGames.includes(game.id);
        const bestLabel = game.id === 'smasher'
          ? `${state.highScores.smasher} PTS`
          : game.id === 'runner'
            ? `${state.highScores.runner} m`
            : `LVL ${state.highScores.memory}`;

        return `
          <article class="game-card">
            <div class="game-card__header">
              <span class="game-card__unit">${game.unit}</span>
              <span class="game-card__status ${cleared ? 'is-cleared' : ''}">${cleared ? 'CLEARED' : 'READY'}</span>
            </div>
            <h3 class="game-card__title">${game.title}</h3>
            <p class="game-card__desc">${game.desc}</p>
            <div class="game-card__stats">
              <span>${game.targetLabel}</span>
              <span>BEST: ${bestLabel}</span>
            </div>
            <button type="button" class="cyber-btn cyber-btn--primary" data-launch-game="${game.id}">
              LAUNCH ${game.unit}
            </button>
          </article>
        `;
      }).join('');
    }

    /* ---------------- GAME 01: SIGNAL SMASHER ---------------- */
    const smasher = {
      score: 0,
      timeLeft: 30,
      targetScore: 1500,
      targets: [],
      sparks: [],
      popups: [],
      spawnTimer: 0,
      lastTs: 0,

      reset() {
        this.score = 0;
        this.timeLeft = 30;
        this.targets = [];
        this.sparks = [];
        this.popups = [];
        this.spawnTimer = 0.2;
        this.lastTs = 0;
        this.spawnTarget();
        this.spawnTarget();
        this.updateHud();
      },

      updateHud() {
        setHud(
          'SCORE',
          String(this.score),
          'TIME',
          `${Math.ceil(this.timeLeft)}s`,
          'TARGET',
          String(this.targetScore),
          `${state.highScores.smasher} PTS`
        );
      },

      spawnTarget() {
        const margin = 58;
        const life = Math.max(0.98, 1.65 - (this.score / 3000) * 0.45);
        this.targets.push({
          x: margin + Math.random() * (LOGICAL_W - margin * 2),
          y: margin + Math.random() * (LOGICAL_H - margin * 2),
          r: 32,
          age: 0,
          life
        });
      },

      onPointerDown(px, py) {
        if (isPaused || isEnded) return;
        for (let i = this.targets.length - 1; i >= 0; i--) {
          const t = this.targets[i];
          if (Math.hypot(px - t.x, py - t.y) <= t.r + 14) {
            const bonus = t.age < t.life * 0.4 ? 150 : 100;
            this.score += bonus;
            this.targets.splice(i, 1);
            SoundEngine.playHit();

            for (let k = 0; k < 10; k++) {
              const ang = (Math.PI * 2 * k) / 10;
              const spd = 70 + Math.random() * 140;
              this.sparks.push({ x: t.x, y: t.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.42 });
            }
            this.popups.push({ x: t.x, y: t.y - 8, text: `+${bonus}`, life: 0.55 });

            if (this.score > state.highScores.smasher) {
              state.highScores.smasher = this.score;
              saveState();
            }
            this.updateHud();

            if (this.score >= this.targetScore) {
              this.finish(true);
            } else {
              this.spawnTarget();
            }
            return;
          }
        }
      },

      finish(won) {
        isEnded = true;
        state.gamesPlayed += 1;
        if (this.score > state.highScores.smasher) {
          state.highScores.smasher = this.score;
        }
        if (won) {
          markGameCompleted('smasher');
          SoundEngine.playWin();
        } else {
          SoundEngine.playGameOver();
        }
        saveState();
        evaluateAchievements();
        syncAllViews();

        showOverlay({
          kicker: won ? '// TRANSMISSION LOCKED' : '// SIGNAL LOST',
          title: won ? 'SECTOR CLEARED!' : 'TIME EXPIRED',
          msg: won
            ? `Target reached! Final Score: ${this.score} PTS.`
            : `Timer ended before 1,500 PTS. Final Score: ${this.score} PTS.`,
          primaryText: 'PLAY AGAIN',
          secondaryText: 'ARCADE HUB',
          onPrimary: () => restartCurrentGame(),
          onSecondary: () => exitToHub()
        });
      },

      step(ts) {
        if (isPaused || isEnded) {
          this.lastTs = ts;
          return;
        }
        const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
        this.lastTs = ts;

        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.targets.length < 4) {
          this.spawnTarget();
          this.spawnTimer = 0.65;
        }

        for (let i = this.targets.length - 1; i >= 0; i--) {
          this.targets[i].age += dt;
          if (this.targets[i].age >= this.targets[i].life) {
            this.targets.splice(i, 1);
          }
        }

        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const sp = this.sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= dt;
          if (sp.life <= 0) this.sparks.splice(i, 1);
        }

        for (let i = this.popups.length - 1; i >= 0; i--) {
          const p = this.popups[i];
          p.y -= 38 * dt;
          p.life -= dt;
          if (p.life <= 0) this.popups.splice(i, 1);
        }

        this.updateHud();
        this.render();

        if (this.timeLeft <= 0 && !isEnded) {
          this.finish(false);
          return;
        }
        rafId = window.requestAnimationFrame((t) => this.step(t));
      },

      render() {
        ctx.fillStyle = PALETTE.mahogany;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        // Tactical grid
        ctx.strokeStyle = 'rgba(137, 35, 91, 0.32)';
        ctx.lineWidth = 1;
        for (let x = 40; x < LOGICAL_W; x += 60) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, LOGICAL_H);
          ctx.stroke();
        }
        for (let y = 40; y < LOGICAL_H; y += 60) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(LOGICAL_W, y);
          ctx.stroke();
        }

        for (const t of this.targets) {
          const rem = Math.max(0, 1 - t.age / t.life);
          // Shrinking decay ring
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r + rem * 18, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 202, 228, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Outer neon diamond/circle
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(241, 2, 145, 0.28)';
          ctx.fill();
          ctx.strokeStyle = PALETTE.rose;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Core bullseye
          ctx.beginPath();
          ctx.arc(t.x, t.y, 7, 0, Math.PI * 2);
          ctx.fillStyle = PALETTE.snow;
          ctx.fill();
        }

        for (const sp of this.sparks) {
          ctx.fillStyle = sp.life > 0.2 ? PALETTE.snow : PALETTE.rose;
          ctx.globalAlpha = Math.max(0, sp.life * 2.2);
          ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
        }
        ctx.globalAlpha = 1;

        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        for (const p of this.popups) {
          ctx.fillStyle = PALETTE.petal;
          ctx.globalAlpha = Math.min(1, p.life * 2);
          ctx.fillText(p.text, p.x, p.y);
        }
        ctx.globalAlpha = 1;
      }
    };

    /* ---------------- GAME 02: VOID RUNNER ---------------- */
    const runner = {
      groundY: 360,
      player: { x: 112, y: 312, w: 30, h: 48, vy: 0, onGround: true, anim: 0 },
      obstacles: [],
      particles: [],
      distance: 0,
      speed: 340,
      spawnIn: 1.0,
      milestoneAwarded: false,
      milestoneBanner: 0,
      lastTs: 0,

      reset() {
        this.player = { x: 112, y: this.groundY - 48, w: 30, h: 48, vy: 0, onGround: true, anim: 0 };
        this.obstacles = [];
        this.particles = [];
        this.distance = 0;
        this.speed = 340;
        this.spawnIn = 0.85;
        this.milestoneAwarded = false;
        this.milestoneBanner = 0;
        this.lastTs = 0;
        this.updateHud();
      },

      jump() {
        if (isPaused || isEnded || activeGameId !== 'runner') return;
        if (this.player.onGround) {
          this.player.vy = -660;
          this.player.onGround = false;
          SoundEngine.playJump();
          for (let i = 0; i < 6; i++) {
            this.particles.push({
              x: this.player.x + 8,
              y: this.groundY - 4,
              vx: -90 - Math.random() * 80,
              vy: -30 - Math.random() * 60,
              life: 0.35
            });
          }
        }
      },

      updateHud() {
        const distInt = Math.floor(this.distance);
        const mult = (this.speed / 340).toFixed(1);
        setHud(
          'DISTANCE',
          `${distInt} m`,
          'SPEED',
          `${mult}x`,
          'MILESTONE',
          '300 m',
          `${state.highScores.runner} m`
        );
      },

      spawnObstacle() {
        const roll = Math.random();
        let w = 26;
        let h = 44;
        let y = this.groundY - h;
        let kind = 'pylon';
        if (roll > 0.68) {
          w = 34;
          h = 62;
          y = this.groundY - h;
          kind = 'spire';
        } else if (roll > 0.42) {
          w = 38;
          h = 26;
          y = this.groundY - 76;
          kind = 'drone';
        }
        this.obstacles.push({ x: LOGICAL_W + 30, y, w, h, kind });
      },

      finish() {
        isEnded = true;
        const finalDist = Math.floor(this.distance);
        state.gamesPlayed += 1;
        if (finalDist > state.highScores.runner) {
          state.highScores.runner = finalDist;
        }
        saveState();
        SoundEngine.playGameOver();
        evaluateAchievements();
        syncAllViews();

        showOverlay({
          kicker: '// COLLISION DETECTED',
          title: 'RUN TERMINATED',
          msg: `Distance covered: ${finalDist} m. ${finalDist >= 300 ? 'Sector milestone cleared!' : 'Reach 300 m to clear the Void Runner milestone.'}`,
          primaryText: 'RUN AGAIN',
          secondaryText: 'ARCADE HUB',
          onPrimary: () => restartCurrentGame(),
          onSecondary: () => exitToHub()
        });
      },

      step(ts) {
        if (isPaused || isEnded) {
          this.lastTs = ts;
          return;
        }
        const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
        this.lastTs = ts;

        this.distance += (this.speed * dt) / 16;
        this.speed = Math.min(680, 340 + this.distance * 0.55);

        if (this.distance >= 300 && !this.milestoneAwarded) {
          this.milestoneAwarded = true;
          this.milestoneBanner = 2.8;
          markGameCompleted('runner');
          SoundEngine.playWin();
        }
        if (this.milestoneBanner > 0) this.milestoneBanner -= dt;

        // Player physics
        this.player.vy += 1760 * dt;
        this.player.y += this.player.vy * dt;
        if (this.player.y >= this.groundY - this.player.h) {
          this.player.y = this.groundY - this.player.h;
          this.player.vy = 0;
          this.player.onGround = true;
        }
        this.player.anim += dt * (this.speed / 45);

        // Obstacles
        this.spawnIn -= dt;
        if (this.spawnIn <= 0) {
          this.spawnObstacle();
          const minGap = Math.max(0.68, 1.38 - (this.speed - 340) / 700);
          this.spawnIn = minGap + Math.random() * 0.55;
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
          const ob = this.obstacles[i];
          ob.x -= this.speed * dt;
          if (ob.x + ob.w < -20) {
            this.obstacles.splice(i, 1);
            continue;
          }
          // Forgiving hitbox
          const pad = 5;
          if (
            this.player.x + pad < ob.x + ob.w - pad &&
            this.player.x + this.player.w - pad > ob.x + pad &&
            this.player.y + pad < ob.y + ob.h - pad &&
            this.player.y + this.player.h - pad > ob.y + pad
          ) {
            const distNow = Math.floor(this.distance);
            if (distNow > state.highScores.runner) {
              state.highScores.runner = distNow;
              saveState();
            }
            this.render();
            this.finish();
            return;
          }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
          const pt = this.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
          if (pt.life <= 0) this.particles.splice(i, 1);
        }

        const curDist = Math.floor(this.distance);
        if (curDist > state.highScores.runner) {
          state.highScores.runner = curDist;
        }
        this.updateHud();
        this.render();
        rafId = window.requestAnimationFrame((t) => this.step(t));
      },

      render() {
        ctx.fillStyle = PALETTE.mahogany;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        // Parallax horizon spires
        const parallax = (this.distance * 4) % 160;
        ctx.fillStyle = 'rgba(137, 35, 91, 0.25)';
        for (let x = -parallax; x < LOGICAL_W + 160; x += 160) {
          ctx.fillRect(x, 220, 48, 140);
          ctx.fillRect(x + 74, 260, 32, 100);
        }

        // Ground wireframe track
        ctx.strokeStyle = PALETTE.rose;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.groundY);
        ctx.lineTo(LOGICAL_W, this.groundY);
        ctx.stroke();

        const gridScroll = (this.distance * 16) % 48;
        ctx.strokeStyle = 'rgba(241, 2, 145, 0.45)';
        ctx.lineWidth = 1;
        for (let x = -gridScroll; x < LOGICAL_W; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, this.groundY);
          ctx.lineTo(x - 42, LOGICAL_H);
          ctx.stroke();
        }

        // Pixel Cyber Runner Character
        const p = this.player;
        const stride = p.onGround ? Math.sin(p.anim) * 5 : 4;
        // Trail scarf
        ctx.fillStyle = 'rgba(241, 2, 145, 0.55)';
        ctx.fillRect(p.x - 14, p.y + 12, 14, 6);
        // Body
        ctx.fillStyle = PALETTE.petal;
        ctx.fillRect(p.x + 4, p.y + 12, 20, 22);
        // Head & Visor
        ctx.fillStyle = PALETTE.snow;
        ctx.fillRect(p.x + 6, p.y, 18, 13);
        ctx.fillStyle = PALETTE.rose;
        ctx.fillRect(p.x + 14, p.y + 4, 10, 4);
        // Legs
        ctx.fillStyle = PALETTE.rose;
        ctx.fillRect(p.x + 6, p.y + 34, 7, 14 - Math.max(0, stride));
        ctx.fillRect(p.x + 17, p.y + 34, 7, 14 - Math.max(0, -stride));

        // Obstacles
        for (const ob of this.obstacles) {
          ctx.fillStyle = 'rgba(137, 35, 91, 0.75)';
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.strokeStyle = ob.kind === 'drone' ? PALETTE.snow : PALETTE.rose;
          ctx.lineWidth = 2;
          ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
        }

        // Particles
        for (const pt of this.particles) {
          ctx.fillStyle = PALETTE.petal;
          ctx.globalAlpha = Math.max(0, pt.life * 2.5);
          ctx.fillRect(pt.x, pt.y, 4, 4);
        }
        ctx.globalAlpha = 1;

        if (this.milestoneBanner > 0) {
          ctx.fillStyle = PALETTE.rose;
          ctx.fillRect(LOGICAL_W / 2 - 190, 24, 380, 34);
          ctx.fillStyle = PALETTE.mahogany;
          ctx.font = 'bold 15px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('300m SECTOR CLEAR! KEEP RUNNING!', LOGICAL_W / 2, 46);
        }
      }
    };

    /* ---------------- GAME 03: MEMORY GLITCH ---------------- */
    const memory = {
      level: 1,
      sequence: [],
      playerIndex: 0,
      acceptingInput: false,
      milestoneClaimed: false,

      reset() {
        clearTimers();
        this.level = 1;
        this.sequence = [];
        this.playerIndex = 0;
        this.acceptingInput = false;
        this.milestoneClaimed = false;
        this.updateHud();
        this.nextRound(true);
      },

      updateHud() {
        setHud(
          'LEVEL',
          String(this.level),
          'SEQ LEN',
          String(this.sequence.length || 2),
          'MILESTONE',
          'LVL 05',
          `LVL ${state.highScores.memory}`
        );
      },

      setPadsEnabled(enabled) {
        memoryPads.forEach((pad) => {
          pad.disabled = !enabled;
        });
      },

      flashPad(padIndex, duration = 360) {
        const pad = memoryPads[padIndex];
        if (!pad) return;
        pad.classList.add('is-lit');
        SoundEngine.playPad(padIndex);
        addTimer(() => pad.classList.remove('is-lit'), duration);
      },

      nextRound(fresh = false) {
        clearTimers();
        this.playerIndex = 0;
        this.acceptingInput = false;
        this.setPadsEnabled(false);

        if (fresh) {
          this.sequence = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)];
        } else {
          this.sequence.push(Math.floor(Math.random() * 4));
        }

        this.updateHud();
        this.playSequence();
      },

      playSequence() {
        clearTimers();
        this.acceptingInput = false;
        this.setPadsEnabled(false);
        memoryStatusEl.textContent = `LEVEL ${this.level} // WATCH SEQUENCE...`;

        const gap = Math.max(360, 560 - this.level * 22);
        this.sequence.forEach((padIdx, stepIdx) => {
          addTimer(() => {
            if (isPaused || isEnded || activeGameId !== 'memory') return;
            this.flashPad(padIdx, Math.max(230, gap - 140));
          }, 450 + stepIdx * gap);
        });

        addTimer(() => {
          if (isPaused || isEnded || activeGameId !== 'memory') return;
          this.acceptingInput = true;
          this.setPadsEnabled(true);
          memoryStatusEl.textContent = `LEVEL ${this.level} // REPEAT ${this.sequence.length} SYMBOLS`;
        }, 480 + this.sequence.length * gap);
      },

      handlePadPress(padIndex) {
        if (!this.acceptingInput || isPaused || isEnded || activeGameId !== 'memory') return;
        this.flashPad(padIndex, 220);

        if (padIndex !== this.sequence[this.playerIndex]) {
          this.acceptingInput = false;
          this.setPadsEnabled(false);
          const wrongPad = memoryPads[padIndex];
          if (wrongPad) {
            wrongPad.classList.add('is-error');
            addTimer(() => wrongPad.classList.remove('is-error'), 500);
          }
          this.finishGameOver();
          return;
        }

        this.playerIndex += 1;
        if (this.playerIndex >= this.sequence.length) {
          this.acceptingInput = false;
          this.setPadsEnabled(false);
          const clearedLevel = this.level;
          if (clearedLevel > state.highScores.memory) {
            state.highScores.memory = clearedLevel;
            saveState();
          }
          if (clearedLevel >= 5 && !this.milestoneClaimed) {
            this.milestoneClaimed = true;
            markGameCompleted('memory');
            SoundEngine.playWin();
            evaluateAchievements();
            syncAllViews();
            memoryStatusEl.textContent = 'LEVEL 05 CLEARED — MEMORY MASTER UNLOCKED!';
            this.level += 1;
            addTimer(() => this.nextRound(false), 1100);
          } else {
            memoryStatusEl.textContent = `LEVEL ${clearedLevel} SYNCED // ADVANCING...`;
            this.level += 1;
            addTimer(() => this.nextRound(false), 780);
          }
        }
      },

      finishGameOver() {
        isEnded = true;
        clearTimers();
        const bestRunLevel = Math.max(0, this.level - 1);
        state.gamesPlayed += 1;
        if (bestRunLevel > state.highScores.memory) {
          state.highScores.memory = bestRunLevel;
        }
        saveState();
        SoundEngine.playGameOver();
        evaluateAchievements();
        syncAllViews();
        memoryStatusEl.textContent = 'SIGNAL CORRUPTED // SEQUENCE FAILED';

        showOverlay({
          kicker: '// MEMORY DESYNC',
          title: 'GLITCH OVERLOAD',
          msg: `Reached Level ${this.level} (${bestRunLevel} levels completed).`,
          primaryText: 'RETRY MATRIX',
          secondaryText: 'ARCADE HUB',
          onPrimary: () => restartCurrentGame(),
          onSecondary: () => exitToHub()
        });
      }
    };

    /* ---------------- SHARED ARCADE LIFECYCLE ---------------- */
    function stopLoops() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      clearTimers();
    }

    function launchGame(gameId) {
      const meta = ARCADE_GAMES.find((g) => g.id === gameId);
      if (!meta) return;

      stopLoops();
      activeGameId = gameId;
      isPaused = false;
      isEnded = false;
      hideOverlay();

      document.getElementById('cabinet-unit-code').textContent = meta.unit;
      document.getElementById('cabinet-game-title').textContent = meta.title;
      document.getElementById('cabinet-instructions').textContent = meta.instructions;
      document.getElementById('btn-game-pause').textContent = 'PAUSE';

      hubEl.hidden = true;
      stageEl.hidden = false;

      if (gameId === 'memory') {
        canvas.hidden = true;
        runnerTouchBar.hidden = true;
        memoryBoard.hidden = false;
        memory.reset();
      } else {
        memoryBoard.hidden = true;
        canvas.hidden = false;
        runnerTouchBar.hidden = gameId !== 'runner';
        setupCanvasDPR();
        if (gameId === 'smasher') {
          smasher.reset();
          rafId = window.requestAnimationFrame((t) => smasher.step(t));
        } else {
          runner.reset();
          rafId = window.requestAnimationFrame((t) => runner.step(t));
        }
      }
    }

    function restartCurrentGame() {
      if (!activeGameId) return;
      SoundEngine.playClick();
      launchGame(activeGameId);
    }

    function togglePause() {
      if (!activeGameId || isEnded) return;
      SoundEngine.playClick();
      isPaused = !isPaused;
      document.getElementById('btn-game-pause').textContent = isPaused ? 'RESUME' : 'PAUSE';

      if (isPaused) {
        stopLoops();
        showOverlay({
          kicker: '// SYSTEM HALTED',
          title: 'GAME PAUSED',
          msg: 'Simulation suspended. Resume when ready.',
          primaryText: 'RESUME',
          secondaryText: 'EXIT TO HUB',
          onPrimary: () => togglePause(),
          onSecondary: () => exitToHub()
        });
      } else {
        hideOverlay();
        if (activeGameId === 'smasher') {
          smasher.lastTs = 0;
          rafId = window.requestAnimationFrame((t) => smasher.step(t));
        } else if (activeGameId === 'runner') {
          runner.lastTs = 0;
          rafId = window.requestAnimationFrame((t) => runner.step(t));
        } else if (activeGameId === 'memory') {
          memory.playSequence();
        }
      }
    }

    function exitToHub() {
      stopLoops();
      activeGameId = null;
      isPaused = false;
      isEnded = false;
      hideOverlay();
      stageEl.hidden = true;
      hubEl.hidden = false;
      renderHub();
    }

    function pauseIfActive() {
      if (activeGameId && !isPaused && !isEnded) {
        togglePause();
      }
    }

    function initEvents() {
      hubEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-launch-game]');
        if (!btn) return;
        SoundEngine.playClick();
        launchGame(btn.dataset.launchGame);
      });

      document.getElementById('btn-arcade-back').addEventListener('click', () => {
        SoundEngine.playClick();
        exitToHub();
      });
      document.getElementById('btn-game-pause').addEventListener('click', togglePause);
      document.getElementById('btn-game-restart').addEventListener('click', restartCurrentGame);

      canvas.addEventListener('pointerdown', (e) => {
        if (activeGameId === 'smasher') {
          const rect = canvas.getBoundingClientRect();
          const px = (e.clientX - rect.left) * (LOGICAL_W / rect.width);
          const py = (e.clientY - rect.top) * (LOGICAL_H / rect.height);
          smasher.onPointerDown(px, py);
        } else if (activeGameId === 'runner') {
          runner.jump();
        }
      });

      document.getElementById('btn-runner-jump').addEventListener('pointerdown', (e) => {
        e.preventDefault();
        runner.jump();
      });

      memoryPads.forEach((pad) => {
        pad.addEventListener('click', () => memory.handlePadPress(Number(pad.dataset.pad)));
      });

      window.addEventListener('keydown', (e) => {
        if (document.getElementById('screen-arcade').hidden || !activeGameId) return;
        if (!document.getElementById('terminal-modal').hidden) return;
        if (activeGameId === 'runner' && (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W')) {
          e.preventDefault();
          runner.jump();
        } else if (activeGameId === 'memory' && ['1', '2', '3', '4'].includes(e.key)) {
          memory.handlePadPress(Number(e.key) - 1);
        }
      });
    }

    return { init: initEvents, renderHub, launchGame, pauseIfActive, exitToHub };
  })();

  /* ------------------------------------------------------------------------
     9. CYBER TERMINAL & EASTER EGGS
     ------------------------------------------------------------------------ */
  const Terminal = (() => {
    const modal = document.getElementById('terminal-modal');
    const outputEl = document.getElementById('terminal-output');
    const form = document.getElementById('terminal-form');
    const input = document.getElementById('terminal-input');
    const history = [];
    let historyIdx = -1;
    let booted = false;

    const COMMAND_LIST = [
      'help', 'about', 'status', 'play', 'explore',
      'achievements', 'inventory', 'profile', 'date', 'clear', 'home', 'secret',
      'glitch', 'sound', 'exit'
    ];

    function print(text, type = 'normal') {
      const line = document.createElement('div');
      line.className = `term-line ${type !== 'normal' ? `term-line--${type}` : ''}`;
      line.textContent = text;
      outputEl.appendChild(line);
      outputEl.scrollTop = outputEl.scrollHeight;
    }

    function bootBanner() {
      if (booted) return;
      booted = true;
      print('ZAZA//OS KERNEL v8.4 [BUILD 198X-VOID]', 'accent');
      print('CONNECTED TO NODE: OUTER_GRID // ENCRYPTION: ROSE-256');
      print('TYPE "help" FOR AVAILABLE DIRECTIVES. PRESS [ESC] TO EXIT.');
      print('--------------------------------------------------------------');
    }

    function open() {
      modal.hidden = false;
      bootBanner();
      SoundEngine.playTerminal();
      window.setTimeout(() => input.focus(), 20);
    }

    function close() {
      modal.hidden = true;
    }

    function runCommand(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;
      print(`player@zaza:~$ ${trimmed}`, 'cmd');
      history.unshift(trimmed);
      historyIdx = -1;
      SoundEngine.playTerminal();

      const parts = trimmed.toLowerCase().split(/\s+/);
      const cmd = parts[0];
      const arg = parts[1];

      switch (cmd) {
        case 'help':
          print('AVAILABLE COMMANDS:', 'accent');
          print('  help          Show this directive directory');
          print('  about         Display ZAZA system lore & stack');
          print('  status        Live signal telemetry & hardware flags');
          print('  play [unit]   Launch Arcade (optional: smasher|runner|memory)');
          print('  explore       Navigate to Explore Void atlas');
          print('  achievements  List unlocked & locked achievements');
          print('  inventory     Inspect collected digital artifacts');
          print('  profile       Display operator profile & high scores');
          print('  date          Display local timestamp & Void epoch');
          print('  clear         Purge terminal screen buffer');
          print('  home          Return to landing hero & close terminal');
          print('  secret        Execute restricted diagnostic sub-routine');
          print('  glitch/sound  Toggle Glitch Mode or Retro Audio SFX');
          break;

        case 'about':
          print('ZAZA // ENTER THE SIGNAL. EXPLORE THE UNKNOWN.', 'accent');
          print('An interactive cyberpunk digital universe crafted with pure HTML5, CSS3, Canvas API, Web Audio API & LocalStorage.');
          print('Zero frameworks. 100% browser-native arcade architecture.');
          break;

        case 'status':
          print(`SYSTEM       : ONLINE // FREQ 88.4 MHz`, 'accent');
          print(`OPERATOR     : ${state.nickname} [${getPlayerRank()}]`);
          print(`AUDIO ENGINE : ${state.settings.soundEnabled ? 'ACTIVE' : 'MUTED (OFF)'}`);
          print(`GLITCH MODE  : ${state.settings.glitchEnabled ? 'ENGAGED' : 'STANDBY'}`);
          print(`DISCOVERY    : ${state.discoveredSectors.length}/${SECTORS.length} SECTORS | ${state.inventory.length}/${COLLECTIBLES.length} RELICS`);
          break;

        case 'play':
          close();
          switchScreen('arcade');
          if (arg && ['smasher', 'runner', 'memory'].includes(arg)) {
            Arcade.launchGame(arg);
          }
          break;

        case 'explore':
          close();
          switchScreen('explore');
          break;

        case 'profile':
          print(`OPERATOR     : ${state.nickname}`, 'accent');
          print(`RANK         : ${getPlayerRank()}`);
          print(`GAMES PLAYED : ${state.gamesPlayed}`);
          print(`HIGH SCORES  : SMASHER=${state.highScores.smasher} | RUNNER=${state.highScores.runner}m | MEMORY=LVL ${state.highScores.memory}`);
          print(`SECTORS      : ${state.discoveredSectors.length}/${SECTORS.length}`);
          print(`ACHIEVEMENTS : ${state.achievements.length}/${ACHIEVEMENTS.length}`);
          break;

        case 'achievements':
          print(`ACHIEVEMENT MATRIX [${state.achievements.length}/${ACHIEVEMENTS.length}]:`, 'accent');
          ACHIEVEMENTS.forEach((a) => {
            const ok = state.achievements.includes(a.id);
            print(`  [${ok ? 'UNLOCKED' : ' LOCKED '}] ${a.title} — ${a.desc}`);
          });
          break;

        case 'inventory':
          print(`DIGITAL INVENTORY [${state.inventory.length}/${COLLECTIBLES.length}]:`, 'accent');
          if (state.inventory.length === 0) {
            print('  No relics recovered yet. Explore Sectors 01–04 to harvest artifacts.');
          } else {
            state.inventory.forEach((id) => {
              const item = COLLECTIBLES.find((c) => c.id === id);
              if (item) print(`  * ${item.name} — ${item.desc}`);
            });
          }
          break;

        case 'date': {
          const now = new Date();
          print(`LOCAL CLOCK  : ${now.toLocaleString()}`);
          print(`VOID EPOCH   : CYCLE 198X.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`);
          break;
        }

        case 'clear':
          outputEl.innerHTML = '';
          break;

        case 'home':
          close();
          switchScreen('home');
          break;

        case 'secret':
          print('>>> ACCESSING RESTRICTED SUB-MEMORY 0xF10291 <<<', 'accent');
          print('HIDDEN TRANSMISSION: "YOU FOUND THE PHANTOM FREQUENCY. KEEP EXPLORING BEYOND THE GRID."');
          print('TIP: TRY THE CLASSIC ARCADE CODE (UP UP DOWN DOWN LEFT RIGHT LEFT RIGHT B A) ANYWHERE!');
          state.easterEggFound = true;
          saveState();
          evaluateAchievements();
          syncAllViews();
          break;

        case 'glitch':
          toggleGlitchMode();
          print(`GLITCH MODE SET TO: ${state.settings.glitchEnabled ? 'ON' : 'OFF'}`, 'accent');
          break;

        case 'sound':
          toggleSound();
          print(`AUDIO SYNTHESIS SET TO: ${state.settings.soundEnabled ? 'ON' : 'OFF'}`, 'accent');
          break;

        case 'exit':
          close();
          break;

        default:
          print(`ERR 404 // UNKNOWN DIRECTIVE: "${cmd}". TYPE "help" FOR VALID COMMANDS.`, 'error');
      }
    }

    function init() {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        runCommand(input.value);
        input.value = '';
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (historyIdx + 1 < history.length) {
            historyIdx += 1;
            input.value = history[historyIdx];
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (historyIdx > 0) {
            historyIdx -= 1;
            input.value = history[historyIdx];
          } else {
            historyIdx = -1;
            input.value = '';
          }
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const val = input.value.trim().toLowerCase();
          if (!val) return;
          const match = COMMAND_LIST.find((c) => c.startsWith(val));
          if (match) input.value = match;
        }
      });

      document.querySelectorAll('.quick-cmd-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          runCommand(chip.dataset.cmd);
          input.focus();
        });
      });

      document.getElementById('btn-terminal-close').addEventListener('click', close);
      document.getElementById('terminal-modal-backdrop').addEventListener('click', close);
    }

    return { init, open, close };
  })();

  /* ------------------------------------------------------------------------
     10. ROUTER, HUD CLOCK, GLITCH MODE, RESET FLOW & INITIALIZATION
     ------------------------------------------------------------------------ */
  let currentScreen = 'home';
  const wipeEl = document.getElementById('transition-wipe');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileMenuBtn = document.getElementById('btn-mobile-menu');
  const resetModal = document.getElementById('confirm-reset-modal');

  function closeMobileMenu() {
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function switchScreen(screenId, withWipe = true) {
    if (!['home', 'explore', 'arcade', 'profile'].includes(screenId)) return;

    closeMobileMenu();
    closeSectorModal();
    if (currentScreen === 'arcade' && screenId !== 'arcade') {
      Arcade.pauseIfActive();
    }

    const doSwitch = () => {
      currentScreen = screenId;
      document.querySelectorAll('.screen').forEach((sec) => {
        const active = sec.id === `screen-${screenId}`;
        sec.hidden = !active;
        sec.classList.toggle('is-active', active);
      });
      document.querySelectorAll('[data-nav]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.nav === screenId);
      });
      if (window.location.hash !== `#${screenId}`) {
        history.replaceState(null, '', `#${screenId}`);
      }
      syncAllViews();
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    if (withWipe && !REDUCED_MOTION_QUERY.matches) {
      wipeEl.classList.add('is-running');
      window.setTimeout(() => {
        doSwitch();
        window.setTimeout(() => wipeEl.classList.remove('is-running'), 160);
      }, 130);
    } else {
      doSwitch();
    }
  }

  function applySettingsUI() {
    const glitchOn = state.settings.glitchEnabled;
    const soundOn = state.settings.soundEnabled;

    document.body.classList.toggle('glitch-active', glitchOn);
    document.getElementById('btn-glitch-toggle').setAttribute('aria-pressed', String(glitchOn));
    document.getElementById('glitch-state-label').textContent = glitchOn ? 'ON' : 'OFF';
    document.getElementById('status-label').textContent = glitchOn ? 'GLITCH ACTIVE' : 'SYSTEM ONLINE';

    document.getElementById('btn-sound-toggle').setAttribute('aria-pressed', String(soundOn));
    document.getElementById('sound-state-label').textContent = soundOn ? 'ON' : 'OFF';
  }

  function toggleGlitchMode() {
    state.settings.glitchEnabled = !state.settings.glitchEnabled;
    saveState();
    applySettingsUI();
    SoundEngine.playClick();
  }

  function toggleSound() {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    saveState();
    applySettingsUI();
    if (state.settings.soundEnabled) {
      SoundEngine.playClick();
    }
  }

  function syncAllViews() {
    renderExploreGrid();
    Arcade.renderHub();
    renderProfileAndStats();
  }

  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('hud-clock').textContent = `${hh}:${mm}:${ss}`;
  }

  function init() {
    VoidBackground.init();
    Arcade.init();
    Terminal.init();
    applySettingsUI();
    updateClock();
    window.setInterval(updateClock, 1000);

    // Primary & Mobile Navigation
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        switchScreen(btn.dataset.nav);
      });
    });

    document.getElementById('btn-brand-home').addEventListener('click', () => {
      SoundEngine.playClick();
      switchScreen('home');
    });

    document.getElementById('btn-go-home').addEventListener('click', () => {
      SoundEngine.playClick();
      const pingEl = document.getElementById('home-signal-ping');
      pingEl.textContent = `SIGNAL LOCK: VERIFIED [${state.nickname}]`;
      switchScreen('home', false);
      showToast('// HOME GRID SYNCED', 'SIGNAL VERIFIED', 'Outer Grid telemetry refreshed.');
    });

    document.getElementById('btn-hero-play').addEventListener('click', () => {
      SoundEngine.playClick();
      switchScreen('arcade');
    });

    document.getElementById('btn-hero-explore').addEventListener('click', () => {
      SoundEngine.playClick();
      switchScreen('explore');
    });

    // Header Utility Controls
    document.getElementById('btn-glitch-toggle').addEventListener('click', toggleGlitchMode);
    document.getElementById('btn-sound-toggle').addEventListener('click', toggleSound);
    document.getElementById('btn-terminal-toggle').addEventListener('click', () => {
      SoundEngine.playClick();
      Terminal.open();
    });
    document.getElementById('btn-mobile-terminal').addEventListener('click', () => {
      closeMobileMenu();
      SoundEngine.playClick();
      Terminal.open();
    });

    mobileMenuBtn.addEventListener('click', () => {
      SoundEngine.playClick();
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });

    // Explore Grid Delegation & Modal Close
    document.getElementById('explore-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-enter-sector]');
      if (btn) openSector(btn.dataset.enterSector);
    });
    document.getElementById('btn-sector-close').addEventListener('click', closeSectorModal);
    document.getElementById('sector-modal-backdrop').addEventListener('click', closeSectorModal);

    // Nickname Form
    document.getElementById('nickname-form').addEventListener('submit', (e) => {
      e.preventDefault();
      SoundEngine.playClick();
      const raw = document.getElementById('input-nickname').value.trim().toUpperCase();
      const feedback = document.getElementById('nickname-feedback');
      if (!raw) {
        feedback.textContent = 'ERR: CALLSIGN CANNOT BE EMPTY.';
        return;
      }
      state.nickname = raw.slice(0, 18);
      saveState();
      syncAllViews();
      feedback.textContent = `CALLSIGN UPDATED TO "${state.nickname}".`;
    });

    // Reset Progress Confirmation Modal
    document.getElementById('btn-reset-request').addEventListener('click', () => {
      SoundEngine.playClick();
      resetModal.hidden = false;
    });
    document.getElementById('btn-reset-cancel').addEventListener('click', () => {
      resetModal.hidden = true;
    });
    document.getElementById('reset-modal-backdrop').addEventListener('click', () => {
      resetModal.hidden = true;
    });
    document.getElementById('btn-reset-confirm').addEventListener('click', () => {
      state = createDefaultState();
      saveState();
      applySettingsUI();
      resetModal.hidden = true;
      Arcade.exitToHub();
      syncAllViews();
      showToast('// SYSTEM WIPED', 'DATA RESET COMPLETE', 'Fresh operator cycle initialized.');
      window.setTimeout(() => unlockAchievement('first_contact'), 600);
    });

    // Subtle Hover SFX delegation
    document.addEventListener('pointerenter', (e) => {
      if (e.target instanceof Element && e.target.matches('.cyber-btn, .nav-btn, .util-btn, .memory-pad')) {
        SoundEngine.playHover();
      }
    }, true);

    // Global Keyboard Shortcuts ('/', Escape, Konami Code)
    let konamiIdx = 0;
    window.addEventListener('keydown', (e) => {
      const target = e.target;
      const typing = target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (e.key === 'Escape') {
        if (!resetModal.hidden) resetModal.hidden = true;
        else if (!document.getElementById('terminal-modal').hidden) Terminal.close();
        else if (!sectorModal.hidden) closeSectorModal();
        else if (!mobileDrawer.hidden) closeMobileMenu();
        return;
      }

      if (e.key === '/' && !typing) {
        e.preventDefault();
        if (document.getElementById('terminal-modal').hidden) Terminal.open();
        else Terminal.close();
        return;
      }

      if (!typing) {
        const expected = KONAMI_SEQUENCE[konamiIdx];
        if (e.key === expected || e.key.toLowerCase() === expected) {
          konamiIdx += 1;
          if (konamiIdx === KONAMI_SEQUENCE.length) {
            konamiIdx = 0;
            state.easterEggFound = true;
            saveState();
            evaluateAchievements();
            syncAllViews();
            showToast('// KONAMI OVERRIDE', 'PHANTOM CODE ACCEPTED', 'Hidden arcade backdoor unlocked!');
          }
        } else {
          konamiIdx = 0;
        }
      }
    });

    // Route from initial hash if valid
    const initialHash = window.location.hash.replace('#', '');
    if (['home', 'explore', 'arcade', 'profile'].includes(initialHash) && initialHash !== 'home') {
      switchScreen(initialHash, false);
    } else {
      syncAllViews();
    }

    // Unlock FIRST CONTACT achievement on boot
    window.setTimeout(() => {
      unlockAchievement('first_contact');
    }, 900);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
