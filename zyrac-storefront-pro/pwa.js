(() => {
  "use strict";

  let deferredPrompt = null;

  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  const isIosDevice = () =>
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream;

  document.addEventListener("DOMContentLoaded", () => {
    registerServiceWorker();

    if (isStandalone()) return;

    const installBtn = document.getElementById("install-app-btn");
    const iosModal = document.getElementById("ios-install-modal");
    const closeIosBtn = document.getElementById("close-ios-modal-btn");

    if (!installBtn) return;

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      installBtn.classList.remove("hidden");
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      installBtn.classList.add("hidden");
    });

    if (isIosDevice()) {
      installBtn.classList.remove("hidden");
    }

    installBtn.addEventListener("click", async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") {
          installBtn.classList.add("hidden");
        }
        deferredPrompt = null;
        return;
      }

      if (isIosDevice() && iosModal) {
        iosModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
      }
    });

    if (iosModal && closeIosBtn) {
      const closeSheet = () => {
        iosModal.classList.add("hidden");
        document.body.style.overflow = "";
      };
      closeIosBtn.addEventListener("click", closeSheet);
      iosModal.addEventListener("click", (e) => {
        if (e.target.id === "ios-install-modal") closeSheet();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !iosModal.classList.contains("hidden")) {
          closeSheet();
        }
      });
    }
  });

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch((err) => {
        console.warn("Service Worker registration skipped:", err);
      });
    });
  }
})();