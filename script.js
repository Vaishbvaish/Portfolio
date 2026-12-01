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

// ===== Background: aurora glow + neural network + fireworks bursts, shockwaves & shooting stars =====
const canvas = document.getElementById("signal");
const ctx = canvas.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H, dpr, small, nodes = [];
const sparks = [], waves = [], comets = [];
const PALETTES = [
  ["#6366f1", "#22d3ee"], ["#8b5cf6", "#ec4899"], ["#14b8a6", "#a3e635"],
  ["#f59e0b", "#ef4444"], ["#3b82f6", "#a855f7"], ["#06b6d4", "#6366f1"],
];
const rand = (a, b) => a + Math.random() * (b - a);
function hexToRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function size() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight; small = W < 760;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(Math.min(small ? 38 : 80, (W * H) / 17000));
  nodes = Array.from({ length: count }, () => ({
    x: rand(0, W), y: rand(0, H), bx: rand(-0.25, 0.25), by: rand(-0.25, 0.25),
    vx: 0, vy: 0, r: rand(1.3, 2.8), ph: rand(0, 6.28),
  }));
}
size();

const mouse = { x: -9999, y: -9999, active: false };
let trailTick = 0;
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
  if (!paused && ++trailTick % 2 === 0) {
    const pal = PALETTES[(trailTick / 2) % PALETTES.length | 0];
    sparks.push({ x: mouse.x, y: mouse.y, px: mouse.x, py: mouse.y, vx: rand(-0.6, 0.6), vy: rand(-0.6, 0.6),
      life: 0, max: rand(28, 45), c: hexToRgb(pal[Math.random() < 0.5 ? 0 : 1]), s: rand(1, 2), g: 0.01 });
  }
});
document.documentElement.addEventListener("pointerleave", () => { mouse.active = false; });

// A burst: sparks flying out + a shockwave ring that pushes the network away
function burst(x, y, power = 1) {
  const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
  const n = Math.round((small ? 34 : 60) * power);
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + rand(-0.15, 0.15);
    const sp = rand(1.5, 5.5) * (0.7 + power * 0.4);
    sparks.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      life: 0, max: rand(60, 100), c: hexToRgb(pal[i % 2]), s: rand(1.4, 2.8), g: 0.03 });
  }
  waves.push({ x, y, t0: performance.now(), c: hexToRgb(pal[0]), max: (small ? 160 : 260) * power });
  if (sparks.length > 1400) sparks.splice(0, sparks.length - 1400);
}
addEventListener("pointerdown", (e) => { if (!paused) burst(e.clientX, e.clientY, 1.4); });

// Pick a visible spot for a blast: an empty area on the current screen, not hidden behind a card
const COVER = ".card, .hero-card, .nav, .t-card, h1, h2, .lead, .hero-bio";
function findSpot() {
  let best = null;
  for (let k = 0; k < 10; k++) {
    const x = rand(W * 0.04, W * 0.96), y = rand(H * 0.12, H * 0.94);
    const el = document.elementFromPoint(x, y);
    if (!el || !el.closest(COVER)) return { x, y };
    best = best || { x, y };
  }
  return best;
}
let nextBurst = performance.now() + 600, nextComet = performance.now() + 3000;
function spawnComet() {
  const fromLeft = Math.random() < 0.5;
  const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
  comets.push({ x: fromLeft ? rand(-100, W * 0.4) : rand(W * 0.6, W + 100), y: rand(-80, H * 0.25),
    vx: (fromLeft ? 1 : -1) * rand(7, 11), vy: rand(3, 5.5), life: 0, c: hexToRgb(pal[1]) });
}

const aurora = document.querySelector(".aurora");
const spot = document.querySelector(".bg-spot");
let ax = 0, ay = 0, spotX = innerWidth * 0.7, spotY = innerHeight * 0.3;

// ===== Pause / play background motion (remembered) =====
const motionBtn = document.getElementById("motionToggle");
let paused = false; // always start with the animation playing
localStorage.removeItem("motion");
let raf = 0;
function setPaused(p) {
  paused = p;
  root.classList.toggle("motion-paused", p);
  motionBtn.setAttribute("aria-pressed", String(p));
  motionBtn.title = p ? "Play background animation" : "Pause background animation";
  motionBtn.setAttribute("aria-label", motionBtn.title);
  cancelAnimationFrame(raf);
  lastFrame = 0;
  if (p) draw(performance.now(), true); else raf = requestAnimationFrame(loop);
}
motionBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  setPaused(!paused);
});
function loop(t) { draw(t); raf = requestAnimationFrame(loop); }

