(function () {
  "use strict";

  const API = "https://godomcoworld-backend-testnet.onrender.com";
  const currentPath = window.location.pathname;

  if (
    currentPath.endsWith("/maintenance.html") ||
    currentPath.endsWith("/admin.html") ||
    currentPath.endsWith("/admin-login.html") ||
    currentPath.endsWith("/support-admin.html") ||
    currentPath.endsWith("/privacy.html") ||
    currentPath.endsWith("/terms.html")
  ) return;

  function getService() {
    if (/\/marketplace\/(checkout|cart)(\.html)?$/i.test(currentPath) ||
        /\/cart\.html$/i.test(currentPath) ||
        /\/checkout\.html$/i.test(currentPath)) {
      return "checkout";
    }

    if (/\/marketplace(\/|\.html|$)/i.test(currentPath)) {
      return "marketplace";
    }

    if (/\/courses?(\/|\.html|$)/i.test(currentPath) ||
        /\/vocational(\/|\.html|$)/i.test(currentPath) ||
        /\/learn\.html$/i.test(currentPath)) {
      return "courses";
    }

    if (/\/finance(-old)?\.html$/i.test(currentPath)) {
      return "finance";
    }

    return null;
  }

  async function checkMaintenance() {
    try {
      const response = await fetch(API + "/maintenance/status", {
        method: "GET",
        cache: "no-store"
      });

      if (!response.ok) return;

      const data = await response.json();
      if (!data.success) return;

      const service = getService();

      const serviceEnabled = {
        marketplace: data.marketplaceEnabled,
        checkout: data.checkoutEnabled,
        courses: data.coursesEnabled,
        finance: data.financeEnabled
      };

      const active =
        data.globalEnabled ||
        (service && serviceEnabled[service]);

      if (active) {
        const params = new URLSearchParams({
          service: data.globalEnabled ? "global" : service,
          returnTo: currentPath + window.location.search
        });

        window.location.replace("/maintenance.html?" + params.toString());
      }
    } catch (error) {
      console.warn("Maintenance status check unavailable:", error.message);
    }
  }

  checkMaintenance();
})();
