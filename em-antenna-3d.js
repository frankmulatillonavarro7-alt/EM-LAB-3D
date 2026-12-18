/**
 * EM LAB 3D – Módulo de visualización 3D de antenas y patrones de radiación
 * ---------------------------------------------------------------------------
 * AVISO: modelos analíticos IDEALIZADOS de campo lejano. No es una simulación
 * electromagnética completa (no resuelve Maxwell ni método de momentos).
 *
 * Convención: el eje de la antena es el eje Y de Three.js (arriba).
 * θ = ángulo medido desde el eje de la antena; φ = azimut.
 * Unidades de la escena: λ = 4 unidades  (dipolo λ/2 = 2, monopolo λ/4 = 1).
 *
 * Script clásico: expone window.EM3D. Three.js se inyecta desde index.html.
 */
(() => {
'use strict';
// Three.js lo entrega index.html mediante usarThree().
let THREE, OrbitControls;

const DEG = Math.PI / 180;
const DB_FLOOR = -30; // piso de la escala en dB

/* =========================================================================
 * ETAPA 1 – NÚCLEO MATEMÁTICO (sin Three.js)
 * ========================================================================= */

/**
 * Patrón de campo normalizado del dipolo de media onda (corriente sinusoidal).
 * F(θ) = cos((π/2)·cosθ) / sinθ
 * @param {number} theta Ángulo desde el eje de la antena, en radianes [0, π].
 * @returns {number} Magnitud de campo normalizada (máx = 1 en θ = 90°).
 */
function patternHalfWaveDipole(theta) {
  const s = Math.sin(theta);
  if (Math.abs(s) < 1e-9) return 0;
  return Math.abs(Math.cos((Math.PI / 2) * Math.cos(theta)) / s);
}

/**
 * Patrón de campo normalizado del monopolo λ/4 sobre plano de tierra perfecto
 * (teoría de imágenes): igual al dipolo λ/2 en el semiespacio superior, y cero
 * por debajo del plano de tierra.
 * @param {number} theta Ángulo desde el eje (rad), [0, π].
 * @returns {number} Magnitud de campo normalizada.
 */
function patternQuarterWaveMonopole(theta) {
  if (theta > Math.PI / 2 + 1e-12) return 0;
  return patternHalfWaveDipole(theta);
}

/** Registro de antenas disponibles. */
const ANTENNAS = {
  dipole: {
    label: 'Dipolo de media onda (λ/2)',
    fn: patternHalfWaveDipole,
  },
  monopole: {
    label: 'Monopolo de cuarto de onda (λ/4) sobre plano de tierra',
    fn: patternQuarterWaveMonopole,
  },
};

/** Dipolo delgado de longitud arbitraria (corriente sinusoidal). a = kL/2; el monopolo de altura h usa L = 2h. */
function crearPatron(type, largo) {
  const a = Math.PI * largo * (type === 'dipole' ? 1 : 2);
  const bruto = (t) => Math.sin(t) < 1e-9 ? 0 : Math.abs((Math.cos(a * Math.cos(t)) - Math.cos(a)) / Math.sin(t));
  let max = 0;
  for (let i = 1; i < 3600; i++) max = Math.max(max, bruto(Math.PI * i / 3600));
  const fn = (t) => type === 'monopole' && t > Math.PI / 2 + 1e-12 ? 0 : bruto(t) / max;
  fn.pico = max;
  return fn;
}
/** @param {number} largo Longitud física / λ. */
function setLargo(largo) { for (const k in ANTENNAS) ANTENNAS[k].fn = crearPatron(k, largo); }

/** @returns {string[]} Tipos de antena soportados. */
function getAntennaTypes() {
  return Object.keys(ANTENNAS);
}

/**
 * Convierte campo normalizado a dB (20·log10), limitado al piso de −30 dB.
 * @param {number} f Campo normalizado [0, 1].
 * @returns {number} dB en [−30, 0].
 */
function fieldToDB(f) {
  if (f <= 1e-6) return DB_FLOOR;
  return Math.max(DB_FLOOR, 20 * Math.log10(f));
}

/**
 * Directividad numérica: D = 2 / ∫₀^π F²(θ)·sinθ dθ  (simetría en φ).
 * @param {(theta:number)=>number} fn Patrón de campo normalizado.
 * @returns {number} Directividad (adimensional).
 */
function computeDirectivity(fn) {
  const N = 4000;
  const h = Math.PI / N;
  let sum = 0;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) * h; // regla del punto medio
    sum += fn(t) ** 2 * Math.sin(t) * h;
  }
  return 2 / sum;
}

