/* ==========================================================================
   Skills Page Filter & Search
   ========================================================================== */

(function () {
  function initSkillsFilter() {
    const searchInput = document.getElementById("skills-search");
    const filterBtns = document.querySelectorAll(".skills-filter-btn[data-skill-filter]");
    const categories = document.querySelectorAll(".skill-category");
    const emptyEl = document.getElementById("skills-empty");
    if (categories.length === 0) return;

    let activeLevel = "all";
    let query = "";

    function applyFilter() {
      let visibleCategories = 0;

      categories.forEach((cat) => {
        const items = cat.querySelectorAll(".skill-item");
        let visibleInCat = 0;

        items.forEach((item) => {
          const name = (item.querySelector(".skill-name")?.textContent || "").toLowerCase();
          const badge = item.querySelector(".skill-badge");
          const level = (badge?.getAttribute("data-level") || "").toLowerCase();

          const matchesLevel = activeLevel === "all" || level === activeLevel;
          const matchesQuery = !query || name.includes(query);

          const show = matchesLevel && matchesQuery;
          item.style.display = show ? "" : "none";
          if (show) visibleInCat++;
        });

        cat.style.display = visibleInCat > 0 ? "" : "none";
        const countEl = cat.querySelector(".category-count");
        if (countEl) {
          countEl.textContent = `${visibleInCat} skill${visibleInCat === 1 ? "" : "s"}`;
        }
        if (visibleInCat > 0) visibleCategories++;
      });

      if (emptyEl) {
        emptyEl.style.display = visibleCategories === 0 ? "block" : "none";
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeLevel = btn.getAttribute("data-skill-filter") || "all";
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value.toLowerCase().trim();
        applyFilter();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSkillsFilter);
  } else {
    initSkillsFilter();
  }
})();
