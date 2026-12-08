(() => {
  "use strict";

  const MAX_PRODUCTS = 60;
  const CART_KEY = `zyrac_pro_cart_${CONFIG.brandName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;

  let products = [];
  let cart = loadSavedCart();
  let activeCategory = "All";
  let searchQuery = "";
  let currentOrderRef = "";
  let activeQuickViewId = null;
  let toastTimer = null;

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    applyBrandIdentity();
    renderSkeletons();
    document.getElementById("delivery-date").min = new Date().toISOString().split("T")[0];

    products = await loadCatalogSafely();
    pruneInvalidCartItems();
    renderHeroSpotlight();
    renderCategoryStories();
    renderProducts();
    renderReviews();
    updateCartBar(false);
    bindEvents();
  }

  function applyBrandIdentity() {
    const validThemes = ["atelier", "obsidian", "botanical", "editorial"];
    const chosenTheme = validThemes.includes(CONFIG.theme) ? CONFIG.theme : "atelier";
    document.documentElement.setAttribute("data-theme", chosenTheme);

    document.title = CONFIG.brandName;
    document.getElementById("brand-name").textContent = CONFIG.brandName;
    document.getElementById("brand-mark").textContent =
      CONFIG.brandMonogram || CONFIG.brandName.charAt(0).toUpperCase();
    document.getElementById("brand-location").textContent = CONFIG.locationBadge || "";
    document.getElementById("hero-headline").textContent = CONFIG.heroHeadline || CONFIG.brandName;
    document.getElementById("brand-tagline").textContent = CONFIG.tagline || "";
    document.getElementById("stat-rating").textContent = CONFIG.ratingScore || "4.9";
    document.getElementById("stat-rating-sub").textContent = CONFIG.ratingCount || "Verified Buyers";
    document.getElementById("stat-value").textContent = CONFIG.studioStatValue || "100%";
    document.getElementById("stat-label").textContent = CONFIG.studioStatLabel || "Made to Order";
    document.getElementById("upi-id-display").textContent = CONFIG.upiId;

    const phone = CONFIG.whatsappNumber.replace(/\D/g, "");
    const inquiryUrl = `https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${CONFIG.brandName}, I have a custom order inquiry.`)}`;
    document.getElementById("header-whatsapp-btn").href = inquiryUrl;
    document.getElementById("hero-whatsapp-cta").href = inquiryUrl;
    document.getElementById("concierge-whatsapp-btn").href = inquiryUrl;

    if (CONFIG.showAgencyCredit) {
      const footer = document.getElementById("site-footer");
      footer.textContent = "Engineered by ";
      const link = document.createElement("a");
      link.href = "https://zyrac.in";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "ZYRAC";
      footer.appendChild(link);
    }
  }

  function renderSkeletons() {
    const grid = document.getElementById("product-grid");
    grid.replaceChildren();
    for (let i = 0; i < 6; i++) {
      const wrap = document.createElement("div");
      wrap.className = "skeleton-card";
      const shimmer = document.createElement("div");
      shimmer.className = "skeleton-shimmer";
      wrap.appendChild(shimmer);
      grid.appendChild(wrap);
    }
  }

  function sanitizeUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("assets/")) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function cleanText(value, maxLen = 180) {
    return String(value ?? "").trim().replace(/^[=+\-@]+/, "").slice(0, maxLen);
  }

  function normalizeProduct(raw, index) {
    const price = Number(raw.price);
    const id = cleanText(raw.id || `item_${index}`, 32).replace(/[^a-zA-Z0-9_-]/g, "");
    const name = cleanText(raw.name, 90);
    if (!id || !name || !Number.isFinite(price) || price < 0) return null;

    const inStockRaw = typeof raw.inStock === "boolean"
      ? raw.inStock
      : String(raw.inStock).trim().toLowerCase() === "true";

    return {
      id,
      name,
      category: cleanText(raw.category || "Menu", 40),
      price: Math.round(price * 100) / 100,
      inStock: inStockRaw,
      description: cleanText(raw.description || "", 240),
      image: sanitizeUrl(raw.image)
    };
  }

  async function loadCatalogSafely() {
    const sheetUrl = sanitizeUrl(CONFIG.googleSheetCsvUrl);
    if (sheetUrl.startsWith("https://docs.google.com/spreadsheets/")) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(sheetUrl, {
          signal: controller.signal,
          credentials: "omit",
          referrerPolicy: "no-referrer"
        });
        clearTimeout(timeout);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const csvText = await res.text();
        const parsed = parseCSV(csvText).slice(0, MAX_PRODUCTS).map(normalizeProduct).filter(Boolean);
        if (parsed.length > 0) return parsed;
      } catch (err) {
        console.warn("Google Sheet unavailable, falling back to products.json.", err);
      }
    }

    try {
      const res = await fetch("products.json", { credentials: "same-origin" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) return [];
      return data.slice(0, MAX_PRODUCTS).map(normalizeProduct).filter(Boolean);
    } catch {
      return [];
    }
  }

  function parseCSV(text) {
    const rows = [];
    let currentRow = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (char === '"' && next === '"') {
          field += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          field += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ",") {
          currentRow.push(field.trim());
          field = "";
        } else if (char === "\n" || (char === "\r" && next === "\n")) {
          if (char === "\r") i++;
          currentRow.push(field.trim());
          if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
          currentRow = [];
          field = "";
        } else {
          field += char;
        }
      }
    }
    if (field.length > 0 || currentRow.length > 0) {
      currentRow.push(field.trim());
      rows.push(currentRow);
    }
    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1).map((cols) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] ?? "";
      });
      return obj;
    });
  }

  function renderHeroSpotlight() {
    const container = document.getElementById("hero-spotlight");
    container.replaceChildren();
    const featured =
      products.find((p) => p.id === CONFIG.featuredProductId && p.inStock) ||
      products.find((p) => p.inStock) ||
      products[0];

    if (!featured) return;
    container.dataset.quickview = featured.id;

    if (featured.image) {
      const img = document.createElement("img");
      img.src = featured.image;
      img.alt = featured.name;
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => img.remove());
      container.appendChild(img);
    }

    const scrim = document.createElement("div");
    scrim.className = "spotlight-scrim";

    const badge = document.createElement("span");
    badge.className = "spotlight-badge";
    badge.textContent = "Signature Bestseller";

    const footer = document.createElement("div");
    footer.className = "spotlight-footer";

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "spotlight-title";
    title.textContent = featured.name;
    const price = document.createElement("span");
    price.className = "spotlight-price tabular";
    price.textContent = `${CONFIG.currency}${featured.price}`;
    info.append(title, price);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "spotlight-btn";
    btn.dataset.action = "add";
    btn.dataset.id = featured.id;
    btn.textContent = "Quick Add +";

    footer.append(info, btn);
    container.append(scrim, badge, footer);
  }

  function renderCategoryStories() {
    const container = document.getElementById("category-stories");
    container.replaceChildren();
    const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];

    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `story-btn${cat === activeCategory ? " active" : ""}`;
      btn.dataset.cat = cat;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat === activeCategory));

      const ring = document.createElement("div");
      ring.className = "story-ring";

      const thumb = document.createElement("div");
      thumb.className = "story-thumb";

      const sample = cat === "All"
        ? products.find((p) => p.image)
        : products.find((p) => p.category === cat && p.image);

      if (sample && sample.image) {
        const img = document.createElement("img");
        img.src = sample.image;
        img.alt = cat;
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.addEventListener("error", () => {
          img.remove();
          thumb.textContent = cat.charAt(0).toUpperCase();
        });
        thumb.appendChild(img);
      } else {
        thumb.textContent = cat.charAt(0).toUpperCase();
      }

      ring.appendChild(thumb);

      const label = document.createElement("span");
      label.className = "story-label";
      label.textContent = cat;

      btn.append(ring, label);
      container.appendChild(btn);
    });
  }

  function renderProducts() {
    const grid = document.getElementById("product-grid");
    grid.replaceChildren();

    const filtered = products.filter((p) => {
      const matchCat = activeCategory === "All" || p.category === activeCategory;
      const matchSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery) ||
        p.category.toLowerCase().includes(searchQuery);
      return matchCat && matchSearch;
    });

    document.getElementById("catalog-count").textContent =
      `${filtered.length} item${filtered.length === 1 ? "" : "s"}`;

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No matching items found. Try another search or collection.";
      grid.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((p, idx) => fragment.appendChild(createProductCard(p, idx)));
    grid.appendChild(fragment);
    observeCardReveals();
  }

  function buildImageOrFallback(p, container) {
    const appendFallback = () => {
      const fb = document.createElement("div");
      fb.className = "img-fallback";
      const letter = document.createElement("span");
      letter.className = "img-fallback-letter";
      letter.textContent = p.name.charAt(0).toUpperCase();
      const cat = document.createElement("span");
      cat.className = "img-fallback-cat";
      cat.textContent = p.category;
      fb.append(letter, cat);
      container.appendChild(fb);
    };

    if (p.image) {
      const img = document.createElement("img");
      img.src = p.image;
      img.alt = p.name;
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => {
        img.remove();
        appendFallback();
      });
      container.appendChild(img);
    } else {
      appendFallback();
    }
  }

  function createProductCard(p, index) {
    const inCart = (cart[p.id] || 0) > 0;
    const card = document.createElement("article");
    card.className = `card${p.inStock ? "" : " is-soldout"}${inCart ? " in-cart" : ""}`;
    card.style.transitionDelay = `${Math.min(index * 40, 220)}ms`;

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-img-wrap";
    imgWrap.dataset.quickview = p.id;
    buildImageOrFallback(p, imgWrap);

    const badge = document.createElement("span");
    badge.className = `stock-badge ${p.inStock ? "in-stock" : "sold-out"}`;
    badge.textContent = p.inStock ? "In Stock" : "Sold Out";
    imgWrap.appendChild(badge);

    const body = document.createElement("div");
    body.className = "card-body";

    const cat = document.createElement("span");
    cat.className = "card-category";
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

    footer.append(price, createQtyWidget(p));
    body.append(cat, title, desc, footer);
    card.append(imgWrap, body);
    return card;
  }

  function createQtyWidget(p) {
    const qty = cart[p.id] || 0;
    if (!p.inStock) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-primary";
      btn.disabled = true;
      btn.textContent = "Sold Out";
      return btn;
    }

    if (qty === 0) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-primary";
      btn.dataset.action = "add";
      btn.dataset.id = p.id;
      btn.textContent = "Add +";
      return btn;
    }

    const ctrl = document.createElement("div");
    ctrl.className = "qty-control";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.dataset.action = "dec";
    minus.dataset.id = p.id;
    minus.setAttribute("aria-label", `Decrease quantity of ${p.name}`);
    minus.textContent = "−";

    const count = document.createElement("span");
    count.className = "tabular";
    count.textContent = String(qty);

    const plus = document.createElement("button");
    plus.type = "button";
    plus.dataset.action = "inc";
    plus.dataset.id = p.id;
    plus.setAttribute("aria-label", `Increase quantity of ${p.name}`);
    plus.textContent = "+";

    ctrl.append(minus, count, plus);
    return ctrl;
  }

  function renderReviews() {
    const list = CONFIG.reviews || [];
    if (list.length === 0) return;

    const section = document.getElementById("reviews-section");
    const grid = document.getElementById("reviews-grid");
    grid.replaceChildren();

    list.slice(0, 3).forEach((rev) => {
      const card = document.createElement("article");
      card.className = "review-card";

      const quote = document.createElement("p");
      quote.className = "review-quote";
      quote.textContent = `“${rev.quote}”`;

      const meta = document.createElement("div");
      meta.className = "review-meta";
      const author = document.createElement("strong");
      author.textContent = rev.author;
      const tag = document.createElement("span");
      tag.textContent = rev.tag || "Verified Order";
      meta.append(author, tag);

      card.append(quote, meta);
      grid.appendChild(card);
    });

    section.classList.remove("hidden");
  }

  function observeCardReveals() {
    const cards = document.querySelectorAll(".card");
    if (!("IntersectionObserver" in window)) {
      cards.forEach((c) => c.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    cards.forEach((c) => observer.observe(c));
  }

  function openQuickView(id) {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    activeQuickViewId = id;

    const imgWrap = document.getElementById("qv-img-wrap");
    imgWrap.replaceChildren();
    buildImageOrFallback(p, imgWrap);

    const badge = document.createElement("span");
    badge.className = `stock-badge ${p.inStock ? "in-stock" : "sold-out"}`;
    badge.textContent = p.inStock ? "In Stock" : "Sold Out";
    imgWrap.appendChild(badge);

    document.getElementById("qv-category").textContent = p.category;
    document.getElementById("qv-title").textContent = p.name;
    document.getElementById("qv-desc").textContent = p.description;
    document.getElementById("qv-price").textContent = `${CONFIG.currency}${p.price}`;
    document.getElementById("qv-action").replaceChildren(createQtyWidget(p));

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

  function updateCart(id, delta, source = "grid") {
    const product = products.find((p) => p.id === id);
    if (!product || !product.inStock) return;

    const nextQty = Math.min(25, (cart[id] || 0) + delta);
    if (nextQty <= 0) delete cart[id];
    else {
      cart[id] = nextQty;
      if (source !== "checkout" && delta > 0 && nextQty === 1) {
        showToast(`Added ${product.name}`);
      }
    }

    saveCart();
    renderProducts();
    updateCartBar(delta > 0);

    if (activeQuickViewId === id) {
      document.getElementById("qv-action").replaceChildren(createQtyWidget(product));
    }

    if (source === "checkout") {
      if (getCartTotals().items.length === 0) closeCheckoutModal();
      else syncCheckoutModal();
    }
  }

  function loadSavedCart() {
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

  function pruneInvalidCartItems() {
    const validIds = new Set(products.filter((p) => p.inStock).map((p) => p.id));
    Object.keys(cart).forEach((id) => {
      if (!validIds.has(id) || typeof cart[id] !== "number" || cart[id] <= 0) delete cart[id];
    });
    saveCart();
  }

  function getCartTotals() {
    let count = 0;
    let total = 0;
    const items = [];
    for (const [id, qty] of Object.entries(cart)) {
      const product = products.find((p) => p.id === id);
      if (product && product.inStock) {
        count += qty;
        total += product.price * qty;
        items.push({ ...product, qty });
      }
    }
    return { count, total: Math.round(total * 100) / 100, items };
  }

  function updateCartBar(shouldBump) {
    const { count, total } = getCartTotals();
    const bar = document.getElementById("cart-bar");
    if (count === 0) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    document.getElementById("cart-count").textContent = `${count} item${count > 1 ? "s" : ""}`;
    document.getElementById("cart-total").textContent = `${CONFIG.currency}${total}`;

    if (shouldBump) {
      bar.classList.remove("bump");
      void bar.offsetWidth;
      bar.classList.add("bump");
    }
  }

  function generateOrderRef() {
    const arr = new Uint16Array(1);
    crypto.getRandomValues(arr);
    return `ZY-${1000 + (arr[0] % 9000)}`;
  }

  function openCheckoutModal() {
    if (getCartTotals().items.length === 0) return;
    closeQuickView();
    currentOrderRef = generateOrderRef();
    syncCheckoutModal();
    document.getElementById("checkout-modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function syncCheckoutModal() {
    const { total, items } = getCartTotals();
    document.getElementById("order-ref-display").textContent = `#${currentOrderRef}`;

    const list = document.getElementById("modal-cart-items");
    list.replaceChildren();

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-row";

      const left = document.createElement("div");
      left.className = "cart-row-left";
      const title = document.createElement("span");
      title.className = "cart-row-title";
      title.textContent = item.name;
      const sub = document.createElement("span");
      sub.className = "cart-row-sub tabular";
      sub.textContent = `${CONFIG.currency}${item.price} each`;
      left.append(title, sub);

      const right = document.createElement("div");
      right.className = "cart-row-right";
      const amount = document.createElement("strong");
      amount.className = "tabular";
      amount.textContent = `${CONFIG.currency}${item.price * item.qty}`;
      right.append(createQtyWidget(item), amount);

      row.append(left, right);
      list.appendChild(row);
    });

    document.getElementById("modal-total").textContent = `${CONFIG.currency}${total}`;

    const upiParams = new URLSearchParams({
      pa: CONFIG.upiId,
      pn: CONFIG.upiMerchantName,
      am: total.toFixed(2),
      tn: `Order ${currentOrderRef}`,
      cu: "INR"
    });
    const upiUri = `upi://pay?${upiParams.toString()}`;
    document.getElementById("upi-title").textContent = `Pay ${CONFIG.currency}${total} via UPI`;
    document.getElementById("upi-deep-link").href = upiUri;
    document.getElementById("upi-qr-img").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=4&data=${encodeURIComponent(upiUri)}`;
  }

  function closeCheckoutModal() {
    document.getElementById("checkout-modal").classList.add("hidden");
    document.body.style.overflow = "";
  }

  function sendWhatsAppOrder() {
    const { total, items } = getCartTotals();
    if (items.length === 0) return;

    const name = cleanText(document.getElementById("customer-name").value, 80);
    const address = cleanText(document.getElementById("customer-address").value, 160);
    if (!name || !address) {
      showToast("Please enter your name and delivery area.");
      return;
    }

    const lines = [
      `*New Order #${currentOrderRef}*`,
      `Hi ${CONFIG.brandName}, I'd like to place an order:`,
      "",
      ...items.map((i) => `• ${i.qty}x ${i.name} — ${CONFIG.currency}${i.price * i.qty}`),
      "",
      `*Total: ${CONFIG.currency}${total}*`,
      `Name: ${name}`,
      `Delivery Area: ${address}`
    ];

    const date = document.getElementById("delivery-date").value;
    const notes = cleanText(document.getElementById("order-notes").value, 140);
    if (date) lines.push(`Preferred Date: ${date}`);
    if (notes) lines.push(`Note: ${notes}`);

    const phone = CONFIG.whatsappNumber.replace(/\D/g, "");
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(CONFIG.upiId);
      showToast("UPI ID copied");
    } catch {
      showToast(CONFIG.upiId);
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  }

  function bindEvents() {
    document.getElementById("hero-spotlight").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (btn) {
        updateCart(btn.dataset.id, 1, "grid");
        return;
      }
      const id = e.currentTarget.dataset.quickview;
      if (id) openQuickView(id);
    });

    document.getElementById("product-grid").addEventListener("click", (e) => {
      const actionBtn = e.target.closest("button[data-action]");
      if (actionBtn) {
        const { action, id } = actionBtn.dataset;
        if (action === "add" || action === "inc") updateCart(id, 1, "grid");
        if (action === "dec") updateCart(id, -1, "grid");
        return;
      }
      const qvTrigger = e.target.closest("[data-quickview]");
      if (qvTrigger) openQuickView(qvTrigger.dataset.quickview);
    });

    document.getElementById("qv-action").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "add" || action === "inc") updateCart(id, 1, "quickview");
      if (action === "dec") updateCart(id, -1, "quickview");
    });

    document.getElementById("modal-cart-items").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "inc") updateCart(id, 1, "checkout");
      if (action === "dec") updateCart(id, -1, "checkout");
    });

    document.getElementById("open-checkout-btn").addEventListener("click", openCheckoutModal);
    document.getElementById("close-modal-btn").addEventListener("click", closeCheckoutModal);
    document.getElementById("close-quickview-btn").addEventListener("click", closeQuickView);
    document.getElementById("whatsapp-order-btn").addEventListener("click", sendWhatsAppOrder);
    document.getElementById("copy-upi-btn").addEventListener("click", copyUpiId);

    document.getElementById("checkout-modal").addEventListener("click", (e) => {
      if (e.target.id === "checkout-modal") closeCheckoutModal();
    });
    document.getElementById("quickview-modal").addEventListener("click", (e) => {
      if (e.target.id === "quickview-modal") closeQuickView();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeQuickView();
        closeCheckoutModal();
      }
    });

    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");

    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      clearBtn.classList.toggle("hidden", !searchQuery);
      renderProducts();
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      clearBtn.classList.add("hidden");
      renderProducts();
      searchInput.focus();
    });

    document.getElementById("category-stories").addEventListener("click", (e) => {
      const btn = e.target.closest(".story-btn");
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      renderCategoryStories();
      renderProducts();
    });
  }
})();