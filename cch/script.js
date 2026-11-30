(() => {
"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const inr = n => "₹" + n;
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, "-");
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const ICONS = {
 burger:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M8 28a24 19 0 0 1 48 0z"/><path d="M6 32q6 6 13 0t13 0 13 0 13 0v3H6z"/><rect x="8" y="37" width="48" height="7" rx="3.5"/><path d="M8 47h48v2a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z"/><g class="face"><circle cx="24" cy="19" r="3"/><circle cx="40" cy="19" r="3"/><path d="M28 23.5q4 4.5 8 0"/></g></svg>',
 fries:'<svg viewBox="0 0 64 64" fill="currentColor"><rect x="17" y="6" width="6" height="28" rx="3"/><rect x="26" y="3" width="6" height="30" rx="3"/><rect x="35" y="7" width="6" height="27" rx="3"/><rect x="43" y="10" width="6" height="24" rx="3"/><path d="M12 28h40l-5 32H17z"/><g class="face"><circle cx="26" cy="40" r="3"/><circle cx="38" cy="40" r="3"/><path d="M28 46q4 4.5 8 0"/></g></svg>',
 leg:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M40 6c10 0 18 8 16 18-1 8-8 14-16 14-3 0-6-1-8-2L20 48l-5-1-1-5 12-12c-1-2-2-5-2-8C24 14 31 6 40 6z"/><circle cx="12" cy="52" r="5"/><circle cx="19" cy="57" r="5"/><g class="face"><circle cx="37" cy="18" r="3"/><circle cx="47" cy="18" r="3"/><path d="M38.5 25q3.5 4 7 0"/></g></svg>',
 pizza:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M32 60 6 18a44 44 0 0 1 52 0z"/><circle class="acc" cx="32" cy="46" r="3.6"/><g class="face"><circle cx="24" cy="24" r="3"/><circle cx="40" cy="24" r="3"/><path d="M28 30q4 4.5 8 0"/></g></svg>',
 wrap:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M10 22 44 8l12 20-30 28z"/><path class="acc" d="M14 18c8-8 18-8 26-4l-6 6z"/><g class="face" transform="rotate(-24 34 34)"><circle cx="28" cy="33" r="3"/><circle cx="40" cy="33" r="3"/><path d="M31 39q3 4 6 0"/></g></svg>',
 bowl:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M6 30h52c0 14-10 24-26 24S6 44 6 30z"/><path d="M22 8q-4 6 0 10M32 5q-4 7 0 12M42 8q-4 6 0 10" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><g class="face"><circle cx="24" cy="37" r="3"/><circle cx="40" cy="37" r="3"/><path d="M28 43q4 4.5 8 0"/></g></svg>'};
ICONS.flame='<svg viewBox="0 0 64 64" fill="currentColor"><path d="M32 4c2 10 14 16 14 32a14 14 0 0 1-28 0c0-8 4-12 8-16 0 6 3 8 5 8-2-8-1-16 1-24z"/></svg>';
ICONS.chili='<svg viewBox="0 0 64 64" fill="currentColor"><path d="M46 12C44 30 34 48 12 54c20 4 42-6 42-30 0-6-3-10-8-12z"/><path d="M46 12c0-5 3-8 8-8" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
ICONS.leaf='<svg viewBox="0 0 64 64" fill="currentColor"><path d="M8 54C8 24 24 8 56 8c0 30-16 46-48 46z"/><path d="M12 52 40 24" stroke="#F5C518" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
ICONS.grid='<svg viewBox="0 0 64 64" fill="currentColor"><rect x="6" y="6" width="23" height="23" rx="7"/><rect x="35" y="6" width="23" height="23" rx="7"/><rect x="6" y="35" width="23" height="23" rx="7"/><rect x="35" y="35" width="23" height="23" rx="7"/></svg>';
const ICON_OF = {"Shawarma":"wrap","Burgers":"burger","Wraps":"wrap","Pizza":"pizza","Fries":"fries","Tacos & Pockets":"wrap","Chicken & Popcorn":"leg","Baked Bowls":"bowl"};
document.querySelectorAll("[data-ico]").forEach(e => e.innerHTML = ICONS[e.dataset.ico]);


// ---------------------------------------------------------------- footer
$("#branches").innerHTML = CONFIG.branches.map(b => `<div><b>${esc(b.name)}</b><span>${esc(b.addr)}</span><span class="lk"><a href="tel:+${b.wa}">Call ${b.wa.slice(2, 7)} ${b.wa.slice(7)}</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Chicken Craving Hub " + b.addr)}" target="_blank" rel="noopener">Get directions</a></span></div>`).join("");
$("#owners").innerHTML = "Owners: " + CONFIG.owners.map(o => `<a href="https://instagram.com/${o}" target="_blank" rel="noopener">@${o}</a>`).join(" · ");

// ---------------------------------------------------------------- menu data and cart state
const MAXQ = 20;
const items = MENU.flatMap(([c, , l]) => l.map(([n, p, note = "", f = "", img]) => ({c, n, note, f, img, sizes: Array.isArray(p) ? p : null, from: Array.isArray(p) ? p[0][1] : p})));
items.forEach((i, k) => { i.k = k; });
const byName = new Map(items.map(i => [i.n, i]));
const addonOf = n => CONFIG.addons.find(a => a[0] === n);
const keyOf = l => [l.n, l.size, [...l.ads].sort().join("+")].join("|");
// A saved cart never trusts old prices or items: lines are rebuilt from the current menu every time.
function sanitize(raw) {
  const out = new Map();
  (Array.isArray(raw) ? raw : []).forEach(l => {
    const i = l && byName.get(l.n); if (!i) return;
    const size = i.sizes ? (i.sizes.some(s => s[0] === l.size) ? l.size : i.sizes[0][0]) : "";
    const ads = [...new Set((Array.isArray(l.ads) ? l.ads : []).filter(addonOf))];
    const line = {n: i.n, size, ads, q: Math.max(1, Math.min(Math.floor(+(l.q != null ? l.q : l.qty)) || 1, MAXQ))};
    const k = keyOf(line), ex = out.get(k);
    if (ex) ex.q = Math.min(MAXQ, ex.q + line.q); else out.set(k, line);
  });
  return [...out.values()];
}
let cart = sanitize(store.get("cch-cart-v2", null) || store.get("cch-cart", []));
const saveCart = () => store.set("cch-cart-v2", cart);
const unit = l => { const i = byName.get(l.n); return (i.sizes ? i.sizes.find(s => s[0] === l.size)[1] : i.from) + l.ads.reduce((s, a) => s + addonOf(a)[1], 0); };
const count = () => cart.reduce((s, l) => s + l.q, 0), total = () => cart.reduce((s, l) => s + unit(l) * l.q, 0);
let branch = store.get("cch-branch2", -1); if (!(Number.isInteger(branch) && branch >= 0 && branch < CONFIG.branches.length)) branch = -1;
const F = Object.assign({mode: "delivery", name: "", phone: "", a1: "", a2: "", a3: "", tag: "Home", save: true, pay: "upi"}, store.get("cch-form", {}));
if (F.address && !F.a1 && !F.a2) F.a2 = String(F.address); delete F.address;
if (!["Home", "Work", "Other"].includes(F.tag)) F.tag = "Home";
if (F.mode !== "pickup") F.mode = "delivery";
if (F.pay !== "cash") F.pay = "upi";
let note = "", errs = {}, doneUrl = null;
const saveForm = () => store.set("cch-form", {mode: F.mode, name: F.name, phone: F.phone, a1: F.a1, a2: F.a2, a3: F.a3, tag: F.tag, save: F.save, pay: F.pay});
let pin = null, geo = "idle", geoMsg = "", saved = store.get("cch-addrs", []); if (!Array.isArray(saved)) saved = [];
const addrText = () => [F.a1.trim(), F.a2.trim(), F.a3.trim() ? "Near " + F.a3.trim() : "", "Ahmedabad"].filter(Boolean).join(", ");
// payment helpers: UPI is only offered for a branch whose UPI ID in menu.js looks valid
let pend = null, view = "cart";
const sig = () => cart.map(l => keyOf(l) + "x" + l.q).join(",") + "|" + branch + "|" + total();
const VPA = /^[\w.\-]{2,}@[A-Za-z][\w.\-]{1,}$/;
const upiOf = i => { const v = i >= 0 && CONFIG.branches[i] ? String(CONFIG.branches[i].upi || "").trim() : ""; return VPA.test(v) ? v : ""; };
const payMode = () => F.pay === "upi" && upiOf(branch) ? "upi" : "cash";
const cashLabel = () => F.mode === "pickup" ? "Pay at the shop" : "Cash on delivery";
const newRef = () => (Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 36).toString(36)).toUpperCase();
const upiLink = p => "upi://pay?pa=" + p.vpa + "&pn=" + encodeURIComponent(CONFIG.payee || CONFIG.brand) + "&am=" + p.amount.toFixed(2) + "&cu=INR&tn=" + encodeURIComponent("CCH order " + p.ref);
const phone10 = () => F.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
function dropPend() { pend = null; try { localStorage.removeItem("cch-pending"); } catch (e) {} }
{ const p = store.get("cch-pending", null); pend = p && p.sig && Date.now() - p.t < 2 * 3600e3 ? p : null; if (pend && pend.sig !== sig()) dropPend(); }

// ---------------------------------------------------------------- toast, crumbs, fly-to-cart
let toastT;
function toast(t) { let e = $("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast"; e.className = "toast"; e.setAttribute("role", "status"); document.body.append(e); }
  e.textContent = t; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 1800); }