/**
 * Ancho de haz a −3 dB (HPBW) en el plano E, en grados.
 * @param {(theta:number)=>number} fn Patrón de campo normalizado.
 * @returns {number} HPBW en grados.
 */
function computeHPBW(fn) {
  const step = 0.05 * DEG;
  let pico = 0;
  for (let t = 0; t <= Math.PI; t += step) if (fn(t) > fn(pico) + 1e-9) pico = t;
  let lo = pico, hi = pico;
  while (lo - step >= 0 && fn(lo - step) ** 2 >= 0.5) lo -= step;
  while (hi + step <= Math.PI && fn(hi + step) ** 2 >= 0.5) hi += step;
  return (hi - lo) / DEG;
}

/**
 * Parámetros calculados numéricamente de una antena.
 * @param {'dipole'|'monopole'} type
 * @returns {{label:string, directivity:number, directivity_dBi:number, hpbw_deg:number}}
 */
function getAntennaInfo(type, fn) {
  const m = fn ? (ANTENNAS[type] ? { ...ANTENNAS[type], fn } : null) : ANTENNAS[type];
  if (!m) throw new Error(`Tipo de antena desconocido: ${type}`);
  const D = computeDirectivity(m.fn);
  return {
    label: m.label,
    directivity: D,
    // Referida a la corriente máxima: Rr = 60·∫(patrón sin normalizar)² sinθ dθ
    rr: m.fn.pico ? 120 * m.fn.pico ** 2 / D : (type === 'dipole' ? 73.13 : 36.56),
    directivity_dBi: 10 * Math.log10(D),
    hpbw_deg: computeHPBW(m.fn),
  };
}

/**
 * Datos del patrón para gráficas externas.
 * @param {'dipole'|'monopole'} type
 * @param {number} [n=361] Número de muestras (θ de 0 a 180°).
 * @returns {{theta_deg:number, field:number, dB:number}[]}
 */
function getPolarData(type, n = 361) {
  const m = ANTENNAS[type];
  if (!m) throw new Error(`Tipo de antena desconocido: ${type}`);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * i) / (n - 1);
    const f = m.fn(t);
    out.push({ theta_deg: t / DEG, field: f, dB: fieldToDB(f) });
  }
  return out;
}

/**
 * Autoprueba del núcleo matemático. Valores esperados:
 * dipolo D≈1.64 (2.15 dBi), monopolo D≈3.28 (5.15 dBi), HPBW≈78°.
 * @returns {object} Resultados para revisar en consola.
 */
function selfTest() {
  return {
    dipole_F_90deg: patternHalfWaveDipole(Math.PI / 2), // 1
    dipole_F_0deg: patternHalfWaveDipole(0),             // 0
    monopole_F_120deg: patternQuarterWaveMonopole(120 * DEG), // 0
    dipole: getAntennaInfo('dipole'),
    monopole: getAntennaInfo('monopole'),
  };
}

/* =========================================================================
 * ETAPA 2 – GEOMETRÍA DE LA ESTRUCTURA FÍSICA
 * ========================================================================= */

const MAT_METAL = () =>
  new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.8, roughness: 0.35 });
