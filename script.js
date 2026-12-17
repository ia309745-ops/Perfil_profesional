/* ============================================
   ISMAEL LUNA — script.js
   • Tema claro/oscuro
   • Menú móvil
   • Fondo de curvas de nivel animadas
   • Barra de escala (progreso de lectura)
   • Aparición al hacer scroll
   • Galería aérea en flujo continuo + visor (lightbox)
   • Scroll suave (Lenis), títulos por línea, parallax del hero,
     banda de texto, footer revelado
   ============================================ */

const html = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

// ─── SCROLL SUAVE (Lenis) ──────────────────────
// Si la librería no carga o el usuario prefiere menos movimiento, se usa el scroll normal.
let lenis = null;
if (!reduceMotion && typeof window.Lenis === 'function') {
  lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
  const lenisRaf = (time) => { lenis.raf(time); requestAnimationFrame(lenisRaf); };
  requestAnimationFrame(lenisRaf);
}

function lockScroll(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.body.style.overflow = locked ? 'hidden' : '';
}

function scrollToTarget(target) {
  // El contacto es el footer: se baja hasta el final para que se revele completo
  const dest = target.id === 'contacto' ? document.documentElement.scrollHeight : target;
  if (lenis) {
    // Lenis ya respeta el scroll-margin-top del CSS (altura del menú)
    lenis.scrollTo(dest, { duration: 1.4, force: true });
  } else if (target.id === 'contacto') {
    window.scrollTo({ top: dest, behavior: reduceMotion ? 'auto' : 'smooth' });
  } else {
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }
}

// ─── THEME TOGGLE ──────────────────────────────
const themeToggle = document.getElementById('themeToggle');

let savedTheme = 'dark';
try { savedTheme = localStorage.getItem('theme') || 'dark'; } catch (e) { /* almacenamiento no disponible */ }
html.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) { /* sin persistencia */ }
});

// ─── MOBILE MENU ───────────────────────────────
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

function setMobile(open) {
  const wasOpen = mobileMenu.classList.contains('open');
  if (wasOpen === open) return;
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menuBtn.textContent = open ? '✕' : '☰';
  lockScroll(open);
}

menuBtn.addEventListener('click', () => setMobile(!mobileMenu.classList.contains('open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMobile(false); });

// Enlaces internos: cierran el menú y se desplazan con suavidad
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    setMobile(false);
    scrollToTarget(target);
    history.replaceState(null, '', id);
  });
});

