{
/* ===== Edit here =====
   PROJECTS: in the order you want them shown.
   short: the one line shown under the name in the list.
   image: a screenshot in your repo, e.g. "claytime.png". Take them all at the same browser size so the pictures match.
   video: a short screen recording, e.g. "calmgames.mp4" (optional). It only plays on the description page.
   bg:    the soft colour of the card behind the screenshot (optional).
   links: [["Link text", "url"], ...]
*/
const CONTACT_EMAIL = "websitesbyphoenix@gmail.com";
const FORM_URL = "https://script.google.com/macros/s/AKfycbxAilEFkmKD-XmewAXBXoWUEQzhmugh5RpJ2DS3LnnhEJhu8VntLi6pG8iaudnDHaH3/exec";

const PROJECTS = [
  { title: "Calm Games", short: "Low stimulation games web app",
    category: "Websites", kind: "Web app", image: "calm-games.png", video: "calmgames.mp4", bg: "#ecdfdb",
    blurb: "Gentle, ad-free, low-stimulation games for people recovering from brain injuries, dealing with anxiety, or just wanting a few calm moments.",
    links: [["Visit site", "https://calm-recovery-games.netlify.app/"]] },
  { title: "Claytime", short: "Strava but for pottery. Share your time on the wheel or handbuilding on social media.",
    category: "Websites", kind: "Web app", image: "claytime.png", video: "", bg: "#ddd7d0",
    blurb: "A Strava-style stat card for pottery sessions. Enter what you made and how long you worked, and get a card ready to share on Instagram.",
    links: [["claytime.art", "https://claytime.art"]] },
  { title: "Font Pair Tester", short: "Try heading and body font pairings on your own words",
    category: "Apps", kind: "Web app · Design tool", image: "fonts.jpg", video: "", bg: "#e3e0ef",
    blurb: "A free tool to try heading and body font pairings on your own words, then copy the code. 18 pairings, saved favourites and share links.",
    links: [["Try it", "font-tester.html"]] },
  { title: "Remind Me", short: "A Chrome extension where a little dog or cat delivers your reminders",
    category: "Apps", kind: "Chrome extension", image: "remindme.png", video: "", bg: "#dfe7df",
    blurb: "Reminders that are nicer to get. A small dog or cat walks onto your screen carrying your note at the time you set.",
    links: [["See how it works", "remind-me.pdf"]] }
];
/* ===== End of edit area ===== */

/* Safety net: if anything in this file ever breaks, still show all the content and hide the logo screen */
addEventListener("error", () => {
  document.documentElement.classList.remove("anim");
  const r = document.getElementById("reveal"); if (r) r.classList.add("done");
});

const LABEL = { All: "All", Websites: "Websites", Automation: "Automation", Data: "Data", Apps: "Apps & extensions" };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Work: a grid of pictures. Click one and it opens on the same page. */
/* A project's picture: its screenshot framed like a small browser window on a soft coloured card.
   The window takes the exact shape of the screenshot, so nothing is cut off.
   The video (if any) is only used on the description page. */
function media(p, cls = "media", withVideo = false) {
  const bg = p.bg ? ` style="--bg:${esc(p.bg)}"` : "";
  const useVideo = withVideo && p.video && !reduce;
  if (!p.image && !useVideo) return `<div class="${cls} empty"${bg}><span>${esc(p.title)}</span></div>`;
  const shape = (w, h) => `this.closest('.shot').style.setProperty('--ar', ${w} / ${h})`;
  const inner = useVideo
    ? `<video muted loop playsinline autoplay preload="auto"${p.image ? ` poster="${esc(p.image)}"` : ""} onloadedmetadata="${shape("this.videoWidth", "this.videoHeight")}" aria-hidden="true"><source src="${esc(p.video)}" type="video/mp4"></video>`
    : `<img src="${esc(p.image)}" alt="" onload="${shape("this.naturalWidth", "this.naturalHeight")}" onerror="this.remove()">`;
  return `<div class="${cls}"${bg}><div class="shot"><div class="pic">${inner}</div></div></div>`;
}
function renderList() {
  $("view").innerHTML = PROJECTS.map((p, k) => media(p).replace('<div class="media', `<div data-i="${k}" class="media`)).join("");
  $("plist").innerHTML = PROJECTS.map((p, k) => `
    <li><button type="button" data-i="${k}"><span class="thumb">${media(p)}</span><strong>${esc(p.title)}</strong><span>${esc(p.short || "")}</span></button></li>`).join("");
  show(0);
  watchReveals();
}
/* Show one project in the big picture: its name darkens and its picture fades in */
let current = 0;
function show(k) {
  current = +k;
  document.querySelectorAll("#plist button").forEach(b => b.classList.toggle("on", +b.dataset.i === current));
  document.querySelectorAll("#view .media").forEach(m => m.classList.toggle("on", +m.dataset.i === current));
  $("view").setAttribute("aria-label", "Open " + PROJECTS[current].title);
  $("pcap").textContent = PROJECTS[current].title + " · " + PROJECTS[current].kind;
}

/* Things slide or wipe into view the first time they scroll onto the screen */
const canAnimate = !reduce && "IntersectionObserver" in window;
if (canAnimate) document.documentElement.classList.add("anim");
const revealWatcher = canAnimate ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); revealWatcher.unobserve(en.target); } });
}, { threshold: .15 }) : null;
function watchReveals() {
  if (revealWatcher) document.querySelectorAll(".preview:not(.in), .do-row:not(.in), .say:not(.in)").forEach(el => revealWatcher.observe(el));
}
renderList();

