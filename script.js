(() => {
  'use strict';

  /**
   * Configuración personalizable de la dedicatoria y la animación.
   */
  const CONFIG = {
    topLabel: 'PARA YESSENIA :)',
    signature: 'Con mucho cariño ANGEL ❤️',
    audioTitle: 'Room - Jihyo',
    phrases: [
      'Nunca olvides lo hermosas que eres'
    ],
    typeSpeedMs: 48,
    eraseSpeedMs: 22,
    holdPhraseMs: 3600,
    pauseBetweenMs: 450
  };

  // =========================================================================
  // 1. Inicialización de textos en el DOM
  // =========================================================================
  const topLabelEl = document.getElementById('topLabel');
  const phraseEl = document.getElementById('phraseText');
  const signatureEl = document.getElementById('signatureText');
  const audioBtn = document.getElementById('audioToggle');
  const bgMusic = document.getElementById('bgMusic');
  const canvas = document.getElementById('sceneCanvas');
  const ctx = canvas.getContext('2d');

  topLabelEl.textContent = CONFIG.topLabel;
  signatureEl.textContent = CONFIG.signature;

  // =========================================================================
  // 2. Generador determinista y utilidades para arte ASCII
  // =========================================================================
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rand = mulberry32(20261127);

  function pick(arr) {
    return arr[Math.floor(rand() * arr.length)];
  }

  // Grupos de caracteres para un parpadeo sutil manteniendo la densidad visual
  const SHIMMER_GROUPS = {
    dense: ['@', '#', '%', '&', 'W', 'M'],
    medium: ['*', '+', 'o', '=', 'x', '~'],
    light: ['.', ':', '-', "'", '`', ','],
    stem: ['|', '/', '\\', ';', ':']
  };

  function getShimmerPool(ch) {
    for (const pool of Object.values(SHIMMER_GROUPS)) {
      if (pool.includes(ch)) return pool;
    }
    return null;
  }

  // =========================================================================
  // 3. Construcción del Ramo de Flores 3D en arte ASCII (rotación 360°)
  // =========================================================================
  const GRID_COLS = 104;
  const GRID_ROWS = 52;
  const CHAR_ASPECT = 0.56; // Relación ancho/alto típica de una fuente monospace

  /** @type {Array<{x: number, y: number, z: number, ch: string, color: string, alpha: number, pool: string[]|null, sway: number, phase: number, glow: boolean}>} */
  const bouquetPoints = [];

  function addPoint(x, y, z, ch, color, alpha = 1, glow = false) {
    if (y < 0 || y >= GRID_ROWS) return;
    bouquetPoints.push({
      x,
      y,
      z,
      ch,
      color,
      alpha,
      pool: getShimmerPool(ch),
      sway: Math.max(0, (42 - y) / 42),
      phase: rand() * Math.PI * 2,
      glow
    });
  }

  function normalize3(x, y, z) {
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  }

  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  /**
   * Construye tallos 3D, lazo circular y envoltura cónica de 360°.
   */
  function buildStemAndWrap3D() {
    // Tallos inferiores cilíndricos (y = 41 a 50)
    for (let y = 41; y <= 50; y += 0.75) {
      const rOuter = y <= 43 ? 1.45 : 1.15;
      const steps = 14;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = rOuter * (0.55 + 0.45 * (i % 2));
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const ch = i % 3 === 0 ? '|' : pick(['|', '#', '&', ':']);
        const color = i % 2 === 0 ? '#4caf50' : '#2e7d32';
        addPoint(x, y, z, ch, color, 0.92);
      }
    }

    // Lazo / cinta envolvente 360° (y = 38.5 a 41)
    for (let y = 38.5; y <= 41; y += 0.7) {
      const ringR = Math.abs(y - 39.75) < 0.6 ? 2.25 : 1.85;
      const steps = 22;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const ch = Math.abs(y - 39.75) < 0.6 ? pick(['=', '~', '#', '*']) : pick(['-', '~', '+']);
        addPoint(
          Math.cos(a) * ringR,
          y,
          Math.sin(a) * ringR,
          ch,
          Math.abs(y - 39.75) < 0.6 ? '#ff6b8b' : '#d84a6b',
          0.96,
          Math.abs(y - 39.75) < 0.6
        );
      }
    }
    // Puntas colgantes del lazo en ambos lados
    for (const side of [-1, 1]) {
      for (const zOff of [-1.2, 1.2]) {
        addPoint(side * 2.0, 41.6, zOff, side < 0 ? '/' : '\\', '#e05a7a', 0.9);
        addPoint(side * 2.5, 42.5, zOff * 1.1, side < 0 ? '/' : '\\', '#c44569', 0.82);
      }
    }

    // Cono 3D de follaje y envoltura (y = 22 a 38.5)
    for (let y = 22; y <= 38.5; y += 0.75) {
      const t = (38.5 - y) / 16.5;
      const radius = 1.9 + Math.pow(t, 0.88) * 14.2;
      const circSteps = Math.max(18, Math.round(radius * 4.2));

      // Anillo exterior del cono
      for (let i = 0; i < circSteps; i++) {
        const a = (i / circSteps) * Math.PI * 2;
        const x = Math.cos(a) * radius;
        const z = Math.sin(a) * radius;
        const isWrap = i % 3 === 0 || rand() < 0.45;
        if (isWrap) {
          const edgeCh = pick(['/', '\\', '~', ':', '#']);
          const edgeColor = rand() > 0.35 ? '#6b8e78' : '#a8c6b3';
          addPoint(x, y, z, edgeCh, edgeColor, 0.8);
        }
      }

      // Follaje verde interior del cono
      const innerCount = Math.round(radius * 2.2);
      for (let j = 0; j < innerCount; j++) {
        const a = rand() * Math.PI * 2;
        const rr = radius * (0.25 + rand() * 0.68);
        const shade = rand();
        const color =
          shade < 0.35
            ? '#1b5e20'
            : shade < 0.7
            ? '#2e7d32'
            : shade < 0.9
            ? '#43a047'
            : '#81c784';
        addPoint(
          Math.cos(a) * rr,
          y,
          Math.sin(a) * rr,
          pick(['/', '\\', '*', '#', '+', '~']),
          color,
          0.88
        );
      }
    }
  }

  /**
   * Añade un volumen esférico de hojas verdes en 3D.
   */
  function addFoliageSphere3D(cx, cy, cz, rx, ry, rz, count) {
    const colors = ['#1b5e20', '#2e7d32', '#388e3c', '#66bb6a'];
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const rr = Math.pow(rand(), 0.45);
      const x = cx + s * Math.cos(theta) * rx * rr;
      const y = cy + u * ry * rr;
      const z = cz + s * Math.sin(theta) * rz * rr;
      const ch = rr < 0.6 ? pick(['#', '&', '%', '*']) : pick(['/', '\\', '~', '+', '*']);
      addPoint(x, y, z, ch, pick(colors), 0.9);
    }
  }

  /**
   * Dibuja ramitas y brotes 3D alrededor de la copa.
   */
  function addSprig3D(x0, y0, z0, dirX, dirY, dirZ, length, stemColor, tipColor) {
    const [dx, dy, dz] = normalize3(dirX, dirY, dirZ);
    for (let i = 1; i <= length; i += 0.65) {
      const x = x0 + dx * i;
      const y = y0 + dy * i;
      const z = z0 + dz * i;
      const isTip = i >= length - 0.9;
      const ch = isTip ? pick(['*', '+', 'o', '.']) : pick(['|', '/', '\\']);
      addPoint(x, y, z, ch, isTip ? tipColor : stemColor, isTip ? 0.98 : 0.84, isTip);
    }
  }

  /**
   * Dibuja una flor 3D orientada hacia afuera del centro del ramo.
   */
  function addFlower3D(cx, cy, cz, radius, style, palette) {
    const normal = normalize3(cx, cy - 22, cz);
    const upRef = Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const uAxis = normalize3(...cross3(upRef, normal));
    const vAxis = cross3(normal, uAxis);

    const petalCount = style === 'daisy' ? 10 : style === 'rose' ? 5 : 6;
    const rotOffset = rand() * Math.PI * 2;
    const step = 0.5;

    for (let py = -radius - 0.5; py <= radius + 0.5; py += step) {
      for (let px = -radius - 0.5; px <= radius + 0.5; px += step) {
        const dist = Math.hypot(px, py);
        const angle = Math.atan2(py, px) + rotOffset;

        let maxR = radius;
        if (style === 'daisy') {
          maxR = radius * (0.72 + 0.32 * Math.abs(Math.cos((angle * petalCount) / 2)));
        } else if (style === 'blossom') {
          maxR = radius * (0.8 + 0.22 * Math.cos(angle * petalCount));
        } else if (style === 'rose') {
          maxR = radius * (0.88 + 0.14 * Math.sin(angle * 3 + dist * 1.4));
        }

        if (dist > maxR) continue;

        const normD = dist / maxR;
        const centerLimit = style === 'daisy' ? 0.34 : 0.24;
        const cupDepth = Math.pow(normD, 1.8) * 1.15 - (normD < centerLimit ? 0.25 : 0);

        const wx = cx + px * uAxis[0] + py * vAxis[0] + cupDepth * normal[0];
        const wy = cy + px * uAxis[1] + py * vAxis[1] + cupDepth * normal[1];
        const wz = cz + px * uAxis[2] + py * vAxis[2] + cupDepth * normal[2];

        if (normD < centerLimit) {
          const ch = normD < centerLimit * 0.5 ? pick(['@', '#', 'O']) : pick(['*', '+', ':']);
          addPoint(wx, wy, wz, ch, pick(palette.center), 1, true);
          continue;
        }

        if (style === 'rose') {
          const swirl = Math.sin(dist * 2.3 + angle * 2.0);
          const ch =
            swirl > 0.3
              ? pick(['@', '#', '%'])
              : swirl > -0.2
              ? pick(['&', '*', 'o'])
              : pick(['+', '~', ':', '.']);
          const col =
            normD < 0.55 ? palette.inner : normD < 0.82 ? palette.mid : palette.outer;
          addPoint(wx, wy, wz, ch, col, 0.96, normD > 0.82 && rand() < 0.22);
        } else if (style === 'daisy') {
          const ch =
            normD < 0.6
              ? pick(['*', '#', '+'])
              : normD < 0.85
              ? pick(['=', '-', '/', '\\', '*'])
              : pick(['.', ':', "'", '+']);
          const col = normD < 0.65 ? palette.inner : normD < 0.88 ? palette.mid : palette.outer;
          addPoint(wx, wy, wz, ch, col, 0.97, normD > 0.84 && rand() < 0.18);
        } else {
          const ch =
            normD < 0.55
              ? pick(['#', '&', '*'])
              : normD < 0.82
              ? pick(['o', '+', '=', '%'])
              : pick([':', '.', '~', '*']);
          const col = normD < 0.52 ? palette.inner : normD < 0.8 ? palette.mid : palette.outer;
          addPoint(wx, wy, wz, ch, col, 0.95);
        }
      }
    }
  }

  function buildBouquet3D() {
    buildStemAndWrap3D();
    addFoliageSphere3D(0, 19.5, 0, 12.2, 8.2, 12.2, 420);

    const PALETTES = {
      crimsonRose: {
        inner: '#b71c1c',
        mid: '#e53935',
        outer: '#ff6f91',
        center: ['#ffebee', '#ffd54f']
      },
      pinkPeony: {
        inner: '#d81b60',
        mid: '#f06292',
        outer: '#f8bbd0',
        center: ['#fff176', '#ffe082']
      },
      sunflower: {
        inner: '#ffa000',
        mid: '#ffca28',
        outer: '#fff176',
        center: ['#5d2906', '#8d4004', '#d84315']
      },
      whiteBlossom: {
        inner: '#cfd8dc',
        mid: '#eceff1',
        outer: '#ffffff',
        center: ['#ffd54f', '#ffb300']
      },
      lavenderBloom: {
        inner: '#6a1b9a',
        mid: '#ab47bc',
        outer: '#e1bee7',
        center: ['#fff59d', '#ffffff']
      },
      skyBlue: {
        inner: '#1e88e5',
        mid: '#64b5f6',
        outer: '#bbdefb',
        center: ['#fff9c4', '#ffd54f']
      },
      coralOrange: {
        inner: '#e65100',
        mid: '#ff7043',
        outer: '#ffab91',
        center: ['#fff59d', '#ffe082']
      }
    };

    // Brotes y ramitas en todo el contorno superior (360°)
    const tipColors = ['#ff6b9d', '#ff4d6d', '#ffe082', '#f5f5f5', '#90caf9', '#ce93d8'];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rBase = 9.5;
      addSprig3D(
        Math.cos(a) * rBase,
        12.5 + (i % 3) * 1.4,
        Math.sin(a) * rBase,
        Math.cos(a) * 0.65,
        -1.0,
        Math.sin(a) * 0.65,
        5.0,
        '#43a047',
        tipColors[i % tipColors.length]
      );
    }

    // Flores distribuidas en 360° alrededor del ramo (frente, lados, atrás y cima)
    // Frente (+Z)
    addFlower3D(0.0, 19.5, 11.8, 5.4, 'daisy', PALETTES.sunflower);
    addFlower3D(-5.0, 13.0, 9.6, 4.4, 'rose', PALETTES.crimsonRose);
    addFlower3D(5.0, 13.2, 9.4, 4.3, 'rose', PALETTES.crimsonRose);
    addFlower3D(-8.8, 21.0, 7.8, 4.4, 'rose', PALETTES.pinkPeony);
    addFlower3D(8.5, 20.8, 8.2, 4.3, 'blossom', PALETTES.whiteBlossom);
    addFlower3D(0.5, 27.5, 9.8, 4.0, 'rose', PALETTES.crimsonRose);

    // Laterales (±X)
    addFlower3D(-12.2, 19.0, 1.2, 4.2, 'blossom', PALETTES.coralOrange);
    addFlower3D(-10.5, 13.5, -3.5, 3.8, 'rose', PALETTES.pinkPeony);
    addFlower3D(-11.0, 26.2, -1.8, 3.7, 'blossom', PALETTES.whiteBlossom);
    addFlower3D(11.8, 14.5, 2.2, 4.1, 'blossom', PALETTES.skyBlue);
    addFlower3D(12.2, 21.5, -2.5, 4.2, 'blossom', PALETTES.lavenderBloom);
    addFlower3D(10.2, 26.8, 2.8, 3.8, 'rose', PALETTES.pinkPeony);

    // Parte trasera (-Z) visible al girar 180°
    addFlower3D(0.0, 18.8, -11.6, 5.1, 'rose', PALETTES.crimsonRose);
    addFlower3D(-6.4, 21.8, -9.4, 4.7, 'daisy', PALETTES.sunflower);
    addFlower3D(6.6, 16.5, -9.6, 4.4, 'blossom', PALETTES.whiteBlossom);
    addFlower3D(-4.8, 12.6, -8.8, 4.0, 'blossom', PALETTES.lavenderBloom);
    addFlower3D(5.4, 26.2, -8.8, 4.1, 'rose', PALETTES.pinkPeony);
    addFlower3D(-0.4, 28.0, -9.2, 3.9, 'blossom', PALETTES.coralOrange);

    // Corona superior (+Y)
    addFlower3D(0.0, 9.6, 2.8, 3.5, 'blossom', PALETTES.whiteBlossom);
    addFlower3D(-4.4, 9.8, -2.4, 3.4, 'rose', PALETTES.pinkPeony);
    addFlower3D(4.4, 10.2, -2.4, 3.4, 'blossom', PALETTES.skyBlue);
  }

  buildBouquet3D();

  // Z-buffer reutilizable en cada frame para proyectar caracteres ASCII sin superposiciones
  const zBuffer = new Float32Array(GRID_COLS * GRID_ROWS);
  const frameCells = new Array(GRID_COLS * GRID_ROWS);

  // =========================================================================
  // 4. Fondo estelar y partículas rojas/blancas flotantes
  // =========================================================================
  const stars = Array.from({ length: 165 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.5 + Math.random() * 1.35,
    speedX: (Math.random() - 0.5) * 0.008,
    speedY: 0.004 + Math.random() * 0.012,
    alpha: 0.25 + Math.random() * 0.7,
    twinkleSpeed: 0.8 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() < 0.82 ? 'white' : 'cool'
  }));

  const embers = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 1.2 + Math.random() * 2.0,
    speedX: (Math.random() - 0.5) * 0.016,
    speedY: -(0.006 + Math.random() * 0.015),
    alpha: 0.45 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() < 0.72 ? '#ff2e58' : '#ff7aa2'
  }));

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  let lastTime = performance.now();

  function renderFrame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now / 1000;

    // Fondo negro profundo
    ctx.fillStyle = '#040407';
    ctx.fillRect(0, 0, width, height);

    // Estrellas blancas/azuladas
    for (const s of stars) {
      s.x = (s.x + s.speedX * dt + 1) % 1;
      s.y = (s.y + s.speedY * dt + 1) % 1;
      const pulse = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.phase);
      ctx.globalAlpha = s.alpha * pulse;
      ctx.fillStyle = s.hue === 'white' ? '#f4f6fc' : '#9bb8ff';
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Puntos brillantes rojos/rosados flotantes
    for (const e of embers) {
      e.x = (e.x + e.speedX * dt + 1) % 1;
      e.y = (e.y + e.speedY * dt + 1) % 1;
      const pulse = 0.6 + 0.4 * Math.sin(t * 1.8 + e.phase);
      const px = e.x * width;
      const py = e.y * height;

      ctx.save();
      ctx.globalAlpha = e.alpha * pulse;
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(px, py, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cálculo de escala responsiva del ramo ASCII
    const availW = width * 0.82;
    const availH = height * 0.72;
    const fontByH = availH / (GRID_ROWS * 1.05);
    const fontByW = availW / (GRID_COLS * CHAR_ASPECT);
    const fontSize = Math.max(7, Math.min(fontByH, fontByW, 18));

    const cellW = fontSize * CHAR_ASPECT;
    const cellH = fontSize * 1.04;
    const totalW = GRID_COLS * cellW;
    const totalH = GRID_ROWS * cellH;
    const originX = (width - totalW) / 2;
    const originY = (height - totalH) / 2 - height * 0.015;

    ctx.font = `${fontSize}px 'Cascadia Code', 'JetBrains Mono', 'Fira Code', Consolas, monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    // Rotación continua 360° sobre el eje vertical (Y)
    const rotAngle = t * 0.48;
    const cosA = Math.cos(rotAngle);
    const sinA = Math.sin(rotAngle);
    const halfCols = GRID_COLS / 2;

    zBuffer.fill(-1e9);
    frameCells.fill(null);

    for (let i = 0; i < bouquetPoints.length; i++) {
      const p = bouquetPoints[i];
      const rx = p.x * cosA + p.z * sinA;
      const rz = -p.x * sinA + p.z * cosA;
      const persp = 1 + rz * 0.006;

      const col = Math.round(halfCols + (rx * persp) / CHAR_ASPECT);
      const row = Math.round(p.y + (p.y - 26) * rz * 0.002);

      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) continue;
      const idx = row * GRID_COLS + col;
      if (rz > zBuffer[idx]) {
        zBuffer[idx] = rz;
        frameCells[idx] = p;
      }
    }

    for (let r = 0; r < GRID_ROWS; r++) {
      const rowOffset = r * GRID_COLS;
      for (let c = 0; c < GRID_COLS; c++) {
        const idx = rowOffset + c;
        const cell = frameCells[idx];
        if (!cell) continue;

        const rz = zBuffer[idx];
        const depthFade = Math.max(0.38, Math.min(1, 0.72 + rz * 0.025));

        const swayOffset = Math.sin(t * 1.15 + r * 0.12 + c * 0.05) * cell.sway * (cellW * 0.3);
        const x = originX + c * cellW + swayOffset;
        const y = originY + r * cellH;

        let ch = cell.ch;
        if (cell.pool) {
          const tick = Math.floor(t * 2.2 + c * 0.37 + r * 0.53);
          const hash = ((tick * 1103515245 + c * 12345 + r * 54321) >>> 16) & 255;
          if (hash < 24) {
            ch = cell.pool[hash % cell.pool.length];
          }
        }

        const shimmerAlpha = 0.85 + 0.15 * Math.sin(t * 2.4 + cell.phase);
        ctx.globalAlpha = cell.alpha * shimmerAlpha * depthFade;
        ctx.fillStyle = cell.color;

        if (cell.glow && rz > 2) {
          ctx.shadowColor = cell.color;
          ctx.shadowBlur = 4;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fillText(ch, x, y);
      }
    }

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);

  // =========================================================================
  // 5. Animación de frases tipo máquina de escribir con brillo rosado
  // =========================================================================
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function runPhraseLoop() {
    let index = 0;
    while (true) {
      const text = CONFIG.phrases[index];
      phraseEl.innerHTML = '';

      const spans = [];
      for (const char of text) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = char;
        phraseEl.appendChild(span);
        spans.push(span);
      }

      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      phraseEl.appendChild(cursor);

      // Escribir letra por letra con un destello rosado pasajero
      for (let i = 0; i < spans.length; i++) {
        const span = spans[i];
        span.classList.add('visible', 'glow');
        setTimeout(() => {
          span.classList.remove('glow');
        }, 420);
        await wait(CONFIG.typeSpeedMs);
      }

      await wait(CONFIG.holdPhraseMs);

      // Borrar suavemente desde el final
      for (let i = spans.length - 1; i >= 0; i--) {
        spans[i].classList.remove('visible');
        await wait(CONFIG.eraseSpeedMs);
      }

      await wait(CONFIG.pauseBetweenMs);
      index = (index + 1) % CONFIG.phrases.length;
    }
  }

  runPhraseLoop();

  // =========================================================================
  // 6. Música de fondo: "Room - Jihyo" (MP3 local + piano Fmaj7–Cmaj7)
  // =========================================================================
  class RoomPianoFallback {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.dryBus = null;
      this.timer = null;
      this.isPlaying = false;
      this.step = 0;

      // Acordes base de "Room" (Jihyo): Fmaj7 <-> Cmaj7 en Do mayor (~104 BPM)
      this.sequence = [
        // Compás 1: Fmaj7
        { notes: [41, 60, 64, 67, 69], dur: 1.7, vel: 0.16 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [69, 72], dur: 0.9, vel: 0.14 },
        { notes: [67], dur: 0.8, vel: 0.12 },
        { notes: [64, 69], dur: 1.2, vel: 0.15 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [60, 64], dur: 0.9, vel: 0.12 },
        { notes: [67], dur: 0.8, vel: 0.13 },
        // Compás 2: Cmaj7
        { notes: [36, 55, 59, 60, 64], dur: 1.7, vel: 0.16 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [67, 71], dur: 0.9, vel: 0.14 },
        { notes: [64], dur: 0.8, vel: 0.12 },
        { notes: [60, 67], dur: 1.2, vel: 0.15 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [59, 64], dur: 0.9, vel: 0.12 },
        { notes: [62], dur: 0.8, vel: 0.12 }
      ];
      // Corcheas a ~104 BPM (60000 / 104 / 2 ≈ 288 ms)
      this.stepMs = 288;
    }

    initContext() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.52;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.29;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.26;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1350;

      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(this.master);

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.85;
      this.dryBus.connect(this.master);
      this.dryBus.connect(delay);

      this.master.connect(this.ctx.destination);
    }

    midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    playNote(midi, duration, velocity) {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const freq = this.midiToFreq(midi);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2100, freq * 4.5), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.3), now + duration);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(velocity, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    async start() {
      this.initContext();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.tick();
      this.timer = setInterval(() => this.tick(), this.stepMs);
    }

    tick() {
      if (!this.isPlaying) return;
      const event = this.sequence[this.step % this.sequence.length];
      for (const midi of event.notes) {
        this.playNote(midi, event.dur, event.vel);
      }
      this.step++;
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }
  }

  const roomPiano = new RoomPianoFallback();
  const trackLabel = CONFIG.audioTitle;
  let activeMode = 'none'; // 'mp3' | 'piano' | 'none'

  bgMusic.volume = 0.72;

  function updateAudioButton() {
    if (activeMode === 'mp3' && !bgMusic.paused) {
      audioBtn.textContent = `♪ ${trackLabel}`;
      audioBtn.classList.add('is-playing');
    } else if (activeMode === 'piano' && roomPiano.isPlaying) {
      audioBtn.textContent = `♪ ${trackLabel} (piano)`;
      audioBtn.classList.add('is-playing');
    } else {
      audioBtn.textContent = `♪ ${trackLabel}`;
      audioBtn.classList.remove('is-playing');
    }
  }

  async function startMusic() {
    roomPiano.stop();
    try {
      await bgMusic.play();
      activeMode = 'mp3';
    } catch {
      // Si room.mp3 no está en la carpeta o no se pudo cargar, usa el piano Fmaj7–Cmaj7
      await roomPiano.start();
      activeMode = 'piano';
    }
    updateAudioButton();
  }

  function stopMusic() {
    bgMusic.pause();
    roomPiano.stop();
    activeMode = 'none';
    updateAudioButton();
  }

  function isAudioPlaying() {
    return (activeMode === 'mp3' && !bgMusic.paused) || (activeMode === 'piano' && roomPiano.isPlaying);
  }

  let autoStarted = false;

  audioBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    autoStarted = true;
    if (isAudioPlaying()) {
      stopMusic();
    } else {
      await startMusic();
    }
  });

  async function handleFirstInteraction(e) {
    if (autoStarted) return;
    if (e.target instanceof Node && audioBtn.contains(e.target)) {
      return;
    }
    autoStarted = true;
    await startMusic();
  }

  window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
  window.addEventListener('keydown', handleFirstInteraction, { once: true });
  updateAudioButton();
})();