// ─── FONDO: CURVAS DE NIVEL ────────────────────
// Un relieve suave que cambia lentamente y se eleva un poco donde está el cursor.
(function topoBackground() {
  const canvas = document.getElementById('topoBg');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  const CELL = 22;          // tamaño de celda en px (menor = más detalle)
  const LEVELS = 14;        // número de curvas
  const MIN = -2.1, MAX = 2.9;
  const SCALE = 430;        // tamaño de las "colinas" en px

  let W = 0, H = 0, cols = 0, rows = 0, field = null;
  let t = Math.random() * 50;
  let colors = { line: '', index: '' };
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, a: 0, ta: 0 };

  function readColors() {
    const cs = getComputedStyle(html);
    colors.line = cs.getPropertyValue('--topo').trim() || 'rgba(232,230,225,0.05)';
    colors.index = cs.getPropertyValue('--topo-index').trim() || 'rgba(0,201,177,0.11)';
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL) + 1;
    rows = Math.ceil(H / CELL) + 1;
    field = new Float32Array(cols * rows);
  }

  function computeField() {
    const sig2 = 2 * 150 * 150;
    for (let j = 0; j < rows; j++) {
      const y = j * CELL, v = y / SCALE;
      for (let i = 0; i < cols; i++) {
        const x = i * CELL, u = x / SCALE;
        let f = Math.sin(u * 1.3 + t * 0.7) * Math.cos(v * 1.1 - t * 0.5)
          + 0.6 * Math.sin((u + v) * 0.9 + t * 0.3)
          + 0.4 * Math.cos(u * 2.1 - v * 1.7 + t * 0.4);
        if (mouse.a > 0.01) {
          const dx = x - mouse.x, dy = y - mouse.y;
          f += mouse.a * 1.1 * Math.exp(-(dx * dx + dy * dy) / sig2);
        }
        field[j * cols + i] = f;
      }
    }
  }

  // Marching squares: segmentos por caso (bordes 0=arriba 1=derecha 2=abajo 3=izquierda)
  const CASES = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
    [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];

  function edgePoint(e, x0, y0, a, b, c, d, L) {
    switch (e) {
      case 0: return [x0 + CELL * (L - a) / (b - a), y0];
      case 1: return [x0 + CELL, y0 + CELL * (L - b) / (c - b)];
      case 2: return [x0 + CELL * (L - d) / (c - d), y0 + CELL];
      default: return [x0, y0 + CELL * (L - a) / (d - a)];
    }
  }

  function draw() {
    computeField();
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    const step = (MAX - MIN) / LEVELS;
    for (let k = 1; k < LEVELS; k++) {
      const L = MIN + k * step;
      const isIndex = k % 4 === 0;   // curva maestra, como en los mapas topográficos
      ctx.strokeStyle = isIndex ? colors.index : colors.line;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i], b = field[j * cols + i + 1];
          const c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
          const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          const x0 = i * CELL, y0 = j * CELL;
          for (const [e1, e2] of CASES[idx]) {
            const p1 = edgePoint(e1, x0, y0, a, b, c, d, L);
            const p2 = edgePoint(e2, x0, y0, a, b, c, d, L);
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);
          }
        }
      }
      ctx.stroke();
    }
  }

  readColors();
  resize();
  draw();

  new MutationObserver(() => { readColors(); draw(); })
    .observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); draw(); }, 150);
  });

  if (reduceMotion) return; // sin animación: queda un mapa estático

  let lastMove = 0;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.tx = e.clientX; mouse.ty = e.clientY; mouse.ta = 1; lastMove = performance.now();
    if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
  }, { passive: true });

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || now - last < 40) return; // ~25 fps es suficiente
    last = now;
    t += 0.004;
    if (now - lastMove > 1500) mouse.ta = 0;
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    mouse.a += (mouse.ta - mouse.a) * 0.04;
    draw();
  }
  requestAnimationFrame(frame);
})();

// ─── NAVBAR + BARRA DE ESCALA ──────────────────
const navbar = document.getElementById('navbar');
const scaleFill = document.getElementById('scaleFill');

const hero = document.getElementById('inicio');
const heroGrid = document.querySelector('.hero-grid');
const heroBadge = document.querySelector('.hero-badge');
const heroScroll = document.querySelector('.hero-scroll');
const footer = document.getElementById('contacto');
const footerReveal = document.getElementById('footerReveal');
const mqTrack = document.getElementById('marqueeTrack');

let mqX = 0, mqW = 0, mqVisible = true, lastY = window.scrollY, vel = 0;
const measureMarquee = () => { mqW = mqTrack ? mqTrack.firstElementChild.offsetWidth : 0; };
measureMarquee();
window.addEventListener('resize', measureMarquee);
if (mqTrack && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => { mqVisible = e.isIntersecting; }).observe(mqTrack);
}