/* Project detail: the picture grows from where it was into the left half; the words come in on the right */
const detail = $("detail");
let openTile = null;
function openProject(k, from) {
  const p = PROJECTS[k], tile = from;
  openTile = from;
  $("d-media").outerHTML = media(p, "d-media", true).replace("<div class=\"d-media", '<div id="d-media" class="d-media');
  $("d-title").textContent = p.title;
  const rows = [["Info", p.blurb], ["Type", p.kind], ["Category", LABEL[p.category] || p.category]];
  $("d-rows").innerHTML = rows.map(([k, v], i) => `<div class="reveal-row" style="--d:${i + 1}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  $("d-links").innerHTML = p.links.map(l => `<a class="btn" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])} ↗</a>`).join("");
  $("d-title").className = "reveal-row"; $("d-title").style.setProperty("--d", 0);
  $("d-links").className = "d-links reveal-row"; $("d-links").style.setProperty("--d", rows.length + 1);
  detail.hidden = false; document.body.classList.add("locked");
  const dm = $("d-media"), v = dm.querySelector("video"); if (v && !reduce) v.play().catch(() => {});
  requestAnimationFrame(() => {
    detail.classList.add("open");
    if (reduce) return;
    const from = tile.getBoundingClientRect(), to = dm.getBoundingClientRect();
    const fly = document.createElement("div"); fly.className = "fly";
    fly.innerHTML = (tile.querySelector(".media.on") || tile.querySelector(".media")).outerHTML.replace(" on\"", "\"");
    document.body.appendChild(fly);
    dm.style.visibility = "hidden";
    fly.animate([
      { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" },
      { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px" }
    ], { duration: 650, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }).onfinish = () => { dm.style.visibility = ""; fly.remove(); };
    detail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  });
  $("d-close").focus({ preventScroll: true });
}
function closeProject() {
  if (detail.hidden) return;
  const done = () => { detail.hidden = true; detail.classList.remove("open"); document.body.classList.remove("locked"); const v = detail.querySelector("video"); if (v) v.pause(); if (openTile) openTile.focus({ preventScroll: true }); };
  if (reduce) return done();
  detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = function () { done(); this.cancel(); };
}
/* Hover a name to preview it; click a name or the picture to open the description */
$("plist").addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b && e.pointerType === "mouse") show(b.dataset.i); });
$("plist").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const k = +b.dataset.i, small = matchMedia("(max-width: 900px)").matches;
  if (small) return openProject(k, b.querySelector(".thumb"));
  show(k); openProject(k, $("view"));
});
$("view").addEventListener("click", () => openProject(current, $("view")));
$("d-close").addEventListener("click", closeProject);
addEventListener("keydown", e => { if (e.key === "Escape") closeProject(); });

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
  const done = () => { b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy", 1000); };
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
  const pricing = $("pricing"), onPricing = !!pricing && location.hash === "#pricing";
  $("home").hidden = onPricing;
  if (pricing) pricing.hidden = !onPricing;
  if (!onPricing) { size(); fitAll(); }
  if (onPricing || location.hash === "#home" || !location.hash) { scrollTo(0, 0); return; }
  const target = document.querySelector(location.hash);
  if (target) target.scrollIntoView();
}
addEventListener("hashchange", route);
route();

/* Opening reveal: the logo shows on its own for a moment, then glides into the top bar.
   Plays every time the page loads. Skipped on the pricing page and for people who turn off animations. */
(() => {
  const rv = $("reveal"), rl = $("rlogo"), hl = $("hlogo");
  if (reduce || location.hash === "#pricing" || !rl.animate) { rv.classList.add("done"); return; }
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
