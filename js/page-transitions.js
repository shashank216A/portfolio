/* ==========================================================================
   Smooth Page Transitions
   Reusable component — applies a fade-in animation on page load and
   handles internal anchor navigation with smooth scroll.
   Respects prefers-reduced-motion.
   ========================================================================== */

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  // Fade in main content on load
  const main = document.getElementById("main-content");
  if (main) {
    main.classList.add("page-transition");
  }

  // Smooth scroll for internal anchor links with header offset
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href").slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;

      const navbar = document.getElementById("navbar");
      const headerOffset = navbar ? navbar.offsetHeight : 0;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset - 16;

      e.preventDefault();
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    });
  });
})();