// Un solo ciclo de animación para todo lo que depende del scroll
function tick() {
  const y = window.scrollY;
  const vh = window.innerHeight;

  navbar.style.borderBottomColor = y > 60 ? 'var(--border)' : 'transparent';
  const max = document.documentElement.scrollHeight - vh;
  if (scaleFill) scaleFill.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;

  if (!reduceMotion) {
    // Parallax del hero: el contenido sube más lento que la página y se desvanece
    if (hero && heroGrid) {
      const h = hero.offsetHeight;
      const p = clamp(y / h, 0, 1);
      heroGrid.style.transform = `translate3d(0, ${(p * h * 0.35).toFixed(1)}px, 0)`;
      heroGrid.style.opacity = (1 - p * 0.85).toFixed(3);
      const fade = clamp(1 - p * 3, 0, 1).toFixed(3);
      if (heroBadge) { heroBadge.style.opacity = fade; heroBadge.style.pointerEvents = fade < 0.1 ? 'none' : ''; }
      if (heroScroll) heroScroll.style.opacity = fade;
    }

    // Footer revelado: el contenido sale desde abajo del contenido anterior
    if (footer && footerReveal) {
      const r = footer.getBoundingClientRect();
      const prog = clamp((vh - r.top) / r.height, 0, 1);
      footerReveal.style.transform = `translate3d(0, ${(-30 * (1 - prog)).toFixed(2)}%, 0)`;
    }

    // Banda de texto: avanza sola y acelera (o cambia de sentido) con el scroll
    vel += ((y - lastY) - vel) * 0.12;
    if (mqTrack && mqW && mqVisible) {
      mqX -= 0.5 + vel * 0.35;
      if (mqX <= -mqW) mqX += mqW;
      if (mqX > 0) mqX -= mqW;
      mqTrack.style.transform = `translate3d(${mqX.toFixed(1)}px, 0, 0)`;
    }
  }
  lastY = y;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Botón "volver al inicio"
document.getElementById('toTop')?.addEventListener('click', () => scrollToTarget(hero));

// ─── TÍTULOS QUE APARECEN POR LÍNEA ────────────
const titles = document.querySelectorAll('.section-title, .hero-name');
titles.forEach(t => {
  const parts = t.innerHTML.split(/<br\s*\/?>/i);
  t.innerHTML = parts.map(p => `<span class="line"><span class="line-inner">${p.trim()}</span></span>`).join('');
});

if ('IntersectionObserver' in window && !reduceMotion) {
  const titleObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        titleObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  titles.forEach(t => titleObserver.observe(t));
} else {
  titles.forEach(t => t.classList.add('is-in'));
}

// ─── SCROLL REVEAL ─────────────────────────────
const revealEls = document.querySelectorAll(
  '.hero-text, .hero-visual, .about-text, .about-xp, .cap-card, .sw-panel, .project-card, .pub-card, .contact-link, .contact-sub'
);

if ('IntersectionObserver' in window) {
  revealEls.forEach(el => el.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), 120 * i);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObserver.observe(el));
}

// ─── GLOW EFFECT ───────────────────────────────
document.querySelectorAll('.glow-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

// ─── GALERÍA AÉREA: FLUJO CONTINUO ─────────────
// Las fotos se definen en fotos.js
const fotos = (window.FOTOS_DRON || []).map((f, i) => ({
  ...f,
  n: i,
  ok: true,
  grande: `img/dron/${f.archivo}`,
  mini: `img/dron/mini/${f.archivo}`,
}));

function buildFlow(track) {
  if (!track || !fotos.length) return;
  // La lista se repite dos veces para que el movimiento sea continuo
  for (let copy = 0; copy < 2; copy++) {
    fotos.forEach(f => {
      const btn = document.createElement('button');
      btn.className = `flow-item flow-item--${f.forma === 'v' ? 'v' : 'h'}`;
      btn.type = 'button';
      btn.dataset.n = f.n;
      if (copy === 1) { btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true'); }
      else btn.setAttribute('aria-label', `Ampliar foto: ${f.lugar}`);

      const img = document.createElement('img');
      img.src = f.mini;
      img.alt = copy === 0 ? `Vista aérea: ${f.lugar}` : '';
      img.width = f.forma === 'v' ? 540 : 720;
      img.height = f.forma === 'v' ? 720 : 540;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        f.ok = false;
        document.querySelectorAll(`.flow-item[data-n="${f.n}"]`).forEach(el => el.remove());
      });

      const cap = document.createElement('span');
      cap.className = 'flow-cap';
      cap.textContent = f.lugar;

      btn.append(img, cap);
      btn.addEventListener('click', () => openLightbox(f.n));
      track.appendChild(btn);
    });
  }
  track.style.setProperty('--flow-dur', `${Math.max(fotos.length * 8, 40)}s`);
}

buildFlow(document.getElementById('railTrack'));
buildFlow(document.getElementById('stripTrack'));

// ─── LIGHTBOX ──────────────────────────────────
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
let lbPos = 0;
let lastFocus = null;

const viewable = () => fotos.filter(f => f.ok);

function showPhoto(pos) {
  const list = viewable();
  if (!list.length) return;
  lbPos = (pos + list.length) % list.length;
  const f = list[lbPos];
  lbImg.src = f.grande;
  lbImg.alt = `Vista aérea: ${f.lugar}`;
  lbCaption.textContent = `${f.lugar}  ·  ${lbPos + 1} / ${list.length}`;
}