function burst(el) { if (calm() || !el) return; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let k = 0; k < 10; k++) { const d = document.createElement("i"); d.className = "crumbp"; d.style.left = cx + "px"; d.style.top = cy + "px"; document.body.append(d);
    const a = Math.PI * 2 * k / 10 + Math.random() * .5, m = 30 + Math.random() * 34;
    d.animate([{transform: "translate(-50%,-50%) scale(1)", opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * m}px),calc(-50% + ${Math.sin(a) * m}px)) scale(.3)`, opacity: 0}], {duration: 600 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.3,1)"}).onfinish = () => d.remove(); } }
function fly(from) { if (calm() || !from) return; const a = from.getBoundingClientRect(), t = $("#ordbtn").getBoundingClientRect(); if (!a.width || !t.width) return;
  const d = document.createElement("div"); d.className = "fly"; d.style.left = d.style.top = "0"; document.body.append(d);
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = t.left + t.width / 2, y1 = t.top + t.height / 2, c = "translate(-50%,-50%)";
  d.animate([{transform: `translate(${x0}px,${y0}px) ${c} scale(1)`}, {transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 80}px) ${c} scale(1.25)`, offset: .5}, {transform: `translate(${x1}px,${y1}px) ${c} scale(.4)`, opacity: .5}], {duration: 700, easing: "cubic-bezier(.45,0,.55,1)"}).onfinish = () => d.remove(); }