let lastFrame = 0, c1, c2, dark;
function readColors() {
  const css = getComputedStyle(root);
  c1 = hexToRgb(css.getPropertyValue("--accent").trim());
  c2 = hexToRgb(css.getPropertyValue("--accent-2").trim());
  dark = root.dataset.theme === "dark";
}
readColors();
function draw(t, still = false) {
  // dt: 1 = one frame at 60fps, so motion looks the same on 60Hz and 144Hz screens
  const dt = lastFrame ? Math.min((t - lastFrame) / 16.67, 3) : 1;
  lastFrame = t;
  const k = dt * 0.5; // slow-motion: pops bloom and fade over ~2-3 seconds
  nav.classList.toggle("scrolled", scrollY > 10);
  ctx.clearRect(0, 0, W, H);
  const now = performance.now();
  const LINK = Math.min(150, W / 7);

  if (!still) {
    // automatic fireworks + shooting stars
    // continuous colourful pops: a new one every ~0.4-0.7s, so several are always on screen
    if (now > nextBurst) {
      const a = findSpot(); burst(a.x, a.y, rand(0.7, 1.15));
      nextBurst = now + (small ? rand(800, 1200) : rand(450, 800));
    }
    if (now > nextComet) { spawnComet(); nextComet = now + rand(4000, 8000); }

    // shockwaves push the network outward
    for (const w of waves) {
      const age = (now - w.t0) / 1500, R = age * w.max;
      for (const p of nodes) {
        const dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy) || 1;
        if (Math.abs(d - R) < 40 && age < 1) { p.vx += (dx / d) * 1.1; p.vy += (dy / d) * 1.1; }
      }
    }
    for (const p of nodes) {
      if (mouse.active) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 120 && d > 1) { p.vx += (dx / d) * 0.25; p.vy += (dy / d) * 0.25; } // gently repelled by cursor
      }
      p.vx *= Math.pow(0.94, dt); p.vy *= Math.pow(0.94, dt);
      p.x += (p.bx + p.vx) * dt; p.y += (p.by + p.vy) * dt;
      if (p.x < -30) p.x = W + 30; if (p.x > W + 30) p.x = -30;
      if (p.y < -30) p.y = H + 30; if (p.y > H + 30) p.y = -30;
    }
  }

  // network lines
  ctx.lineWidth = 1;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        const o = (1 - d / LINK) * (dark ? 0.35 : 0.3);
        ctx.strokeStyle = `rgba(${(i + j) % 2 ? c1 : c2},${o.toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
  nodes.forEach((p, i) => {
    const pulse = 0.6 + 0.4 * Math.sin(t / 1300 + p.ph);
    ctx.fillStyle = `rgba(${i % 2 ? c1 : c2},${0.35 + pulse * 0.4})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.8 + pulse * 0.4), 0, 6.283); ctx.fill();
  });

  if (dark) ctx.globalCompositeOperation = "lighter";

  // shockwave rings
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i], age = (now - w.t0) / 1500;
    if (age >= 1) { waves.splice(i, 1); continue; }
    const R = age * w.max, o = (1 - age) * (dark ? 0.5 : 0.35);
    ctx.strokeStyle = `rgba(${w.c},${o})`; ctx.lineWidth = 2.5 * (1 - age) + 0.5;
    ctx.beginPath(); ctx.arc(w.x, w.y, R, 0, 6.283); ctx.stroke();
    const flash = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, R * 0.6 + 1);
    flash.addColorStop(0, `rgba(${w.c},${o * 0.5})`); flash.addColorStop(1, `rgba(${w.c},0)`);
    ctx.fillStyle = flash; ctx.beginPath(); ctx.arc(w.x, w.y, R * 0.6 + 1, 0, 6.283); ctx.fill();
  }

  // sparks (drawn as short streaks so they look like they're flying)
  ctx.lineCap = "round";
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    if (!still) {
      s.px = s.x; s.py = s.y;
      const f = Math.pow(0.97, k);
      s.vx *= f; s.vy = s.vy * f + s.g * k;
      s.x += s.vx * k; s.y += s.vy * k; s.life += k;
    }
    if (s.life > s.max) { sparks.splice(i, 1); continue; }
    const o = Math.pow(1 - s.life / s.max, 0.8) * (dark ? 0.95 : 0.85);
    ctx.strokeStyle = `rgba(${s.c},${o})`; ctx.lineWidth = s.s;
    ctx.beginPath(); ctx.moveTo(s.x - s.vx * 3, s.y - s.vy * 3); ctx.lineTo(s.x, s.y); ctx.stroke();
  }

  // shooting stars
  for (let i = comets.length - 1; i >= 0; i--) {
    const c = comets[i];
    if (!still) { c.x += c.vx * dt; c.y += c.vy * dt; c.life += dt; }
    if (c.life > 160 || c.y > H + 100 || c.x < -200 || c.x > W + 200) { comets.splice(i, 1); continue; }
    const tx = c.x - c.vx * 14, ty = c.y - c.vy * 14;
    const g = ctx.createLinearGradient(tx, ty, c.x, c.y);
    g.addColorStop(0, `rgba(${c.c},0)`); g.addColorStop(1, `rgba(${c.c},${dark ? 0.9 : 0.7})`);
    ctx.strokeStyle = g; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(c.x, c.y); ctx.stroke();
    ctx.fillStyle = `rgba(${c.c},${dark ? 1 : 0.85})`;
    ctx.beginPath(); ctx.arc(c.x, c.y, 2.4, 0, 6.283); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";

  if (!still) {
    // aurora parallax + soft cursor glow
    const tx = mouse.active ? (mouse.x / W - 0.5) * 40 : 0;
    const ty = (mouse.active ? (mouse.y / H - 0.5) * 40 : 0) - Math.sin(scrollY / 900) * 60;
    ax += (tx - ax) * 0.04; ay += (ty - ay) * 0.04;
    if (spot) {
      spotX += ((mouse.active ? mouse.x : W * 0.7) - spotX) * 0.08;
      spotY += ((mouse.active ? mouse.y : H * 0.3) - spotY) * 0.08;
      spot.style.transform = `translate3d(${spotX - 350}px, ${spotY - 350}px, 0)`;
    }
  }
}
// keep the still frame in sync while paused
addEventListener("resize", () => { size(); if (paused) draw(performance.now(), true); });
document.getElementById("themeToggle").addEventListener("click", () => { setTimeout(() => { readColors(); if (paused) draw(performance.now(), true); }, 0); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { nextBurst = performance.now() + 800; } });
setPaused(paused);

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
