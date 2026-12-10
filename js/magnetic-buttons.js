/* ==========================================================================
   Magnetic Buttons
   Reusable component — buttons gently follow the cursor on hover for a
   premium, tactile feel. Respects prefers-reduced-motion.
   ========================================================================== */

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const buttons = document.querySelectorAll(".magnetic-btn");

  buttons.forEach((btn) => {
    btn.addEventListener("mousemove", function (e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      this.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });

    btn.addEventListener("mouseleave", function () {
      this.style.transform = "translate(0, 0)";
    });
  });
})();