function openLightbox(n) {
  const pos = viewable().findIndex(f => f.n === n);
  if (pos < 0) return; // foto pendiente
  lastFocus = document.activeElement;
  showPhoto(pos);
  lightbox.hidden = false;
  lockScroll(true);
  document.getElementById('lbClose').focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  lockScroll(false);
  lastFocus?.focus();
}

document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => showPhoto(lbPos - 1));
document.getElementById('lbNext').addEventListener('click', () => showPhoto(lbPos + 1));
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPhoto(lbPos - 1);
  if (e.key === 'ArrowRight') showPhoto(lbPos + 1);
});

// Deslizar en celular dentro del visor
let touchX = null;
lightbox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) showPhoto(lbPos + (dx < 0 ? 1 : -1));
  touchX = null;
});

// ─── GRÁFICA: DOMINIO DE SOFTWARE ──────────────
// Los datos se definen en software.js
(function softwareChart() {
  const data = window.SOFTWARE || [];
  const grupos = window.SOFTWARE_GRUPOS || [{ id: 'todos', nombre: 'Todos' }];
  const list = document.getElementById('swList');
  const filters = document.getElementById('swFilters');
  const tip = document.getElementById('swTip');
  const chart = document.getElementById('swChart');
  if (!list || !filters || !data.length) return;

  const nombreGrupo = id => (grupos.find(g => g.id === id) || {}).nombre || '';
  const nivelTexto = v => (v >= 85 ? 'Avanzado' : v >= 60 ? 'Intermedio' : 'Básico');
  let actual = 'todos';
  let visible = false;

  function render() {
    const items = data
      .filter(d => actual === 'todos' || d.grupo === actual)
      .sort((a, b) => b.nivel - a.nivel || a.nombre.localeCompare(b.nombre));

    list.innerHTML = '';
    items.forEach(d => {
      const li = document.createElement('li');
      li.className = 'sw-row';
      li.tabIndex = 0;
      li.setAttribute('aria-label', `${d.nombre}: ${d.nivel} por ciento, ${nivelTexto(d.nivel)}`);

      const name = document.createElement('span');
      name.className = 'sw-name';
      name.textContent = d.nombre;

      const track = document.createElement('div');
      track.className = 'sw-track';
      const bar = document.createElement('div');
      bar.className = 'sw-bar';
      bar.style.setProperty('--v', `${d.nivel}%`);
      track.appendChild(bar);

      const value = document.createElement('span');
      value.className = 'sw-value';
      value.innerHTML = `${d.nivel} %<span class="sw-level">${nivelTexto(d.nivel)}</span>`;

      li.append(name, track, value);

      const showTip = (x, y) => {
        tip.innerHTML = '';
        const b = document.createElement('b');
        b.textContent = d.nombre;
        tip.append(b, ` · ${d.nivel} % · ${nivelTexto(d.nivel)}`, document.createElement('br'), nombreGrupo(d.grupo));
        tip.hidden = false;
        const r = chart.getBoundingClientRect();
        const half = tip.offsetWidth / 2;
        tip.style.left = `${Math.min(Math.max(x - r.left, half), r.width - half)}px`;
        tip.style.top = `${y - r.top}px`;
      };
      li.addEventListener('pointermove', e => showTip(e.clientX, e.clientY));
      li.addEventListener('pointerleave', () => { tip.hidden = true; });
      li.addEventListener('focus', () => {
        const br = bar.getBoundingClientRect();
        showTip(br.left + br.width, br.top);
      });
      li.addEventListener('blur', () => { tip.hidden = true; });

      list.appendChild(li);
    });

    if (visible) grow();
  }

  function grow() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      list.querySelectorAll('.sw-bar').forEach((b, i) => {
        b.style.transitionDelay = `${i * 60}ms`;
        b.classList.add('is-on');
      });
    }));
  }

  grupos.forEach(g => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sw-filter';
    btn.textContent = g.nombre;
    btn.setAttribute('aria-pressed', String(g.id === actual));
    btn.addEventListener('click', () => {
      actual = g.id;
      filters.querySelectorAll('.sw-filter').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      tip.hidden = true;
      render();
    });
    filters.appendChild(btn);
  });

  render();

  // Las barras crecen cuando la gráfica entra en pantalla
  if ('IntersectionObserver' in window && !reduceMotion) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { visible = true; grow(); obs.disconnect(); }
    }, { threshold: 0.25 }).observe(list);
  } else {
    visible = true;
    grow();
  }
})();
