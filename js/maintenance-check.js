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

    // Fallback: recognise service pages by their filename.
    const page = path.split("/").pop();

    if (page === "finance.html" || page === "finance-old.html") {
      return "finance";
    }

    if (page === "learn.html" || page === "course.html" || page === "my-courses.html") {
      return "courses";
    }

    if (page === "cart.html" || page === "checkout.html") {
      return "checkout";
    }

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

  // Check internal navigation destinations before leaving the current page.
  let navigationPending = false;

  function isExemptDestination(path) {
    return (
      /\/maintenance\.html$/i.test(path) ||
      /\/admin(?:\/|\.html$)/i.test(path) ||
      /\/admin-login\.html$/i.test(path) ||
      /\/admin-courses\.html$/i.test(path) ||
      /\/support-admin\.html$/i.test(path) ||
      /\/privacy\.html$/i.test(path) ||
      /\/terms\.html$/i.test(path) ||
      /\/signin\/callback\.html$/i.test(path) ||
      /\/logistics\/admin\.html$/i.test(path)
    );
  }

  document.addEventListener("click", async function (event) {
const link = event.target instanceof Element
      ? event.target.closest("a[href]")
      : null;

    if (!link) return;
    if (event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const destination = new URL(link.href, window.location.href);

    if (destination.origin !== window.location.origin) return;
    if (destination.protocol !== "http:" && destination.protocol !== "https:") return;

    // Allow in-page anchors.
    if (
      destination.pathname === window.location.pathname &&
      destination.search === window.location.search
    ) return;

    // Keep administration and essential access pages available.
    if (isExemptDestination(destination.pathname)) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (navigationPending) return;
    navigationPending = true;

    try {
      const data = await getStatus();

      const clickedHref = (link.getAttribute("href") || "").toLowerCase();

      const service =
        /(?:^|\/)finance(?:-old)?\.html(?:[?#]|$)/.test(clickedHref)
          ? "finance"
          : getService(destination.pathname);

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
      navigationPending = false;
      console.warn("Navigation maintenance check failed:", error.message);
      console.warn("Navigation paused because maintenance status could not be verified.");
    }
  }, true);

  checkCurrentPage();
})();
