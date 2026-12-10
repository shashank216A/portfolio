/* ==========================================================================
   Scroll Progress Indicator
   Reusable component — shows scroll progress bar at top of page
   ========================================================================== */

(function () {
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  document.body.insertBefore(progressBar, document.body.firstChild);

  function updateProgress() {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrolled = height ? (winScroll / height) * 100 : 0;
    progressBar.style.width = scrolled + "%";
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
})();
