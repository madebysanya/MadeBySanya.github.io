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

/* Big lines: fit to the width. SIZE below 1 makes them a little smaller. */
const SIZE = .96;
function fit(el) {
  const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  el.style.width = "";
  const avail = el.clientWidth - pad;
  el.style.fontSize = "100px";
  el.style.width = "max-content";
  const inner = el.getBoundingClientRect().width - pad;
  el.style.width = "";
  el.style.fontSize = Math.floor(100 * avail / inner * SIZE) + "px";
}
const fitAll = () => { fit($("bigline")); fit(document.querySelector(".say")); };
fitAll();
document.fonts && document.fonts.ready.then(fitAll);
addEventListener("resize", fitAll);

/* Hero: hover a letter to change its font. Letters near your cursor stretch a little. */
const big = $("bigline");
const FONTS = ["f1", "f2", "f3"];
big.innerHTML = [..."Creativity+Technology"].map(c => c === "+"
  ? '<span class="plus" aria-hidden="true">+</span>'
  : `<span class="ch" aria-hidden="true">${c}</span>`).join("");
const letters = [...big.querySelectorAll(".ch")];
function lockWidths() {
  letters.forEach(l => { l.classList.remove(...FONTS); l.style.width = ""; l.style.transform = ""; });
  fitAll();
  letters.forEach(l => { l.style.width = l.getBoundingClientRect().width + "px"; });
}
big.addEventListener("pointerover", e => {
  const l = e.target.closest(".ch");
  if (!l) return;
  const cur = FONTS.findIndex(f => l.classList.contains(f));
  l.classList.remove(...FONTS);
  const next = cur + 1;
  if (next < FONTS.length) l.classList.add(FONTS[next]);
});
big.addEventListener("pointermove", e => {
  if (reduce) return;
  letters.forEach(l => {
    const r = l.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2));
    l.style.transform = `scaleY(${(1 + .18 * Math.max(0, 1 - d / 170)).toFixed(3)})`;
  });
});
big.addEventListener("pointerleave", () => letters.forEach(l => { l.style.transform = ""; }));
lockWidths();
document.fonts && document.fonts.ready.then(lockWidths);
addEventListener("resize", lockWidths);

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
  if (!onPricing) lockWidths();
  if (onPricing || location.hash === "#home" || !location.hash) { scrollTo(0, 0); return; }
  const target = document.querySelector(location.hash);
  if (target) target.scrollIntoView();
}
addEventListener("hashchange", route);
route();
}