// ---------------------------------------------------------------- menu
const dot = f => `<span class="dot ${f.includes("v") ? "v" : ""}" title="${f.includes("v") ? "Veg" : "Non-veg"}"></span>`;
const flags = {v: false, s: false, b: false};
function render() {
  const q = $("#q").value.trim().toLowerCase(), seen = new Set(); let any = false;
  $("#list").innerHTML = MENU.map(([c, sub], ci) => {
    const rows = items.filter(i => i.c === c && i.n.toLowerCase().includes(q) && Object.keys(flags).every(k => !flags[k] || i.f.includes(k)));
    if (!rows.length) return ""; any = true; seen.add(slug(c));
    return `<section class="cat tone${ci % 3}" id="${slug(c)}"><h2>${esc(c)}</h2><p>${esc(sub)}</p><div class="grid">${rows.map(i => `
      <article class="item rv" data-k="${i.k}"><button type="button" class="hit" aria-label="Customise ${esc(i.n)}, ${i.sizes ? "from " : ""}${inr(i.from)}"></button>${i.img ? `<img src="${esc(i.img)}" alt="" loading="lazy" width="400" height="300">` : `<span class="ic">${ICONS[ICON_OF[i.c]]}</span>`}
      ${i.f.includes("b") ? `<span class="tag">Best seller</span>` : ""}<b>${dot(i.f)}${esc(i.n)}</b>${i.note ? `<small>${esc(i.note)}</small>` : ""}
      <span class="foot"><span class="price">${i.sizes ? "<em>from </em>" : ""}${inr(i.from)}</span><button type="button" class="plus" aria-label="Add ${esc(i.n)} to cart"></button></span></article>`).join("")}</div></section>`;
  }).join("");
  $("#none").hidden = any;
  $$(".bar a").forEach(a => { a.style.display = seen.has(a.getAttribute("href").slice(1)) ? "" : "none"; });
  $$(".rv").forEach(el => io.observe(el)); mark(); syncCards();
}
$("#cats").innerHTML = MENU.map(([c]) => `<a href="#${slug(c)}">${esc(c)}</a>`).join("");
let qT; $("#q").addEventListener("input", () => { clearTimeout(qT); qT = setTimeout(render, 120); });
$("#q").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });

const TILES = [["all", "Everything", "grid"], ["b", "Best sellers", "flame"], ["s", "Spicy", "chili"], ["v", "Veg", "leaf"]];
$("#tiles").innerHTML = TILES.map(([k, l, ic]) => `<button type="button" class="tile ${k === "all" ? "on" : ""}" data-k="${k}" aria-pressed="${k === "all"}"><span class="ti">${ICONS[ic]}</span><span><b>${l}</b><small>${k === "all" ? items.length : items.filter(i => i.f.includes(k)).length} items</small></span></button>`).join("");
function pick(k) { Object.keys(flags).forEach(x => { flags[x] = x === k; }); $$(".tile").forEach(t => { const on = t.dataset.k === k || (k === "all" && t.dataset.k === "all"); t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); }); render(); }
$("#tiles").addEventListener("click", e => { const t = e.target.closest(".tile"); if (t) pick(t.dataset.k); });
$$("[data-pick]").forEach(a => a.addEventListener("click", () => pick(a.dataset.pick)));

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -6% 0px"});
// the active category follows the scroll position, measured from the bottom of the sticky header
function mark() { const lim = $(".bar").getBoundingClientRect().bottom + 24; let cur = null;
  $$(".cat").forEach(el => { if (el.getBoundingClientRect().top <= lim) cur = el; });
  let on = null; $$(".bar a").forEach(a => { const is = !!cur && a.getAttribute("href") === "#" + cur.id; a.classList.toggle("on", is); if (is) on = a; });
  if (on && on !== mark.last) { mark.last = on; const c = $("#cats"); c.scrollTo({left: on.offsetLeft - c.clientWidth / 2 + on.offsetWidth / 2, behavior: calm() ? "auto" : "smooth"}); } }
let tick = false;
addEventListener("scroll", () => { if (tick) return; tick = true; requestAnimationFrame(() => { mark(); $("#prog").style.setProperty("--p", Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); tick = false; }); }, {passive: true});
// header turns solid after the hero; hero animations pause while it is off screen
new IntersectionObserver(([e]) => { document.body.classList.toggle("scrolled", !e.isIntersecting); document.body.classList.toggle("hero-off", !e.isIntersecting); }, {rootMargin: "-70px 0px 0px 0px"}).observe($("#top"));

