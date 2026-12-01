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

// ===== Background: aurora glow + living dot field (shimmer wave, cursor lens, click ripples) =====
const canvas = document.getElementById("signal");
const ctx = canvas.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H, dpr, GAP;
function hexToRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function size() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  GAP = W < 760 ? 24 : 30;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
size();

const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false };
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (!mouse.active) { mouse.sx = mouse.x; mouse.sy = mouse.y; }
  mouse.active = true;
});
document.documentElement.addEventListener("pointerleave", () => { mouse.active = false; });

// Click / tap anywhere sends a ripple through the dots
const ripples = [];
addEventListener("pointerdown", (e) => {
  if (paused) return;
  ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
  if (ripples.length > 5) ripples.shift();
});

const aurora = document.querySelector(".aurora");
const spot = document.querySelector(".bg-spot");
let ax = 0, ay = 0, spotX = innerWidth * 0.7, spotY = innerHeight * 0.3;

// ===== Pause / play background motion (remembered) =====
const motionBtn = document.getElementById("motionToggle");
const savedMotion = localStorage.getItem("motion");
let paused = savedMotion === "off" || (reduce && savedMotion !== "on");
let raf = 0, lastT = 0;
function setPaused(p) {
  paused = p;
  root.classList.toggle("motion-paused", p);
  motionBtn.setAttribute("aria-pressed", String(p));
  motionBtn.title = p ? "Play background animation" : "Pause background animation";
  motionBtn.setAttribute("aria-label", motionBtn.title);
  cancelAnimationFrame(raf);
  if (p) draw(lastT, true); else raf = requestAnimationFrame(loop);
}
motionBtn.addEventListener("click", () => {
  setPaused(!paused);
  localStorage.setItem("motion", paused ? "off" : "on");
});
function loop(t) { draw(t); raf = requestAnimationFrame(loop); }

function draw(t, still = false) {
  lastT = t;
  nav.classList.toggle("scrolled", scrollY > 10);
  ctx.clearRect(0, 0, W, H);
  const css = getComputedStyle(root);
  const c1 = hexToRgb(css.getPropertyValue("--accent").trim());
  const c2 = hexToRgb(css.getPropertyValue("--accent-2").trim());
  const ink = hexToRgb(css.getPropertyValue("--ink").trim());
  const dark = root.dataset.theme === "dark";

  if (!still) {
    mouse.sx += (mouse.x - mouse.sx) * 0.15;
    mouse.sy += (mouse.y - mouse.sy) * 0.15;
  }
  const LENS = 150, now = performance.now();
  const offY = -((scrollY * 0.2) % GAP);
  const cx = W / 2, cy = H * 0.45, maxD = Math.hypot(cx, cy);
  const base = dark ? 0.12 : 0.10;

  for (let y = offY; y < H + GAP; y += GAP) {
    for (let x = GAP / 2; x < W; x += GAP) {
      // two slow, crossing shimmer waves
      const w1 = Math.sin((x * 0.6 + y * 0.8) / 160 - t / 1800) * 0.5 + 0.5;
      const w2 = Math.sin((x * -0.5 + y * 0.4) / 220 + t / 2600) * 0.5 + 0.5;
      const glow = Math.pow(w1 * w2, 2);
      // cursor lens
      let lens = 0;
      if (mouse.active && !still) {
        const d = Math.hypot(x - mouse.sx, y - mouse.sy);
        if (d < LENS) lens = Math.pow(1 - d / LENS, 2);
      }
      // click ripples
      let rip = 0;
      for (const r of ripples) {
        const age = (now - r.t0) / 1000;
        const d = Math.hypot(x - r.x, y - r.y);
        rip += Math.exp(-Math.pow((d - age * 420) / 26, 2)) * Math.max(0, 1 - age / 1.8);
      }
      if (rip > 1) rip = 1;
      // soft vignette so the edges stay calm
      const vig = 1 - Math.pow(Math.hypot(x - cx, y - cy) / maxD, 2) * 0.55;

      const energy = Math.min(1, glow * 0.8 + lens + rip);
      const m = x / W; // indigo on the left → teal on the right
      const col = energy > 0.05
        ? `${Math.round(c1[0] * (1 - m) + c2[0] * m)},${Math.round(c1[1] * (1 - m) + c2[1] * m)},${Math.round(c1[2] * (1 - m) + c2[2] * m)}`
        : `${ink[0]},${ink[1]},${ink[2]}`;
      const a = (base + energy * 0.55) * vig;
      const rad = 1 + energy * 1.9 + lens * 1.2;
      ctx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
    }
  }
  for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t0 > 1800) ripples.splice(i, 1);

  if (!still) {
    // aurora parallax + soft cursor glow
    const tx = mouse.active ? (mouse.x / W - 0.5) * 40 : 0;
    const ty = (mouse.active ? (mouse.y / H - 0.5) * 40 : 0) - Math.sin(scrollY / 900) * 60;
    ax += (tx - ax) * 0.04; ay += (ty - ay) * 0.04;
    if (aurora) aurora.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
    if (spot) {
      spotX += ((mouse.active ? mouse.x : W * 0.7) - spotX) * 0.08;
      spotY += ((mouse.active ? mouse.y : H * 0.3) - spotY) * 0.08;
      spot.style.transform = `translate3d(${spotX - 350}px, ${spotY - 350}px, 0)`;
    }
  }
}
// keep the still frame in sync while paused
addEventListener("resize", () => { size(); if (paused) draw(lastT, true); });
addEventListener("scroll", () => { if (paused) draw(lastT, true); }, { passive: true });
document.getElementById("themeToggle").addEventListener("click", () => { if (paused) setTimeout(() => draw(lastT, true), 0); });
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
