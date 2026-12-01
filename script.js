// ===== Theme (light default, remembers choice) =====
const root = document.documentElement;
const saved = localStorage.getItem("theme");
if (saved) root.dataset.theme = saved;
document.getElementById("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
});

// ===== Nav: scrolled state, mobile menu, active link =====
const nav = document.getElementById("nav");
const links = document.getElementById("navLinks");
const menuBtn = document.getElementById("menuBtn");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
addEventListener("load", () => { onScroll(); setTimeout(onScroll, 400); });

menuBtn.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
  links.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}));

const sections = [...document.querySelectorAll("main section[id]")];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.querySelectorAll("a").forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => spy.observe(s));

// ===== Reveal on scroll =====
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${Math.min((i % 6) * 60, 300)}ms`;
  revealer.observe(el);
});

// ===== Count-up stats =====
const counter = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counter.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));

// ===== Typing roles =====
const roles = ["AI & Data Science", "Machine Learning Engineer", "GenAI & RAG Builder", "Agentic AI Developer", "Computer Vision"];
const typed = document.getElementById("typed");
let r = 0, c = roles[0].length, deleting = true;
function type() {
  const word = roles[r];
  c += deleting ? -1 : 1;
  typed.textContent = word.slice(0, c);
  let delay = deleting ? 40 : 75;
  if (!deleting && c === word.length) { deleting = true; delay = 1800; }
  else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 300; }
  setTimeout(type, delay);
}
setTimeout(type, 2200);

// ===== Project filters =====
document.querySelectorAll(".chip").forEach((chip) => chip.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  const f = chip.dataset.filter;
  document.querySelectorAll(".project").forEach((p) =>
    p.classList.toggle("hide", f !== "all" && !p.dataset.tags.includes(f)));
}));

// ===== Copy email =====
const toast = document.getElementById("toast");
document.getElementById("copyEmail").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText(e.currentTarget.dataset.email); toast.textContent = "Email copied to clipboard ✓"; }
  catch { toast.textContent = e.currentTarget.dataset.email; }
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
});

document.getElementById("year").textContent = new Date().getFullYear();

// ===== Background: continuous colourful pops (fireworks) until the visitor pauses =====
const canvas = document.getElementById("signal");
const ctx = canvas.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Each pop mixes 4-5 bright colours
const PALETTES = [
  ["#ff2d75", "#ff9f1c", "#ffe14d", "#2dd4bf", "#6366f1"],   // rainbow
  ["#ec4899", "#a855f7", "#6366f1", "#22d3ee"],              // candy
  ["#f43f5e", "#f97316", "#facc15", "#fb7185"],              // sunset
  ["#22d3ee", "#3b82f6", "#a855f7", "#e879f9", "#ffffff"],   // galaxy
  ["#84cc16", "#22c55e", "#14b8a6", "#06b6d4", "#facc15"],   // tropical
  ["#ff4d6d", "#c026d3", "#7c3aed", "#2563eb", "#06b6d4"],   // neon
  ["#fb923c", "#f472b6", "#c084fc", "#60a5fa", "#34d399"],   // pastel pop
];
const rand = (a, b) => a + Math.random() * (b - a);
function hexToRgb(h) {
  const n = parseInt(h.replace("#", ""), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}
const PAL_RGB = PALETTES.map((p) => p.map(hexToRgb));

let W, H, dpr, small;
function size() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight; small = W < 760;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
size();

const sparks = [], waves = [];
// Everything is time based (milliseconds / pixels per second) so it looks the same on every screen
function burst(x, y, power = 1) {
  const pal = PAL_RGB[Math.floor(Math.random() * PAL_RGB.length)];
  const now = performance.now();
  const n = Math.round((small ? 36 : 64) * power);
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + rand(-0.12, 0.12);
    const sp = rand(90, 330) * power;
    sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      born: now, dur: rand(1700, 2700), c: pal[Math.floor(Math.random() * pal.length)], w: rand(1.8, 3.2),
      tw: rand(0, 6.28) });
  }
  // inner glitter: small slow sparks in other colours
  for (let i = 0; i < n * 0.4; i++) {
    const ang = rand(0, 6.283), sp = rand(20, 90) * power;
    sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      born: now, dur: rand(1400, 2200), c: pal[i % pal.length], w: rand(1.2, 2), tw: rand(0, 6.28) });
  }
  waves.push({ x, y, born: now, dur: 1500, max: (small ? 150 : 230) * power, c: pal[0], c2: pal[pal.length - 1] });
  if (sparks.length > 2200) sparks.splice(0, sparks.length - 2200);
}

// Pick a spot the visitor can actually see (not hidden behind a card or heading)
const COVER = ".card, .hero-card, .nav, h1, h2, h3, p, a, button, li, .tags";
function findSpot() {
  let first = null;
  for (let k = 0; k < 10; k++) {
    const x = rand(W * 0.05, W * 0.95), y = rand(H * 0.12, H * 0.93);
    const el = document.elementFromPoint(x, y);
    if (!el || !el.closest(COVER)) return { x, y };
    first = first || { x, y };
  }
  return first;
}
function prune() {
  const now = performance.now();
  for (let i = sparks.length - 1; i >= 0; i--) if (now - sparks[i].born > sparks[i].dur) sparks.splice(i, 1);
  for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].born > waves[i].dur) waves.splice(i, 1);
}
function autoPop() {
  prune();
  const s = findSpot();
  burst(s.x, s.y, rand(0.75, 1.15));
}

// Click / tap anywhere for a bigger pop
addEventListener("pointerdown", (e) => {
  if (paused || e.target.closest("#motionToggle")) return;
  burst(e.clientX, e.clientY, 1.35);
});

const mouse = { x: 0, y: 0, active: false, vx: 0, vy: 0, lt: 0, px: 0, py: 0 };
addEventListener("pointermove", (e) => {
  const now = performance.now();
  // cursor velocity (pixels per second), smoothed
  if (mouse.lt && now - mouse.lt < 100) {
    const dt = Math.max((now - mouse.lt) / 1000, 0.004);
    mouse.vx = mouse.vx * 0.5 + ((e.clientX - mouse.px) / dt) * 0.5;
    mouse.vy = mouse.vy * 0.5 + ((e.clientY - mouse.py) / dt) * 0.5;
  }
  mouse.lt = now; mouse.px = e.clientX; mouse.py = e.clientY;
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
});
document.documentElement.addEventListener("pointerleave", () => { mouse.active = false; });
const spot = document.querySelector(".bg-spot");
let spotX = innerWidth * 0.7, spotY = innerHeight * 0.3;

// ===== Pause / play =====
const motionBtn = document.getElementById("motionToggle");
let paused = false;            // always starts playing
let raf = 0, last = 0, popTimer = 0;
localStorage.removeItem("motion");

function schedulePops() {
  clearTimeout(popTimer);
  const tick = () => {
    if (paused) return;
    if (!document.hidden) autoPop();
    popTimer = setTimeout(tick, small ? rand(750, 1150) : rand(420, 720));
  };
  tick();
}
function setPaused(p) {
  paused = p;
  root.classList.toggle("motion-paused", p);
  motionBtn.setAttribute("aria-pressed", String(p));
  motionBtn.title = p ? "Play background animation" : "Pause background animation";
  motionBtn.setAttribute("aria-label", motionBtn.title);
  cancelAnimationFrame(raf);
  clearTimeout(popTimer);
  if (p) {
    pausedAt = performance.now();
    render(pausedAt);                 // keep the frozen frame on screen
  } else {
    if (pausedAt) {                   // resume exactly where it stopped
      const gap = performance.now() - pausedAt;
      sparks.forEach((s) => (s.born += gap));
      waves.forEach((w) => (w.born += gap));
      pausedAt = 0;
    }
    last = 0;
    raf = requestAnimationFrame(loop);
    schedulePops();
  }
}
let pausedAt = 0;
motionBtn.addEventListener("click", () => setPaused(!paused));

function loop(t) {
  const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
  last = t;
  update(dt);
  render(performance.now());
  raf = requestAnimationFrame(loop);
}

function update(dt) {
  const drag = Math.pow(0.28, dt);   // sparks slow down smoothly
  // cursor "wind": clamp speed so very fast flicks stay pretty
  const sp = Math.hypot(mouse.vx, mouse.vy), lim = 2500;
  const mvx = sp > lim ? (mouse.vx / sp) * lim : mouse.vx, mvy = sp > lim ? (mouse.vy / sp) * lim : mouse.vy;
  const R = small ? 160 : 230;
  for (const s of sparks) {
    s.vx *= drag; s.vy = s.vy * drag + 38 * dt; // gentle gravity
    // sparks near the cursor get swept along the way the cursor moves
    const dx = s.x - mouse.x, dy = s.y - mouse.y, d2 = dx * dx + dy * dy;
    if (d2 < R * R) {
      const f = Math.pow(1 - Math.sqrt(d2) / R, 2);
      s.vx += mvx * f * 4 * dt; s.vy += mvy * f * 4 * dt;
    }
    // every pop drifts a little with the cursor
    s.x += (s.vx + mvx * 0.05) * dt; s.y += (s.vy + mvy * 0.05) * dt;
  }
  for (const w of waves) { w.x += mvx * 0.05 * dt; w.y += mvy * 0.05 * dt; }
  // the cursor's push fades out quickly once it stops moving
  const decay = Math.pow(0.004, dt);
  mouse.vx *= decay; mouse.vy *= decay;
  nav.classList.toggle("scrolled", scrollY > 10);
  if (spot) {
    spotX += ((mouse.active ? mouse.x : W * 0.7) - spotX) * 0.08;
    spotY += ((mouse.active ? mouse.y : H * 0.3) - spotY) * 0.08;
    spot.style.transform = `translate3d(${spotX - 350}px, ${spotY - 350}px, 0)`;
  }
}

function render(now) {
  ctx.clearRect(0, 0, W, H);
  const dark = root.dataset.theme === "dark";
  if (dark) ctx.globalCompositeOperation = "lighter";

  // shockwave rings + soft flash
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i], age = (now - w.born) / w.dur;
    if (age >= 1) { if (!paused) waves.splice(i, 1); continue; }
    const R = Math.max(1, (1 - Math.pow(1 - age, 3)) * w.max), o = (1 - age) * (dark ? 0.5 : 0.4);
    ctx.strokeStyle = `rgba(${w.c},${o.toFixed(3)})`; ctx.lineWidth = 2.5 * (1 - age) + 0.5;
    ctx.beginPath(); ctx.arc(w.x, w.y, R, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = `rgba(${w.c2},${(o * 0.8).toFixed(3)})`; ctx.lineWidth = 1.5 * (1 - age) + 0.5;
    ctx.beginPath(); ctx.arc(w.x, w.y, R * 0.72, 0, 6.283); ctx.stroke();
    const g = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, R * 0.55 + 1);
    g.addColorStop(0, `rgba(255,255,255,${(o * 0.5).toFixed(3)})`);
    g.addColorStop(0.35, `rgba(${w.c2},${(o * 0.4).toFixed(3)})`); g.addColorStop(1, `rgba(${w.c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w.x, w.y, R * 0.55 + 1, 0, 6.283); ctx.fill();
  }

  // sparks drawn as short streaks pointing the way they fly
  ctx.lineCap = "round";
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i], age = (now - s.born) / s.dur;
    if (age >= 1) { if (!paused) sparks.splice(i, 1); continue; }
    const twinkle = age > 0.45 ? 0.55 + 0.45 * Math.sin(now / 60 + s.tw) : 1;
    const o = Math.pow(1 - age, 0.75) * (dark ? 1 : 0.95) * twinkle;
    const tail = 0.06;                // streak length = 60ms of travel
    const x0 = s.x - s.vx * tail, y0 = s.y - s.vy * tail;
    // soft colour halo
    ctx.strokeStyle = `rgba(${s.c},${(o * 0.25).toFixed(3)})`; ctx.lineWidth = s.w * 3.2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    // bright core
    ctx.strokeStyle = `rgba(${s.c},${o.toFixed(3)})`; ctx.lineWidth = s.w;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(s.x, s.y); ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
}

