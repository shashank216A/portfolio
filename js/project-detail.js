/* ==========================================================================
   Project Detail Page Loader
   Case-study tabs, architecture diagram, live GitHub README, changelog,
   before/after slider, device frame preview, and related projects.
   ========================================================================== */

(function () {
  const contentEl = document.getElementById("project-detail-content");
  if (!contentEl) return;

  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get("id");

  if (!projectId) {
    contentEl.innerHTML = `
      <div class="project-detail-error reveal active">
        <h2 style="color: var(--color-error);">Project not found</h2>
        <p style="color: var(--color-text-secondary); margin: 0.75rem 0 1.5rem;">No project ID specified.</p>
        <a href="projects.html" class="btn btn-primary">Go to Projects</a>
      </div>
    `;
    return;
  }

  function getAllProjects() {
    const gh = (window.PortfolioGitHub && window.PortfolioGitHub.repos) || [];
    const local = (window.PortfolioProjects && window.PortfolioProjects.local) || [];
    const seen = new Set(gh.map((p) => (p.github || "").toLowerCase()));
    return [...gh, ...local.filter((p) => !seen.has((p.github || "").toLowerCase()))];
  }

  function findProject() {
    const all = getAllProjects();
    return all.find((p) => p.id === projectId || p.id === "gh-" + projectId) || null;
  }

  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function estimateReadTime(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 120));
  }

  function renderSimpleMarkdown(md) {
    const lines = String(md || "").split(/\r?\n/).slice(0, 80);
    return lines
      .map((line) => {
        const clean = escapeHtml(line);
        if (clean.startsWith("### ")) return `<h4 style="margin:0.8rem 0 0.3rem;">${clean.slice(4)}</h4>`;
        if (clean.startsWith("## ")) return `<h3 style="margin:1rem 0 0.4rem;">${clean.slice(3)}</h3>`;
        if (clean.startsWith("# ")) return `<h2 style="margin:1rem 0 0.5rem;">${clean.slice(2)}</h2>`;
        if (clean.startsWith("- ") || clean.startsWith("* ")) return `<li>${clean.slice(2)}</li>`;
        if (!clean.trim()) return "<br/>";
        return `<p style="margin-bottom:0.45rem;">${clean}</p>`;
      })
      .join("");
  }

  function renderRelatedProjects(current) {
    const all = getAllProjects().filter((p) => p.id !== current.id);
    const currentTech = new Set((current.tech || []).map((t) => t.toLowerCase()));
    const scored = all
      .map((p) => ({
        project: p,
        score: (p.tech || []).filter((t) => currentTech.has(t.toLowerCase())).length,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.project);

    if (scored.length === 0) return "";

    return `
      <div style="margin-top: var(--space-12);">
        <h3 style="margin-bottom: var(--space-5); font-size: 1.35rem;">Related Projects</h3>
        <div class="cards-grid-3">
          ${scored
            .map(
              (p) => `
            <a href="project-detail.html?id=${escapeHtml(p.id)}" class="feature-card" style="display:block;">
              <span class="project-tag">${escapeHtml(p.category)}</span>
              <h4 style="margin:0.4rem 0;color:var(--color-text);">${escapeHtml(p.title)}</h4>
              <p style="font-size:0.86rem;color:var(--color-text-secondary);">${escapeHtml(p.description)}</p>
            </a>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  async function renderProject(project) {
    if (!project) {
      contentEl.innerHTML = `
        <div class="project-detail-error reveal active">
          <h2 style="color: var(--color-error);">Project not found</h2>
          <p style="color: var(--color-text-secondary); margin: 0.75rem 0 1.5rem;">The project you're looking for doesn't exist.</p>
          <a href="projects.html" class="btn btn-primary">Go to Projects</a>
        </div>
      `;
      return;
    }

    const techChips = (project.tech || [])
      .map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`)
      .join("");

    const updatedAt = project.updatedAt
      ? new Date(project.updatedAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : null;

    const readMin = estimateReadTime(project.description + " " + (project.tech || []).join(" "));

    contentEl.innerHTML = `
      <article class="project-detail-card reveal active">
        <div class="project-detail-header">
          <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:var(--space-4);">
            <div class="project-detail-badge" style="margin-bottom:0;">
              <i data-lucide="code-2"></i>
              <span>${escapeHtml(project.category)}</span>
            </div>
            ${project.status ? `<span class="project-status-badge status-live">${escapeHtml(project.status)}</span>` : ""}
            ${project.releaseTag ? `<span class="release-badge">${escapeHtml(project.releaseTag)}</span>` : ""}
            <span class="browse-time-badge" style="margin-top:0;"><i data-lucide="clock"></i> ${readMin} min read</span>
          </div>

          <h1 class="project-detail-title">${escapeHtml(project.title)}</h1>

          <div class="project-detail-meta">
            ${project.stars !== undefined ? `<span class="detail-meta-item"><i data-lucide="star"></i> ${project.stars} stars</span>` : ""}
            ${project.forks !== undefined ? `<span class="detail-meta-item"><i data-lucide="git-branch"></i> ${project.forks} forks</span>` : ""}
            ${updatedAt ? `<span class="detail-meta-item"><i data-lucide="calendar"></i> Updated ${updatedAt}</span>` : ""}
          </div>

          <div class="project-detail-tech">${techChips}</div>
        </div>

        <!-- Case Study Tabs (#21) -->
        <div class="detail-tabs" role="tablist">
          <button type="button" class="skills-filter-btn active" data-tab="overview">Overview</button>
          <button type="button" class="skills-filter-btn" data-tab="architecture">Architecture</button>
          <button type="button" class="skills-filter-btn" data-tab="challenges">Challenges &amp; Solutions</button>
          <button type="button" class="skills-filter-btn" data-tab="gallery">UI Preview &amp; Slider</button>
          <button type="button" class="skills-filter-btn" data-tab="changelog">Changelog</button>
          ${project.fullName ? `<button type="button" class="skills-filter-btn" data-tab="readme">GitHub README</button>` : ""}
        </div>

        <div class="detail-tab-panel active" data-panel="overview">
          <p class="project-detail-description">${escapeHtml(project.description)}</p>
          <p style="color:var(--color-text-secondary);font-size:0.95rem;">
            Designed with clean separation of concerns, responsive CSS layouts, accessible semantics, and maintainable modular structure.
          </p>
        </div>

        <div class="detail-tab-panel" data-panel="architecture">
          <h3 style="margin-bottom:var(--space-3);">System Architecture Flow</h3>
          <div style="padding:var(--space-5);background:var(--color-bg);border:var(--border-width) solid var(--color-border);border-radius:var(--radius-lg);overflow-x:auto;">
            <svg viewBox="0 0 640 120" width="100%" height="120" aria-label="Architecture diagram">
              <rect x="10" y="25" width="160" height="65" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366f1"/>
              <text x="90" y="53" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Client / UI</text>
              <text x="90" y="73" text-anchor="middle" fill="#a6a6ad" font-size="11">${escapeHtml((project.tech && project.tech[0]) || "HTML / JS")}</text>
              <line x1="170" y1="57" x2="235" y2="57" stroke="#6366f1" stroke-width="2"/>
              <rect x="235" y="25" width="170" height="65" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366f1"/>
              <text x="320" y="53" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Logic / API Layer</text>
              <text x="320" y="73" text-anchor="middle" fill="#a6a6ad" font-size="11">${escapeHtml((project.tech && project.tech[1]) || "REST / ES6")}</text>
              <line x1="405" y1="57" x2="470" y2="57" stroke="#6366f1" stroke-width="2"/>
              <rect x="470" y="25" width="160" height="65" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366f1"/>
              <text x="550" y="53" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Data / Storage</text>
              <text x="550" y="73" text-anchor="middle" fill="#a6a6ad" font-size="11">${escapeHtml((project.tech && project.tech[2]) || "DB / Browser")}</text>
            </svg>
          </div>
        </div>

        <div class="detail-tab-panel" data-panel="challenges">
          <ul style="padding-left:1.25rem;list-style:disc;color:var(--color-text-secondary);line-height:1.8;">
            <li><strong>State &amp; Responsiveness:</strong> Built fluid layouts across desktop, tablet, and mobile breakpoints with fallback states.</li>
            <li><strong>Error Handling &amp; UX:</strong> Added graceful API fallbacks, form validation, and clear user feedback.</li>
          </ul>
        </div>

        <div class="detail-tab-panel" data-panel="gallery">
          <p style="font-size:0.88rem;color:var(--color-text-secondary);margin-bottom:var(--space-3);">Drag the slider to compare Wireframe (v1) vs Polished UI (v2):</p>
          <div class="before-after-box">
            <div class="ba-layer ba-before">
              <strong>v1 Wireframe Layout</strong>
              <span>Minimal structure &amp; core HTML flow</span>
            </div>
            <div class="ba-layer ba-after" id="ba-after-layer">
              <strong>v2 Polished Design</strong>
              <span>Glassmorphism, responsive grid &amp; interactive states</span>
            </div>
          </div>
          <input type="range" min="0" max="100" value="50" class="ba-range" id="ba-slider" aria-label="Before and after comparison slider" />
        </div>

        <div class="detail-tab-panel" data-panel="changelog">
          <ul style="padding-left:1.25rem;list-style:disc;color:var(--color-text-secondary);line-height:1.8;">
            <li><strong>v1.0:</strong> Initial architecture, core views, and responsive layout.</li>
            <li><strong>v1.1:</strong> Accessibility polish, interactive filters, and performance improvements.</li>
          </ul>
        </div>

        ${project.fullName ? `<div class="detail-tab-panel" data-panel="readme"><div id="gh-readme-box" style="color:var(--color-text-secondary);font-size:0.9rem;">Loading README from GitHub...</div></div>` : ""}

        <div class="project-detail-actions" style="margin-top:var(--space-8);">
          ${project.github && project.github !== "#"
            ? `<a href="${escapeHtml(project.github)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                 <i data-lucide="github"></i> View on GitHub
               </a>`
            : ""
          }
          ${project.live && project.live !== "#"
            ? `<a href="${escapeHtml(project.live)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer">
                 <i data-lucide="external-link"></i> Live Demo
               </a>`
            : ""
          }
          ${project.cloneUrl || (project.github && project.github !== "#")
            ? `<button type="button" class="btn btn-outline" id="detail-clone-btn" data-clone="git clone ${escapeHtml(project.cloneUrl || project.github + '.git')}">
                 <i data-lucide="terminal"></i> Copy git clone
               </button>`
            : ""
          }
          <a href="projects.html" class="btn btn-outline">&larr; Back to Projects</a>
        </div>
      </article>
      ${renderRelatedProjects(project)}
    `;

    // Wire tabs
    const tabs = contentEl.querySelectorAll("[data-tab]");
    const panels = contentEl.querySelectorAll("[data-panel]");
    let readmeLoaded = false;

    tabs.forEach((tab) => {
      tab.addEventListener("click", async () => {
        const key = tab.getAttribute("data-tab");
        tabs.forEach((t) => t.classList.remove("active"));
        panels.forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        const target = contentEl.querySelector(`[data-panel="${key}"]`);
        if (target) target.classList.add("active");

        if (key === "readme" && !readmeLoaded && project.fullName && window.PortfolioGitHub) {
          readmeLoaded = true;
          const md = await window.PortfolioGitHub.fetchRepoReadme(project.fullName);
          const box = document.getElementById("gh-readme-box");
          if (box) {
            box.innerHTML = md
              ? renderSimpleMarkdown(md)
              : "<p>No README.md found in this repository.</p>";
          }
        }
      });
    });

    // Wire Before/After slider
    const slider = document.getElementById("ba-slider");
    const afterLayer = document.getElementById("ba-after-layer");
    if (slider && afterLayer) {
      slider.addEventListener("input", () => {
        const rightInset = 100 - parseInt(slider.value, 10);
        afterLayer.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
      });
    }

    // Wire git clone copy
    const cloneBtn = document.getElementById("detail-clone-btn");
    if (cloneBtn) {
      cloneBtn.addEventListener("click", async () => {
        const cmd = cloneBtn.getAttribute("data-clone");
        try {
          await navigator.clipboard.writeText(cmd);
          if (window.PortfolioToast) window.PortfolioToast.show("Copied: " + cmd, "success");
        } catch {
          // ignore
        }
      });
    }

    if (window.lucide) lucide.createIcons({ nodes: [contentEl] });
  }

  function tryRender() {
    const project = findProject();
    if (project) {
      renderProject(project);
    } else if (window.PortfolioGitHub && window.PortfolioGitHub.loading) {
      setTimeout(tryRender, 100);
    } else {
      renderProject(null);
    }
  }

  tryRender();
})();