// ---------------------------------------------------------------- overlays (item sheet + cart): focus, scroll lock, Esc, Back button
const scrim = $("#scrim"), sheet = $("#sheet"), drawer = $("#drawer");
let cur = null, hideT, lastFocus = null, ignorePop = false;
try { if (history.state && history.state.ov) history.replaceState(null, ""); } catch (e) {}
function show(el, name, focusSel) {
  closeNav(); clearTimeout(hideT); lastFocus = document.activeElement; cur = name;
  scrim.hidden = el.hidden = false; document.documentElement.classList.add("lock");
  try { if (!(history.state && history.state.ov)) history.pushState({ov: 1}, ""); } catch (e) {}
  requestAnimationFrame(() => { scrim.classList.add("show"); el.classList.add("show"); const f = el.querySelector(focusSel) || el.querySelector("button"); if (f) f.focus({preventScroll: true}); });
}
function hideUI() {
  if (!cur) return; cur = null;
  scrim.classList.remove("show"); sheet.classList.remove("show"); drawer.classList.remove("show"); document.documentElement.classList.remove("lock");
  hideT = setTimeout(() => { scrim.hidden = sheet.hidden = drawer.hidden = true; }, 430);
  if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true});
}
function closeAll() { if (!cur) return; hideUI(); try { if (history.state && history.state.ov) { ignorePop = true; history.back(); } } catch (e) { ignorePop = false; } }
addEventListener("popstate", () => { if (ignorePop) { ignorePop = false; return; } hideUI(); });
scrim.addEventListener("click", closeAll);
addEventListener("keydown", e => {
  if (e.key === "Escape") { if (cur) closeAll(); else closeNav(); return; }
  if (e.key !== "Tab" || !cur) return;
  const box = cur === "cart" ? drawer : sheet, f = [...box.querySelectorAll("button:not([disabled]),input:not([disabled]),select,textarea,a[href]")].filter(x => x.offsetParent !== null);
  if (!f.length) return; const a = f[0], z = f[f.length - 1];
  if (!box.contains(document.activeElement) || (e.shiftKey && document.activeElement === a)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
});

// ---------------------------------------------------------------- adding items
$("#list").addEventListener("click", e => {
  const b = e.target.closest(".item"); if (!b) return; const i = items[+b.dataset.k], p = e.target.closest(".plus");
  if (p && !i.sizes) quickAdd(i, p, b); else openItem(i);
});
const YUM = ["Yum! In your cart", "Crispy choice!", "Great pick!", "Nice! Keep going", "In the bag!"];
function addLine(l) { const k = keyOf(l), ex = cart.find(x => keyOf(x) === k);
  if (ex) { if (ex.q + l.q > MAXQ) { ex.q = MAXQ; toast("Maximum " + MAXQ + " of one item per order"); return; } ex.q += l.q; } else cart.push({n: l.n, size: l.size, ads: [...l.ads], q: Math.min(l.q, MAXQ)});
  toast(YUM[Math.floor(Math.random() * YUM.length)]); }
function happy(card, btn) { if (!card || calm()) return; card.classList.remove("happy"); void card.offsetWidth; card.classList.add("happy"); setTimeout(() => card.classList.remove("happy"), 800);
  if (btn) { const o = document.createElement("i"); o.className = "plusone"; o.textContent = "+1"; btn.parentNode.append(o); setTimeout(() => o.remove(), 900); } }
function quickAdd(i, btn, card) { addLine({n: i.n, size: "", ads: [], q: 1}); saveCart(); burst(btn); fly(btn); happy(card, btn); bar(true); }
let sh = null;
function openItem(i) {
  sh = {i, size: i.sizes ? i.sizes[0][0] : "", ads: [], q: 1};
  sheet.innerHTML = `<div class="dh"><h3>${esc(i.n)}</h3><button type="button" class="x" data-close aria-label="Close">×</button></div>${i.note ? `<small class="muted">${esc(i.note)}</small>` : ""}
  <div class="opts">${i.sizes ? i.sizes.map(([l, p], k) => `<label class="opt"><span><input type="radio" name="sz" value="${esc(l)}" ${k ? "" : "checked"}>${esc(l)}</span><b>${inr(p)}</b></label>`).join("") : ""}
  ${CONFIG.addons.map(([l, p]) => `<label class="opt"><span><input type="checkbox" name="ad" value="${esc(l)}">${esc(l)}</span><b>+${inr(p)}</b></label>`).join("")}</div>
  <div class="row"><div class="qty"><button type="button" data-d="-1" aria-label="Decrease">−</button><span id="sq" aria-live="polite">1</span><button type="button" data-d="1" aria-label="Increase">+</button></div><b id="tot" class="big"></b></div>
  <button type="button" class="btn full" id="add" data-add>Add to cart</button>`;
  paintSheet(); show(sheet, "sheet", "[name=sz]:checked, [name=ad], #add");
}
function sheetLine() { return {n: sh.i.n, size: sh.size, ads: sh.ads, q: sh.q}; }
function paintSheet() { $("#sq").textContent = sh.q; $("#tot").textContent = inr(unit({n: sh.i.n, size: sh.size, ads: sh.ads}) * sh.q); }
sheet.addEventListener("change", e => { if (!sh) return; const t = e.target;
  if (t.name === "sz") sh.size = t.value; else if (t.name === "ad") sh.ads = $$("#sheet [name=ad]:checked").map(x => x.value); paintSheet(); });
sheet.addEventListener("click", e => { if (!sh) return; const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.close !== undefined) closeAll();
  else if (t.dataset.d) { sh.q = Math.max(1, Math.min(MAXQ, sh.q + +t.dataset.d)); paintSheet(); }
  else if (t.dataset.add !== undefined) { addLine(sheetLine()); saveCart(); burst(t); fly(t); closeAll(); bar(true); } });

// ---------------------------------------------------------------- cart button, bar, drawer and payment
function syncCards() { $$(".item").forEach(el => { const i = items[+el.dataset.k], p = el.querySelector(".plus"), q = cart.filter(x => x.n === i.n).reduce((s, x) => s + x.q, 0);
  p.dataset.q = q || ""; p.classList.toggle("has", q > 0); }); }