const MAT_FEED = () =>
  new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x4a3a00, metalness: 0.3, roughness: 0.4 });

/**
 * Construye la estructura del dipolo λ/2 (dos brazos de λ/4 con punto de
 * alimentación central). Longitud total = 2 unidades.
 * @returns {THREE.Group}
 */
function buildDipoleStructure() {
  const g = new THREE.Group();
  g.name = 'estructura-dipolo';
  const r = 0.05, gap = 0.05, half = 1.0;
  const armLen = half - gap;
  const geo = new THREE.CylinderGeometry(r, r, armLen, 24);
  const mat = MAT_METAL();
  const top = new THREE.Mesh(geo, mat);
  top.position.y = gap + armLen / 2;
  const bottom = new THREE.Mesh(geo, mat);
  bottom.position.y = -(gap + armLen / 2);
  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), MAT_FEED());
  g.add(top, bottom, feed);
  return g;
}

/**
 * Construye el monopolo λ/4 (1 unidad) sobre un plano de tierra circular
 * (representación finita de un plano conductor ideal infinito).
 * @returns {THREE.Group}
 */
function buildMonopoleStructure() {
  const g = new THREE.Group();
  g.name = 'estructura-monopolo';
  const r = 0.05, gap = 0.05, len = 1.0, groundR = 1.8;
  const armLen = len - gap;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, armLen, 24), MAT_METAL());
  arm.position.y = gap + armLen / 2;
  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), MAT_FEED());
  feed.position.y = gap / 2;

  const groundGeo = new THREE.CircleGeometry(groundR, 64);
  groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({
      color: 0x64748b, transparent: true, opacity: 0.4,
      side: THREE.DoubleSide, depthWrite: false,
    })
  );
  ground.position.y = -0.002;
  const grid = new THREE.PolarGridHelper(groundR, 12, 5, 64, 0x94a3b8, 0x94a3b8);
  grid.position.y = 0.001;

  g.add(arm, feed, ground, grid);
  return g;
}

/* =========================================================================
 * ETAPA 3 – SUPERFICIE DEL PATRÓN 3D
 * ========================================================================= */

/**
 * Valor radial normalizado [0,1] según el modo de escala.
 * @param {number} f Campo normalizado.
 * @param {'power'|'field'|'db'} mode
 */
function radialValue(f, mode) {
  if (mode === 'field') return f;
  if (mode === 'db') return (fieldToDB(f) - DB_FLOOR) / -DB_FLOOR;
  return f * f; // 'power' (por defecto)
}

/**
 * Construye la superficie 3D del patrón: r(θ,φ) = radius · valor(F(θ)).
 * x = r·sinθ·cosφ,  y = r·cosθ,  z = r·sinθ·sinφ  (eje de antena = Y).
 * Coloreado por intensidad de campo (azul = bajo, rojo = máximo).
 * @param {(theta:number)=>number} fn Patrón de campo normalizado.
 * @param {{mode?:'power'|'field'|'db', radius?:number, nTheta?:number, nPhi?:number}} [opts]
 * @returns {THREE.Group} Superficie translúcida + malla de alambre.
 */
