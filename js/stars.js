/* ==========================================================================
   Stars & Constellation Background Engine
   Uses DocumentFragment, adapts to hardwareConcurrency, pauses when tab hidden.
   ========================================================================== */

(function () {
  function initStars() {
    const starsContainer = document.getElementById("stars-bg");
    if (!starsContainer) return;

    const customDensity = parseInt(localStorage.getItem("portfolio_star_density") || "-1", 10);
    const cores = navigator.hardwareConcurrency || 4;
    const defaultCount = cores <= 2 ? 50 : 110;
    const starCount = customDensity >= 0 ? customDensity : defaultCount;

    starsContainer.innerHTML = "";
    const frag = document.createDocumentFragment();
    const depths = ["depth-1", "depth-2", "depth-3"];
    const styles = ["slow", "fast"];

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("div");
      const dClass = depths[i % depths.length];
      star.className = `star ${dClass} ${styles[i % 2]}`;

      const depth = dClass === "depth-1" ? 1 : dClass === "depth-2" ? 2 : 3;
      const size = Math.random() * (depth === 1 ? 2.4 : depth === 2 ? 1.7 : 1.1) + 0.5;
      const opacity = Math.random() * 0.45 + (depth === 1 ? 0.35 : 0.2);

      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.opacity = String(opacity);
      star.style.setProperty("--duration", (Math.random() * 4 + 3).toFixed(1) + "s");
      star.style.setProperty("--delay", (Math.random() * 7).toFixed(1) + "s");
      star.style.setProperty("--opacity", String(opacity));
      star.style.setProperty("--peak-opacity", String(Math.min(opacity + 0.38, 1)));
      star.style.setProperty("--scale", "0.85");
      star.style.setProperty("--peak-scale", "1.18");
      star.style.setProperty("--glow", (depth === 1 ? 8 : 4) + "px");

      frag.appendChild(star);
    }

    for (let i = 0; i < 3; i++) {
      const shooting = document.createElement("div");
      shooting.className = "shooting-star";
      const startX = Math.random() * 100;
      const startY = Math.random() * 40;
      shooting.style.left = startX + "vw";
      shooting.style.top = startY + "vh";
      shooting.style.setProperty("--start-x", startX + "vw");
      shooting.style.setProperty("--start-y", startY + "vh");
      shooting.style.setProperty("--end-x", startX + 180 + "vw");
      shooting.style.setProperty("--end-y", startY + 140 + "vh");
      shooting.style.setProperty("--shoot-duration", (Math.random() * 2.5 + 2).toFixed(1) + "s");
      shooting.style.setProperty("--shoot-delay", (Math.random() * 12).toFixed(1) + "s");
      frag.appendChild(shooting);
    }

    starsContainer.appendChild(frag);
  }

  window.PortfolioStars = { rebuild: initStars };

  // Pause animations when tab is hidden (#521)
  document.addEventListener("visibilitychange", () => {
    const stars = document.getElementById("stars-bg");
    if (stars) {
      stars.style.animationPlayState = document.hidden ? "paused" : "running";
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStars);
  } else {
    initStars();
  }
})();
