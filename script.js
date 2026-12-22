{
/* ===== Edit here =====
   PROJECTS: newest first. category: "Websites", "Automation", "Data" or "Apps".
   image: a screenshot file in your repo, e.g. "claytime.png" (optional)
   video: a short screen recording in your repo, e.g. "claytime.mp4" (optional).
          It plays silently on a loop when the project scrolls into view.
          If you add both, the image shows while the video loads.
   links: [["Link text", "url"], ...]
*/
const CONTACT_EMAIL = "websitesbyphoenix@gmail.com";
const FORM_URL = "https://script.google.com/macros/s/AKfycbxAilEFkmKD-XmewAXBXoWUEQzhmugh5RpJ2DS3LnnhEJhu8VntLi6pG8iaudnDHaH3/exec";

const PROJECTS = [
  { title: "Calm Games", category: "Websites", kind: "Web app", image: "calm-games.png", video: "",
    blurb: "Gentle, ad-free, low-stimulation games for people recovering from brain injuries, dealing with anxiety, or just wanting a few calm moments.",
    links: [["Visit site", "https://calm-recovery-games.netlify.app/"]] },
  { title: "Claytime", category: "Websites", kind: "Web app", image: "claytime.png", video: "",
    blurb: "A Strava-style stat card for pottery sessions. Enter what you made and how long you worked, and get a card ready to share on Instagram.",
    links: [["claytime.art", "https://claytime.art"]] },
  { title: "Font Pair Tester", category: "Apps", kind: "Web app · Design tool", image: "", video: "",
    blurb: "A free tool to try heading and body font pairings on your own words, then copy the code. 18 pairings, saved favourites and share links.",
    links: [["Try it", "font-tester.html"]] },
  { title: "Remind Me", category: "Apps", kind: "Chrome extension", image: "remindme.png", video: "",
    blurb: "Reminders that are nicer to get. A small dog or cat walks onto your screen carrying your note at the time you set.",
    links: [["See how it works", "remind-me.pdf"]] },
  { title: "Weekly Order Automation", category: "Automation", kind: "Client work · Apps Script", image: "", video: "",
    blurb: "A Google Apps Script for a retail client that builds weekly orders across several stores and suppliers, replacing a manual spreadsheet routine.",
    links: [] },
  { title: "Portfolio Tracker", category: "Data", kind: "Personal tool · Google Sheets", image: "", video: "",
    blurb: "My own investment tracker for global holdings, built step by step in Google Sheets so every number is visible and easy to understand.",
    links: [] }
];
/* ===== End of edit area ===== */

const LABEL = { All: "All", Websites: "Websites", Automation: "Automation", Data: "Data", Apps: "Apps & extensions" };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let active = "All";

/* Smooth scrolling (Lenis). If it can't load, the page scrolls normally. */
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
function scrollToEl(el) {
  if (lenis) lenis.scrollTo(el, { offset: -50 });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

/* Work: filters and list */
function media(p) {
  if (p.video) {
    return `<div class="media"><video muted loop playsinline preload="none"${p.image ? ` poster="${esc(p.image)}"` : ""} aria-label="${esc(p.title)} preview"><source src="${esc(p.video)}" type="video/mp4"></video></div>`;
  }
  if (p.image) {
    return `<div class="media"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" onerror="this.parentNode.classList.add('empty'); this.remove()"></div>`;
  }
  return `<div class="media empty" aria-hidden="true"></div>`;
}
function renderFilters() {
  const cats = ["All", ...new Set(PROJECTS.map(p => p.category))];
  $("filters").innerHTML = cats.map(c => {
    const n = c === "All" ? PROJECTS.length : PROJECTS.filter(p => p.category === c).length;
    return `<button type="button" data-c="${esc(c)}" aria-pressed="${c === active}">${esc(LABEL[c] || c)}<sup>${n}</sup></button>`;
  }).join("");
}
function renderList() {
  const list = active === "All" ? PROJECTS : PROJECTS.filter(p => p.category === active);
  $("list").innerHTML = list.map(p => `
    <article class="proj gutter">
      ${media(p)}
      <div><h3>${esc(p.title)}</h3><span class="kind">${esc(p.kind)}</span></div>
      <p>${esc(p.blurb)}</p>
      <div class="links">${p.links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])} ↗</a>`).join("")}</div>
    </article>`).join("");
  watchVideos();
}
$("filters").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  active = b.dataset.c; renderFilters(); renderList();
});

/* Videos play only while they are on screen */
const videoWatcher = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  entries.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && !reduce) { v.preload = "auto"; v.play().catch(() => {}); }
    else v.pause();
  });
}, { threshold: .35 }) : null;
function watchVideos() {
  document.querySelectorAll(".media video").forEach(v => {
    if (videoWatcher) videoWatcher.observe(v);
    v.addEventListener("error", () => v.parentNode.classList.add("empty"), { once: true });
  });
}
renderFilters(); renderList();

/* Hero: fit the big lines to the full width */
function fit(el) {
  const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  el.style.width = "";
  const avail = el.clientWidth - pad;
  el.style.fontSize = "100px";
  el.style.width = "max-content";
  const inner = el.getBoundingClientRect().width - pad;
  el.style.width = "";
  el.style.fontSize = Math.floor(100 * avail / inner * .995) + "px";
}
const fitAll = () => { fit($("bigline")); fit(document.querySelector(".say")); };
fitAll();
document.fonts && document.fonts.ready.then(fitAll);
addEventListener("resize", fitAll);

/* Hero: a grid of short lines that slowly turn, and point at the cursor */
const cv = $("lines"), ctx = cv.getContext("2d");
let W = 0, H = 0, mx = -9999, my = -9999, t0 = performance.now();
function size() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function draw(now) {
  const t = (now - t0) / 1000;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "#121212"; ctx.fillStyle = "#121212"; ctx.lineCap = "round";
  const gap = W < 640 ? 26 : 32;
  const cols = Math.ceil(W / gap) + 1, rows = Math.ceil(H / gap) + 1;
  const ox = (W - (cols - 1) * gap) / 2, oy = (H - (rows - 1) * gap) / 2;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = ox + i * gap, y = oy + j * gap;
      const dx = mx - x, dy = my - y, d = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - d / 260);
      const idle = Math.sin(i * .35 + t * .6) + Math.cos(j * .3 - t * .45);
      const a = near > 0 ? Math.atan2(dy, dx) * near + idle * (1 - near) : idle;
      const len = gap * (.28 + .32 * near);
      ctx.lineWidth = 1 + near * 1.2;
      ctx.globalAlpha = .35 + .55 * near;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * len, y - Math.sin(a) * len);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
      if ((i + j * 3) % 11 === 0) { ctx.globalAlpha = .7; ctx.fillRect(x - 2, y - 2, 4, 4); }
    }
  }
  ctx.globalAlpha = 1;
  if (!reduce) requestAnimationFrame(draw);
}
const hero = document.querySelector(".hero");
hero.addEventListener("mousemove", e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (reduce) draw(performance.now()); });
hero.addEventListener("mouseleave", () => { mx = my = -9999; });
size(); addEventListener("resize", () => { size(); if (reduce) draw(performance.now()); });
requestAnimationFrame(draw);

/* Year */
$("year").textContent = new Date().getFullYear();

/* Contact */
$("email").textContent = CONTACT_EMAIL;
$("copy").addEventListener("click", () => {
  const b = $("copy");
  const done = () => { b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy", 1500); };
  const pick = () => window.getSelection().selectAllChildren($("email"));
  if (navigator.clipboard) navigator.clipboard.writeText(CONTACT_EMAIL).then(done).catch(pick); else pick();
});
$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target, note = $("note"), btn = form.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Sending…";
  try {
    await fetch(FORM_URL, { method: "POST", mode: "no-cors", body: new URLSearchParams(new FormData(form)) });
    form.reset();
    note.textContent = "Thanks! Your message was sent.";
  } catch (err) {
    note.textContent = "Something went wrong. Please email me directly.";
  }
  btn.disabled = false; btn.textContent = "Send";
});

/* Pricing opens at #pricing (its own tab); everything else is the main page */
function route() {
  const onPricing = location.hash === "#pricing";
  $("home").hidden = onPricing;
  $("pricing").hidden = !onPricing;
  if (!onPricing) { size(); fitAll(); }
  if (onPricing || location.hash === "#home" || !location.hash) {
    if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    return;
  }
  const target = document.querySelector(location.hash);
  if (target) scrollToEl(target);
}
addEventListener("hashchange", route);
route();
}