function bar(pop) {
  syncCards(); const n = count(), b = $("#cartbar");
  document.body.classList.toggle("hascart", n > 0); $("#nc").textContent = n;
  $("#cc").textContent = n + (n === 1 ? " item" : " items"); $("#ct").textContent = "View cart · " + inr(total());
  b.classList.toggle("show", n > 0); b.tabIndex = n ? 0 : -1; b.setAttribute("aria-hidden", n ? "false" : "true");
  if (pop && !calm()) [$("#ordbtn"), b].forEach(el => { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); });
  if (pend && pend.sig !== sig()) dropPend();
  if (cur === "cart" && view === "cart") paintCart();
}
$("#cartbar").addEventListener("click", openCart); $("#ordbtn").addEventListener("click", openCart);
function openCart() {
  errs = {}; view = "cart"; doneUrl = null;
  drawer.innerHTML = `<div class="dh"><h3>Your cart</h3><button type="button" class="x" data-close aria-label="Close cart">×</button></div><div class="db" id="db"></div><div class="df" id="df"></div>`;
  show(drawer, "cart", "[data-focus]");
  if (pend && pend.sig === sig() && cart.length) showPay(); else { dropPend(); paintCart(); }
}
const fld = (id, label, inner) => `<div class="fg ff">${inner}<label for="${id}">${label}</label>${errs[id] ? `<div class="err" id="e-${id}">${errs[id]}</div>` : ""}</div>`;
const PINSVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
function addrBlock() {
  const inp = (id, label, val, ac, extra = "") => fld(id, label, `<input id="${id}" placeholder=" " autocomplete="${ac}" autocapitalize="words" spellcheck="false" value="${esc(val)}" class="${errs[id] ? "bad" : ""}" ${extra}>`);
  return `<div class="addr"><div class="ah"><span class="pinic">${PINSVG}</span><b>Delivery address</b><small>Ahmedabad</small></div>
  ${saved.length ? `<div class="saved" aria-label="Saved addresses">${saved.map((a, k) => `<span class="sc"><button type="button" class="chip2" data-sa="${k}">${esc(a.tag)} · ${esc(a.a1.length > 16 ? a.a1.slice(0, 15) + "…" : a.a1)}</button><button type="button" class="sx" data-sadel="${k}" aria-label="Delete saved ${esc(a.tag)} address">×</button></span>`).join("")}</div>` : ""}
  <div class="tagrow" role="group" aria-label="Address type">${["Home", "Work", "Other"].map(t => `<button type="button" class="tagb ${F.tag === t ? "on" : ""}" data-tag="${t}" aria-pressed="${F.tag === t}">${t}</button>`).join("")}</div>
  ${inp("a1", "Flat / house no. and building", F.a1, "address-line1")}${inp("a2", "Street and area", F.a2, "address-line2")}${inp("a3", "Landmark (optional)", F.a3, "off")}
  <button type="button" class="geo ${geo === "ok" ? "ok" : ""}" data-geo ${geo === "busy" ? "disabled" : ""}>${PINSVG}<span>${geo === "busy" ? "Finding you…" : geo === "ok" ? `Location pinned (about ${pin.acc} m)` : "Pin my exact location for the rider"}</span></button>
  ${geo === "ok" ? `<button type="button" class="lnk" data-geoclear>Remove pinned location</button>` : ""}${geo === "err" ? `<div class="err">${esc(geoMsg)}</div>` : `<small class="muted">${geo === "ok" ? "The rider gets a map link to your pin." : "Optional. Helps the rider find you faster."}</small>`}
  <label class="sv"><input type="checkbox" id="sv" ${F.save ? "checked" : ""}><span>Save this address for next time</span></label></div>`;
}
function paintAddr() { const w = $("#addrw"); if (w) w.innerHTML = addrBlock(); }
function locate() {
  if (!navigator.geolocation) { geo = "err"; geoMsg = "Location is not available on this device. Please type your address."; paintAddr(); return; }
  geo = "busy"; paintAddr();
  navigator.geolocation.getCurrentPosition(p => { pin = {lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.max(1, Math.round(p.coords.accuracy || 0))}; geo = "ok"; delete errs.a2; paintAddr(); },
    e => { pin = null; geo = "err"; geoMsg = e && e.code === 1 ? "Location permission is off. Please type your address." : "Could not get your location. Please type your address."; paintAddr(); },
    {enableHighAccuracy: true, timeout: 10000, maximumAge: 60000});
}
function rememberAddress() { if (!F.save || F.mode !== "delivery" || F.a1.trim().length < 2) return; const a = {tag: F.tag, a1: F.a1.trim(), a2: F.a2.trim(), a3: F.a3.trim()};
  saved = [a, ...saved.filter(x => !(x.a1 === a.a1 && x.a2 === a.a2 && x.tag === a.tag))].slice(0, 3); store.set("cch-addrs", saved); }
function payOpts() { const ok = !!upiOf(branch), eff = payMode();
  return `<h4>Payment</h4><div class="seg2"><label class="opt ${ok ? "" : "off"}"><span><input type="radio" name="pay" value="upi" ${eff === "upi" ? "checked" : ""} ${ok ? "" : "disabled"}>Pay now with UPI<small>${ok ? "Exact amount, paid before you order" : branch < 0 ? "Choose a branch first" : "Not available at this branch yet"}</small></span></label>
  <label class="opt"><span><input type="radio" name="pay" value="cash" ${eff === "cash" ? "checked" : ""}>${cashLabel()}<small>${F.mode === "pickup" ? "Pay when you collect" : "Pay the rider on arrival"}</small></span></label></div>`; }
