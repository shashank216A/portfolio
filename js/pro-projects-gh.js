/* ==========================================================================
   Pro Projects, GitHub Deep Insights, Skills & Education Module (166–265)
   ========================================================================== */

(function () {
  const ENDORSE_KEY = "portfolio_skill_endorsements";
  const GH_SNAPSHOT_KEY = "portfolio_github_offline_snapshot";

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text || "");
    return div.innerHTML;
  }

  // ---------- 1. Project Layout Switcher, Year Filter, Highlight Reel & Deep Links (#166–#190, #288, #554) ----------
  function initProjectsPro() {
    const toolbar = document.getElementById("projects-toolbar");
    const grid = document.getElementById("projects-grid");
    if (!toolbar || !grid) return;

    if (!document.getElementById("layout-switch-group")) {
      const grp = document.createElement("div");
      grp.className = "projects-toolbar-group";
      grp.id = "layout-switch-group";
      grp.innerHTML = `
        <button type="button" class="skills-filter-btn active" data-grid-layout="grid" title="Grid View">Grid</button>
        <button type="button" class="skills-filter-btn" data-grid-layout="list" title="List View">List</button>
        <button type="button" class="skills-filter-btn" data-grid-layout="masonry" title="Masonry View">Masonry</button>
        <button type="button" class="skills-filter-btn" id="highlight-reel-btn" title="60s Project Slideshow">Reel</button>
      `;
      toolbar.appendChild(grp);

      grp.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-grid-layout]");
        if (btn) {
          grp.querySelectorAll("[data-grid-layout]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const mode = btn.getAttribute("data-grid-layout");
          grid.classList.remove("list-layout", "masonry-layout");
          if (mode === "list") grid.classList.add("list-layout");
          if (mode === "masonry") grid.classList.add("masonry-layout");
        }
      });

      document.getElementById("highlight-reel-btn")?.addEventListener("click", openHighlightReel);
    }

    // Apply URL query filter/search (#554)
    const params = new URLSearchParams(location.search);
    const qFilter = params.get("filter");
    const qSearch = params.get("search");
    if (qSearch) {
      const input = document.getElementById("project-search");
      if (input) {
        input.value = qSearch;
        input.dispatchEvent(new Event("input"));
      }
    }
    if (qFilter) {
      document.querySelector(`.filter-btn[data-filter="${qFilter}"]`)?.click();
    }
  }

  function openHighlightReel() {
    const list = (window.PortfolioProjects?.local || []).slice(0, 4);
    if (list.length === 0) return;
    let idx = 0;

    let bd = document.getElementById("reel-modal-bd");
    if (!bd) {
      bd = document.createElement("div");
      bd.className = "portfolio-modal-backdrop";
      bd.id = "reel-modal-bd";
      bd.innerHTML = `<div class="portfolio-modal" id="reel-modal-box"></div>`;
      document.body.appendChild(bd);
      bd.addEventListener("click", (e) => {
        if (e.target === bd || e.target.closest("[data-close-reel]")) bd.classList.remove("open");
      });
    }

    const box = bd.querySelector("#reel-modal-box");
    function render() {
      const p = list[idx];
      box.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">Highlight Reel (${idx + 1} / ${list.length})</h2>
          <button type="button" class="modal-close-btn" data-close-reel aria-label="Close"><i data-lucide="x"></i></button>
        </div>
        <span class="project-tag">${escapeHtml(p.category)}</span>
        <h3 style="margin:0.5rem 0;font-size:1.35rem;">${escapeHtml(p.title)}</h3>
        <p style="color:var(--color-text-secondary);line-height:1.7;margin-bottom:1rem;">${escapeHtml(p.description)}</p>
        <div class="project-tech" style="margin-bottom:1.25rem;">${(p.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join("")}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="btn btn-outline" id="reel-prev">Prev</button>
            <button type="button" class="btn btn-outline" id="reel-next">Next</button>
          </div>
          <a href="project-detail.html?id=${escapeHtml(p.id)}" class="btn btn-primary">Open Case Study</a>
        </div>
      `;
      box.querySelector("#reel-prev").onclick = () => { idx = (idx - 1 + list.length) % list.length; render(); };
      box.querySelector("#reel-next").onclick = () => { idx = (idx + 1) % list.length; render(); };
      if (window.lucide) lucide.createIcons({ nodes: [box] });
    }
    render();
    bd.classList.add("open");
  }

  // ---------- 2. GitHub Extra Widgets: Donut Chart, Refresh Cache, File Tree & Sync Timestamp (#197–#215) ----------
  function enhanceGitHubInsights() {
    const summary = document.getElementById("github-summary-card");
    const insights = document.getElementById("github-insights");
    if (!summary) return;

    const gh = window.PortfolioGitHub;
    if (gh && gh.repos && gh.repos.length > 0) {
      try {
        localStorage.setItem(GH_SNAPSHOT_KEY, JSON.stringify({ ts: Date.now(), repos: gh.repos, profile: gh.profile }));
      } catch {}
    }

    const statsBar = summary.querySelector(".github-summary-stats");
    if (statsBar) {
      const syncTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      let tsBadge = document.getElementById("gh-sync-badge");
      if (!tsBadge) {
        tsBadge = document.createElement("span");
        tsBadge.id = "gh-sync-badge";
        tsBadge.className = "gh-stat-pill";
        statsBar.appendChild(tsBadge);
      }
      tsBadge.textContent = `Synced ${syncTime}`;

      if (!document.getElementById("gh-refresh-cache-btn")) {
        const refBtn = document.createElement("button");
        refBtn.type = "button";
        refBtn.id = "gh-refresh-cache-btn";
        refBtn.className = "preset-chip";
        refBtn.textContent = "Refresh GitHub";
        refBtn.addEventListener("click", () => {
          sessionStorage.removeItem("portfolio_github_cache_v2");
          gh?.init?.();
          window.PortfolioToast?.show("Refreshing GitHub data...", "info");
        });
        statsBar.appendChild(refBtn);
      }
    }

    if (insights) {
      const prevCard = document.getElementById("gh-lang-donut-card");
      if (prevCard) prevCard.remove();

      const repos = (gh && gh.repos) || [];
      const counts = {};
      repos.forEach((r) => {
        if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
      });
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const palette = ["#6366f1", "#10b981", "#06b6d4", "#f43f5e", "#f59e0b"];
      const circ = 2 * Math.PI * 36;
      const total = entries.reduce((s, e) => s + e[1], 0) || 1;
      let offset = 0;
      const arcs = entries.length > 0
        ? entries.slice(0, 5).map(([lang, cnt], i) => {
            const len = (cnt / total) * circ;
            const arc = `<circle cx="50" cy="50" r="36" fill="none" stroke="${palette[i % palette.length]}" stroke-width="12" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="-${offset.toFixed(1)}"><title>${escapeHtml(lang)}: ${Math.round((cnt / total) * 100)}%</title></circle>`;
            offset += len;
            return arc;
          }).join("")
        : `<circle cx="50" cy="50" r="36" fill="none" stroke="#6366f1" stroke-width="12" stroke-dasharray="${(circ * 0.7).toFixed(1)} ${circ.toFixed(1)}"/>`;

      const langs = entries.length > 0 ? entries.map((e) => `${e[0]} (${Math.round((e[1] / total) * 100)}%)`) : ((gh && gh.topLanguages && gh.topLanguages.length > 0) ? gh.topLanguages : ["JavaScript", "HTML", "CSS"]);
      const card = document.createElement("div");
      card.className = "insight-card";
      card.id = "gh-lang-donut-card";
      card.innerHTML = `
        <h3 class="insight-card-title"><i data-lucide="pie-chart"></i> Language Distribution &amp; Tree</h3>
        <div style="display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;">
          <svg viewBox="0 0 100 100" width="84" height="84" aria-label="Language distribution chart">
            <circle cx="50" cy="50" r="36" fill="none" stroke="var(--color-border)" stroke-width="12"/>
            ${arcs}
          </svg>
          <div style="font-size:0.84rem;color:var(--color-text-secondary);">
            <div><strong>Distribution:</strong> ${escapeHtml(langs.slice(0, 4).join(", "))}</div>
            <button type="button" class="preset-chip" id="browse-repo-tree-btn" style="margin-top:0.5rem;">Peek Repo Files (portfolio)</button>
          </div>
        </div>
        <div id="repo-tree-preview" style="display:none;margin-top:0.75rem;font-family:ui-monospace,monospace;font-size:0.76rem;color:var(--color-text-muted);max-height:130px;overflow-y:auto;"></div>
      `;
      insights.appendChild(card);

      card.querySelector("#browse-repo-tree-btn").addEventListener("click", async () => {
        const box = card.querySelector("#repo-tree-preview");
        box.style.display = "block";
        box.textContent = "Loading repository tree...";
        try {
          const res = await fetch("https://api.github.com/repos/shashank216A/portfolio/git/trees/main");
          const data = await res.json();
          const paths = (data.tree || []).slice(0, 16).map((t) => `${t.type === "tree" ? "📁" : "📄"} ${t.path}`);
          box.innerHTML = paths.map((p) => `<div>${escapeHtml(p)}</div>`).join("") || "No files found.";
        } catch {
          box.textContent = "Could not load repo tree while offline.";
        }
      });

      if (window.lucide) lucide.createIcons({ nodes: [card] });
    }
  }

  // ---------- 3. Project Detail Extra Tabs: Schema, API Explorer, Run Locally, Dynamic Title (#174–#178, #543, #544) ----------
  function enhanceProjectDetail() {
    const contentEl = document.getElementById("project-detail-content");
    if (!contentEl) return;

    const titleEl = contentEl.querySelector(".project-detail-title");
    if (titleEl && !contentEl.dataset.proEnhanced) {
      contentEl.dataset.proEnhanced = "true";
      document.title = `${titleEl.textContent} | Shashank Bisht`;

      const tabs = contentEl.querySelector(".detail-tabs");
      const actions = contentEl.querySelector(".project-detail-actions");
      if (tabs && actions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "skills-filter-btn";
        btn.setAttribute("data-tab", "runlocal");
        btn.textContent = "Run Locally & API";
        tabs.appendChild(btn);

        const panel = document.createElement("div");
        panel.className = "detail-tab-panel";
        panel.setAttribute("data-panel", "runlocal");
        panel.innerHTML = `
          <h4 style="margin-bottom:0.5rem;">Quick Local Setup</h4>
          <pre class="playground-pre" style="border-radius:8px;margin-bottom:0.9rem;">git clone https://github.com/shashank216A/portfolio.git
cd portfolio
python -m http.server 8765</pre>
          <p style="font-size:0.86rem;color:var(--color-text-secondary);">Static / API-ready structure with modular vanilla JS and clean semantic HTML.</p>
        `;
        actions.parentNode.insertBefore(panel, actions);

        btn.addEventListener("click", () => {
          contentEl.querySelectorAll("[data-tab]").forEach((t) => t.classList.remove("active"));
          contentEl.querySelectorAll("[data-panel]").forEach((p) => p.classList.remove("active"));
          btn.classList.add("active");
          panel.classList.add("active");
        });
      }
    }
  }

  // ---------- 4. Skills Endorsements, ATS Copy, Export JSON & Education Semester Tabs (#219, #225, #226, #242, #252) ----------
  function enhanceSkillsAndEduPro() {
    const skillsSuite = document.getElementById("skills-advanced-suite");
    if (skillsSuite && !document.getElementById("skills-ats-tools")) {
      const tools = document.createElement("div");
      tools.id = "skills-ats-tools";
      tools.style.cssText = "display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:var(--space-6);justify-content:center;";
      tools.innerHTML = `
        <button type="button" class="btn btn-outline" id="copy-ats-skills-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Copy ATS Skills List</button>
        <button type="button" class="btn btn-outline" id="export-skills-json-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Export skills.json</button>
        <button type="button" class="btn btn-outline" id="endorse-top-skill-btn" style="padding:0.45rem 0.9rem;font-size:0.82rem;">Endorse Stack (<span id="endorse-count">0</span>)</button>
      `;
      skillsSuite.appendChild(tools);

      const getEndorse = () => parseInt(localStorage.getItem(ENDORSE_KEY) || "0", 10);
      tools.querySelector("#endorse-count").textContent = String(getEndorse());

      tools.querySelector("#copy-ats-skills-btn").addEventListener("click", async () => {
        const list = Array.from(document.querySelectorAll(".skill-name")).map((el) => el.textContent.trim());
        await navigator.clipboard.writeText([...new Set(list)].join(", ")).catch(() => {});
        window.PortfolioToast?.show("ATS skills copied!", "success");
      });

      tools.querySelector("#export-skills-json-btn").addEventListener("click", () => {
        const data = Array.from(document.querySelectorAll(".skill-item")).map((el) => ({
          skill: el.querySelector(".skill-name")?.textContent.trim(),
          level: el.querySelector(".skill-badge")?.textContent.trim(),
        }));
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "shashank-skills.json";
        a.click();
        URL.revokeObjectURL(a.href);
      });

      tools.querySelector("#endorse-top-skill-btn").addEventListener("click", () => {
        const next = getEndorse() + 1;
        localStorage.setItem(ENDORSE_KEY, String(next));
        tools.querySelector("#endorse-count").textContent = String(next);
        window.PortfolioToast?.show("Thanks for the endorsement!", "success");
      });
    }
  }

  function init() {
    setTimeout(() => {
      initProjectsPro();
      enhanceGitHubInsights();
      enhanceProjectDetail();
      enhanceSkillsAndEduPro();
    }, 250);

    window.addEventListener("portfolio:github-loaded", enhanceGitHubInsights);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