addEventListener("resize", () => { size(); if (paused) render(pausedAt); });
document.getElementById("themeToggle").addEventListener("click", () => { if (paused) setTimeout(() => render(pausedAt), 0); });
// a few pops straight away so the page is never empty
for (let i = 0; i < 3; i++) setTimeout(() => !paused && autoPop(), i * 180);
setPaused(false);

// ===== Interactive cursor, card spotlight, magnetic buttons (mouse devices only) =====
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (finePointer && !reduce) {
  root.classList.add("has-cursor");
  const dot = document.createElement("div"); dot.className = "cursor-dot";
  const ring = document.createElement("div"); ring.className = "cursor-ring";
  document.body.append(dot, ring);
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    root.classList.remove("cursor-hidden");
  });
  document.addEventListener("pointerleave", () => root.classList.add("cursor-hidden"));
  addEventListener("pointerdown", () => ring.classList.add("press"));
  addEventListener("pointerup", () => ring.classList.remove("press"));
  (function follow() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(follow);
  })();
  const hoverSel = "a, button, .chip, .card";
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest(hoverSel);
    ring.classList.toggle("hover", !!t && !t.matches(".card"));
    ring.classList.toggle("hover-card", !!t && t.matches(".card"));
  });

  // Spotlight glow that follows the cursor on cards
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // Magnetic buttons
  document.querySelectorAll(".btn, .icon-btn").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
}