function paintPayOpts() { const w = $("#paywrap"); if (w) w.innerHTML = payOpts(); paintPlace(); }
function paintCart() {
  const db = $("#db"), df = $("#df"); if (!db) return; view = "cart"; const st = db.scrollTop, ae = document.activeElement;
  const fk = ae && ae.closest && ae.closest(".qty") ? ae.closest(".qty").dataset.k : null, fd = fk !== null && ae.dataset ? ae.dataset.d : null;
  if (!cart.length) { db.innerHTML = `<div class="empty"><div class="ei sad">${ICONS.bowl}</div><h3>Your cart is hungry!</h3><p class="muted">Nothing in here yet. Feed it something crispy from the menu.</p><button type="button" class="btn red" data-close data-focus>Browse the menu</button></div>`; df.hidden = true; return; }
  df.hidden = false;
  db.innerHTML = `<div id="lines">${cart.map((l, k) => `<div class="ci"><div class="cinfo"><b>${esc(l.n)}</b>${[l.size, ...l.ads].filter(Boolean).length ? `<small>${esc([l.size, ...l.ads].filter(Boolean).join(", "))}</small>` : ""}<small>${inr(unit(l))} each · <b>${inr(unit(l) * l.q)}</b></small><button type="button" class="lnk" data-rm="${k}">Remove</button></div>
    <div class="qty" data-k="${k}"><button type="button" data-d="-1" aria-label="${l.q === 1 ? "Remove" : "Decrease"} ${esc(l.n)}">−</button><span aria-live="polite">${l.q}</span><button type="button" data-d="1" aria-label="Increase ${esc(l.n)}" ${l.q >= MAXQ ? "disabled" : ""}>+</button></div></div>`).join("")}</div>
  <div class="f"><h4>Branch</h4><div class="opts ${errs.br ? "bad" : ""}" role="radiogroup" aria-label="Branch">${CONFIG.branches.map((b, k) => `<label class="opt"><span><input type="radio" name="br" value="${k}" ${k === branch ? "checked" : ""}>${esc(b.name)}<small>${esc(b.area)}</small></span></label>`).join("")}</div>${errs.br ? `<div class="err" id="e-br">${errs.br}</div>` : ""}
  <h4>Order type</h4><div class="seg2"><label class="opt"><span><input type="radio" name="mode" value="delivery" ${F.mode === "delivery" ? "checked" : ""}>Delivery</span></label><label class="opt"><span><input type="radio" name="mode" value="pickup" ${F.mode === "pickup" ? "checked" : ""}>Pickup</span></label></div>
  ${fld("fn", "Your name", `<input id="fn" placeholder=" " autocomplete="name" autocapitalize="words" spellcheck="false" value="${esc(F.name)}" class="${errs.fn ? "bad" : ""}">`)}
  ${fld("fp", "Mobile number", `<input id="fp" placeholder=" " type="tel" inputmode="tel" autocomplete="tel" spellcheck="false" value="${esc(F.phone)}" class="${errs.fp ? "bad" : ""}">`)}
  <div id="addrw" ${F.mode === "pickup" ? "hidden" : ""}>${addrBlock()}</div>
  ${fld("fo", "Note for the kitchen (optional)", `<input id="fo" placeholder=" " autocomplete="off" value="${esc(note)}" maxlength="140">`)}<div id="paywrap">${payOpts()}</div></div>`;
  df.innerHTML = `<div class="trow"><span>Total</span><b>${inr(total())}</b></div><button type="button" class="btn red full" id="place" data-place data-focus></button><p class="muted sm" id="hintp"></p>`;
  paintPlace(); db.scrollTop = st;
  if (fk !== null) { const t = db.querySelector(`.qty[data-k="${fk}"] [data-d="${fd}"]`) || db.querySelector(".qty button:not([disabled])"); if (t) t.focus({preventScroll: true}); }
}
function paintPlace() { const b = $("#place"), h = $("#hintp"); if (!b) return; const eff = payMode();
  b.textContent = branch < 0 ? "Choose a branch to order" : eff === "upi" ? `Pay ${inr(total())} with UPI` : `Send order to ${CONFIG.branches[branch].name}`;
  h.textContent = eff === "upi" ? "You pay the exact amount in your UPI app, then send the paid order to the branch on WhatsApp." : `Opens WhatsApp with your order so the branch can confirm it. ${cashLabel()}.`; }
function changeQty(k, d) { const l = cart[k]; if (!l) return; l.q += d; if (l.q < 1) { toast("Removed " + l.n); cart.splice(k, 1); } else if (l.q > MAXQ) l.q = MAXQ; saveCart(); bar(); }
const utrVal = () => ($("#ut") ? $("#ut").value : "").replace(/[\s-]/g, "").toUpperCase();
const utrOk = v => /^[A-Z0-9]{10,30}$/.test(v);
function copyText(t, btn) {
  const done = ok => { if (!btn) return; if (!btn.dataset.o) btn.dataset.o = btn.textContent; btn.textContent = ok ? "Copied" : "Press and hold the text to copy"; setTimeout(() => { btn.textContent = btn.dataset.o; }, 1800); };
  const legacy = () => { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.append(ta); ta.select(); ta.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); return ok; };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => done(true), () => done(legacy())); else done(legacy());
}
drawer.addEventListener("click", e => { const t = e.target.closest("button, a"); if (!t) return;
  if (t.dataset.close !== undefined) closeAll();
  else if (t.dataset.d && t.closest(".qty")) changeQty(+t.closest(".qty").dataset.k, +t.dataset.d);
  else if (t.dataset.rm !== undefined) { const l = cart[+t.dataset.rm]; if (l) { toast("Removed " + l.n); cart.splice(+t.dataset.rm, 1); saveCart(); bar(); } }
  else if (t.dataset.place !== undefined) place();
  else if (t.dataset.copy !== undefined) copyText(t.dataset.copy, t);
  else if (t.dataset.tag !== undefined) { F.tag = t.dataset.tag; saveForm(); paintAddr(); }
  else if (t.dataset.geo !== undefined) locate();
  else if (t.dataset.geoclear !== undefined) { pin = null; geo = "idle"; paintAddr(); }
  else if (t.dataset.sa !== undefined) { const a = saved[+t.dataset.sa]; if (a) { Object.assign(F, {a1: a.a1, a2: a.a2, a3: a.a3, tag: a.tag}); saveForm(); errs = {}; paintAddr(); } }
  else if (t.dataset.sadel !== undefined) { saved.splice(+t.dataset.sadel, 1); store.set("cch-addrs", saved); paintAddr(); }
  else if (t.dataset.sendpaid !== undefined) sendPaid();
  else if (t.dataset.payback !== undefined) { dropPend(); paintCart(); }
  else if (t.dataset.new !== undefined) { cart = []; note = ""; doneUrl = null; dropPend(); saveCart(); bar(); closeAll(); toast("Cart cleared. Thank you!"); }
  else if (t.dataset.back !== undefined) { doneUrl = null; paintCart(); } });
drawer.addEventListener("input", e => { const t = e.target, m = {fn: "name", fp: "phone", a1: "a1", a2: "a2", a3: "a3"}[t.id];
  if (t.id === "ut") { const ok = utrOk(utrVal()), b = $("#sendpaid"), er = $("#e-ut"); if (er) er.hidden = true; if (b) { b.disabled = !ok; b.textContent = ok ? `Send paid order to ${CONFIG.branches[pend.branch].name}` : "Enter UTR to send paid order"; } return; }
  if (m) { F[m] = t.value; saveForm(); } else if (t.id === "fo") note = t.value;
  if (errs[t.id]) { delete errs[t.id]; t.classList.remove("bad"); const x = $("#e-" + t.id); if (x) x.remove(); } });
