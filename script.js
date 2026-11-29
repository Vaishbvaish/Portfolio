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

// ===== Background: soft aurora glow + calm neural-network particles =====
const canvas = document.getElementById("signal");
const ctx = canvas.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H, dpr, pts = [];
function hexToRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function size() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(Math.min(70, (W * H) / 22000));
  pts = Array.from({ length: count }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    r: 1.2 + Math.random() * 1.8, ph: Math.random() * Math.PI * 2,
  }));
}
size();
addEventListener("resize", size);

const mouse = { x: -9999, y: -9999, active: false };
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
});
document.documentElement.addEventListener("pointerleave", () => { mouse.active = false; });

// Aurora blobs drift with scroll + mouse (parallax)
const aurora = document.querySelector(".aurora");
let lastY = scrollY, drift = 0;
addEventListener("scroll", () => { drift += (scrollY - lastY) * 0.4; lastY = scrollY; }, { passive: true });
let ax = 0, ay = 0;
const grid = document.querySelector(".bg-grid"), spot = document.querySelector(".bg-spot");
let sx = innerWidth * 0.7, sy = innerHeight * 0.3;

function draw(t) {
  ctx.clearRect(0, 0, W, H);
  const css = getComputedStyle(root);
  const c1 = hexToRgb(css.getPropertyValue("--accent").trim());
  const c2 = hexToRgb(css.getPropertyValue("--accent-2").trim());
  const LINK = Math.min(150, W / 7), MR = 180;

  // scrolling gives the particles a gentle upward drift
  drift *= 0.9;
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy - drift * 0.02;
    if (mouse.active) { // soft attraction toward the cursor
      const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
      if (d < MR && d > 1) { p.x += (dx / d) * 0.35; p.y += (dy / d) * 0.35; }
    }
    if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
    if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
  }
  // connecting lines
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        const o = (1 - d / LINK) * 0.35;
        g.addColorStop(0, `rgba(${c1},${o})`); g.addColorStop(1, `rgba(${c2},${o})`);
        ctx.strokeStyle = g; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    if (mouse.active) {
      const p = pts[i], d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < MR) {
        ctx.strokeStyle = `rgba(${c1},${(1 - d / MR) * 0.5})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
  }
  // glowing dots that softly "breathe"
  pts.forEach((p, i) => {
    const pulse = 0.6 + 0.4 * Math.sin(t / 1400 + p.ph);
    ctx.fillStyle = `rgba(${i % 2 ? c1 : c2},${0.35 + pulse * 0.4})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.8 + pulse * 0.4), 0, Math.PI * 2); ctx.fill();
  });

  // aurora parallax
  const tx = mouse.active ? (mouse.x / W - 0.5) * 40 : 0;
  const ty = (mouse.active ? (mouse.y / H - 0.5) * 40 : 0) - Math.sin(scrollY / 900) * 60;
  ax += (tx - ax) * 0.04; ay += (ty - ay) * 0.04;
  if (aurora) aurora.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;

  nav.classList.toggle("scrolled", scrollY > 10);
  // dot grid parallax + soft cursor glow
  if (grid) grid.style.backgroundPosition = `0 ${-(scrollY * 0.15) % 28}px`;
  if (spot) {
    sx += ((mouse.active ? mouse.x : W * 0.7) - sx) * 0.08;
    sy += ((mouse.active ? mouse.y : H * 0.3) - sy) * 0.08;
    spot.style.transform = `translate3d(${sx - 350}px, ${sy - 350}px, 0)`;
  }

  if (!reduce) requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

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
