// Mobile navigation: toggle the menu and keep accessibility state in sync.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

if (menuButton && navigation) {
  // Open or close the navigation when the menu button is activated.
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Öppna meny" : "Stäng meny");
    navigation.classList.toggle("is-open", !isOpen);
  });

  // Close the mobile menu after a navigation link has been selected.
  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Öppna meny");
      navigation.classList.remove("is-open");
    });
  });
}

// Initialize the optional analytics layer after provider adapter scripts load.
// The default configuration is disabled, so this performs no tracking by default.
if (window.SwanteeAnalytics) {
  window.SwanteeAnalytics.initialize();
}
