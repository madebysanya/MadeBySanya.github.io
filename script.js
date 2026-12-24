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

/* Work: filters and cards */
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
  $("filters").innerHTML = cats.map(c =>
    `<button type="button" data-c="${esc(c)}" aria-pressed="${c === active}">${esc(LABEL[c] || c)}</button>`).join("");
}
function renderList() {
  const list = active === "All" ? PROJECTS : PROJECTS.filter(p => p.category === active);
  $("list").innerHTML = list.map(p => `
    <article class="card">
      ${media(p)}
      <h3>${esc(p.title)}</h3>
      <span class="kind">${esc(p.kind)}</span>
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

/* Big lines: fit to the width. The number is how much of the width they fill (1 = all of it). */
function fit(el, SIZE, maxH) {
  const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  el.style.width = "";
  const avail = el.clientWidth - pad;
  el.style.fontSize = "100px";
  el.style.width = "max-content";
  const inner = el.getBoundingClientRect().width - pad;
  el.style.width = "";
  el.style.fontSize = Math.floor(Math.min(100 * avail / inner * SIZE, maxH || 9999)) + "px";
}
const fitAll = () => { fit(document.querySelector(".say"), .96); };
fitAll();
document.fonts && document.fonts.ready.then(fitAll);
addEventListener("resize", fitAll);

/* Hero: stacked geometric waves. A soft beam of light drifts across them;
   wherever it passes (or wherever your cursor is), the lines bend and split
   into faint prism colours. Click to send a pulse through the waves. */
const cv = $("lines"), ctx = cv.getContext("2d");
let W = 0, H = 0, mx = -9999, my = -9999, pulses = [], t0 = performance.now();
const GAP = 16, STEP = 22;                      /* line spacing, corner spacing */
const PRISM = ["rgba(255,70,140,.75)", "rgba(255,190,40,.75)", "rgba(40,170,255,.75)"];
function size() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function draw(now) {
  const t = reduce ? 0 : (now - t0) / 1000;
  ctx.clearRect(0, 0, W, H);
  const hasCursor = mx > -999;
  const lx = hasCursor ? mx : W * (.5 + .38 * Math.sin(t * .17)), ly = hasCursor ? my : H * (.45 + .2 * Math.sin(t * .23));
  const R = Math.max(140, Math.min(W, H) * .32);
  pulses = pulses.filter(p => t - p.t < 2.4);
  const n = Math.ceil(H / GAP) + 2;
  for (let j = -1; j < n; j++) {
    const y0 = j * GAP;
    const pts = [];
    for (let x = -STEP; x <= W + STEP; x += STEP) {
      let dy = 7 * Math.sin(x * .011 + t * .6 + j * .32) + 4 * Math.sin(x * .027 - t * .4 + j * .11);
      const dx = x - lx, dyl = y0 - ly, d2 = dx * dx + dyl * dyl;
      const inf = Math.exp(-d2 / (R * R));
      dy += (dyl >= 0 ? 1 : -1) * inf * 22;    /* lines part around the light */
      for (const p of pulses) {
        const d = Math.hypot(x - p.x, y0 - p.y), front = (t - p.t) * 420;
        dy += Math.exp(-((d - front) ** 2) / 900) * 14 * (1 - (t - p.t) / 2.4);
      }
      pts.push([x, y0 + dy, inf]);
    }
    /* prism split: three thin coloured copies that fan out where the light is strongest
       and fade back into the ink line at the edges */
    ctx.lineWidth = 1;
    for (const [lo, hi, a] of [[.02, .12, .25], [.12, .35, .55], [.35, 2, .9]]) {
      PRISM.forEach((col, k) => {
        const off = (k - 1) * 5;
        ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.beginPath();
        for (let i = 1; i < pts.length; i++) {
          const [x1, y1, f1] = pts[i - 1], [x2, y2, f2] = pts[i], f = (f1 + f2) / 2;
          if (f < lo || f >= hi) continue;
          ctx.moveTo(x1, y1 + off * f1); ctx.lineTo(x2, y2 + off * f2);
        }
        ctx.stroke();
      });
    }
    /* the ink line on top */
    ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(18,18,18,.42)"; ctx.lineWidth = 1.1;
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }
  if (!reduce) requestAnimationFrame(draw);
}
const hero = document.querySelector(".hero");
hero.addEventListener("pointermove", e => {
  const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
  if (reduce) draw(performance.now());
});
hero.addEventListener("pointerleave", () => { mx = my = -9999; if (reduce) draw(performance.now()); });
hero.addEventListener("pointerdown", e => {
  const r = cv.getBoundingClientRect();
  pulses.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: (performance.now() - t0) / 1000 });
});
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
  if (onPricing || location.hash === "#home" || !location.hash) { scrollTo(0, 0); return; }
  const target = document.querySelector(location.hash);
  if (target) target.scrollIntoView();
}
addEventListener("hashchange", route);
route();

/* Opening reveal: the logo shows on its own for a moment, then glides into the top bar.
   Plays once per visit, and is skipped for people who turn off animations
   or who land straight on a section like #pricing. */
(() => {
  const rv = $("reveal"), rl = $("rlogo"), hl = $("hlogo");
  let seen = false;
  try { seen = sessionStorage.getItem("revealSeen") === "1"; sessionStorage.setItem("revealSeen", "1"); } catch (e) {}
  if (seen || reduce || location.hash || !rl.animate) { rv.classList.add("done"); return; }
  document.body.classList.add("revealing");
  hl.style.opacity = 0;
  rl.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "ease-out", fill: "forwards" });
  setTimeout(() => {
    const a = rl.getBoundingClientRect(), b = hl.getBoundingClientRect();
    const s = b.height / a.height, dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    rl.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], { duration: 900, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
    rv.animate([{ backgroundColor: "rgba(246,244,250,1)" }, { backgroundColor: "rgba(246,244,250,0)" }], { duration: 700, delay: 250, fill: "forwards" });
    setTimeout(() => document.body.classList.remove("revealing"), 350);
    setTimeout(() => { hl.style.opacity = 1; rv.classList.add("done"); }, 900);
  }, 1500);
})();
}
