(() => {
  "use strict";

  const MAX_ITEMS = 60;
  const CART_KEY = "bake_incare_cart_v1";

  let products = [];
  let cart = loadCart();
  let activeCategory = "All";
  let searchTerm = "";
  let orderRef = "";
  let activeQuickViewId = null;
  let toastTimer = null;

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    applyBrand();
    document.getElementById("delivery-date").min = new Date().toISOString().split("T")[0];
    products = await loadCatalog();
    cleanCart();
    renderHeroArch();
    renderCategories();
    renderProducts();
    renderCartBar();
    bindEvents();
  }

  function applyBrand() {
    const title = CONFIG.displayTitle || CONFIG.brandName;
    document.title = `${title} — ${CONFIG.locationBadge || "Ahmedabad"}`;
    document.getElementById("brand-name").textContent = title;
    document.getElementById("brand-location").textContent = CONFIG.locationBadge || "";
    document.getElementById("hero-orders-badge").textContent = CONFIG.statsBadge || "500+ Orders";
    document.getElementById("hero-delivery-badge").textContent = CONFIG.deliveryNote || "All Ahmedabad";
    document.getElementById("brand-tagline").textContent = CONFIG.tagline || "";
    document.getElementById("upi-id-text").textContent = CONFIG.upiId;

    const phone = CONFIG.whatsappNumber.replace(/\D/g, "");
    const customMsg = `https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${title} (${CONFIG.ownerName}), I would like to inquire about a custom cake in Ahmedabad.`)}`;
    document.getElementById("header-wa-link").href = customMsg;
    document.getElementById("hero-wa-link").href = customMsg;
    document.getElementById("footer-wa-btn").href = customMsg;

    if (CONFIG.showAgencyCredit) {
      const footer = document.getElementById("site-footer");
      footer.textContent = "Crafted by ";
      const a = document.createElement("a");
      a.href = "https://instagram.com/zyrac__";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "@zyrac__";
      footer.appendChild(a);
    }
  }

  function extractDriveId(urlObj) {
    if (urlObj.hostname === "drive.google.com") {
      const fileMatch = urlObj.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileMatch && fileMatch[1]) return fileMatch[1];

      const openId = urlObj.searchParams.get("id");
      if (openId && /^[a-zA-Z0-9_-]+$/.test(openId)) return openId;
    }
    return "";
  }

  function sanitizeHttpsUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("./") || trimmed.startsWith("assets/")) return trimmed;

    try {
      const u = new URL(trimmed);
      if (u.protocol !== "https:") return "";
      const driveId = extractDriveId(u);
      if (driveId) {
        return `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveId)}&sz=w1000`;
      }
      return u.href;
    } catch {
      return "";
    }
  }

  function safeText(val, maxLen = 180) {
    return String(val ?? "").trim().replace(/^[=+\-@]+/, "").slice(0, maxLen);
  }

  function normalizeItem(raw, idx) {
    const price = Number(raw.price);
    const id = safeText(raw.id || `item_${idx}`, 32).replace(/[^a-zA-Z0-9_-]/g, "");
    const name = safeText(raw.name, 90);
    if (!id || !name || !Number.isFinite(price) || price < 0) return null;

    const inStock = typeof raw.inStock === "boolean"
      ? raw.inStock
      : String(raw.inStock).trim().toLowerCase() === "true";

    return {
      id,
      name,
      category: safeText(raw.category || "Cakes", 40),
      price: Math.round(price * 100) / 100,
      inStock,
      description: safeText(raw.description || "", 240),
      image: sanitizeHttpsUrl(raw.image)
    };
  }

  async function loadCatalog() {
    const sheetUrl = sanitizeHttpsUrl(CONFIG.googleSheetCsvUrl);
    if (sheetUrl.startsWith("https://docs.google.com/spreadsheets/")) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(sheetUrl, {
          signal: controller.signal,
          credentials: "omit",
          referrerPolicy: "no-referrer"
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error("Sheet fetch failed");
        const csv = await res.text();
        const rows = parseCSV(csv).slice(0, MAX_ITEMS).map(normalizeItem).filter(Boolean);
        if (rows.length > 0) return rows;
      } catch {
        // Fallback cleanly to products.json
      }
    }

    try {
      const res = await fetch("products.json", { credentials: "same-origin" });
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data)) return [];
      return data.slice(0, MAX_ITEMS).map(normalizeItem).filter(Boolean);
    } catch {
      return [];
    }
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (quoted) {
        if (ch === '"' && next === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          quoted = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === ",") {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
        if (ch === "\r") i++;
        row.push(cell.trim());
        if (row.some((v) => v !== "")) rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
    if (cell.length || row.length) {
      row.push(cell.trim());
      rows.push(row);
    }
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1).map((cols) => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cols[i] ?? ""; });
      return obj;
    });
  }

  function renderHeroArch() {
    const arch = document.getElementById("hero-arch");
    arch.replaceChildren();
    const featured = products.find((p) => p.inStock && p.image) || products[0];
    if (!featured) return;

    arch.dataset.quickview = featured.id;

    if (featured.image) {
      const img = document.createElement("img");
      img.src = featured.image;
      img.alt = featured.name;
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => img.remove());
      arch.appendChild(img);
    }

    const scrim = document.createElement("div");
    scrim.className = "arch-scrim";

    const ribbon = document.createElement("span");
    ribbon.className = "arch-ribbon";
    ribbon.textContent = "Baker's Signature";

    const caption = document.createElement("div");
    caption.className = "arch-caption";

    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "arch-name";
    name.textContent = featured.name;
    const price = document.createElement("span");
    price.className = "arch-price tabular";
    price.textContent = `${CONFIG.currency}${featured.price}`;
    info.append(name, price);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "arch-add-btn";
    btn.dataset.action = "add";
    btn.dataset.id = featured.id;
    btn.textContent = "Add +";

    caption.append(info, btn);
    arch.append(scrim, ribbon, caption);
  }

  function renderCategories() {
    const wrap = document.getElementById("category-tabs");
    wrap.replaceChildren();
    const cats = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];
    cats.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tab-btn${c === activeCategory ? " active" : ""}`;
      btn.dataset.cat = c;
      btn.textContent = c;
      wrap.appendChild(btn);
    });
  }

  function renderProducts() {
    const grid = document.getElementById("product-grid");
    grid.replaceChildren();

    const list = products.filter((p) => {
      const okCat = activeCategory === "All" || p.category === activeCategory;
      const okSearch =
        !searchTerm ||
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm);
      return okCat && okSearch;
    });

    document.getElementById("item-count").textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;

    if (!list.length) {
      const p = document.createElement("p");
      p.className = "empty-msg";
      p.textContent = "No bakes match your search.";
      grid.appendChild(p);
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((item) => frag.appendChild(makeCard(item)));
    grid.appendChild(frag);
  }

  function appendPhoto(p, wrap) {
    if (p.image) {
      const img = document.createElement("img");
      img.src = p.image;
      img.alt = p.name;
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => {
        img.remove();
        const fb = document.createElement("span");
        fb.className = "img-fallback";
        fb.textContent = p.name.charAt(0).toUpperCase();
        wrap.appendChild(fb);
      });
      wrap.appendChild(img);
    } else {
      const fb = document.createElement("span");
      fb.className = "img-fallback";
      fb.textContent = p.name.charAt(0).toUpperCase();
      wrap.appendChild(fb);
    }
  }

  function makeCard(p) {
    const inCart = (cart[p.id] || 0) > 0;
    const card = document.createElement("article");
    card.className = `card${p.inStock ? "" : " is-soldout"}${inCart ? " in-cart" : ""}`;

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-img-wrap";
    imgWrap.dataset.quickview = p.id;
    appendPhoto(p, imgWrap);

    const badge = document.createElement("span");
    badge.className = `stock-badge ${p.inStock ? "in" : "out"}`;
    badge.textContent = p.inStock ? "In Stock" : "Sold Out";
    imgWrap.appendChild(badge);

    const body = document.createElement("div");
    body.className = "card-body";

    const cat = document.createElement("span");
    cat.className = "card-cat";
    cat.textContent = p.category;

    const title = document.createElement("h3");
    title.className = "card-title";
    title.dataset.quickview = p.id;
    title.textContent = p.name;

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = p.description;

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const price = document.createElement("span");
    price.className = "price tabular";
    price.textContent = `${CONFIG.currency}${p.price}`;

    footer.append(price, makeQtyControl(p));
    body.append(cat, title, desc, footer);
    card.append(imgWrap, body);
    return card;
  }

  function makeQtyControl(p) {
    const qty = cart[p.id] || 0;
    if (!p.inStock) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-add";
      btn.disabled = true;
      btn.textContent = "Sold Out";
      return btn;
    }

    if (qty === 0) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-add";
      btn.dataset.action = "add";
      btn.dataset.id = p.id;
      btn.textContent = "Add +";
      return btn;
    }

    const box = document.createElement("div");
    box.className = "qty-box";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.dataset.action = "dec";
    minus.dataset.id = p.id;
    minus.textContent = "−";

    const num = document.createElement("span");
    num.className = "tabular";
    num.textContent = String(qty);

    const plus = document.createElement("button");
    plus.type = "button";
    plus.dataset.action = "inc";
    plus.dataset.id = p.id;
    plus.textContent = "+";

    box.append(minus, num, plus);
    return box;
  }

  function openQuickView(id) {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    activeQuickViewId = id;

    const wrap = document.getElementById("qv-img-wrap");
    wrap.replaceChildren();
    appendPhoto(p, wrap);

    document.getElementById("qv-cat").textContent = p.category;
    document.getElementById("qv-title").textContent = p.name;
    document.getElementById("qv-desc").textContent = p.description;
    document.getElementById("qv-price").textContent = `${CONFIG.currency}${p.price}`;
    document.getElementById("qv-action").replaceChildren(makeQtyControl(p));

    document.getElementById("quickview-modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeQuickView() {
    activeQuickViewId = null;
    document.getElementById("quickview-modal").classList.add("hidden");
    if (document.getElementById("checkout-modal").classList.contains("hidden")) {
      document.body.style.overflow = "";
    }
  }

  function changeQty(id, delta, source = "grid") {
    const item = products.find((p) => p.id === id);
    if (!item || !item.inStock) return;
    const next = Math.min(25, (cart[id] || 0) + delta);
    if (next <= 0) delete cart[id];
    else {
      cart[id] = next;
      if (source !== "checkout" && delta > 0 && next === 1) toast(`Added ${item.name}`);
    }
    saveCart();
    renderProducts();
    renderCartBar();

    if (activeQuickViewId === id) {
      document.getElementById("qv-action").replaceChildren(makeQtyControl(item));
    }
    if (source === "checkout") {
      if (!getTotals().items.length) closeModal();
      else syncModal();
    }
  }

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  }

  function cleanCart() {
    const valid = new Set(products.filter((p) => p.inStock).map((p) => p.id));
    Object.keys(cart).forEach((id) => {
      if (!valid.has(id) || typeof cart[id] !== "number" || cart[id] <= 0) delete cart[id];
    });
    saveCart();
  }

  function getTotals() {
    let count = 0;
    let total = 0;
    const items = [];
    for (const [id, qty] of Object.entries(cart)) {
      const prod = products.find((p) => p.id === id);
      if (prod && prod.inStock) {
        count += qty;
        total += prod.price * qty;
        items.push({ ...prod, qty });
      }
    }
    return { count, total: Math.round(total * 100) / 100, items };
  }

  function renderCartBar() {
    const { count, total } = getTotals();
    const bar = document.getElementById("cart-bar");
    if (!count) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    document.getElementById("cart-count").textContent = `${count} item${count > 1 ? "s" : ""}`;
    document.getElementById("cart-total").textContent = `${CONFIG.currency}${total}`;
  }

  function makeOrderRef() {
    const buf = new Uint16Array(1);
    crypto.getRandomValues(buf);
    return `ZY-${1000 + (buf[0] % 9000)}`;
  }

  function openModal() {
    if (!getTotals().items.length) return;
    closeQuickView();
    orderRef = makeOrderRef();
    syncModal();
    document.getElementById("checkout-modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function syncModal() {
    const { total, items } = getTotals();
    document.getElementById("order-ref").textContent = `#${orderRef}`;

    const box = document.getElementById("modal-items");
    box.replaceChildren();

    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "modal-row";

      const label = document.createElement("span");
      label.textContent = `${it.name} (${CONFIG.currency}${it.price})`;

      const right = document.createElement("div");
      right.className = "modal-row-right";

      const sub = document.createElement("strong");
      sub.className = "tabular";
      sub.textContent = `${CONFIG.currency}${it.price * it.qty}`;

      right.append(makeQtyControl(it), sub);
      row.append(label, right);
      box.appendChild(row);
    });

    document.getElementById("modal-total").textContent = `${CONFIG.currency}${total}`;
    document.getElementById("upi-amount-label").textContent = `Pay ${CONFIG.currency}${total} via UPI`;

    const params = new URLSearchParams({
      pa: CONFIG.upiId,
      pn: CONFIG.upiMerchantName,
      am: total.toFixed(2),
      tn: `Order ${orderRef}`,
      cu: "INR"
    });
    const uri = `upi://pay?${params.toString()}`;
    document.getElementById("upi-link").href = uri;
    document.getElementById("upi-qr").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=4&data=${encodeURIComponent(uri)}`;
  }

  function closeModal() {
    document.getElementById("checkout-modal").classList.add("hidden");
    document.body.style.overflow = "";
  }

  function sendWhatsApp() {
    const { total, items } = getTotals();
    if (!items.length) return;

    const name = safeText(document.getElementById("customer-name").value, 80);
    const addr = safeText(document.getElementById("customer-address").value, 160);
    if (!name || !addr) {
      toast("Please enter your name and Ahmedabad delivery area.");
      return;
    }

    const lines = [
      `*New Order #${orderRef}*`,
      `Hi ${CONFIG.displayTitle || CONFIG.brandName}, I'd like to place an order:`,
      "",
      ...items.map((i) => `• ${i.qty}x ${i.name} — ${CONFIG.currency}${i.price * i.qty}`),
      "",
      `*Total: ${CONFIG.currency}${total}*`,
      `Name: ${name}`,
      `Delivery Area (Ahmedabad): ${addr}`
    ];

    const date = document.getElementById("delivery-date").value;
    const notes = safeText(document.getElementById("order-notes").value, 140);
    if (date) lines.push(`Preferred Date: ${date}`);
    if (notes) lines.push(`Note: ${notes}`);

    const phone = CONFIG.whatsappNumber.replace(/\D/g, "");
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(CONFIG.upiId);
      toast("UPI ID copied");
    } catch {
      toast(CONFIG.upiId);
    }
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function bindEvents() {
    document.getElementById("hero-arch").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (btn) {
        changeQty(btn.dataset.id, 1, "grid");
        return;
      }
      if (e.currentTarget.dataset.quickview) openQuickView(e.currentTarget.dataset.quickview);
    });

    document.getElementById("product-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (btn) {
        if (btn.dataset.action === "add" || btn.dataset.action === "inc") changeQty(btn.dataset.id, 1, "grid");
        if (btn.dataset.action === "dec") changeQty(btn.dataset.id, -1, "grid");
        return;
      }
      const qv = e.target.closest("[data-quickview]");
      if (qv) openQuickView(qv.dataset.quickview);
    });

    document.getElementById("qv-action").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "add" || btn.dataset.action === "inc") changeQty(btn.dataset.id, 1, "quickview");
      if (btn.dataset.action === "dec") changeQty(btn.dataset.id, -1, "quickview");
    });

    document.getElementById("modal-items").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "inc") changeQty(btn.dataset.id, 1, "checkout");
      if (btn.dataset.action === "dec") changeQty(btn.dataset.id, -1, "checkout");
    });

    document.getElementById("open-checkout-btn").addEventListener("click", openModal);
    document.getElementById("close-modal-btn").addEventListener("click", closeModal);
    document.getElementById("close-qv-btn").addEventListener("click", closeQuickView);
    document.getElementById("send-wa-btn").addEventListener("click", sendWhatsApp);
    document.getElementById("copy-upi-btn").addEventListener("click", copyUpi);

    document.getElementById("checkout-modal").addEventListener("click", (e) => {
      if (e.target.id === "checkout-modal") closeModal();
    });
    document.getElementById("quickview-modal").addEventListener("click", (e) => {
      if (e.target.id === "quickview-modal") closeQuickView();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeQuickView();
        closeModal();
      }
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      renderProducts();
    });

    document.getElementById("category-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      renderCategories();
      renderProducts();
    });
  }
})();