function buildPatternSurface(fn, opts = {}) {
  const { mode = 'power', radius = 1.8, nTheta = 90, nPhi = 72, corte = false, abierto = true } = opts;
  // Barrido azimutal: superficie completa o sector abierto para inspeccionar el interior.
  const phi0 = corte ? Math.PI : abierto ? 96 * DEG : 0;
  const barrido = corte ? Math.PI : abierto ? 270 * DEG : 2 * Math.PI;
  const pos = [], col = [], idx = [];
  const c = new THREE.Color();

  for (let i = 0; i <= nTheta; i++) {
    const th = (Math.PI * i) / nTheta;
    const f = fn(th);
    const r = radius * radialValue(f, mode);
    c.setHSL((1 - Math.min(1, f)) * 0.66, 1, 0.5);
    for (let j = 0; j <= nPhi; j++) {
      const ph = phi0 + barrido * j / nPhi;
      pos.push(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < nTheta; i++) {
    for (let j = 0; j < nPhi; j++) {
      const a = i * (nPhi + 1) + j;
      const b = a + nPhi + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const surface = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true, side: THREE.DoubleSide,
      roughness: 0.6, metalness: 0,
    })
  );
  const wire = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.04, depthWrite: false })
  );
  const g = new THREE.Group();
  g.name = 'patron-radiacion';
  g.add(surface, wire);
  if (abierto && !corte) for (const ph of [phi0, phi0 + barrido]) {
    const p = [];
    for (let i = 0; i <= nTheta; i++) {
      const th = Math.PI * i / nTheta, r = radius * radialValue(fn(th), mode);
      p.push(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph));
    }
    const perfil = new THREE.BufferGeometry();
    perfil.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.add(new THREE.Line(perfil, new THREE.LineBasicMaterial({ color: 0xffffff })));
  }
  if (corte) {
    const p = [];
    for (let k = 0; k <= 720; k++) {
      const a = k * Math.PI / 360, th = a <= Math.PI ? a : 2 * Math.PI - a, r = radius * radialValue(fn(th), mode);
      p.push(r * Math.sin(a), r * Math.cos(a), 0);
    }
    const borde = new THREE.BufferGeometry();
    borde.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.add(new THREE.Line(borde, new THREE.LineBasicMaterial({ color: 0xffffff })));
  }
  return g;
}

/** Libera geometrías y materiales de un objeto 3D. */
function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    }
  });
}

/* =========================================================================
 * ETAPA 2/4 – ESCENA Y API PÚBLICA
 * ========================================================================= */

