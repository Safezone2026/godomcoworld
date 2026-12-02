(function () {
  "use strict";

  const API = "https://godomcoworld-backend-testnet.onrender.com";
  const currentPath = window.location.pathname;

  if (
    /\/maintenance\.html$/i.test(currentPath) ||
    /\/admin\.html$/i.test(currentPath) ||
    /\/admin-login\.html$/i.test(currentPath) ||
    /\/admin-courses\.html$/i.test(currentPath) ||
    /\/support-admin\.html$/i.test(currentPath) ||
    /\/privacy\.html$/i.test(currentPath) ||
    /\/terms\.html$/i.test(currentPath) ||
    /\/signin\/callback\.html$/i.test(currentPath) ||
    /\/logistics\/admin\.html$/i.test(currentPath)
  ) return;

  function getService(path) {
    path = path.toLowerCase().replace(/\/+$/, "") || "/";

    // Checkout and cart
    if (
      /^\/cart\.html$/.test(path) ||
      /^\/checkout\.html$/.test(path) ||
      /^\/marketplace\/(checkout|cart)(\.html)?$/.test(path)
    ) return "checkout";

    // Marketplace
    if (
      /^\/marketplace(?:\/|\.html|$)/.test(path) &&
      !/^\/marketplace\/wallet\.html$/.test(path)
    ) return "marketplace";

    // Courses and learning
    if (
      /^\/courses?(?:\/|\.html|$)/.test(path) ||
      /^\/vocational(?:\/|\.html|$)/.test(path) ||
      /^\/learn\.html$/.test(path) ||
      /^\/course\.html$/.test(path) ||
      /^\/my-courses\.html$/.test(path)
    ) return "courses";

    // Financial services and related navigation
    if (
      /^\/finance(?:-old)?\.html$/.test(path) ||
      /^\/wallet\.html$/.test(path) ||
      /^\/history(?:\/|\.html|$)/.test(path) ||
      /^\/marketplace\/wallet\.html$/.test(path)
    ) return "finance";

    return null;
  }

  async function getStatus() {
    const response = await fetch(API + "/maintenance/status", {
      method: "GET",
      cache: "no-store"
    });

    if (!response.ok) throw new Error("Maintenance status unavailable");

    const data = await response.json();

    if (!data.success) throw new Error("Invalid maintenance status");

    return data;
  }

  function redirectToMaintenance(data, service, returnTo) {
    const params = new URLSearchParams({
      service: data.globalEnabled ? "global" : service,
      returnTo: returnTo
    });

    window.location.replace("/maintenance.html?" + params.toString());
  }

  function isBlocked(data, service) {
    if (data.globalEnabled) return true;

    const enabled = {
      marketplace: data.marketplaceEnabled,
      checkout: data.checkoutEnabled,
      courses: data.coursesEnabled,
      finance: data.financeEnabled
    };

    return !!(service && enabled[service]);
  }

  async function checkCurrentPage() {
    try {
      const data = await getStatus();
      const service = getService(currentPath);

      if (isBlocked(data, service)) {
        redirectToMaintenance(
          data,
          service,
          currentPath + window.location.search
        );
      }
    } catch (error) {
      console.warn("Maintenance status check unavailable:", error.message);
    }
  }

  // Check bottom-navigation destinations before leaving the current page.
  document.addEventListener("click", async function (event) {
    const link = event.target.closest("a[href]");

    if (!link || !link.closest(".bottom-nav")) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const destination = new URL(link.href, window.location.href);

    if (destination.origin !== window.location.origin) return;

    event.preventDefault();

    try {
      const data = await getStatus();
      const service = getService(destination.pathname);

      if (isBlocked(data, service)) {
        redirectToMaintenance(
          data,
          service,
          destination.pathname + destination.search
        );
        return;
      }

      window.location.href = destination.href;
    } catch (error) {
      console.warn("Navigation maintenance check failed:", error.message);
      window.location.href = destination.href;
    }
  }, true);

  checkCurrentPage();
})();