drawer.addEventListener("change", e => { const t = e.target;
  if (t.name === "br") { branch = +t.value; store.set("cch-branch2", branch); delete errs.br; const x = $("#e-br"); if (x) x.remove(); const g = $(".opts.bad"); if (g) g.classList.remove("bad"); paintPayOpts(); }
  else if (t.name === "mode") { F.mode = t.value; saveForm(); $("#addrw").hidden = F.mode === "pickup"; paintPayOpts(); }
  else if (t.name === "pay") { F.pay = t.value; saveForm(); paintPlace(); }
  else if (t.id === "sv") { F.save = t.checked; saveForm(); } });
drawer.addEventListener("toggle", e => { if (e.target.matches && e.target.matches(".qrbox") && e.target.open) setTimeout(() => e.target.scrollIntoView({block: "center", behavior: calm() ? "auto" : "smooth"}), 30); }, true);
drawer.addEventListener("focusin", e => { if (e.target.matches("input,textarea")) setTimeout(() => { if (e.target.isConnected) e.target.scrollIntoView({block: "center", behavior: calm() ? "auto" : "smooth"}); }, 320); });
function place() {
  errs = {};
  if (branch < 0) errs.br = "Choose the branch you want to order from";
  if (F.name.trim().length < 2) errs.fn = "Enter your name";
  if (phone10().length !== 10) errs.fp = "Enter a 10-digit mobile number";
  if (F.mode === "delivery") { if (F.a1.trim().length < 2) errs.a1 = "Enter your flat or house number and building"; if (!pin && F.a2.trim().length < 3) errs.a2 = "Enter your street and area, or pin your location"; }
  const bad = Object.keys(errs)[0];
  if (bad) { paintCart(); const el = bad === "br" ? $("[name=br]") : $("#" + bad); if (el) { el.focus({preventScroll: true}); el.scrollIntoView({block: "center", behavior: calm() ? "auto" : "smooth"}); } return; }
  if (payMode() === "upi") { pend = {ref: newRef(), sig: sig(), amount: total(), vpa: upiOf(branch), branch, t: Date.now()}; store.set("cch-pending", pend); showPay(); return; }
  sendOrder(newRef(), null);
}
// Step 2 of UPI: the customer pays the exact amount, then confirms with the UPI reference (UTR) from their receipt
function showPay() {
  const db = $("#db"), df = $("#df"); if (!db || !pend) return; view = "pay"; const b = CONFIG.branches[pend.branch], link = upiLink(pend);
  db.innerHTML = `<div class="pay">${/@invalid$/i.test(pend.vpa) ? `<div class="demo"><b>Demo mode</b>This is a dummy UPI ID, so no real payment can happen. Add the shop's own UPI ID in menu.js before launch.</div>` : ""}<div class="payamt"><small>Pay exactly</small><b>${inr(pend.amount)}</b></div><p class="muted">to <b>${esc(CONFIG.payee || CONFIG.brand)} · ${esc(b.name)}</b></p>
  <a class="btn red full" href="${esc(link)}" data-focus>Open UPI app and pay ${inr(pend.amount)}</a>
  <div class="upibox"><div><small>UPI ID</small><b>${esc(pend.vpa)}</b></div><button type="button" class="btn ghost sm" data-copy="${esc(pend.vpa)}">Copy</button></div>
  <details class="qrbox"><summary>Paying from a computer? Show QR code</summary><canvas id="qr" role="img" aria-label="UPI QR code for ${inr(pend.amount)}"></canvas><small class="muted">Scan with any UPI app. The amount is filled in for you.</small></details>
  <ol class="steps"><li>Pay exactly <b>${inr(pend.amount)}</b> in your UPI app.</li><li>Come back here and enter the <b>UPI reference (UTR)</b> from your payment receipt.</li><li>Send your paid order to the branch on WhatsApp.</li></ol>
  <div class="fg"><label for="ut">UPI reference / UTR number</label><input id="ut" autocomplete="off" autocapitalize="characters" maxlength="30" placeholder="Usually 12 digits, from your UPI app"><div class="err" id="e-ut" hidden></div></div>
  <button type="button" class="lnk" data-payback>Change payment method or edit cart</button></div>`;
  df.hidden = false; df.innerHTML = `<div class="trow"><span>Amount to pay</span><b>${inr(pend.amount)}</b></div><button type="button" class="btn red full" id="sendpaid" data-sendpaid disabled>Enter UTR to send paid order</button><p class="muted sm">${esc(b.name)} confirms your payment using the UTR, then starts your order. Order ref: <b>${pend.ref}</b></p>`;
  try { drawQR($("#qr"), link, 240); } catch (x) { const q = $(".qrbox"); if (q) q.remove(); }
  db.scrollTop = 0;
}
function sendPaid() {
  const v = utrVal(), er = $("#e-ut"); if (!pend) return;
  if (!utrOk(v)) { er.textContent = "Enter the UPI reference number from your payment receipt"; er.hidden = false; return; }
  const used = store.get("cch-utrs", []);
  if (used.includes(v)) { er.textContent = "This reference number was already used for another order"; er.hidden = false; return; }
  used.push(v); store.set("cch-utrs", used.slice(-50)); sendOrder(pend.ref, v);
}
function buildMsg(ref, utr) {
  const b = CONFIG.branches[branch], mode = F.mode === "pickup" ? "PICKUP" : "DELIVERY";
  const lines = cart.map(l => { const x = [l.size, ...l.ads].filter(Boolean).join(", "); return `${l.q} x ${l.n}${x ? " (" + x + ")" : ""} - ${inr(unit(l) * l.q)}`; });
  const pay = utr ? ["Payment: *PAID via UPI*", `Amount paid: ${inr(total())}`, `UPI ref (UTR): ${utr}`, `Paid to: ${upiOf(branch)}`, "_Please match this UTR in your UPI app before starting the order._"] : [`Payment: *${cashLabel()}* (${inr(total())})`];
  return [`*${utr ? "PAID ORDER" : "New order"} · ${CONFIG.brand}*`, `*Branch: ${b.name}* · ${mode}`, `Ref: ${ref}`, "", ...lines, "", `*Total: ${inr(total())}*`, ...pay, "",
    `Name: ${F.name.trim()}`, `Phone: ${phone10()}`, ...(F.mode === "delivery" ? [`Address (${F.tag}): ${addrText()}`, ...(pin ? [`Pin: https://www.google.com/maps?q=${pin.lat.toFixed(6)},${pin.lng.toFixed(6)}`] : [])] : []), ...(note.trim() ? [`Note: ${note.trim()}`] : [])].join("\n");
}
// Opens WhatsApp. Returns false when the browser or an embedding page blocks it, so the screen can offer a manual way.
function openWA(url) {
  let w = null; try { w = window.open(url, "_blank"); } catch (e) {}
  if (w) { try { w.opener = null; } catch (e) {} return true; }
  if (window.top === window) { location.href = url; return true; }    // popup blocked on a normal page (some in-app browsers): go straight there, the cart is kept
  return false;                                                       // blocked inside an embedded frame: never navigate the frame away
}
function sendOrder(ref, utr) {
  const b = CONFIG.branches[branch], msg = buildMsg(ref, utr), num = b.wa || CONFIG.whatsapp, pretty = "+" + num.slice(0, 2) + " " + num.slice(2, 7) + " " + num.slice(7);
  doneUrl = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  const opened = openWA(doneUrl);
  rememberAddress(); view = "done"; dropPend();
  $("#db").innerHTML = `<div class="empty done"><div class="ei ok">✓</div><h3>${utr ? "Paid order ready to send" : "Order ready to send"}</h3>
    <p class="muted">${opened ? `WhatsApp should now be open with your ${utr ? "order and payment details" : "order"} for <b>${esc(b.name)}</b>. Tap <b>Send</b> there to confirm it.` : `Your browser did not open WhatsApp by itself. Use <b>Open WhatsApp</b>, or send the order by hand below.`}${utr ? " The branch will match your UTR and start your order." : ` Remember: ${cashLabel().toLowerCase()}.`} Nothing reaches the shop until you send it.</p>
    <a class="btn red full" href="${esc(doneUrl)}" target="_blank" rel="noopener" data-focus>Open WhatsApp</a>
    <div class="manual"><b>Or send it by hand</b><ol><li>Copy your order below.</li><li>Open WhatsApp and message <b>${esc(b.name)}: ${pretty}</b>.</li><li>Paste it and tap Send.</li></ol>
      <div class="row2"><button type="button" class="btn ghost sm" data-copy="${esc(msg)}">Copy order message</button><button type="button" class="btn ghost sm" data-copy="${num}">Copy number</button></div>
      <details ${opened ? "" : "open"}><summary>See the message</summary><pre>${esc(msg)}</pre></details></div>
    <button type="button" class="btn ghost full" data-new>I have sent it, start a new order</button><button type="button" class="lnk" data-back>Back to my cart</button></div>`;
  $("#df").hidden = true;
}

