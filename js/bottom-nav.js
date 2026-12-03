(() => {
  "use strict";

  const menuButton = document.getElementById("gcMenuButton");
  const menuPanel = document.getElementById("gcMenuPanel");

  if (!menuButton || !menuPanel) return;

  function closeMenu() {
    menuPanel.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
  }

  function toggleMenu() {
    const opening = menuPanel.hidden;
    menuPanel.hidden = !opening;
    menuButton.setAttribute("aria-expanded", String(opening));
  }

  menuButton.addEventListener("click", toggleMenu);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", event => {
    if (
      !menuPanel.hidden &&
      !menuPanel.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });

  menuPanel.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });
})();
