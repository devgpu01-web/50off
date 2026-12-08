(() => {
  "use strict";

  function sanitizeLinkUrl(raw) {
    if (typeof raw !== "string") return "#";
    const trimmed = raw.trim();
    if (trimmed === "index.html" || trimmed.startsWith("./") || trimmed.startsWith("/")) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" ? parsed.href : "#";
    } catch {
      return "#";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const validThemes = ["atelier", "obsidian", "botanical", "editorial"];
    const chosenTheme = validThemes.includes(CONFIG.theme) ? CONFIG.theme : "atelier";
    document.documentElement.setAttribute("data-theme", chosenTheme);

    document.title = `${CONFIG.brandName} — Links`;
    document.getElementById("bio-avatar").textContent =
      CONFIG.brandMonogram || CONFIG.brandName.charAt(0).toUpperCase();
    document.getElementById("bio-name").textContent = CONFIG.brandName;
    document.getElementById("bio-tagline").textContent = CONFIG.tagline;

    const list = document.getElementById("bio-list");
    CONFIG.links.forEach((item) => {
      const safeHref = sanitizeLinkUrl(item.url);
      const anchor = document.createElement("a");
      anchor.href = safeHref;
      anchor.className = `bio-card${item.primary ? " primary" : ""}`;
      if (safeHref.startsWith("https://")) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }

      const textWrap = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.title;
      const sub = document.createElement("small");
      sub.textContent = item.subtitle || "";
      textWrap.append(title, sub);

      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("width", "18");
      svg.setAttribute("height", "18");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      const poly = document.createElementNS(svgNS, "polyline");
      poly.setAttribute("points", "9 18 15 12 9 6");
      svg.appendChild(poly);

      anchor.append(textWrap, svg);
      list.appendChild(anchor);
    });

    if (CONFIG.showAgencyCredit) {
      const footer = document.getElementById("bio-footer");
      footer.textContent = "Engineered by ";
      const credit = document.createElement("a");
      credit.href = "https://zyrac.in";
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
      credit.textContent = "ZYRAC";
      footer.appendChild(credit);
    }
  });
})();