// ---------------------------------------------------------------- header menu (phones)
const links = $("#links"), tog = $("#tog");
function closeNav() { links.classList.remove("open"); tog.setAttribute("aria-expanded", "false"); }
tog.addEventListener("click", e => { e.stopPropagation(); const o = links.classList.toggle("open"); tog.setAttribute("aria-expanded", o); });
links.addEventListener("click", e => { if (e.target.closest("a")) closeNav(); });
document.addEventListener("click", e => { if (links.classList.contains("open") && !e.target.closest("#nav")) closeNav(); });

// ---------------------------------------------------------------- hero play (tap the bucket), hover effects only for real mice
const art = $("#art"), bk = $(".bucket");
function crunch() { if (calm() || document.hidden || !bk) return; $$(".dr,.ng").forEach((el, k) => el.animate([{transform: "none"}, {transform: "translateY(-52px) rotate(8deg)"}, {transform: "none"}], {duration: 700, delay: k * 70, easing: "cubic-bezier(.3,1.5,.5,1)"}));
  bk.animate([{rotate: "0deg"}, {rotate: "-3deg"}, {rotate: "3deg"}, {rotate: "0deg"}], {duration: 450}); burst(bk);
  const t = document.createElement("span"); t.className = "crunch"; t.textContent = ["Crunch!", "Crispy!", "Yum!"][Math.floor(Math.random() * 3)]; art.append(t);
  t.animate([{opacity: 0, transform: "translate(-50%,10px) scale(.4) rotate(-8deg)"}, {opacity: 1, transform: "translate(-50%,-26px) scale(1.15) rotate(-8deg)", offset: .35}, {opacity: 0, transform: "translate(-50%,-70px) scale(1) rotate(-8deg)"}], {duration: 950, easing: "ease-out"}).onfinish = () => t.remove(); }
art.addEventListener("click", crunch);
setInterval(() => { if (scrollY < 500 && !cur) crunch(); }, 7000);
if (matchMedia("(hover: hover)").matches) {
  $("#top").addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect();
    art.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5).toFixed(3)); art.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
}
$$("[data-ico]").forEach(e => { e.innerHTML = ICONS[e.dataset.ico]; });
render(); bar();
if (pend && pend.sig === sig() && cart.length && Date.now() - pend.t < 30 * 60e3) { openCart(); toast("Continue your UPI payment"); }
})();
