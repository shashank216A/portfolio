/* ==========================================================================
   Page Loading Animation
   Reusable component — shows a loading overlay on initial page load,
   then fades out smoothly once content is ready.
   ========================================================================== */

(function () {
  // Create loader overlay
  const loader = document.createElement("div");
  loader.className = "page-loader";

  const spinner = document.createElement("div");
  spinner.className = "loader-spinner";
  spinner.setAttribute("aria-label", "Loading");
  spinner.setAttribute("role", "status");

  const loaderText = document.createElement("div");
  loaderText.textContent = "Loading...";
  loaderText.style.color = "var(--color-text-secondary)";
  loaderText.style.fontSize = "0.875rem";
  loaderText.style.fontFamily = "var(--font-display)";
  loaderText.style.fontWeight = "600";
  loaderText.style.letterSpacing = "0.05em";
  loaderText.style.textTransform = "uppercase";

  loader.appendChild(spinner);
  loader.appendChild(loaderText);
  document.body.appendChild(loader);

  // Hide loader promptly on DOM ready, load, or failsafe timeout
  let dismissed = false;
  function hideLoader() {
    if (dismissed) return;
    dismissed = true;
    loader.classList.add("hidden");
    setTimeout(() => {
      loader.remove();
    }, 400);
  }

  if (document.readyState === "interactive" || document.readyState === "complete") {
    setTimeout(hideLoader, 120);
  } else {
    document.addEventListener("DOMContentLoaded", () => setTimeout(hideLoader, 120));
    window.addEventListener("load", hideLoader);
  }
  setTimeout(hideLoader, 1500);
})();
