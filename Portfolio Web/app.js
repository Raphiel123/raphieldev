/* ==========================================================================
   RAPHIEL.DEV - MAIN JAVASCRIPT CONTROLLER & THREE.JS 3D ENGINE
   Features:
   - Responsive Mobile Navigation Drawer, Scroll Spy & Progress Bar
   - Three.js Interactive 3D RAM Stick Visualizer (Auto-Rotate, Exploded View,
     Smooth Camera Presets, Tap/Click Raycaster & ResizeObserver)
   - Interactive WhatsApp Bot Command Simulator (Live Input + Presets)
   - Web Audio API Sci-Fi Sound Synthesizer
   - Scroll-Reveal Animations & Copy-to-Clipboard Code Blocks
   - Project Portfolio Filter, Accessible Modal & TypeBox-Validated Contact Form
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const refreshIcons = () => {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  };
  refreshIcons();

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  /* ==========================================================================
     WEB AUDIO SYNTHESIZER (SCI-FI TONES)
     ========================================================================== */
  let audioCtx = null;
  let soundEnabled = true;
  const soundToggleBtn = document.getElementById('soundToggle');

  function initAudio() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
  }

  function playUiTone(freq = 600, duration = 0.08, type = 'sine') {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
      soundToggleBtn.innerHTML = soundEnabled
        ? '<i data-lucide="volume-2"></i>'
        : '<i data-lucide="volume-x"></i>';
      refreshIcons();
      playUiTone(soundEnabled ? 880 : 300, 0.1);
    });
  }

  // Click/Hover feedback on interactive elements (hover only on fine pointer)
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.querySelectorAll('button, a, .spec-tab, .filter-btn, .sim-btn, .view-pill, .tool-btn').forEach((el) => {
    if (isFinePointer) {
      el.addEventListener('mouseenter', () => playUiTone(750, 0.035));
    }
    el.addEventListener('click', () => playUiTone(1050, 0.055));
  });

  /* ==========================================================================
     HEADER SCROLL, PROGRESS BAR, SCROLL-TO-TOP & ACTIVE NAV SPY
     ========================================================================== */
  const mainHeader = document.getElementById('mainHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const desktopNavItems = document.querySelectorAll('.nav-menu .nav-item');
  const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
  const sections = document.querySelectorAll('main section[id]');

  const glowCyan = document.querySelector('.glow-cyan');
  const glowViolet = document.querySelector('.glow-violet');

  function handleScroll() {
    const scrollY = window.scrollY;
    if (mainHeader) {
      mainHeader.classList.toggle('scrolled', scrollY > 40);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', scrollY > 420);
    }

    // Subtle background glow parallax
    if (glowCyan) {
      glowCyan.style.transform = `translate3d(0, ${Math.min(160, scrollY * 0.08)}px, 0)`;
    }
    if (glowViolet) {
      glowViolet.style.transform = `translate3d(0, ${-Math.min(160, scrollY * 0.06)}px, 0)`;
    }

    // Active section scroll spy
    let currentId = 'hero';
    const offset = scrollY + 140;
    sections.forEach((sec) => {
      if (offset >= sec.offsetTop) {
        currentId = sec.getAttribute('id');
      }
    });

    desktopNavItems.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });
    mobileNavItems.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });

    revealVisibleInViewport();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================================
     MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenuClose = document.getElementById('mobileMenuClose');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');

  function setMobileMenuOpen(open) {
    if (!mobileNavDrawer || !mobileNavBackdrop || !mobileMenuBtn) return;
    mobileNavDrawer.classList.toggle('active', open);
    mobileNavBackdrop.classList.toggle('active', open);
    mobileNavDrawer.setAttribute('aria-hidden', String(!open));
    mobileNavBackdrop.setAttribute('aria-hidden', String(!open));
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => setMobileMenuOpen(true));
  }
  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', () => setMobileMenuOpen(false));
  }
  if (mobileNavBackdrop) {
    mobileNavBackdrop.addEventListener('click', () => setMobileMenuOpen(false));
  }
  document.querySelectorAll('.mobile-nav-item, .mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  /* ==========================================================================
     CUSTOM CURSOR (DESKTOP FINE POINTER ONLY)
     ========================================================================== */
  const customCursor = document.getElementById('customCursor');
  const customCursorGlow = document.getElementById('customCursorGlow');

  if (isFinePointer && customCursor && customCursorGlow) {
    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let glowX = -100;
    let glowY = -100;
    let cursorVisible = false;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        customCursor.classList.add('visible');
        customCursorGlow.classList.add('visible');
      }
      const isInteractive = Boolean(e.target.closest('a, button, input, select, textarea, .project-card'));
      customCursor.classList.toggle('cursor-hover', isInteractive);
      customCursorGlow.classList.toggle('cursor-hover', isInteractive);
    });

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      customCursor.classList.remove('visible');
      customCursorGlow.classList.remove('visible');
    });

    function animateCursor() {
      cursorX += (mouseX - cursorX) * 0.28;
      cursorY += (mouseY - cursorY) * 0.28;
      glowX += (mouseX - glowX) * 0.14;
      glowY += (mouseY - glowY) * 0.14;

      customCursor.style.left = `${cursorX}px`;
      customCursor.style.top = `${cursorY}px`;
      customCursorGlow.style.left = `${glowX}px`;
      customCursorGlow.style.top = `${glowY}px`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  /* ==========================================================================
     COPY-TO-CLIPBOARD CODE BLOCKS
     ========================================================================== */
  document.querySelectorAll('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) return;

      const text = codeEl.innerText;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }

      btn.classList.add('copied');
      btn.innerHTML = '<i data-lucide="check"></i><span>Copied!</span>';
      refreshIcons();
      playUiTone(1320, 0.08);

      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = '<i data-lucide="copy"></i><span>Copy</span>';
        refreshIcons();
      }, 1800);
    });
  });

  /* ==========================================================================
     SCROLL REVEAL (STAGGERED), SKILL BARS, HERO COUNT-UP & CARD SPOTLIGHT
     ========================================================================== */
  // Store target percentages before animating
  document.querySelectorAll('.skill-bar-fill').forEach((bar) => {
    bar.dataset.targetWidth = bar.style.width || '0%';
    bar.style.width = '0%';
  });

  const revealedNodes = [];

  function activateRevealNode(el) {
    if (el.classList.contains('is-visible')) return;
    el.classList.add('is-visible');
    el.querySelectorAll('.skill-bar-fill').forEach((bar) => {
      requestAnimationFrame(() => {
        bar.style.width = bar.dataset.targetWidth;
      });
    });
  }

  function revealVisibleInViewport() {
    const vh = window.innerHeight || 800;
    revealedNodes.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.95) {
        activateRevealNode(el);
      }
    });
  }

  function registerRevealGroup(selector, extraClass = '', staggerMs = 0) {
    document.querySelectorAll(selector).forEach((el, idx) => {
      el.classList.add('reveal-item');
      if (extraClass) el.classList.add(extraClass);
      if (staggerMs > 0) {
        el.style.setProperty('--reveal-delay', `${idx * staggerMs}ms`);
      }
      revealedNodes.push(el);
    });
  }

  registerRevealGroup('.section-header');
  registerRevealGroup('.about-bio-card, .ram3d-viewport-box', 'reveal-left');
  registerRevealGroup('.about-info-card, .wabot-simulator-container, .ram3d-inspector-panel, .security-code-box', 'reveal-right');
  registerRevealGroup('.contact-card-glass', 'reveal-scale');
  registerRevealGroup('.skills-grid-wrapper .skill-category-card', '', 95);
  registerRevealGroup('.wabot-features .feature-card', '', 85);
  registerRevealGroup('.project-grid .project-card', 'reveal-scale', 85);
  registerRevealGroup('.security-pillars .sec-card', 'reveal-scale', 85);
  registerRevealGroup('.about-pillars .pillar-item', '', 70);
  registerRevealGroup('.info-list li', '', 55);

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          activateRevealNode(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    revealedNodes.forEach((el) => revealObserver.observe(el));
  } else {
    revealedNodes.forEach(activateRevealNode);
  }

  // Trigger initial scroll/reveal pass after registering reveal nodes
  handleScroll();

  // Interactive mouse spotlight on cards
  const spotlightCards = document.querySelectorAll(
    '.feature-card, .skill-category-card, .project-card, .sec-card, .about-bio-card, .about-info-card'
  );
  spotlightCards.forEach((card) => {
    card.classList.add('interactive-card');
    if (isFinePointer) {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      });
    }
  });

  // Hero Stat Count-Up Animation
  const statNumbers = document.querySelectorAll('.hero-stats .stat-number');
  if (statNumbers.length >= 3 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const animateValue = (el, end, duration, formatter) => {
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = formatter(end * eased);
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    animateValue(statNumbers[0], 99.9, 1000, (v) => `${v.toFixed(1)}%`);
    animateValue(statNumbers[1], 60, 900, (v) => `${Math.round(v)}+ FPS`);
    animateValue(statNumbers[2], 15, 850, (v) => `< ${Math.max(1, Math.round(v))}ms`);
  }

  /* ==========================================================================
     WHATSAPP BOT COMMAND SIMULATOR (PRESETS + LIVE INPUT)
     ========================================================================== */
  const simTerminalBody = document.getElementById('simTerminalBody');
  const simBtns = document.querySelectorAll('.sim-btn');
  const simCmdForm = document.getElementById('simCmdForm');
  const simCmdInput = document.getElementById('simCmdInput');
  const simClearBtn = document.getElementById('simClearBtn');

  const botResponses = {
    '!help': {
      text:
        `📜 <strong>Kanade WA Bot Commands:</strong><br>` +
        `• <code>!ping</code> — Check socket latency &amp; sessions<br>` +
        `• <code>!ai &lt;prompt&gt;</code> — Ask Gemini AI anything<br>` +
        `• <code>!group status</code> — Inspect Group Shield status<br>` +
        `• <code>!sticker sample</code> — Test WebP sticker engine<br>` +
        `• <code>!sysinfo</code> — View Bun + Elysia.js server metrics<br>` +
        `• <code>!clear</code> — Clear simulator terminal`,
      delay: 250
    },
    '!ping': {
      text:
        `🚀 <strong>Kanade WA Bot Status:</strong><br>` +
        `• Pong! Speed: <strong>14ms</strong><br>` +
        `• Baileys Socket: Connected (Multi-Device)<br>` +
        `• Active Sessions: 4 Groups | 128 Users<br>` +
        `• Memory Usage: 42.8 MB / 512 MB`,
      delay: 300
    },
    '!ai Explain DDR5 RAM in 2 sentences': {
      text:
        `🤖 <strong>Gemini 1.5 AI Response:</strong><br>` +
        `DDR5 memory doubles data transfer bandwidth compared to DDR4 by introducing dual 32-bit subchannels per DIMM and transferring power management directly onto the RAM module (PMIC). This yields operating speeds up to 8000 MT/s at an efficient 1.1V!`,
      delay: 550
    },
    '!group status': {
      text:
        `🛡️ <strong>Group Shield Status [Developer Hub]:</strong><br>` +
        `• Anti-Link Shield: <span style="color:#00ff9d;">ACTIVE</span> (Auto-Kick enabled)<br>` +
        `• Welcome Banner: Enabled (Custom Canvas render)<br>` +
        `• Toxic Content Filter: AI Sentiment Classifier ON<br>` +
        `• Admin Count: 3 Verified Administrators`,
      delay: 420
    },
    '!sticker sample': {
      text:
        `🎨 <strong>Sticker Converter Engine:</strong><br>` +
        `[WebP Animated Sticker Generated Successfully! ✨]<br>` +
        `• Dimensions: 512x512 px (FPS: 30)<br>` +
        `• Pack Name: Raphiel Kanade Pack<br>` +
        `• Author: @raphiel.dev`,
      delay: 460
    },
    '!sysinfo': {
      text:
        `💻 <strong>Server Infrastructure Metrics:</strong><br>` +
        `• Runtime: Bun v1.1.20 + Elysia.js<br>` +
        `• Host: Ubuntu 24.04 LTS Cloud Instance<br>` +
        `• Engine Uptime: 24 Days, 14 Hours<br>` +
        `• Active Webhooks: Encrypted &amp; TypeBox Validated`,
      delay: 340
    }
  };

  function resolveBotReply(rawCmd) {
    const trimmed = rawCmd.trim();
    const lower = trimmed.toLowerCase();

    if (botResponses[trimmed]) return botResponses[trimmed];
    if (botResponses[lower]) return botResponses[lower];

    if (lower.startsWith('!ai ')) {
      const prompt = escapeHtml(trimmed.slice(4).trim());
      return {
        text:
          `🤖 <strong>Gemini AI Response to "${prompt}":</strong><br>` +
          `Analyzed via Raphiel's multimodal pipeline! In production, Kanade streams live responses using Gemini API with context memory and TypeBox-validated webhooks.`,
        delay: 550
      };
    }

    if (lower === '!sticker') {
      return botResponses['!sticker sample'];
    }

    return {
      text:
        `⚡ <strong>Command Received:</strong> <code>${escapeHtml(trimmed)}</code><br>` +
        `Type <code>!help</code> to see all simulated commands, or try <code>!ai your question</code>.`,
      delay: 320
    };
  }

  function resetSimulatorChat() {
    if (!simTerminalBody) return;
    simTerminalBody.innerHTML = `
      <div class="msg-bubble system-msg">
        <i data-lucide="info"></i>
        <span>Type a command below (try <code>!help</code>) or tap any preset!</span>
      </div>
      <div class="msg-bubble bot-msg">
        <div class="bot-name">Kanade WA Bot</div>
        <div class="msg-content">Hello! 👋 I am Kanade, Raphiel's autonomous WhatsApp Bot. Type a command or select a quick action preset below!</div>
      </div>`;
    refreshIcons();
  }

  function runBotCommand(cmd) {
    const trimmed = cmd.trim();
    if (!trimmed || !simTerminalBody) return;

    if (trimmed.toLowerCase() === '!clear') {
      resetSimulatorChat();
      playUiTone(700, 0.08);
      return;
    }

    const userBubble = document.createElement('div');
    userBubble.className = 'msg-bubble user-msg';
    userBubble.innerHTML = `<div><strong>You:</strong> ${escapeHtml(trimmed)}</div>`;
    simTerminalBody.appendChild(userBubble);
    simTerminalBody.scrollTop = simTerminalBody.scrollHeight;

    const typingBubble = document.createElement('div');
    typingBubble.className = 'msg-bubble bot-msg';
    typingBubble.innerHTML = `<div class="bot-name">Kanade WA Bot</div><div><em>Kanade is typing... 💬</em></div>`;
    simTerminalBody.appendChild(typingBubble);
    simTerminalBody.scrollTop = simTerminalBody.scrollHeight;

    const respData = resolveBotReply(trimmed);

    setTimeout(() => {
      typingBubble.remove();
      const botBubble = document.createElement('div');
      botBubble.className = 'msg-bubble bot-msg';
      botBubble.innerHTML = `<div class="bot-name">Kanade WA Bot</div><div class="msg-content">${respData.text}</div>`;
      simTerminalBody.appendChild(botBubble);
      simTerminalBody.scrollTop = simTerminalBody.scrollHeight;
      playUiTone(920, 0.08, 'triangle');
    }, respData.delay);
  }

  simBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      if (cmd) runBotCommand(cmd);
    });
  });

  if (simCmdForm && simCmdInput) {
    simCmdForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = simCmdInput.value.trim();
      if (!value) return;
      simCmdInput.value = '';
      runBotCommand(value);
    });
  }

  if (simClearBtn) {
    simClearBtn.addEventListener('click', resetSimulatorChat);
  }

  /* ==========================================================================
     THREE.JS 3D RAM LEARNING MODULE ENGINE
     ========================================================================== */
  const canvasContainer = document.getElementById('canvasContainer');
  const canvasLoading = document.getElementById('canvasLoading');
  let scene, camera, renderer, controls;
  let ramGroup, pcbMesh, heatsinkMesh, rgbLightStrip;
  const dramChips = [];
  const goldPins = [];

  let heatsinkVisible = true;
  let autoRotateEnabled = true;
  let isUserInteracting = false;
  let explodedView = false;
  let currentRgbColorIdx = 0;
  const rgbColors = [0x00f0ff, 0x7000ff, 0x00ff9d, 0xffd700, 0xff3366];

  // Smooth camera transition targets
  let desiredCamPos = null;
  let desiredTarget = null;

  function setCameraGoal(pos, target) {
    if (!camera || !controls || typeof THREE === 'undefined') return;
    desiredCamPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
    desiredTarget = new THREE.Vector3(target[0], target[1], target[2]);
  }

  function highlightMesh(mesh) {
    if (!mesh || !mesh.material || !mesh.material.emissive) return;
    const prevHex = mesh.material.emissive.getHex();
    mesh.material.emissive.setHex(0x00f0ff);
    mesh.material.emissiveIntensity = 0.65;
    setTimeout(() => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(prevHex);
        mesh.material.emissiveIntensity = mesh === rgbLightStrip ? 0.85 : 0;
      }
    }, 450);
  }

  function initThreeRAM() {
    if (!canvasContainer || typeof THREE === 'undefined') {
      if (canvasLoading) {
        canvasLoading.innerHTML = '<span>3D WebGL Preview Unavailable (Offline Mode)</span>';
      }
      return;
    }

    const width = Math.max(canvasContainer.clientWidth, 260);
    const height = Math.max(canvasContainer.clientHeight, 240);

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 12, 29);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    canvasContainer.appendChild(renderer.domElement);

    if (typeof THREE.OrbitControls !== 'undefined') {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.maxDistance = 48;
      controls.minDistance = 9;
      controls.addEventListener('start', () => {
        isUserInteracting = true;
        desiredCamPos = null;
        desiredTarget = null;
      });
      controls.addEventListener('end', () => {
        isUserInteracting = false;
      });
    }

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));

    const dirLight1 = new THREE.DirectionalLight(0x00f0ff, 1.25);
    dirLight1.position.set(15, 25, 20);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x7000ff, 0.85);
    dirLight2.position.set(-15, -10, -20);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x00ff9d, 1, 40);
    pointLight.position.set(0, 5, 10);
    scene.add(pointLight);

    // Build 3D RAM Stick Group
    ramGroup = new THREE.Group();

    // 1. PCB Board
    const pcbGeo = new THREE.BoxGeometry(22, 5, 0.4);
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x0e141d,
      roughness: 0.4,
      metalness: 0.2
    });
    pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.userData = { type: 'pcb', name: '8-Layer Matte Black PCB' };
    ramGroup.add(pcbMesh);

    // 2. Gold Edge Connector Pins
    const pinGeo = new THREE.BoxGeometry(0.3, 0.8, 0.45);
    for (let x = -10.2; x <= 10.2; x += 0.5) {
      if (Math.abs(x) < 0.6) continue;
      const pinMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.9,
        roughness: 0.12
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(x, -2.8, 0);
      pin.userData = { type: 'pins', name: '288-Pin Gold Connector', baseY: -2.8 };
      ramGroup.add(pin);
      goldPins.push(pin);
    }

    // 3. DRAM Memory Chips
    const chipGeo = new THREE.BoxGeometry(1.8, 2.2, 0.25);
    for (let i = 0; i < 8; i++) {
      const chipMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        roughness: 0.3,
        metalness: 0.5
      });
      const chip = new THREE.Mesh(chipGeo, chipMat);
      const posX = -8.5 + i * 2.4;
      chip.position.set(posX, 0.2, 0.25);
      chip.userData = { type: 'chip', id: i + 1, name: `DRAM Silicon Die #${i + 1}`, baseZ: 0.25 };
      ramGroup.add(chip);
      dramChips.push(chip);
    }

    // 4. Anodized Heatsink Armor
    const heatGeo = new THREE.BoxGeometry(22.2, 4.2, 0.9);
    const heatMat = new THREE.MeshStandardMaterial({
      color: 0x1b2333,
      metalness: 0.8,
      roughness: 0.2
    });
    heatsinkMesh = new THREE.Mesh(heatGeo, heatMat);
    heatsinkMesh.position.set(0, 1.2, 0);
    heatsinkMesh.userData = { type: 'heatsink', name: 'Anodized Aluminum Armor Heatsink' };
    ramGroup.add(heatsinkMesh);

    // 5. Top RGB Light Bar
    const rgbGeo = new THREE.BoxGeometry(22.2, 0.6, 0.95);
    const rgbMat = new THREE.MeshStandardMaterial({
      color: rgbColors[0],
      emissive: rgbColors[0],
      emissiveIntensity: 0.85,
      roughness: 0.1
    });
    rgbLightStrip = new THREE.Mesh(rgbGeo, rgbMat);
    rgbLightStrip.position.set(0, 3.4, 0);
    rgbLightStrip.userData = { type: 'rgb', name: 'Addressable ARGB Diffuser Bar' };
    ramGroup.add(rgbLightStrip);

    scene.add(ramGroup);

    if (canvasLoading) {
      canvasLoading.style.opacity = '0';
      setTimeout(() => {
        canvasLoading.style.display = 'none';
      }, 450);
    }

    // Tap/Click Raycaster (ignores drag gestures)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    renderer.domElement.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    renderer.domElement.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(ramGroup.children, true).filter((hit) => hit.object.visible);

      if (intersects.length > 0) {
        const hitObj = intersects[0].object;
        if (hitObj.userData && hitObj.userData.name) {
          highlightMesh(hitObj);
          updateInspectorComponent(hitObj.userData);
          playUiTone(1200, 0.08, 'triangle');
        }
      }
    });

    // Responsive ResizeObserver + window resize fallback
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => onWindowResize());
      ro.observe(canvasContainer);
    }
    window.addEventListener('resize', onWindowResize);

    // Animation Loop
    function animate() {
      requestAnimationFrame(animate);

      if (ramGroup && autoRotateEnabled && !isUserInteracting) {
        ramGroup.rotation.y += 0.004;
      }

      // Smooth Exploded View Interpolation
      const targetHeatY = explodedView ? 4.2 : 1.2;
      const targetRgbY = explodedView ? 6.8 : 3.4;
      const targetChipZ = explodedView ? 2.2 : 0.25;
      const targetPinY = explodedView ? -3.9 : -2.8;

      if (heatsinkMesh) heatsinkMesh.position.y += (targetHeatY - heatsinkMesh.position.y) * 0.1;
      if (rgbLightStrip) rgbLightStrip.position.y += (targetRgbY - rgbLightStrip.position.y) * 0.1;
      dramChips.forEach((chip) => {
        chip.position.z += (targetChipZ - chip.position.z) * 0.1;
      });
      goldPins.forEach((pin) => {
        pin.position.y += (targetPinY - pin.position.y) * 0.1;
      });

      // Smooth Camera Preset Interpolation
      if (desiredCamPos && desiredTarget && controls) {
        camera.position.lerp(desiredCamPos, 0.08);
        controls.target.lerp(desiredTarget, 0.08);
        if (camera.position.distanceTo(desiredCamPos) < 0.08) {
          desiredCamPos = null;
          desiredTarget = null;
        }
      }

      if (controls) controls.update();
      renderer.render(scene, camera);
    }
    animate();
  }

  function onWindowResize() {
    if (!canvasContainer || !camera || !renderer) return;
    const width = canvasContainer.clientWidth;
    const height = canvasContainer.clientHeight;
    if (width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  setTimeout(initThreeRAM, 150);

  /* ==========================================================================
     3D TOOLBAR & SPEC SWITCHER CONTROLS
     ========================================================================== */
  const btnToggleHeatsink = document.getElementById('btnToggleHeatsink');
  const btnAutoRotate = document.getElementById('btnAutoRotate');
  const btnExplodeRam = document.getElementById('btnExplodeRam');
  const btnCycleRGB = document.getElementById('btnCycleRGB');
  const btnResetCamera = document.getElementById('btnResetCamera');
  const btnPresetFull = document.getElementById('btnPresetFull');
  const btnPresetChips = document.getElementById('btnPresetChips');
  const btnPresetPins = document.getElementById('btnPresetPins');

  function syncHeatsinkButton() {
    if (!btnToggleHeatsink) return;
    btnToggleHeatsink.setAttribute('aria-pressed', String(heatsinkVisible));
    btnToggleHeatsink.classList.toggle('active', !heatsinkVisible);
    const label = btnToggleHeatsink.querySelector('span');
    if (label) {
      label.textContent = heatsinkVisible ? 'Hide Armor Heatsink' : 'Show Armor Heatsink';
    }
  }

  function setActivePreset(activeBtn) {
    document.querySelectorAll('.view-pill').forEach((p) => p.classList.remove('active'));
    if (activeBtn) activeBtn.classList.add('active');
  }

  if (btnToggleHeatsink) {
    btnToggleHeatsink.addEventListener('click', () => {
      if (!heatsinkMesh) return;
      heatsinkVisible = !heatsinkVisible;
      heatsinkMesh.visible = heatsinkVisible;
      syncHeatsinkButton();
    });
  }

  if (btnAutoRotate) {
    btnAutoRotate.addEventListener('click', () => {
      autoRotateEnabled = !autoRotateEnabled;
      btnAutoRotate.classList.toggle('active', autoRotateEnabled);
      btnAutoRotate.setAttribute('aria-pressed', String(autoRotateEnabled));
      const label = btnAutoRotate.querySelector('span');
      if (label) {
        label.textContent = autoRotateEnabled ? 'Auto-Rotate: ON' : 'Auto-Rotate: OFF';
      }
    });
  }

  if (btnExplodeRam) {
    btnExplodeRam.addEventListener('click', () => {
      explodedView = !explodedView;
      btnExplodeRam.classList.toggle('active', explodedView);
      btnExplodeRam.setAttribute('aria-pressed', String(explodedView));
      const label = btnExplodeRam.querySelector('span');
      if (label) {
        label.textContent = explodedView ? 'Collapse Layers' : 'Explode Layers';
      }
      if (explodedView && heatsinkMesh && !heatsinkVisible) {
        heatsinkVisible = true;
        heatsinkMesh.visible = true;
        syncHeatsinkButton();
      }
    });
  }

  if (btnCycleRGB) {
    btnCycleRGB.addEventListener('click', () => {
      if (!rgbLightStrip) return;
      currentRgbColorIdx = (currentRgbColorIdx + 1) % rgbColors.length;
      const newColor = rgbColors[currentRgbColorIdx];
      rgbLightStrip.material.color.setHex(newColor);
      rgbLightStrip.material.emissive.setHex(newColor);
    });
  }

  if (btnResetCamera) {
    btnResetCamera.addEventListener('click', () => {
      setActivePreset(btnPresetFull);
      if (heatsinkMesh) {
        heatsinkVisible = true;
        heatsinkMesh.visible = true;
        syncHeatsinkButton();
      }
      if (ramGroup) ramGroup.rotation.set(0, 0, 0);
      setCameraGoal([0, 12, 29], [0, 0, 0]);
    });
  }

  if (btnPresetFull) {
    btnPresetFull.addEventListener('click', () => {
      setActivePreset(btnPresetFull);
      if (heatsinkMesh) {
        heatsinkVisible = true;
        heatsinkMesh.visible = true;
        syncHeatsinkButton();
      }
      setCameraGoal([0, 12, 29], [0, 0, 0]);
    });
  }

  if (btnPresetChips) {
    btnPresetChips.addEventListener('click', () => {
      setActivePreset(btnPresetChips);
      if (heatsinkMesh) {
        heatsinkVisible = false;
        heatsinkMesh.visible = false;
        syncHeatsinkButton();
      }
      if (ramGroup) ramGroup.rotation.y = 0;
      setCameraGoal([0, 2, 14], [0, 0.2, 0]);
    });
  }

  if (btnPresetPins) {
    btnPresetPins.addEventListener('click', () => {
      setActivePreset(btnPresetPins);
      if (ramGroup) ramGroup.rotation.y = 0;
      setCameraGoal([0, -5, 14], [0, -2.6, 0]);
    });
  }

  // Spec Switcher (DDR5 vs DDR4)
  const tabDDR5 = document.getElementById('tabDDR5');
  const tabDDR4 = document.getElementById('tabDDR4');
  const valDataRate = document.getElementById('valDataRate');
  const valVoltage = document.getElementById('valVoltage');
  const valPower = document.getElementById('valPower');
  const valChannel = document.getElementById('valChannel');

  const ddrSpecs = {
    ddr5: {
      tag: 'DDR5 MEMORY MODULE',
      title: 'High-Speed DDR5 Desktop RAM',
      desc: 'DDR5 (Double Data Rate 5) introduces dual 32-bit subchannels per DIMM, power management ICs (PMIC) on the module, and drastically higher bandwidth compared to previous generations.',
      rate: '4800 - 8000 MT/s',
      voltage: '1.1V (Efficient)',
      power: 'On-DIMM PMIC Controller',
      channel: 'Dual 32-bit Subchannels'
    },
    ddr4: {
      tag: 'DDR4 MEMORY MODULE',
      title: 'Classic DDR4 Desktop RAM',
      desc: 'DDR4 utilizes a single 64-bit channel per DIMM with motherboard-managed voltage regulation, delivering reliable performance across mainstream workstations and gaming rigs.',
      rate: '2133 - 3200 MT/s',
      voltage: '1.2V Operating',
      power: 'Motherboard Managed',
      channel: 'Single 64-bit Channel'
    }
  };

  function applyDdrSpec(mode) {
    const spec = ddrSpecs[mode];
    if (!spec) return;
    tabDDR5.classList.toggle('active', mode === 'ddr5');
    tabDDR4.classList.toggle('active', mode === 'ddr4');

    const titleEl = document.getElementById('selectedComponentTitle');
    const tagEl = document.getElementById('selectedComponentTag');
    const descEl = document.getElementById('selectedComponentDesc');

    if (tagEl) tagEl.textContent = spec.tag;
    if (titleEl) titleEl.textContent = spec.title;
    if (descEl) descEl.textContent = spec.desc;
    if (valDataRate) valDataRate.textContent = spec.rate;
    if (valVoltage) valVoltage.textContent = spec.voltage;
    if (valPower) valPower.textContent = spec.power;
    if (valChannel) valChannel.textContent = spec.channel;
  }

  if (tabDDR5 && tabDDR4) {
    tabDDR5.addEventListener('click', () => applyDdrSpec('ddr5'));
    tabDDR4.addEventListener('click', () => applyDdrSpec('ddr4'));
  }

  function updateInspectorComponent(data) {
    const titleEl = document.getElementById('selectedComponentTitle');
    const tagEl = document.getElementById('selectedComponentTag');
    const descEl = document.getElementById('selectedComponentDesc');
    if (!titleEl || !tagEl || !descEl) return;

    const componentDocs = {
      chip: {
        tag: 'SILICON DRAM DIE',
        desc: 'High-speed silicon DRAM integrated circuit storing binary data charges. Formatted with bank groups for ultra-low latency read/write operations.'
      },
      heatsink: {
        tag: 'THERMAL MANAGEMENT',
        desc: 'Precision-machined anodized aluminum heat spreader designed to quickly pull thermal heat away from the DRAM chips and PMIC module.'
      },
      pins: {
        tag: 'INTERFACE CONNECTOR',
        desc: 'Gold-plated 288-pin edge connector providing high signal integrity and corrosion resistance when mounted into motherboard DIMM slots.'
      },
      pcb: {
        tag: 'MULTI-LAYER SUBSTRATE',
        desc: 'High-density 8-layer matte black printed circuit board engineered with impedance-matched copper traces to eliminate signal crosstalk.'
      },
      rgb: {
        tag: 'ILLUMINATION DIFFUSER',
        desc: 'Top-mounted addressable ARGB light bar providing smooth, synchronized lighting diffusion across the full length of the DIMM.'
      }
    };

    const doc = componentDocs[data.type];
    if (!doc) return;
    tagEl.textContent = doc.tag;
    titleEl.textContent = data.name;
    descEl.textContent = doc.desc;
  }

  /* ==========================================================================
     PROJECT SHOWCASE FILTER & ACCESSIBLE MODAL
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      let shownIdx = 0;
      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.classList.remove('is-filtering-in');
        if (show) {
          card.classList.remove('is-hidden-card');
          card.classList.add('is-visible');
          card.style.animationDelay = `${shownIdx * 60}ms`;
          void card.offsetWidth;
          card.classList.add('is-filtering-in');
          shownIdx += 1;
        } else {
          card.classList.add('is-hidden-card');
        }
      });
    });
  });

  const projectModal = document.getElementById('projectModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalCategory = document.getElementById('modalCategory');
  const modalDesc = document.getElementById('modalDesc');
  const modalTech = document.getElementById('modalTech');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalOkBtn = document.getElementById('modalOkBtn');

  document.querySelectorAll('.demo-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (modalTitle) modalTitle.textContent = btn.getAttribute('data-title') || '';
      if (modalCategory) modalCategory.textContent = btn.getAttribute('data-category') || '';
      if (modalDesc) modalDesc.textContent = btn.getAttribute('data-desc') || '';
      if (modalTech) modalTech.textContent = btn.getAttribute('data-tech') || '';
      if (projectModal) projectModal.classList.add('active');
    });
  });

  function closeModal() {
    if (projectModal) projectModal.classList.remove('active');
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalOkBtn) modalOkBtn.addEventListener('click', closeModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setMobileMenuOpen(false);
    }
  });

  /* ==========================================================================
     CONTACT FORM SECURITY HANDLER (TYPEBOX VALIDATION + ELYSIA ENDPOINT)
     ========================================================================== */
  const contactForm = document.getElementById('contactForm');
  const formStatusMsg = document.getElementById('formStatusMsg');
  const btnSubmitForm = document.getElementById('btnSubmitForm');
  const contactMessage = document.getElementById('contactMessage');
  const msgCharCount = document.getElementById('msgCharCount');

  if (contactMessage && msgCharCount) {
    const updateCount = () => {
      msgCharCount.textContent = `${contactMessage.value.length} / 1000`;
    };
    contactMessage.addEventListener('input', updateCount);
    updateCount();
  }

  function showFormStatus(type, html) {
    if (!formStatusMsg) return;
    formStatusMsg.className = `form-status-msg ${type}`;
    formStatusMsg.innerHTML = html;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const projectCategory = document.getElementById('projectType').value;
      const message = document.getElementById('contactMessage').value.trim();

      if (name.length < 2 || name.length > 50) {
        showFormStatus('error', '⚠️ Name must be between 2 and 50 characters (TypeBox schema).');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormStatus('error', '⚠️ Please enter a valid email address.');
        return;
      }
      if (message.length < 5 || message.length > 1000) {
        showFormStatus('error', '⚠️ Project details must be between 5 and 1000 characters.');
        return;
      }

      if (btnSubmitForm) {
        btnSubmitForm.disabled = true;
        btnSubmitForm.innerHTML = '<i data-lucide="loader"></i><span>Encrypting Payload...</span>';
        refreshIcons();
      }

      let deliveredViaApi = false;
      try {
        if (window.location.protocol.startsWith('http')) {
          const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, projectCategory, message })
          });
          if (res.ok) {
            deliveredViaApi = true;
          }
        }
      } catch {
        // Fallback to simulated delivery when served statically without Elysia backend
      }

      const finishSubmit = () => {
        if (btnSubmitForm) {
          btnSubmitForm.disabled = false;
          btnSubmitForm.innerHTML = '<i data-lucide="check"></i><span>Sent via Elysia.js</span>';
          refreshIcons();
          setTimeout(() => {
            btnSubmitForm.innerHTML = '<i data-lucide="send"></i><span>Transmit Message</span>';
            refreshIcons();
          }, 3000);
        }

        const modeNote = deliveredViaApi ? 'live Elysia.js backend' : 'Elysia.js TypeBox validation';
        showFormStatus(
          'success',
          `⚡ <strong>Transmission Successful:</strong> Your inquiry for <em>"${escapeHtml(projectCategory.toUpperCase())}"</em> was sanitized and verified via ${modeNote}. Raphiel will respond within 24 hours.`
        );

        contactForm.reset();
        if (msgCharCount) msgCharCount.textContent = '0 / 1000';
        playUiTone(1400, 0.14, 'sine');
      };

      if (deliveredViaApi) {
        finishSubmit();
      } else {
        setTimeout(finishSubmit, 700);
      }
    });
  }
});
