const deepFreeze = (obj) => {
  Object.keys(obj).forEach((key) => {
    if (obj[key] && typeof obj[key] === "object") deepFreeze(obj[key]);
  });
  return Object.freeze(obj);
};

const CONFIG = deepFreeze({
  // Switch instant luxury mood: "atelier" | "obsidian" | "botanical" | "editorial"
  theme: "atelier",

  // Brand Identity
  brandName: "Crumb & Co.",
  brandMonogram: "C",
  locationBadge: "Ahmedabad • Small-Batch Studio",
  heroHeadline: "Artisanal bakes, crafted fresh to order.",
  tagline: "Hand-tempered Belgian chocolate, cultured butter, and zero preservatives. Made in small morning batches.",

  // Bento Hero Showcase (Right-side visual stack)
  featuredProductId: "p1",
  ratingScore: "4.9",
  ratingCount: "240+ local orders",
  studioStatValue: "100%",
  studioStatLabel: "Eggless & Freshly Baked",

  // Verified Contact & UPI Routing
  whatsappNumber: "919773423956", // Country code + 10 digits, no '+'
  upiId: "yourname@okaxis",
  upiMerchantName: "Crumb and Co",
  currency: "₹",

  // Customer Love / Social Proof Strip
  reviews: [
    { quote: "The Belgian Truffle cake was richer than any 5-star bakery in Ahmedabad. Arrived right on time.", author: "Riya M.", tag: "Navrangpura" },
    { quote: "Ordered 12 brownie boxes for Diwali gifting—zero hassle on WhatsApp and everyone loved the packaging.", author: "Karan S.", tag: "Bopal" },
    { quote: "Biscoff cheesecake jars are dangerously good. Ordering directly from the menu took 30 seconds.", author: "Zoya K.", tag: "Satellite" }
  ],

  // Live Inventory: Paste single-tab "Publish to web -> CSV" Google Sheet URL.
  // Leave "" to use local products.json during development.
  googleSheetCsvUrl: "",

  // Link-in-Bio (links.html)
  links: [
    { title: "Order from Online Store", subtitle: "Browse full menu & checkout on WhatsApp", url: "index.html", primary: true },
    { title: "Chat on WhatsApp", subtitle: "Custom cakes & bulk gifting inquiries", url: "https://wa.me/919773423956" },
    { title: "Follow on Instagram", subtitle: "@crumbandco", url: "https://instagram.com" },
    { title: "Google Reviews & Location", subtitle: "Verified ratings & pickup directions", url: "https://maps.google.com" }
  ],

  showAgencyCredit: true
});