class EMAntenna3D {
  /**
   * @param {HTMLElement} container Div donde se montará el canvas 3D (con altura definida).
   * @param {{antenna?:'dipole'|'monopole', mode?:'power'|'field'|'db', patternRadius?:number}} [options]
   */
  constructor(container, options = {}) {
    if (!container) throw new Error('EMAntenna3D: se requiere un contenedor HTML.');
    this.container = container;
    this.opts = { antenna: 'dipole', mode: 'power', patternRadius: 1.8, ...options };
    this.type = this.opts.antenna;
    this.mode = this.opts.mode;
    this.resolution = 72;
    this.lengthRatio = 1;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1220);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(4.5, 3, 5.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 1.2;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 20;

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(5, 8, 4);
    this.scene.add(dir);

    const grid = new THREE.GridHelper(8, 16, 0x334155, 0x1e293b);
    grid.position.y = -1.3;
    this.scene.add(grid, new THREE.AxesHelper(2.4));

    this.structureGroup = new THREE.Group();
    this.patternGroup = new THREE.Group();
    this.scene.add(this.structureGroup, this.patternGroup);

    this._resize();
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(container);

    this._rebuildStructure();
    this._rebuildPattern();

    this._tick = () => {
      this._raf = requestAnimationFrame(this._tick);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    this._tick();
  }

  /** @private Ajusta renderer y cámara al tamaño del contenedor. */
  _resize() {
    const w = this.container.clientWidth || 600;
    const h = this.container.clientHeight || 400;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** @private */
  _clear(group) {
    while (group.children.length) {
      const c = group.children[0];
      group.remove(c);
      disposeObject(c);
    }
  }

  /** @private */
  _rebuildStructure() {
    this._clear(this.structureGroup);
    this.structureGroup.add(
      this.type === 'dipole' ? buildDipoleStructure() : buildMonopoleStructure()
    );
    this._applyLength();
  }

  /** @private */
  _rebuildPattern() {
    this._clear(this.patternGroup);
    this.patternGroup.add(
      buildPatternSurface(ANTENNAS[this.type].fn, {
        mode: this.mode,
        radius: this.opts.patternRadius,
        nPhi: this.resolution,
        corte: this.corte,
        abierto: this.abierto,
        nTheta: this.resolution * 3,
      })
    );
  }

  /** @private Escala los conductores según longitud física respecto a la referencia
   * de escena (0.50 m dipolo, 0.25 m monopolo). No depende de la frecuencia. */
  _applyLength() {
    const k = this.lengthRatio;
    this.structureGroup.children[0]?.children.forEach((m) => {
      if (m.geometry?.type !== 'CylinderGeometry') return;
      m.userData.y0 ??= m.position.y;
      m.scale.y = k;
      m.position.y = m.userData.y0 * k;
    });
  }

  /** @param {number} k Escala de longitud física respecto a la referencia de escena. */
  setLengthRatio(k) { this.lengthRatio = Math.max(0.1, Math.min(13, k)); this._applyLength(); }

  /** @param {number} n Divisiones azimutales del patrón. */
  setResolution(n) {
    if (n === this.resolution) return;
    this.resolution = n;
    this._rebuildPattern();
  }

  setAbierto(on) { this.abierto = !!on; this._rebuildPattern(); }

  /** Mide la geometría que realmente está en la escena. */
  diagnostico() {
    const mesh = this.patternGroup.children[0]?.children[0];
    if (!mesh?.geometry?.getAttribute('position')) return { max: 0, min: 0, lobulos: 0 };
    const p = mesh.geometry.getAttribute('position').array;
    const paso = this.resolution + 1, perfil = [];
    let max = 0, min = Infinity;
    for (let i = 0; i < p.length; i += 3) {
      const r = Math.hypot(p[i], p[i + 1], p[i + 2]) / this.opts.patternRadius;
      max = Math.max(max, r); min = Math.min(min, r);
      if ((i / 3) % paso === 0) perfil.push(r);
    }
    const lobulos = perfil.filter((r, i) => r > 0.02 && r >= (perfil[i - 1] ?? 0) && r > (perfil[i + 1] ?? 0)).length;
    return { max, min, lobulos };
  }

  /** Vista en corte, de frente al plano E. */
  setCorte(on) {
    this.corte = !!on;
    this._rebuildPattern();
    this.resetView();
    if (this.corte) { this.camera.position.set(0, 0, 7); this.controls.update(); }
  }

  /** Redibuja el patrón tras cambiar la longitud eléctrica. */
  refreshPattern() { this._rebuildPattern(); }

  /** @param {boolean} on Activa o pausa el giro automático. */
  setAutoRotate(on) { this.controls.autoRotate = !!on; }

  /**
   * Cambia el tipo de antena y actualiza estructura y patrón.
   * Emite el evento 'emlab3d:antennachange' en el contenedor.
   * @param {'dipole'|'monopole'} type
   */
  setAntenna(type) {
    if (!ANTENNAS[type]) throw new Error(`Tipo de antena desconocido: ${type}`);
    this.type = type;
    this._rebuildStructure();
    this._rebuildPattern();
    this.container.dispatchEvent(new CustomEvent('emlab3d:antennachange', { detail: { type } }));
  }

  /**
   * Cambia la escala radial del patrón.
   * @param {'power'|'field'|'db'} mode
   */
  setPatternMode(mode) {
    if (!['power', 'field', 'db'].includes(mode)) throw new Error(`Modo inválido: ${mode}`);
    this.mode = mode;
    this._rebuildPattern();
  }

  /** @param {boolean} visible Muestra/oculta la estructura física. */
  showStructure(visible) { this.structureGroup.visible = !!visible; }

  /** @param {boolean} visible Muestra/oculta el patrón de radiación. */
  showPattern(visible) { this.patternGroup.visible = !!visible; }

  /** Restaura la vista de cámara inicial. */
  resetView() {
    this.camera.position.set(4.5, 3, 5.5);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  /** @returns {string} Captura del render actual como data URL PNG. */
  savePNG() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  /** Libera todos los recursos y elimina el canvas. */
  dispose() {
    cancelAnimationFrame(this._raf);
    this._ro.disconnect();
    this.controls.dispose();
    this._clear(this.structureGroup);
    this._clear(this.patternGroup);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

/* =========================================================================
 * ETAPA 4 – GRÁFICA POLAR 2D (Canvas)
 * ========================================================================= */

/**
 * Dibuja el corte polar del patrón en un <canvas> (escala dB, piso −30 dB).
 * - Plano E: corte vertical que contiene el eje de la antena.
 * - Plano H: corte horizontal (θ = 90°); ambas antenas son omnidireccionales.
 * @param {HTMLCanvasElement} canvas Canvas con tamaño CSS definido.
 * @param {'dipole'|'monopole'} type
 * @param {{cut?:'E'|'H'}} [options]
 */
function drawPolarPlot(canvas, type, options = {}) {
  const cut = options.cut || 'E';
  const mode = options.mode || 'db';
  const model = options.fn ? { fn: options.fn } : ANTENNAS[type];
  if (!model) throw new Error(`Tipo de antena desconocido: ${type}`);

  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || canvas.width;
  const H = canvas.clientHeight || canvas.height;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2 + 8;
  const R = Math.min(W, H) / 2 - 30;
  const pt = (alpha, r) => [cx + r * Math.sin(alpha), cy - r * Math.cos(alpha)];

  // Anillos de dB
  ctx.lineWidth = 1;
  ctx.font = '11px sans-serif';
  [0, -3, -10, -20, -30].forEach((db) => {
    const r = R * radialValue(10 ** (db / 20), mode);
    if (db <= DB_FLOOR || (mode !== 'db' && db < -10)) return;
    ctx.strokeStyle = db === -3 ? '#f59e0b' : '#334155';
    ctx.setLineDash(db === -3 ? [4, 4] : []);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${db} dB`, cx + 4, cy - r + 12);
  });

  // Radios cada 30°
  ctx.strokeStyle = '#1e293b';
  for (let a = 0; a < 360; a += 30) {
    const [x, y] = pt(a * DEG, R);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  // Etiquetas de ángulo
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  const labels = cut === 'E'
    ? [[0, 'θ=0° (+eje)'], [90, 'θ=90°'], [180, 'θ=180°'], [270, 'θ=90°']]
    : [[0, 'φ=0°'], [90, 'φ=90°'], [180, 'φ=180°'], [270, 'φ=270°']];
  labels.forEach(([a, t]) => {
    const [x, y] = pt(a * DEG, R + 16);
    ctx.fillText(t, x, y + 4);
  });

  // Curva del patrón
  ctx.beginPath();
  for (let k = 0; k <= 360; k++) {
    const alpha = k * DEG;
    let f;
    if (cut === 'E') {
      const theta = alpha <= Math.PI ? alpha : 2 * Math.PI - alpha;
      f = model.fn(theta);
    } else {
      f = model.fn(Math.PI / 2);
    }
    const r = R * radialValue(f, mode);
    const [x, y] = pt(alpha, r);
    if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(56,189,248,0.25)';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Títulos
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px sans-serif';
  ctx.fillText(`${cut === 'E' ? 'Plano E (vertical)' : 'Plano H (horizontal)'} – escala ${{ db: 'dB', power: 'potencia', field: 'campo' }[mode]}`, 8, 16);
}

window.EM3D = { crearPatron, setLargo,  usarThree(t, o) { THREE = t; OrbitControls = o; }, patternHalfWaveDipole, patternQuarterWaveMonopole, getAntennaTypes, fieldToDB, computeDirectivity, computeHPBW, getAntennaInfo, getPolarData, selfTest, buildDipoleStructure, buildMonopoleStructure, buildPatternSurface, EMAntenna3D, drawPolarPlot };
})();
