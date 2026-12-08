const deepFreeze = (obj) => {
  Object.keys(obj).forEach((key) => {
    if (obj[key] && typeof obj[key] === "object") deepFreeze(obj[key]);
  });
  return Object.freeze(obj);
};

const CONFIG = deepFreeze({
  brandName: "bake_incare",
  displayTitle: "Bake Incare",
  ownerName: "Bushra Patel",
  brandMonogram: "B",
  locationBadge: "Ahmedabad • Certified Home Baker",
  heroHeadline: "Freshly baked at home, delivered across Ahmedabad.",
  tagline: "Certified home baker with 500+ orders completed Alhamdulillah. Crafted fresh to order with all-over Ahmedabad delivery.",
  statsBadge: "500+ Orders Completed",
  deliveryNote: "Delivery All Over Ahmedabad",
  accentColor: "#8b4528",
  currency: "₹",

  // Replace with Bushra's WhatsApp number (country code + 10 digits, no '+')
  whatsappNumber: "919773423956",

  // Replace with Bushra's verified UPI ID and merchant name
  upiId: "bakeincare@okaxis",
  upiMerchantName: "Bake Incare",

  // Paste Bushra's single-tab "Publish to web -> CSV" Google Sheet URL here.
  // Must start with https://docs.google.com/spreadsheets/
  // Leave "" to fall back to local products.json during testing.
  googleSheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSs9Bom4IIcfuXM7OFLbik8xBxYyE6kKc2GvmUiBsPGlcVkfZxSY9RmIqqXx1NWKjPPSLKQm00RdaJs/pub?gid=0&single=true&output=csv",

  links: [
    {
      title: "Order from Bake Incare Menu",
      subtitle: "Browse bakes & order on WhatsApp • All Ahmedabad delivery",
      url: "index.html",
      primary: true
    },
    {
      title: "Chat on WhatsApp",
      subtitle: "Custom cakes, celebrations & order queries",
      url: "https://wa.me/919773423956"
    },
    {
      title: "Instagram (@bake_incare)",
      subtitle: "Daily bakes, reviews & 500+ order highlights",
      url: "https://instagram.com/bake_incare"
    },
    {
      title: "Ahmedabad Delivery & Studio Info",
      subtitle: "All-over Ahmedabad home delivery",
      url: "index.html#delivery-info"
    }
  ],

  showAgencyCredit: true
});