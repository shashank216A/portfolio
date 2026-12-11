/* ==========================================================================
   Theme toggle — dark / light theme
   Persists user preference in localStorage
   ========================================================================== */

(function () {
  const THEME_KEY = "portfolio-theme";
  const DARK_CLASS = "theme-dark";
  const LIGHT_CLASS = "theme-light";

  const themeToggle = document.getElementById("theme-toggle");
  const toggleText = document.getElementById("toggle-text");
  const sunIcon = document.querySelector(".sun-icon");
  const moonIcon = document.querySelector(".moon-icon");
  const html = document.documentElement;

  // Determine initial theme:
  // 1. Stored preference
  // 2. System prefers-color-scheme
  // 3. Default to dark
  function getInitialTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function applyTheme(theme) {
    const body = document.body;
    if (theme === "light") {
      html.classList.remove(DARK_CLASS);
      html.classList.add(LIGHT_CLASS);
      if (body) {
        body.classList.remove(DARK_CLASS);
        body.classList.add(LIGHT_CLASS);
      }
      localStorage.setItem(THEME_KEY, "light");
      if (toggleText) toggleText.textContent = "Dark";
      if (sunIcon) sunIcon.style.display = "inline";
      if (moonIcon) moonIcon.style.display = "none";
    } else {
      html.classList.remove(LIGHT_CLASS);
      html.classList.add(DARK_CLASS);
      if (body) {
        body.classList.remove(LIGHT_CLASS);
        body.classList.add(DARK_CLASS);
      }
      localStorage.setItem(THEME_KEY, "dark");
      if (toggleText) toggleText.textContent = "Light";
      if (sunIcon) sunIcon.style.display = "none";
      if (moonIcon) moonIcon.style.display = "inline";
    }
  }

  function init() {
    const theme = getInitialTheme();
    applyTheme(theme);

    if (themeToggle) {
      themeToggle.addEventListener("click", function () {
        const current = html.classList.contains(LIGHT_CLASS) ? "light" : "dark";
        applyTheme(current === "light" ? "dark" : "light");
      });

      themeToggle.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          themeToggle.click();
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
